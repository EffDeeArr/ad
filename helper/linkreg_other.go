//go:build !windows

package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
)

// makes arberia:// links open the game (on a Mac the app says so itself)
func linkReg() {
	if runtime.GOOS != "linux" {
		return
	}
	e, err := os.Executable()
	if err != nil {
		return
	}
	d := os.Getenv("XDG_DATA_HOME")
	if d == "" {
		h, err := os.UserHomeDir()
		if err != nil {
			return
		}
		d = filepath.Join(h, ".local", "share")
	}
	p := filepath.Join(d, "applications", "arberia-link.desktop")
	s := "[Desktop Entry]\nType=Application\nName=Arberia Deathmatch invite\nNoDisplay=true\nExec=\"" + e + "\" --link %u\nMimeType=x-scheme-handler/arberia;\n"
	if b, _ := os.ReadFile(p); string(b) == s {
		return
	}
	os.MkdirAll(filepath.Dir(p), 0755)
	if os.WriteFile(p, []byte(s), 0644) == nil {
		exec.Command("xdg-mime", "default", "arberia-link.desktop", "x-scheme-handler/arberia").Run()
	}
}
