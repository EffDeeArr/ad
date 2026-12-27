//go:build !windows

package main

// A plain front end so the install can be tested on Linux/macOS (the real installer is the Windows setup window).
import (
	"fmt"
	"os"
	"sync/atomic"
)

func main() {
	dir := os.Getenv("ARBERIA_INSTALL_DIR")
	if dir == "" {
		dir = defaultDir()
	}
	var cancel atomic.Bool
	last := ""
	err := Install(dir, os.Getenv("ARBERIA_DESKTOP") != "0", os.Getenv("ARBERIA_STEAM") == "1", &cancel, func(s string, f float64, d string) {
		if s != last {
			fmt.Printf("[%3.0f%%] %s %s\n", f*100, s, d)
			last = s
		}
	})
	if err != nil {
		fmt.Println("ERROR:", err)
		os.Exit(1)
	}
	fmt.Println("installed to", dir, SteamResult)
}
