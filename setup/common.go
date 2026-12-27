package main

// Unpacking zips.

import (
	"archive/zip"
	"errors"
	"io"
	"os"
	"path/filepath"
	"strings"
	"sync/atomic"
)

var errCancelled = errors.New("cancelled")

// Progress reports one step: what is happening, how far the whole install is (0..1), and a detail line.
type Progress func(status string, frac float64, detail string)

/* ---------- zips ---------- */

func unzipTo(r *zip.Reader, dst string, cancel *atomic.Bool, step func(i, n int)) (int, error) {
	n := 0
	for i, f := range r.File {
		if cancel != nil && cancel.Load() {
			return n, errCancelled
		}
		name := filepath.FromSlash(f.Name)
		if name == "" || strings.Contains(name, "..") || filepath.IsAbs(name) {
			continue
		}
		p := filepath.Join(dst, name)
		if f.FileInfo().IsDir() || strings.HasSuffix(f.Name, "/") {
			os.MkdirAll(p, 0755)
			continue
		}
		os.MkdirAll(filepath.Dir(p), 0755)
		rc, err := f.Open()
		if err != nil {
			return n, err
		}
		w, err := os.OpenFile(p, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, f.Mode()|0644)
		if err != nil {
			rc.Close()
			return n, err
		}
		_, err = io.Copy(w, rc)
		rc.Close()
		w.Close()
		if err != nil {
			return n, err
		}
		n++
		if step != nil {
			step(i+1, len(r.File))
		}
	}
	return n, nil
}

