package main

// Updates. A release on GitHub carries arberia-files.json: every file of the game for each system, its size, its checksum and where to
// download it. Only the files that changed come down. They are checked, put aside, and go in once the game has closed.

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"
)

const releases = "https://github.com/EffDeeArr/ad/releases/latest"

type upFile struct {
	Path string `json:"p"`
	Hash string `json:"h"`
	Size int64  `json:"s"`
	Url  string `json:"u"`
}
type upList struct {
	Version string              `json:"version"`
	Os      map[string][]upFile `json:"os"`
	Gone    []string            `json:"gone"`
}

var updMu sync.Mutex
var updList *upList
var updReady string // the folder with the new files, once they are all there

// where the game's files live: on a Mac the app's Contents folder, elsewhere next to this program
func gameDir() string {
	d := homeDir()
	if runtime.GOOS == "darwin" && filepath.Base(d) == "MacOS" {
		return filepath.Dir(d)
	}
	return d
}
func gameExe() string {
	switch runtime.GOOS {
	case "windows":
		return filepath.Join(gameDir(), "Arberia Deathmatch.exe")
	case "darwin":
		return filepath.Join(gameDir(), "MacOS", "arberia")
	}
	return filepath.Join(gameDir(), "arberia.x86_64")
}
func curVersion() string {
	for _, p := range []string{"version.txt", "Resources/version.txt"} {
		if b, err := os.ReadFile(filepath.Join(gameDir(), p)); err == nil {
			return strings.TrimSpace(string(b))
		}
	}
	return "0"
}
func newer(a, b string) bool {
	x, y := strings.Split(strings.TrimPrefix(a, "v"), "."), strings.Split(strings.TrimPrefix(b, "v"), ".")
	for i := 0; i < len(x) || i < len(y); i++ {
		p, q := 0, 0
		if i < len(x) {
			p, _ = strconv.Atoi(x[i])
		}
		if i < len(y) {
			q, _ = strconv.Atoi(y[i])
		}
		if p != q {
			return p > q
		}
	}
	return false
}
func okPath(p string) bool {
	return p != "" && !strings.Contains(p, "..") && !strings.ContainsAny(p, "\\:") && !strings.HasPrefix(p, "/")
}
func okUrl(s string) bool {
	if os.Getenv("ARBERIA_UPDATE_URL") != "" {
		return true
	}
	u, err := url.Parse(s)
	return err == nil && u.Scheme == "https" && u.Host == "github.com" && strings.HasPrefix(u.Path, "/EffDeeArr/ad/releases/download/")
}
func fetch(u string) (*http.Response, error) {
	q, err := http.NewRequest("GET", u, nil)
	if err != nil {
		return nil, err
	}
	q.Header.Set("User-Agent", "ArberiaDeathmatch")
	r, err := (&http.Client{Timeout: 45 * time.Minute}).Do(q)
	if err != nil {
		return nil, err
	}
	if r.StatusCode != 200 {
		r.Body.Close()
		return nil, fmt.Errorf("the server answered %d", r.StatusCode)
	}
	return r, nil
}
func updFetch() (*upList, error) {
	u := os.Getenv("ARBERIA_UPDATE_URL")
	if u == "" {
		u = releases + "/download/arberia-files.json"
	}
	r, err := fetch(u)
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	b, err := io.ReadAll(io.LimitReader(r.Body, 8<<20))
	if err != nil {
		return nil, err
	}
	var l upList
	if err := json.Unmarshal(b, &l); err != nil {
		return nil, err
	}
	return &l, nil
}
func updCheck() {
	if _, err := os.Stat(filepath.Join(gameDir(), "no-updates.txt")); err == nil {
		return
	}
	l, err := updFetch()
	if err != nil || len(l.Os[runtime.GOOS]) == 0 || !newer(l.Version, curVersion()) {
		return
	}
	updMu.Lock()
	updList = l
	updMu.Unlock()
	if b, err := os.ReadFile(filepath.Join(gameDir(), ".update", "failed.txt")); err == nil {
		setv("upderr", "Last time it couldn't be put in: %s", strings.TrimSpace(string(b)))
	}
	setv("update", "%s", l.Version)
}
func hashOf(p string) string {
	f, err := os.Open(p)
	if err != nil {
		return ""
	}
	defer f.Close()
	h := sha256.New()
	io.Copy(h, f)
	return hex.EncodeToString(h.Sum(nil))
}

var getting bool

func updGet() {
	updMu.Lock()
	l := updList
	if l == nil || getting {
		updMu.Unlock()
		return
	}
	getting = true
	updMu.Unlock()
	err := updGetAll(l)
	updMu.Lock()
	getting = false
	updMu.Unlock()
	if err != nil {
		setv("upderr", "%v", err)
		setv("updp", "")
	}
}
func updGetAll(l *upList) error {
	setv("upderr", "")
	setv("updp", "0")
	dir, tmp := gameDir(), filepath.Join(gameDir(), ".update")
	if err := os.MkdirAll(tmp, 0755); err != nil {
		return errors.New("The game's folder can't be written to")
	}
	var need []upFile
	var total, got int64
	for _, f := range l.Os[runtime.GOOS] {
		if !okPath(f.Path) || len(f.Hash) != 64 || !okUrl(f.Url) || f.Size < 0 || f.Size > 2<<30 {
			return errors.New("The update's list is damaged")
		}
		if hashOf(filepath.Join(dir, filepath.FromSlash(f.Path))) == f.Hash {
			continue
		}
		need = append(need, f)
		total += f.Size
	}
	last := -1
	for _, f := range need {
		p := filepath.Join(tmp, filepath.FromSlash(f.Path))
		if hashOf(p) == f.Hash {
			got += f.Size
			continue
		}
		os.MkdirAll(filepath.Dir(p), 0755)
		var err error
		for try := 0; try < 4; try++ {
			if try > 0 {
				time.Sleep(time.Duration(2*try) * time.Second)
			}
			if err = one(f, p, func(n int64) {
				if total > 0 {
					if q := int((got + n) * 100 / total); q != last {
						last = q
						setv("updp", "%d", q)
					}
				}
			}); err == nil {
				break
			}
		}
		if err != nil {
			return fmt.Errorf("The download failed: %v", err)
		}
		got += f.Size
	}
	b, _ := json.Marshal(map[string]any{"version": l.Version, "files": need, "gone": l.Gone})
	if err := os.WriteFile(filepath.Join(tmp, "ready.json"), b, 0644); err != nil {
		return err
	}
	updReady = tmp
	setv("updp", "100")
	say("x quit")
	return nil
}
func one(f upFile, p string, step func(int64)) error {
	r, err := fetch(f.Url)
	if err != nil {
		return err
	}
	defer r.Body.Close()
	w, err := os.Create(p)
	if err != nil {
		return err
	}
	h := sha256.New()
	b := make([]byte, 256<<10)
	var n int64
	for {
		k, e := r.Body.Read(b)
		if k > 0 {
			if _, err := w.Write(b[:k]); err != nil {
				w.Close()
				return err
			}
			h.Write(b[:k])
			n += int64(k)
			if n > f.Size {
				w.Close()
				return errors.New("a file is too long")
			}
			step(n)
		}
		if e == io.EOF {
			break
		}
		if e != nil {
			w.Close()
			return e
		}
	}
	if err := w.Close(); err != nil {
		return err
	}
	if n != f.Size || hex.EncodeToString(h.Sum(nil)) != f.Hash {
		os.Remove(p)
		return errors.New("a file arrived damaged")
	}
	return nil
}

// the game has closed: put the new files in and start it again
func updLaunch() {
	if err := apply(updReady, gameDir()); err != nil {
		os.WriteFile(filepath.Join(updReady, "failed.txt"), []byte(err.Error()), 0644)
	}
	start(gameExe())
}
func applyMain(a []string) {
	if len(a) > 1 {
		if err := apply(a[0], a[1]); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		if len(a) > 2 {
			start(a[2])
		}
	}
}
func start(exe string, args ...string) {
	c := exec.Command(exe, args...)
	c.Dir = filepath.Dir(exe)
	quiet(c)
	c.Start()
}
func apply(tmp, dir string) error {
	var r struct {
		Files []upFile `json:"files"`
		Gone  []string `json:"gone"`
	}
	b, err := os.ReadFile(filepath.Join(tmp, "ready.json"))
	if err != nil || json.Unmarshal(b, &r) != nil {
		return errors.New("nothing to put in")
	}
	for _, f := range r.Files { // everything there and whole before the first file moves
		if !okPath(f.Path) || hashOf(filepath.Join(tmp, filepath.FromSlash(f.Path))) != f.Hash {
			return errors.New("the update isn't complete")
		}
	}
	type moved struct{ src, dst, old string }
	var done []moved
	limit := time.Now().Add(30 * time.Second)
	mv := func(a, b string) (err error) { // the game may need a moment to let go of its files
		for {
			if err = os.Rename(a, b); err == nil || errors.Is(err, os.ErrNotExist) || time.Now().After(limit) {
				return
			}
			time.Sleep(200 * time.Millisecond)
		}
	}
	undo := func() {
		for i := len(done) - 1; i >= 0; i-- {
			os.Rename(done[i].dst, done[i].src) // kept, so it needn't come down again
			if done[i].old != "" {
				os.Rename(done[i].old, done[i].dst)
			}
		}
	}
	tag := ".old-" + strconv.FormatInt(time.Now().Unix(), 36)
	for _, f := range r.Files {
		dst := filepath.Join(dir, filepath.FromSlash(f.Path))
		os.MkdirAll(filepath.Dir(dst), 0755)
		old := ""
		mode := os.FileMode(0644)
		if st, err := os.Stat(dst); err == nil {
			mode = st.Mode().Perm()
			old = dst + tag
			if err := mv(dst, old); err != nil {
				undo()
				return err
			}
		}
		src := filepath.Join(tmp, filepath.FromSlash(f.Path))
		done = append(done, moved{src, dst, old})
		if err := mv(src, dst); err != nil {
			undo()
			return err
		}
		if x := filepath.Ext(dst); runtime.GOOS != "windows" && (x == "" || x == ".x86_64" || x == ".so" || x == ".dylib" || x == ".sh") {
			mode = 0755
		}
		os.Chmod(dst, mode)
	}
	for _, g := range r.Gone {
		if okPath(g) {
			os.Remove(filepath.Join(dir, filepath.FromSlash(g)))
		}
	}
	for _, d := range done {
		if d.old != "" {
			os.Remove(d.old)
		}
	}
	os.RemoveAll(filepath.Join(dir, ".update"))
	return nil
}

// what couldn't be deleted while it was still running
func sweepOld() {
	d := gameDir()
	filepath.Walk(d, func(p string, i os.FileInfo, err error) error {
		if err != nil {
			return nil
		}
		if rel, _ := filepath.Rel(d, p); i.IsDir() && strings.Count(rel, string(filepath.Separator)) > 2 {
			return filepath.SkipDir
		}
		if !i.IsDir() && strings.Contains(filepath.Base(p), ".old-") {
			os.Remove(p)
		}
		return nil
	})
}
