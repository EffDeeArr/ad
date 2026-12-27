package main

// The install itself, shared by the Windows setup window (gui_windows.go) and a plain command-line front end used only for testing on
// other systems (main_other.go). The whole game is a zip stuck to the end of the .exe (publish.js puts it there). It installs per user (no admin)
// to %LOCALAPPDATA%\Programs\Arberia Deathmatch, over the older game if that is there: its program files go, saves and settings stay.

import (
	"archive/zip"
	_ "embed"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync/atomic"
)

//go:embed payload/uninstall.exe
var uninstallExe []byte

//go:embed payload/icon.ico
var iconIco []byte


const exeName = "Arberia Deathmatch.exe"

// what Steam's shortcut starts, and its icon
func gameExe(dir string) string  { return filepath.Join(dir, exeName) }
func gameIcon(dir string) string { return filepath.Join(dir, appName+".ico") }
const appName = "Arberia Deathmatch"
const uninstKey = `HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\ArberiaDeathmatch`


// the game: a zip at the end of this very file
func gameZip() (*zip.ReadCloser, error) {
	self, err := os.Executable()
	if err != nil {
		return nil, err
	}
	return zip.OpenReader(self)
}
func gameVersion() string {
	if r, err := gameZip(); err == nil {
		defer r.Close()
		for _, f := range r.File {
			if f.Name == "version.txt" {
				if c, err := f.Open(); err == nil {
					defer c.Close()
					b, _ := io.ReadAll(io.LimitReader(c, 100))
					return strings.TrimSpace(string(b))
				}
			}
		}
	}
	return "?"
}
func gameSize() (mb int64) {
	if r, err := gameZip(); err == nil {
		defer r.Close()
		for _, f := range r.File {
			mb += int64(f.UncompressedSize64)
		}
	}
	return mb / 1000000
}

func defaultDir() string {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		h, _ := os.UserHomeDir()
		base = filepath.Join(h, ".local", "share")
	}
	return filepath.Join(base, "Programs", appName)
}

func alreadyInstalled(dir string) bool {
	for _, p := range []string{"version.txt", "resources/app/package.json"} {
		if _, err := os.Stat(filepath.Join(dir, filepath.FromSlash(p))); err == nil {
			return true
		}
	}
	return false
}


/* ---------- Windows bits ---------- */

func run(name string, args ...string) error {
	c := exec.Command(name, args...)
	hideCmd(c)
	out, err := c.CombinedOutput()
	if err != nil {
		return fmt.Errorf("%v: %s", err, strings.TrimSpace(string(out)))
	}
	return nil
}

func psq(s string) string { return "'" + strings.ReplaceAll(s, "'", "''") + "'" }

func shortcuts(dir string, desktop bool) error {
	if runtime.GOOS != "windows" {
		return nil
	}
	exe := filepath.Join(dir, exeName)
	ico := filepath.Join(dir, appName+".ico")
	mk := func(folder string) string {
		return "$p=Join-Path ([Environment]::GetFolderPath('" + folder + "')) 'Arberia Deathmatch.lnk';$s=(New-Object -ComObject WScript.Shell).CreateShortcut($p);" +
			"$s.TargetPath=" + psq(exe) + ";$s.WorkingDirectory=" + psq(dir) + ";$s.IconLocation=" + psq(ico) + ";$s.Description='Arberia Deathmatch';$s.Save();"
	}
	script := mk("Programs")
	if desktop {
		script = mk("Desktop") + script
	} else { // a Desktop shortcut from an earlier install goes, so the answer sticks
		script = "Remove-Item -LiteralPath (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Arberia Deathmatch.lnk') -ErrorAction SilentlyContinue;" + script
	}
	return run("powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script)
}

func register(dir string) {
	if runtime.GOOS != "windows" {
		return
	}
	set := func(name, typ, val string) { run("reg", "add", uninstKey, "/v", name, "/t", typ, "/d", val, "/f") }
	set("DisplayName", "REG_SZ", appName)
	set("DisplayVersion", "REG_SZ", gameVersion())
	set("Publisher", "REG_SZ", "EffDeeArr")
	set("InstallLocation", "REG_SZ", dir)
	set("DisplayIcon", "REG_SZ", filepath.Join(dir, appName+".ico"))
	set("UninstallString", "REG_SZ", "\""+filepath.Join(dir, "Uninstall.exe")+"\"")
	set("URLInfoAbout", "REG_SZ", "https://github.com/EffDeeArr/ad")
	set("EstimatedSize", "REG_DWORD", fmt.Sprint(gameSize()*1000))
	set("NoModify", "REG_DWORD", "1")
	set("NoRepair", "REG_DWORD", "1")
}

/* ---------- the install ---------- */

// SteamResult says how "Add to Steam" went ("" if it wasn't asked for).
var SteamResult string

// the older game's program files, which this one doesn't use. profile.txt and anything of the player's own stays
func dropOld(dir string) {
	if _, err := os.Stat(filepath.Join(dir, "resources", "app", "package.json")); err != nil {
		return
	}
	for _, n := range []string{"resources", "locales", "*.pak", "icudtl.dat", "snapshot_blob.bin", "v8_context_snapshot.bin", "ffmpeg.dll", "libEGL.dll", "libGLESv2.dll", "vk_swiftshader.dll", "vk_swiftshader_icd.json", "vulkan-1.dll", "d3dcompiler_47.dll", "dxcompiler.dll", "dxil.dll", "LICENSE.electron.txt", "LICENSES.chromium.html", "version", "steam_api64.dll", "Updater.exe"} {
		m, _ := filepath.Glob(filepath.Join(dir, n))
		for _, p := range m {
			os.RemoveAll(p)
		}
	}
}

func Install(dir string, desktop, steam bool, cancel *atomic.Bool, prog Progress) (err error) {
	fresh := !alreadyInstalled(dir)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("Setup can't create the folder %s.\n\n%v", dir, err)
	}
	defer func() { // a cancelled or failed first install leaves nothing behind
		if err != nil && fresh {
			os.RemoveAll(dir)
		}
	}()
	gz, e := gameZip()
	if e != nil {
		return fmt.Errorf("This installer is damaged. Please download it again.\n\n%v", e)
	}
	defer gz.Close()
	gr := &gz.Reader
	exe := filepath.Join(dir, exeName)
	if e := os.Remove(exe); e != nil && !os.IsNotExist(e) {
		return fmt.Errorf("Arberia Deathmatch is running. Close it and try again.")
	}
	if _, e = unzipTo(gr, dir, cancel, func(i, n int) {
		prog("Installing Arberia Deathmatch "+gameVersion()+"...", .97*float64(i)/float64(n), fmt.Sprintf("%d of %d files", i, n))
	}); e != nil {
		if e == errCancelled {
			return e
		}
		return fmt.Errorf("Setup couldn't write to %s. If the game is running, close it and try again.\n\n%v", dir, e)
	}
	dropOld(dir)
	os.WriteFile(filepath.Join(dir, appName+".ico"), iconIco, 0644)
	os.WriteFile(filepath.Join(dir, "Uninstall.exe"), uninstallExe, 0755)
	os.Remove(filepath.Join(dir, "Uninstall Arberia Deathmatch.cmd"))
	prog("Creating shortcuts...", .98, "")
	shortcuts(dir, desktop)
	register(dir)
	if steam {
		d := ""
		if SteamRunning() {
			d = "Steam will close and reopen"
		}
		prog("Adding Arberia Deathmatch to Steam...", .99, d)
		if e := steamAdd(dir); e != nil {
			SteamResult = "Setup couldn't add it to Steam, but you can add it there with Games > Add a Non-Steam Game."
		} else {
			SteamResult = "It's also in your Steam library."
		}
	}
	prog("Done.", 1, "")
	return nil
}

// Launch starts the installed game.
func Launch(dir string) {
	c := exec.Command(filepath.Join(dir, exeName))
	c.Dir = dir
	c.Start()
}

