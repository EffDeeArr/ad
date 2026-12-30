package main

// Steam invites. Valve's library can't be part of the game (its licence and the GPL don't mix), so a separate little program,
// arberia-steam, talks to Steam, and only if it's there and Steam is running. It passes the invite code along, and it carries the
// players' (sealed) packets through Steam's relays when their networks can't reach each other directly.

import (
	"bufio"
	"encoding/base64"
	"encoding/binary"
	"fmt"
	"io"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"sync"
)

var stMu sync.Mutex
var stIn io.WriteCloser
var stOk bool
var stCode string
var stMe uint64                 // our own Steam id, once Steam can carry packets
var stTo = map[uint64]*node{}   // whose packets go where
var stPart = map[uint64]*part{} // the first half of a packet that came in two

type part struct {
	n byte
	b []byte
}

// a Steam user looks like an address to the rest of the helper: an address nobody can have, with their id in it
func steamAddr(id uint64) *net.UDPAddr {
	ip := make(net.IP, 16)
	copy(ip, []byte{0xfd, 0xa5, 0x57, 0xea, 0x4d, 0, 0, 0})
	binary.BigEndian.PutUint64(ip[8:], id)
	return &net.UDPAddr{IP: ip, Port: 1}
}
func steamOf(a *net.UDPAddr) uint64 {
	if a == nil || a.Port != 1 || len(a.IP) != 16 || a.IP[0] != 0xfd || a.IP[1] != 0xa5 || a.IP[2] != 0x57 || a.IP[3] != 0xea {
		return 0
	}
	return binary.BigEndian.Uint64(a.IP[8:])
}
func steamMe() string {
	stMu.Lock()
	defer stMu.Unlock()
	if !stOk || stMe == 0 {
		return ""
	}
	return strconv.FormatUint(stMe, 10)
}

// lets somebody the invite code has let in send to us; gives their address, or nil without Steam
func steamPeer(s string, n *node) *net.UDPAddr {
	id, err := strconv.ParseUint(s, 10, 64)
	if err != nil || id>>52 != 0x011 {
		return nil // not a person's Steam id
	}
	stMu.Lock()
	ok := stOk && stMe != 0 && id != stMe && stIn != nil
	if ok {
		stTo[id] = n
	}
	stMu.Unlock()
	if !ok {
		return nil
	}
	steamLine("peer " + strconv.FormatUint(id, 10))
	return steamAddr(id)
}
func steamForget(n *node) {
	stMu.Lock()
	gone := []uint64{}
	for id, m := range stTo {
		if m == n {
			delete(stTo, id)
			delete(stPart, id)
			gone = append(gone, id)
		}
	}
	stMu.Unlock()
	for _, id := range gone {
		steamLine("bye " + strconv.FormatUint(id, 10))
	}
}

var stSeq byte

// Steam takes at most 1200 bytes at once and the game's packets can be a little longer, so those go in two halves
func steamSend(id uint64, b []byte) {
	stMu.Lock()
	defer stMu.Unlock()
	if stIn == nil || !stOk {
		return
	}
	put := func(head byte, p []byte) {
		q := make([]byte, 2+len(p))
		q[0], q[1] = head, stSeq
		copy(q[2:], p)
		fmt.Fprintf(stIn, "p %d %s\n", id, base64.StdEncoding.EncodeToString(q))
	}
	stSeq++
	if len(b) <= 1150 {
		put(0, b)
	} else if len(b) <= 2300 {
		put(1, b[:1150])
		put(2, b[1150:])
	}
}
func steamGot(ids, s string) {
	id, e1 := strconv.ParseUint(ids, 10, 64)
	b, e2 := base64.StdEncoding.DecodeString(s)
	if e1 != nil || e2 != nil || len(b) < 3 {
		return
	}
	stMu.Lock()
	n := stTo[id]
	p := b[2:]
	switch b[0] {
	case 0:
	case 1:
		stPart[id] = &part{b[1], p}
		n = nil
	case 2:
		h := stPart[id]
		delete(stPart, id)
		if h == nil || h.n != b[1] {
			n = nil
		} else {
			p = append(h.b, p...)
		}
	default:
		n = nil
	}
	stMu.Unlock()
	if n != nil {
		n.got(p, steamAddr(id))
	}
}

func steamStart() {
	n := "arberia-steam"
	if runtime.GOOS == "windows" {
		n += ".exe"
	}
	p := filepath.Join(homeDir(), "steam", n)
	if _, err := os.Stat(p); err != nil {
		return
	}
	c := exec.Command(p)
	c.Dir = filepath.Dir(p)
	hidden(c)
	in, e1 := c.StdinPipe()
	out, e2 := c.StdoutPipe()
	if e1 != nil || e2 != nil || c.Start() != nil {
		return
	}
	stMu.Lock()
	stIn = in
	stMu.Unlock()
	go func() {
		fr := 0
		s := bufio.NewScanner(out)
		s.Buffer(make([]byte, 65536), 65536)
		for s.Scan() {
			f := strings.Fields(s.Text())
			if len(f) < 1 {
				continue
			}
			switch f[0] {
			case "ok":
				stMu.Lock()
				stOk = true
				stMe = 0
				if len(f) > 1 {
					stMe, _ = strconv.ParseUint(f[1], 10, 64)
				}
				code := stCode
				stMu.Unlock()
				setv("steam", "1")
				if code != "" {
					steamCode(code)
				}
			case "p":
				if len(f) == 3 {
					steamGot(f[1], f[2])
				}
			case "friend": // friend <id> <name>: the ones who are online, first those not away
				if p := strings.SplitN(s.Text(), " ", 3); len(p) == 3 && fr < 10 {
					setv(fmt.Sprintf("fr%d", fr), "%s %s", p[1], p[2])
					fr++
				}
			case "friends":
				setv("frn", "%d", fr)
				fr = 0
			case "join":
				if len(f) > 1 {
					if code, ok := cleanCode(f[len(f)-1]); ok {
						say("x join %s", code)
					}
				}
			}
		}
		c.Wait()
		stMu.Lock()
		stOk, stIn = false, nil
		stMu.Unlock()
		setv("steam", "0")
	}()
}
func steamLine(s string) {
	stMu.Lock()
	defer stMu.Unlock()
	if stIn != nil && stOk {
		fmt.Fprintln(stIn, s)
	}
}
func steamCode(c string) {
	stMu.Lock()
	stCode = c
	stMu.Unlock()
	if c == "" {
		c = "-"
	}
	steamLine("code " + c)
}
func steamInvite(to string) {
	if to == "" {
		steamLine("friends")
	} else {
		steamLine("invite " + to)
	}
}
func steamStop() {
	stMu.Lock()
	if stIn != nil {
		stIn.Close()
		stIn = nil
	}
	stMu.Unlock()
}
