package main

import (
	"os"
	"os/exec"
	"strings"
)

// makes arberia:// links open the game
func linkReg() {
	e, err := os.Executable()
	if err != nil {
		return
	}
	want := `"` + e + `" --link "%1"`
	run := func(a ...string) string { c := exec.Command("reg", a...); hidden(c); o, _ := c.Output(); return string(o) }
	k := `HKCU\Software\Classes\arberia`
	if strings.Contains(run("query", k+`\shell\open\command`, "/ve"), want) {
		return
	}
	run("add", k, "/ve", "/d", "Arberia Deathmatch invite", "/f")
	run("add", k, "/v", "URL Protocol", "/d", "", "/f")
	run("add", k+`\shell\open\command`, "/ve", "/d", want, "/f")
}
