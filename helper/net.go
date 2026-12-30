package main

// Playing together without opening ports. The host gets a code. The code names a meeting place on public message brokers and is also
// the key to everything said there, so the brokers only ever see scrambled bytes. Both sides learn their outside address (STUN), ask
// their router for an open port (UPnP, NAT-PMP), swap addresses at the meeting place and knock on each other's doors until one opens.
// From then on the game's own packets go straight from player to player, sealed with a key made for that pair. If no door opens within
// a few seconds and both have Steam running, the same sealed packets go through Steam's relays instead (steam.go).

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"net"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"
)

const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"

func newCode() string {
	b := make([]byte, 10)
	for i := range b {
		for {
			var r [1]byte
			rand.Read(r[:])
			if int(r[0]) < 256/len(alphabet)*len(alphabet) {
				b[i] = alphabet[int(r[0])%len(alphabet)]
				break
			}
		}
	}
	return string(b[:5]) + "-" + string(b[5:])
}

// a code, or an invite link with one in it
func cleanCode(s string) (string, bool) {
	if i := strings.LastIndexAny(s, "/#="); i >= 0 {
		s = s[i+1:]
	}
	o := []byte{}
	for _, c := range []byte(strings.ToUpper(s)) {
		if strings.IndexByte(alphabet, c) >= 0 {
			o = append(o, c)
		} else if c != '-' && c != ' ' {
			return "", false
		}
	}
	if len(o) != 10 {
		return "", false
	}
	return string(o[:5]) + "-" + string(o[5:]), true
}

type keys struct {
	topic string
	aead  cipher.AEAD
}

func seal(k []byte) cipher.AEAD { b, _ := aes.NewCipher(k); a, _ := cipher.NewGCM(b); return a }

// slow on purpose: guessing codes from what the brokers see takes far too long
func keysOf(code string) keys {
	h := sha256.Sum256([]byte("arberia deathmatch " + code))
	for i := 0; i < 400000; i++ {
		h = sha256.Sum256(h[:])
	}
	m := func(s string) []byte { x := hmac.New(sha256.New, h[:]); x.Write([]byte(s)); return x.Sum(nil) }
	return keys{base64.RawURLEncoding.EncodeToString(m("topic")[:12]), seal(m("key"))}
}
func lock(a cipher.AEAD, p []byte) []byte {
	n := make([]byte, 12, 12+len(p)+16)
	rand.Read(n)
	return a.Seal(n, n, p, nil)
}
func unlock(a cipher.AEAD, p []byte) []byte {
	if len(p) < 28 {
		return nil
	}
	o, err := a.Open(nil, p[:12], p[12:], nil)
	if err != nil {
		return nil
	}
	return o
}

/* ---------- finding our own addresses ---------- */

func stunServers() []string {
	if s := os.Getenv("ARBERIA_STUN"); s != "" {
		return strings.Split(s, ",")
	}
	return []string{"stun.l.google.com:19302", "stun1.l.google.com:19302", "stun.cloudflare.com:3478"}
}

func stunAsk(c *net.UDPConn) {
	for _, s := range stunServers() {
		for _, nw := range []string{"udp4", "udp6"} {
			if a, err := net.ResolveUDPAddr(nw, s); err == nil {
				q := make([]byte, 20)
				binary.BigEndian.PutUint16(q, 1)
				binary.BigEndian.PutUint32(q[4:], 0x2112A442)
				copy(q[8:], "ARBSTUNARBST")
				c.WriteToUDP(q, a)
			}
		}
	}
}

func stunRead(b []byte) *net.UDPAddr {
	if len(b) < 20 || binary.BigEndian.Uint16(b) != 0x0101 || string(b[8:20]) != "ARBSTUNARBST" {
		return nil
	}
	for p := 20; p+4 <= len(b); {
		t, l := binary.BigEndian.Uint16(b[p:]), int(binary.BigEndian.Uint16(b[p+2:]))
		p += 4
		if p+l > len(b) {
			break
		}
		if t == 0x0020 && l >= 8 {
			port := int(binary.BigEndian.Uint16(b[p+2:]) ^ 0x2112)
			n := 4
			if b[p+1] == 2 {
				n = 16
			}
			if l >= 4+n {
				ip := make(net.IP, n)
				for i := range ip {
					ip[i] = b[p+4+i] ^ b[4+i]
				}
				return &net.UDPAddr{IP: ip, Port: port}
			}
		}
		p += (l + 3) &^ 3
	}
	return nil
}

func localAddrs(port int) []string {
	o := []string{}
	ifs, _ := net.Interfaces()
	for _, i := range ifs {
		if i.Flags&net.FlagUp == 0 {
			continue
		}
		as, _ := i.Addrs()
		for _, a := range as {
			n, ok := a.(*net.IPNet)
			if !ok || n.IP.IsLinkLocalUnicast() || (n.IP.IsLoopback() && os.Getenv("ARBERIA_LOOP") == "") {
				continue
			}
			if v := n.IP.To4(); v != nil || n.IP.IsGlobalUnicast() {
				o = append(o, net.JoinHostPort(n.IP.String(), strconv.Itoa(port)))
			}
		}
	}
	if len(o) > 12 {
		o = o[:12]
	}
	return o
}

/* ---------- one socket that talks to everybody ---------- */

type link struct { // one player on the other side
	id      [4]byte
	aead    cipher.AEAD
	host    bool
	mu      sync.Mutex
	steam   *net.UDPAddr // the way through Steam, for when the direct one stays shut
	cands   []*net.UDPAddr
	addr    *net.UDPAddr // where they answered from
	heard   time.Time
	sent    time.Time
	started time.Time
	ctr     uint64
	local   *net.UDPConn // host: a connection to the game's server just for them
	closed  bool
}

const steamAfter = 2500 * time.Millisecond // a direct connection answers faster, so it gets a head start

type node struct {
	c      *net.UDPConn
	mu     sync.Mutex
	pub    map[string]bool // our addresses as seen from outside
	links  map[[4]byte]*link
	recv   func(l *link, p []byte)
	open   func(l *link)
	lost   func(l *link)
	stop   chan struct{}
	unmap  func()
	halted bool
}

func newNode(pref int) (*node, error) {
	c, err := net.ListenUDP("udp", &net.UDPAddr{Port: pref})
	if err != nil {
		if c, err = net.ListenUDP("udp", &net.UDPAddr{}); err != nil {
			return nil, err
		}
	}
	c.SetReadBuffer(1 << 20)
	c.SetWriteBuffer(1 << 20)
	n := &node{c: c, pub: map[string]bool{}, links: map[[4]byte]*link{}, stop: make(chan struct{})}
	go n.read()
	go n.tick()
	go func() {
		for i := 0; i < 3; i++ {
			stunAsk(c)
			select {
			case <-n.stop:
				return
			case <-time.After(700 * time.Millisecond):
			}
		}
		for { // keeps the router's door open and notices a changed address
			select {
			case <-n.stop:
				return
			case <-time.After(20 * time.Second):
				stunAsk(c)
			}
		}
	}()
	go func() {
		a, un := portMap(n.port())
		n.mu.Lock()
		defer n.mu.Unlock()
		if n.halted {
			if un != nil {
				go un()
			}
			return
		}
		if a != "" {
			n.pub[a] = true
		}
		n.unmap = un
	}()
	return n, nil
}
func (n *node) port() int { return n.c.LocalAddr().(*net.UDPAddr).Port }
func (n *node) addrs() []string {
	n.mu.Lock()
	defer n.mu.Unlock()
	o := []string{}
	for a := range n.pub {
		o = append(o, a)
	}
	return append(o, localAddrs(n.port())...)
}
func (n *node) close() {
	n.mu.Lock()
	if n.halted {
		n.mu.Unlock()
		return
	}
	n.halted = true
	ls := []*link{}
	for _, l := range n.links {
		ls = append(ls, l)
	}
	un := n.unmap
	n.mu.Unlock()
	for _, l := range ls {
		n.drop(l, true)
	}
	steamForget(n)
	close(n.stop)
	n.c.Close()
	if un != nil {
		un()
	}
}

// packets: 'A' kind id(4) counter(8) sealed. kinds: k knock, a answer, d data, p ping, x bye
func (n *node) send(l *link, kind byte, p []byte, to *net.UDPAddr) {
	if to == nil {
		return
	}
	l.mu.Lock()
	l.ctr++
	var h [14]byte
	h[0], h[1] = 'A', kind
	copy(h[2:], l.id[:])
	binary.BigEndian.PutUint64(h[6:], l.ctr)
	l.sent = time.Now()
	l.mu.Unlock()
	var nonce [12]byte
	copy(nonce[4:], h[6:])
	if l.host {
		nonce[0] = 1
	}
	b := make([]byte, 14, 14+len(p)+16)
	copy(b, h[:])
	n.write(l.aead.Seal(b, nonce[:], p, h[:]), to)
}
func (n *node) write(b []byte, to *net.UDPAddr) {
	if id := steamOf(to); id != 0 {
		steamSend(id, b)
	} else {
		n.c.WriteToUDP(b, to)
	}
}
func (n *node) read() {
	b := make([]byte, 65536)
	for {
		k, from, err := n.c.ReadFromUDP(b)
		if err != nil {
			select {
			case <-n.stop:
				return
			default:
				time.Sleep(2 * time.Millisecond) // Windows reports a closed door on the other side as an error here
				continue
			}
		}
		p := b[:k]
		if a := stunRead(p); a != nil {
			n.mu.Lock()
			n.pub[a.String()] = true
			n.mu.Unlock()
			continue
		}
		n.got(p, from)
	}
}

// one packet, straight from the other player or by way of Steam
func (n *node) got(p []byte, from *net.UDPAddr) {
	{
		if len(p) < 30 || p[0] != 'A' {
			return
		}
		var id [4]byte
		copy(id[:], p[2:6])
		n.mu.Lock()
		l := n.links[id]
		n.mu.Unlock()
		if l == nil {
			return
		}
		var nonce [12]byte
		copy(nonce[4:], p[6:14])
		if !l.host {
			nonce[0] = 1
		}
		d, err := l.aead.Open(nil, nonce[:], p[14:], p[:14])
		if err != nil {
			return
		}
		l.mu.Lock()
		l.heard = time.Now()
		fresh := l.addr == nil
		if fresh || p[1] == 'd' && l.addr.String() != from.String() {
			l.addr = from
		}
		l.mu.Unlock()
		if p[1] == 'k' {
			n.send(l, 'a', nil, from)
		}
		if fresh && n.open != nil {
			n.open(l)
		}
		switch p[1] {
		case 'd':
			n.recv(l, d)
		case 'x':
			n.drop(l, false)
		}
	}
}
func (n *node) add(l *link) { n.mu.Lock(); l.started = time.Now(); n.links[l.id] = l; n.mu.Unlock() }
func (n *node) drop(l *link, tell bool) {
	n.mu.Lock()
	_, had := n.links[l.id]
	delete(n.links, l.id)
	n.mu.Unlock()
	if !had {
		return
	}
	if tell && l.addr != nil {
		n.send(l, 'x', nil, l.addr)
	}
	l.mu.Lock()
	l.closed = true
	if l.local != nil {
		l.local.Close()
	}
	l.mu.Unlock()
	if n.lost != nil {
		n.lost(l)
	}
}
func (n *node) tick() {
	for {
		select {
		case <-n.stop:
			return
		case <-time.After(200 * time.Millisecond):
		}
		n.mu.Lock()
		ls := make([]*link, 0, len(n.links))
		for _, l := range n.links {
			ls = append(ls, l)
		}
		n.mu.Unlock()
		for _, l := range ls {
			l.mu.Lock()
			a, heard, sent, started, cs, st := l.addr, l.heard, l.sent, l.started, l.cands, l.steam
			l.mu.Unlock()
			if a == nil {
				if time.Since(started) > 25*time.Second {
					n.drop(l, false)
					continue
				}
				for _, c := range cs {
					n.send(l, 'k', nil, c)
				}
				if st != nil && time.Since(started) > steamAfter {
					n.send(l, 'k', nil, st)
				}
			} else if time.Since(heard) > 15*time.Second {
				n.drop(l, false)
			} else if time.Since(sent) > time.Second {
				n.send(l, 'p', nil, a)
			}
		}
	}
}

func toAddrs(ss []string) []*net.UDPAddr {
	o := []*net.UDPAddr{}
	for i, s := range ss {
		if i > 20 {
			break
		}
		h, p, err := net.SplitHostPort(s)
		ip := net.ParseIP(h)
		pn, e2 := strconv.Atoi(p)
		if err != nil || e2 != nil || ip == nil || ip.IsMulticast() || ip.IsUnspecified() || pn < 1024 || pn > 65535 {
			continue
		}
		o = append(o, &net.UDPAddr{IP: ip, Port: pn})
	}
	return o
}

/* ---------- the meeting place ---------- */

type note struct {
	Id string   `json:"i"`
	K  string   `json:"k,omitempty"` // the pair's key, made by the one who joins
	A  []string `json:"a"`
	S  string   `json:"s,omitempty"` // Steam id
	V  string   `json:"v,omitempty"`
	E  string   `json:"e,omitempty"`
	T  int64    `json:"t"`
}

func linkOf(m note, host bool) *link {
	k, err := base64.RawURLEncoding.DecodeString(m.K)
	id, e2 := base64.RawURLEncoding.DecodeString(m.Id)
	if err != nil || e2 != nil || len(k) != 32 || len(id) != 4 {
		return nil
	}
	l := &link{aead: seal(k), host: host, cands: toAddrs(m.A)}
	copy(l.id[:], id)
	return l
}

/* ---------- hosting ---------- */

type hosting struct {
	n    *node
	m    *meet
	code string
}

var hostMu sync.Mutex
var hosted *hosting

func hostStart(portS string) {
	port, err := strconv.Atoi(portS)
	if err != nil || port < 1024 || port > 65535 {
		return
	}
	hostStop()
	setv("net", "Getting your invite ready")
	n, err := newNode(27961)
	if err != nil {
		setv("net", "No network: %v", err)
		return
	}
	code := newCode()
	k := keysOf(code)
	h := &hosting{n: n, code: code}
	n.open = func(l *link) { setv("players", "%d", len(n.links)) }
	n.lost = func(l *link) { setv("players", "%d", len(n.links)) }
	n.recv = func(l *link, p []byte) {
		l.mu.Lock()
		if l.local == nil && !l.closed {
			c, err := net.DialUDP("udp4", nil, &net.UDPAddr{IP: net.IPv4(127, 0, 0, 1), Port: port})
			if err == nil {
				l.local = c
				go func() {
					b := make([]byte, 65536)
					for {
						k, err := c.Read(b)
						if err != nil {
							l.mu.Lock()
							gone := l.closed
							l.mu.Unlock()
							if gone {
								return
							}
							time.Sleep(20 * time.Millisecond)
							continue
						}
						n.send(l, 'd', b[:k], l.addr)
					}
				}()
			}
		}
		c := l.local
		l.mu.Unlock()
		if c != nil {
			c.Write(p)
		}
	}
	h.m = newMeet(k.topic+"/h", func(b []byte) {
		var m note
		if json.Unmarshal(unlock(k.aead, b), &m) != nil || abs(time.Now().Unix()-m.T) > 86400*2 {
			return
		}
		l := linkOf(m, true)
		if l == nil {
			return
		}
		r := note{Id: m.Id, A: n.addrs(), S: steamMe(), T: time.Now().Unix(), V: curVersion()}
		if m.V != r.V {
			r.E = "The host has version " + r.V + ", you have " + m.V + "."
		} else {
			n.mu.Lock()
			old, full := n.links[l.id], len(n.links) >= 16
			n.mu.Unlock()
			if old != nil {
				st := steamPeer(m.S, n)
				old.mu.Lock()
				old.cands = l.cands
				if st != nil {
					old.steam = st
				}
				old.mu.Unlock()
			} else if full {
				r.E = "The game is full."
			} else {
				l.steam = steamPeer(m.S, n)
				n.add(l)
			}
		}
		j, _ := json.Marshal(r)
		h.m.publish(k.topic+"/"+m.Id, lock(k.aead, j))
	})
	hostMu.Lock()
	hosted = h
	hostMu.Unlock()
	go func() { // the code is worth showing once somebody could use it
		for i := 0; i < 100; i++ {
			if h.m.up() {
				setv("code", "%s", code)
				setv("net", "Invite ready")
				steamCode(code)
				return
			}
			select {
			case <-n.stop:
				return
			case <-time.After(200 * time.Millisecond):
			}
		}
		setv("net", "Couldn't make an invite. Friends can still type your address")
	}()
}
func hostStop() {
	hostMu.Lock()
	h := hosted
	hosted = nil
	hostMu.Unlock()
	if h == nil {
		return
	}
	setv("code", "")
	setv("net", "")
	setv("players", "0")
	steamCode("")
	h.n.close() // the players first: they are told right away
	h.m.close()
}

/* ---------- joining ---------- */

type joinedT struct {
	n    *node
	m    *meet
	loc  *net.UDPConn
	stop bool
}

var joinMu sync.Mutex
var joined *joinedT

func joinStart(s string) {
	code, ok := cleanCode(s)
	if !ok {
		setv("join", "That isn't an invite")
		return
	}
	joinStop()
	setv("join", "Looking for the game")
	n, err := newNode(0)
	if err != nil {
		setv("join", "No network: %v", err)
		return
	}
	k := keysOf(code)
	loc, err := net.ListenUDP("udp4", &net.UDPAddr{IP: net.IPv4(127, 0, 0, 1)})
	if err != nil {
		n.close()
		return
	}
	loc.SetReadBuffer(1 << 20)
	var id [4]byte
	var key [32]byte
	rand.Read(id[:])
	rand.Read(key[:])
	me := note{Id: base64.RawURLEncoding.EncodeToString(id[:]), K: base64.RawURLEncoding.EncodeToString(key[:]), V: curVersion()}
	l := linkOf(me, false)
	j := &joinedT{n: n, loc: loc}
	var gmu sync.Mutex
	var game *net.UDPAddr
	bad := ""
	steamBoth := false
	found, opened := false, make(chan struct{}, 1)
	n.open = func(*link) {
		select {
		case opened <- struct{}{}:
		default:
		}
	}
	n.lost = func(*link) {
		joinMu.Lock()
		mine := joined == j && !j.stop
		joinMu.Unlock()
		if mine && l.addr != nil {
			setv("join", "The host has gone")
			say("x lost") // the game takes the player back to the menu
		}
	}
	n.recv = func(_ *link, p []byte) {
		gmu.Lock()
		g := game
		gmu.Unlock()
		if g != nil {
			loc.WriteToUDP(p, g)
		}
	}
	j.m = newMeet(k.topic+"/"+me.Id, func(b []byte) {
		var m note
		if json.Unmarshal(unlock(k.aead, b), &m) != nil || m.Id != me.Id {
			return
		}
		gmu.Lock()
		defer gmu.Unlock()
		if m.E != "" {
			bad = m.E
			return
		}
		st := steamPeer(m.S, n)
		l.mu.Lock()
		l.cands = toAddrs(m.A)
		if st != nil {
			l.steam = st
		}
		steamBoth = st != nil
		l.mu.Unlock()
		if !found {
			found = true
			n.add(l)
			setv("join", "Found it. Connecting")
		}
	})
	joinMu.Lock()
	joined = j
	joinMu.Unlock()
	go func() {
		b := make([]byte, 65536)
		for {
			k, from, err := loc.ReadFromUDP(b)
			if err != nil {
				joinMu.Lock()
				gone := j.stop
				joinMu.Unlock()
				if gone {
					return
				}
				time.Sleep(2 * time.Millisecond)
				continue
			}
			gmu.Lock()
			game = from
			gmu.Unlock()
			n.send(l, 'd', b[:k], l.addr)
		}
	}()
	for t := 0; ; t++ {
		select {
		case <-n.stop:
			return
		case <-opened:
			setv("join", "")
			say("x connect 127.0.0.1:%d", loc.LocalAddr().(*net.UDPAddr).Port)
			j.m.close()
			return
		case <-time.After(500 * time.Millisecond):
		}
		gmu.Lock()
		e, f := bad, found
		gmu.Unlock()
		if e != "" {
			setv("join", "%s", e)
			joinDrop(j)
			return
		}
		if t%4 == 1 || t == 0 {
			me.A, me.S, me.T = n.addrs(), steamMe(), time.Now().Unix()
			b, _ := json.Marshal(me)
			j.m.publish(k.topic+"/h", lock(k.aead, b))
		}
		if t > 56 {
			if !j.m.ever {
				setv("join", "Couldn't reach the meeting place. Check your internet, or type the host's address")
			} else if !f {
				setv("join", "Nobody is hosting with that invite")
			} else if !steamBoth {
				setv("join", "One of your networks blocks direct connections. Start Steam on both computers, restart the game and try again")
			} else {
				setv("join", "Couldn't connect, not even through Steam. Try hosting from the other side")
			}
			joinDrop(j)
			return
		}
	}
}
func joinDrop(j *joinedT) {
	joinMu.Lock()
	if joined == j {
		joined = nil
	}
	if j.stop {
		joinMu.Unlock()
		return
	}
	j.stop = true
	joinMu.Unlock()
	j.m.close()
	j.n.close()
	j.loc.Close()
}
func joinStop() {
	joinMu.Lock()
	j := joined
	joinMu.Unlock()
	if j != nil {
		joinDrop(j)
		setv("join", "")
	}
}

func abs(a int64) int64 {
	if a < 0 {
		return -a
	}
	return a
}

var _ = fmt.Sprint
