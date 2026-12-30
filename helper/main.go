// Arberia Deathmatch's helper: a small program the game starts beside itself. It finds players behind routers for co-op and versus,
// opens invite links, looks for updates and installs them. The game talks to it with lines of text on its standard input and output.
//
//	game -> helper            helper -> game
//	host <port>               v <name> <value>      a setting the game shows (it lands in hlp_<name>)
//	unhost                    x connect <address>   connect there
//	join <code or link>       x join <code>         somebody clicked an invite link
//	leave                     x quit                close, an update is ready to go in
//	check, update, later      x say <text>
//	steam                     (Steam friends who are online)
//	steam <id>                (sends that friend the invite)
package main

import (
	"bufio"
	"fmt"
	"net"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"sync"
	"syscall"
	"time"
)

var outMu sync.Mutex

func say(f string, a ...any) {
	outMu.Lock()
	defer outMu.Unlock()
	s := strings.Map(func(r rune) rune {
		if r == '\n' || r == '\r' || r == '"' || r == ';' {
			return ' '
		}
		return r
	}, fmt.Sprintf(f, a...))
	fmt.Println(s)
}
func setv(name, f string, a ...any) { say("v %s %s", name, fmt.Sprintf(f, a...)) }

func homeDir() string { // where the game is
	e, err := os.Executable()
	if err != nil {
		return "."
	}
	if r, err := filepath.EvalSymlinks(e); err == nil {
		e = r
	}
	return filepath.Dir(e)
}

const linkPort = 27959

// links: a second copy of the game that was started by a link hands it to the one that is running, and closes
func linkListen() {
	c, err := net.ListenUDP("udp4", &net.UDPAddr{IP: net.IPv4(127, 0, 0, 1), Port: linkPort})
	if err != nil {
		return
	}
	b := make([]byte, 300)
	for {
		n, from, err := c.ReadFromUDP(b)
		if err != nil {
			return
		}
		s := string(b[:n])
		if strings.HasPrefix(s, "arberia join ") {
			if code, ok := cleanCode(s[13:]); ok {
				c.WriteToUDP([]byte("ok"), from)
				say("x join %s", code)
			}
		}
	}
}

func main() {
	if len(os.Args) > 1 {
		switch os.Args[1] {
		case "--apply": // helper --apply <folder with the new files> <game folder> <program to start>
			applyMain(os.Args[2:])
			return
		case "--link": // helper --link arberia://join/CODE
			if len(os.Args) > 2 {
				linkMain(os.Args[2])
			}
			return
		case "--version":
			fmt.Println(curVersion())
			return
		}
	}
	sweepOld()
	go linkReg()
	go linkListen()
	steamStart()
	setv("ready", "1")
	signal.Ignore(syscall.SIGPIPE) // a game that crashes takes the pipe with it: still tell everyone
	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		f := strings.Fields(in.Text())
		if len(f) == 0 {
			continue
		}
		arg := ""
		if len(f) > 1 {
			arg = f[1]
		}
		switch f[0] {
		case "host":
			go hostStart(arg)
		case "unhost":
			hostStop()
		case "join":
			go joinStart(arg)
		case "leave":
			joinStop()
		case "check":
			go updCheck()
		case "update":
			go updGet()
		case "steam":
			steamInvite(arg)
		case "quit":
			hostStop()
			joinStop()
			steamStop()
			return
		}
	}
	// the game has closed
	hostStop()
	joinStop()
	steamStop()
	if updReady != "" {
		updLaunch()
	}
	time.Sleep(50 * time.Millisecond)
}

// an invite link was clicked: hand it to the game that is running, or start one
func linkMain(uri string) {
	code, ok := cleanCode(strings.TrimRight(uri, "/"))
	if !ok {
		start(gameExe())
		return
	}
	if c, err := net.DialUDP("udp4", nil, &net.UDPAddr{IP: net.IPv4(127, 0, 0, 1), Port: linkPort}); err == nil {
		b := make([]byte, 8)
		for i := 0; i < 3; i++ {
			c.Write([]byte("arberia join " + code))
			c.SetReadDeadline(time.Now().Add(250 * time.Millisecond))
			if n, err := c.Read(b); err == nil && string(b[:n]) == "ok" {
				return
			}
			time.Sleep(50 * time.Millisecond)
		}
	}
	start(gameExe(), "+net_join", code)
}
