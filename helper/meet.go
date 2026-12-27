package main

// The smallest MQTT client that does the job: subscribe to one topic and publish to others, on several public brokers at once so one
// of them being down doesn't matter.

import (
	"bufio"
	"crypto/rand"
	"crypto/tls"
	"encoding/hex"
	"io"
	"net"
	"os"
	"strings"
	"sync"
	"time"
)

func brokers() []string {
	if s := os.Getenv("ARBERIA_BROKERS"); s != "" {
		return strings.Split(s, ",")
	}
	return []string{"tls://broker.hivemq.com:8883", "tls://broker.emqx.io:8883", "tls://test.mosquitto.org:8886"}
}

type meet struct {
	topic string
	got   func([]byte)
	mu    sync.Mutex
	con   map[string]net.Conn
	stop  chan struct{}
	ended bool
	ever  bool
}

func newMeet(topic string, got func([]byte)) *meet {
	m := &meet{topic: "arberia/" + topic, got: got, con: map[string]net.Conn{}, stop: make(chan struct{})}
	for _, b := range brokers() {
		go m.keep(b)
	}
	return m
}
func (m *meet) up() bool { m.mu.Lock(); defer m.mu.Unlock(); return len(m.con) > 0 }
func (m *meet) close() {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.ended {
		return
	}
	m.ended = true
	close(m.stop)
	for _, c := range m.con {
		c.Close()
	}
}
func str(s string) []byte { return append([]byte{byte(len(s) >> 8), byte(len(s))}, s...) }
func pkt(t byte, b []byte) []byte {
	o := []byte{t}
	for n := len(b); ; {
		c := byte(n & 127)
		n >>= 7
		if n > 0 {
			c |= 128
		}
		o = append(o, c)
		if n == 0 {
			break
		}
	}
	return append(o, b...)
}
func (m *meet) keep(b string) {
	wait := time.Second
	for {
		m.once(b)
		select {
		case <-m.stop:
			return
		case <-time.After(wait):
		}
		if wait < 30*time.Second {
			wait *= 2
		}
	}
}
func readPkt(r *bufio.Reader) (byte, []byte, error) {
	t, err := r.ReadByte()
	if err != nil {
		return 0, nil, err
	}
	n, s := 0, 0
	for {
		c, err := r.ReadByte()
		if err != nil {
			return 0, nil, err
		}
		n |= int(c&127) << s
		s += 7
		if c&128 == 0 {
			break
		}
		if s > 21 {
			return 0, nil, io.ErrUnexpectedEOF
		}
	}
	if n > 1<<16 {
		return 0, nil, io.ErrUnexpectedEOF
	}
	b := make([]byte, n)
	_, err = io.ReadFull(r, b)
	return t, b, err
}
func (m *meet) once(b string) {
	i := strings.Index(b, "://")
	if i < 0 {
		return
	}
	host := b[i+3:]
	var c net.Conn
	var err error
	d := &net.Dialer{Timeout: 8 * time.Second}
	if b[:i] == "tls" {
		c, err = tls.DialWithDialer(d, "tcp", host, nil)
	} else {
		c, err = d.Dial("tcp", host)
	}
	if err != nil {
		return
	}
	defer c.Close()
	id := make([]byte, 8)
	rand.Read(id)
	v := append(str("MQTT"), 4, 2, 0, 60)
	c.SetDeadline(time.Now().Add(10 * time.Second))
	c.Write(pkt(0x10, append(v, str("arb"+hex.EncodeToString(id))...)))
	r := bufio.NewReader(c)
	t, p, err := readPkt(r)
	if err != nil || t != 0x20 || len(p) < 2 || p[1] != 0 {
		return
	}
	c.Write(pkt(0x82, append(append([]byte{0, 1}, str(m.topic)...), 0)))
	if t, _, err = readPkt(r); err != nil || t != 0x90 {
		return
	}
	m.mu.Lock()
	if m.ended {
		m.mu.Unlock()
		return
	}
	m.con[b] = c
	m.ever = true
	m.mu.Unlock()
	defer func() { m.mu.Lock(); delete(m.con, b); m.mu.Unlock() }()
	go func() {
		for {
			select {
			case <-m.stop:
				return
			case <-time.After(25 * time.Second):
				if _, err := c.Write(pkt(0xC0, nil)); err != nil {
					return
				}
			}
		}
	}()
	for {
		c.SetDeadline(time.Now().Add(70 * time.Second))
		t, p, err := readPkt(r)
		if err != nil {
			return
		}
		if t&0xF0 == 0x30 && len(p) > 2 {
			n := int(p[0])<<8 | int(p[1])
			if t&6 != 0 {
				n += 2
			}
			if len(p) >= 2+n {
				m.got(p[2+n:])
			}
		}
	}
}
func (m *meet) publish(topic string, b []byte) {
	m.mu.Lock()
	cs := []net.Conn{}
	for _, c := range m.con {
		cs = append(cs, c)
	}
	m.mu.Unlock()
	for _, c := range cs {
		c.SetWriteDeadline(time.Now().Add(5 * time.Second))
		c.Write(pkt(0x30, append(str("arberia/"+topic), b...)))
	}
}
