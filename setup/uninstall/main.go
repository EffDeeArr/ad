// Uninstall.exe: removes Arberia Deathmatch (shortcuts, the "Installed apps" entry and the game folder).
// Saves live in the user's AppData, not the game folder, so they stay.
package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

const appName = "Arberia Deathmatch"
const uninstKey = `HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\ArberiaDeathmatch`

var pMessageBoxW = syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW")

func box(text string, flags uintptr) uintptr {
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString(appName + " Uninstall")
	r, _, _ := pMessageBoxW.Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), flags|0x10000)
	return r
}

func quiet(name string, args ...string) {
	c := exec.Command(name, args...)
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	c.Run()
}

func main() {
	self, err := os.Executable()
	if err != nil {
		return
	}
	dir := filepath.Dir(self)
	if _, err := os.Stat(filepath.Join(dir, "Arberia Deathmatch.exe")); err != nil {
		box("Arberia Deathmatch wasn't found next to this uninstaller, so nothing was removed.", 0x30)
		return
	}
	if box("Remove Arberia Deathmatch from this computer?\n\nYour saves and settings are kept.", 0x4|0x20) != 6 {
		return
	}
	quiet("taskkill", "/F", "/IM", "Arberia Deathmatch.exe")
	quiet("taskkill", "/F", "/IM", "arberia-helper.exe")
	for _, env := range []string{"APPDATA", "USERPROFILE"} {
		base := os.Getenv(env)
		if base == "" {
			continue
		}
		os.Remove(filepath.Join(base, "Microsoft", "Windows", "Start Menu", "Programs", appName+".lnk"))
		os.Remove(filepath.Join(base, "Desktop", appName+".lnk"))
		os.Remove(filepath.Join(base, "OneDrive", "Desktop", appName+".lnk"))
	}
	quiet("reg", "delete", uninstKey, "/f")
	quiet("reg", "delete", `HKCU\Software\Classes\arberia`, "/f")
	// everything but this exe now; the folder itself once this exe has closed
	ents, _ := os.ReadDir(dir)
	for _, e := range ents {
		if p := filepath.Join(dir, e.Name()); p != self {
			os.RemoveAll(p)
		}
	}
	c := exec.Command("cmd", "/c", "ping -n 3 127.0.0.1 >nul & rmdir /s /q \""+dir+"\"")
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	c.Dir = os.TempDir()
	c.Start()
	box("Arberia Deathmatch was removed from your computer.", 0x40)
}
