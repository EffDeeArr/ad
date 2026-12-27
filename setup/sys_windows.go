//go:build windows

package main

import (
	"os/exec"
	"syscall"
)

// helper programs (powershell, reg) run without flashing a console window
func hideCmd(c *exec.Cmd) { c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000} }
