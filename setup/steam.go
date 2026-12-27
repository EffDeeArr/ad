package main

// "Add to Steam": puts the game in each Steam account's library as a non-Steam game (userdata/<id>/config/shortcuts.vdf),
// with library art (capsule, wide capsule, hero, logo) in config/grid. Steam only reads shortcuts.vdf when it starts and
// rewrites it when it exits, so if Steam is open it is closed first and started again afterwards.

import (
	"bytes"
	_ "embed"
	"encoding/binary"
	"errors"
	"fmt"
	"hash/crc32"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"time"
)

//go:embed art/steam_p.jpg
var steamPortrait []byte

//go:embed art/steam_c.jpg
var steamWide []byte

//go:embed art/steam_hero.jpg
var steamHero []byte

//go:embed art/steam_logo.png
var steamLogo []byte

/* ---------- binary VDF ---------- */

type vkv struct {
	k string
	t byte // 0 map, 1 string, 2 int32, 7 uint64
	s string
	n uint64
	m []vkv
}

func vdfParse(b []byte, i *int) ([]vkv, error) {
	var out []vkv
	cstr := func() (string, error) {
		j := bytes.IndexByte(b[*i:], 0)
		if j < 0 {
			return "", errors.New("bad vdf string")
		}
		s := string(b[*i : *i+j])
		*i += j + 1
		return s, nil
	}
	for *i < len(b) {
		t := b[*i]
		*i++
		if t == 8 {
			return out, nil
		}
		k, err := cstr()
		if err != nil {
			return nil, err
		}
		e := vkv{k: k, t: t}
		switch t {
		case 0:
			if e.m, err = vdfParse(b, i); err != nil {
				return nil, err
			}
		case 1:
			if e.s, err = cstr(); err != nil {
				return nil, err
			}
		case 2, 4, 6:
			if *i+4 > len(b) {
				return nil, errors.New("bad vdf int")
			}
			e.n = uint64(binary.LittleEndian.Uint32(b[*i:]))
			*i += 4
		case 3:
			*i += 4
		case 7, 10:
			if *i+8 > len(b) {
				return nil, errors.New("bad vdf int64")
			}
			e.n = binary.LittleEndian.Uint64(b[*i:])
			*i += 8
		default:
			return nil, fmt.Errorf("unknown vdf type %d", t)
		}
		out = append(out, e)
	}
	return out, nil
}

func vdfWrite(w *bytes.Buffer, m []vkv) {
	for _, e := range m {
		w.WriteByte(e.t)
		w.WriteString(e.k)
		w.WriteByte(0)
		switch e.t {
		case 0:
			vdfWrite(w, e.m)
			w.WriteByte(8)
		case 1:
			w.WriteString(e.s)
			w.WriteByte(0)
		case 2, 4, 6:
			binary.Write(w, binary.LittleEndian, uint32(e.n))
		case 3:
			w.Write([]byte{0, 0, 0, 0})
		case 7, 10:
			binary.Write(w, binary.LittleEndian, e.n)
		}
	}
}

func vget(m []vkv, k string) *vkv {
	for i := range m {
		if strings.EqualFold(m[i].k, k) {
			return &m[i]
		}
	}
	return nil
}

/* ---------- Steam ---------- */

func steamDir() string {
	if d := os.Getenv("ARBERIA_STEAM_DIR"); d != "" {
		return d
	}
	if runtime.GOOS == "darwin" {
		h, _ := os.UserHomeDir()
		d := filepath.Join(h, "Library", "Application Support", "Steam")
		if _, e := os.Stat(filepath.Join(d, "userdata")); e == nil {
			return d
		}
		return ""
	}
	if runtime.GOOS != "windows" {
		return ""
	}
	c := exec.Command("reg", "query", `HKCU\Software\Valve\Steam`, "/v", "SteamPath")
	hideCmd(c)
	if out, err := c.Output(); err == nil {
		for _, ln := range strings.Split(string(out), "\n") {
			if f := strings.SplitN(strings.TrimSpace(ln), "REG_SZ", 2); len(f) == 2 && strings.Contains(f[0], "SteamPath") {
				d := filepath.Clean(strings.TrimSpace(f[1]))
				if _, e := os.Stat(filepath.Join(d, "userdata")); e == nil {
					return d
				}
			}
		}
	}
	for _, d := range []string{os.Getenv("ProgramFiles(x86)") + `\Steam`, os.Getenv("ProgramFiles") + `\Steam`} {
		if _, e := os.Stat(filepath.Join(d, "userdata")); e == nil {
			return d
		}
	}
	return ""
}

func steamUsers(sd string) []string {
	var us []string
	ents, _ := os.ReadDir(filepath.Join(sd, "userdata"))
	for _, e := range ents {
		if n, err := strconv.ParseUint(e.Name(), 10, 32); err == nil && n > 0 && e.IsDir() {
			us = append(us, filepath.Join(sd, "userdata", e.Name()))
		}
	}
	return us
}

// SteamFound says whether the "Add to Steam" option makes sense on this computer.
func SteamFound() bool { sd := steamDir(); return sd != "" && len(steamUsers(sd)) > 0 }

func SteamRunning() bool {
	if runtime.GOOS == "darwin" {
		return exec.Command("pgrep", "-x", "steam_osx").Run() == nil
	}
	if runtime.GOOS != "windows" {
		return false
	}
	c := exec.Command("tasklist", "/FI", "IMAGENAME eq steam.exe", "/NH")
	hideCmd(c)
	out, _ := c.Output()
	return strings.Contains(strings.ToLower(string(out)), "steam.exe")
}

func steamStop(sd string) {
	if runtime.GOOS == "darwin" {
		exec.Command("osascript", "-e", `quit app "Steam"`).Run()
		for t := 0; t < 60 && SteamRunning(); t++ {
			time.Sleep(500 * time.Millisecond)
		}
		if SteamRunning() {
			exec.Command("pkill", "-x", "steam_osx").Run()
			time.Sleep(time.Second)
		}
		return
	}
	c := exec.Command(filepath.Join(sd, "steam.exe"), "-shutdown")
	hideCmd(c)
	c.Start()
	for t := 0; t < 60 && SteamRunning(); t++ { // up to 30 s for a clean exit
		time.Sleep(500 * time.Millisecond)
	}
	if SteamRunning() {
		k := exec.Command("taskkill", "/IM", "steam.exe", "/F")
		hideCmd(k)
		k.Run()
		time.Sleep(time.Second)
	}
}

func steamStart(sd string) {
	if runtime.GOOS == "darwin" {
		exec.Command("open", "-g", "-a", "Steam").Start()
		return
	}
	c := exec.Command(filepath.Join(sd, "steam.exe"))
	c.Dir = sd
	c.Start()
}

// steamAdd adds (or refreshes) the game in every Steam account on this computer.
func steamAdd(dir string) error {
	sd := steamDir()
	if sd == "" {
		return errors.New("Steam wasn't found")
	}
	users := steamUsers(sd)
	if len(users) == 0 {
		return errors.New("no Steam accounts were found")
	}
	restart := SteamRunning()
	if restart {
		steamStop(sd)
	}
	exe := `"` + gameExe(dir) + `"`
	start := `"` + filepath.Dir(gameExe(dir)) + string(filepath.Separator) + `"`
	var firstErr error
	for _, u := range users {
		if err := steamAddUser(u, exe, start, dir); err != nil && firstErr == nil {
			firstErr = err
		}
	}
	if restart {
		steamStart(sd)
	}
	return firstErr
}

func steamAddUser(u, exe, start, dir string) error {
	cfg := filepath.Join(u, "config")
	os.MkdirAll(filepath.Join(cfg, "grid"), 0755)
	p := filepath.Join(cfg, "shortcuts.vdf")
	var root []vkv
	if b, err := os.ReadFile(p); err == nil && len(b) > 0 {
		i := 0
		r, err := vdfParse(b, &i)
		if err != nil {
			return fmt.Errorf("couldn't read %s: %v", p, err)
		}
		root = r
		os.WriteFile(p+".bak", b, 0644)
	}
	sc := vget(root, "shortcuts")
	if sc == nil {
		root = append(root, vkv{k: "shortcuts", t: 0})
		sc = &root[len(root)-1]
	}
	// same exe already there (an earlier install): update it in place and keep its id, so play time and art stay
	var ent *vkv
	for i := range sc.m {
		if e := vget(sc.m[i].m, "exe"); e != nil && strings.EqualFold(e.s, exe) {
			ent = &sc.m[i]
		}
	}
	id := uint64(crc32.ChecksumIEEE([]byte(exe+appName)) | 0x80000000)
	if ent == nil {
		sc.m = append(sc.m, vkv{k: strconv.Itoa(len(sc.m)), t: 0, m: []vkv{
			{k: "appid", t: 2, n: id},
			{k: "AppName", t: 1, s: appName},
			{k: "Exe", t: 1, s: exe},
			{k: "StartDir", t: 1, s: start},
			{k: "icon", t: 1, s: gameIcon(dir)},
			{k: "ShortcutPath", t: 1},
			{k: "LaunchOptions", t: 1, s: "--steam"},
			{k: "IsHidden", t: 2},
			{k: "AllowDesktopConfig", t: 2, n: 1},
			{k: "AllowOverlay", t: 2, n: 1},
			{k: "OpenVR", t: 2},
			{k: "Devkit", t: 2},
			{k: "DevkitGameID", t: 1},
			{k: "DevkitOverrideAppID", t: 2},
			{k: "LastPlayTime", t: 2},
			{k: "FlatpakAppID", t: 1},
			{k: "tags", t: 0},
		}})
	} else {
		if a := vget(ent.m, "appid"); a != nil && a.n != 0 {
			id = a.n
		} else {
			ent.m = append([]vkv{{k: "appid", t: 2, n: id}}, ent.m...)
		}
		for k, v := range map[string]string{"AppName": appName, "StartDir": start, "icon": gameIcon(dir)} {
			if e := vget(ent.m, k); e != nil {
				e.s = v
			}
		}
		// --steam makes sure the game turns its Steam side on (invites, the overlay) even if Steam's own markers are missing
		if e := vget(ent.m, "LaunchOptions"); e != nil {
			if !strings.Contains(e.s, "--steam") {
				e.s = strings.TrimSpace(e.s + " --steam")
			}
		} else {
			ent.m = append(ent.m, vkv{k: "LaunchOptions", t: 1, s: "--steam"})
		}
	}
	var w bytes.Buffer
	vdfWrite(&w, root)
	w.WriteByte(8)
	if err := os.WriteFile(p, w.Bytes(), 0644); err != nil {
		return err
	}
	g := filepath.Join(cfg, "grid")
	n := strconv.FormatUint(id&0xFFFFFFFF, 10)
	for _, ext := range []string{".png", ".jpg"} { // our art replaces any older copy in the other format
		for _, s := range []string{"p", "", "_hero", "_logo"} {
			os.Remove(filepath.Join(g, n+s+ext))
		}
	}
	os.WriteFile(filepath.Join(g, n+"p.jpg"), steamPortrait, 0644)
	os.WriteFile(filepath.Join(g, n+".jpg"), steamWide, 0644)
	os.WriteFile(filepath.Join(g, n+"_hero.jpg"), steamHero, 0644)
	os.WriteFile(filepath.Join(g, n+"_logo.png"), steamLogo, 0644)
	return nil
}
