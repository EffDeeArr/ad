package main

// Steam invites. Valve's library can't be part of the game (its licence and the GPL don't mix), so a separate little program,
// arberia-steam, talks to Steam, and only if it's there and Steam is running. It passes the invite code along; the players then connect
// the same way as with a link.

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
)

var stMu sync.Mutex
var stIn io.WriteCloser
var stOk bool
var stCode string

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
		for s.Scan() {
			f := strings.Fields(s.Text())
			if len(f) < 1 {
				continue
			}
			switch f[0] {
			case "ok":
				stMu.Lock()
				stOk = true
				code := stCode
				stMu.Unlock()
				setv("steam", "1")
				if code != "" {
					steamCode(code)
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
