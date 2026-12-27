//go:build windows

package main

// The setup window: a classic four-page wizard (Welcome, Install location, Installing, Finished) drawn with plain Win32 calls
// (no extra libraries), themed with the game's art. The exe's manifest (rsrc_windows_amd64.syso, from installer.rc) turns on
// modern Windows controls and sharp text on high-DPI screens.

import (
	"bytes"
	_ "embed"
	"fmt"
	"image"
	"image/draw"
	"image/png"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"syscall"
	"unsafe"
)

//go:embed art/banner.png
var bannerPNG []byte

//go:embed art/header.png
var headerPNG []byte

var (
	user32   = syscall.NewLazyDLL("user32.dll")
	gdi32    = syscall.NewLazyDLL("gdi32.dll")
	kernel32 = syscall.NewLazyDLL("kernel32.dll")
	shell32  = syscall.NewLazyDLL("shell32.dll")
	ole32    = syscall.NewLazyDLL("ole32.dll")
	comctl32 = syscall.NewLazyDLL("comctl32.dll")

	pRegisterClassExW    = user32.NewProc("RegisterClassExW")
	pCreateWindowExW     = user32.NewProc("CreateWindowExW")
	pDefWindowProcW      = user32.NewProc("DefWindowProcW")
	pGetMessageW         = user32.NewProc("GetMessageW")
	pIsDialogMessageW    = user32.NewProc("IsDialogMessageW")
	pTranslateMessage    = user32.NewProc("TranslateMessage")
	pDispatchMessageW    = user32.NewProc("DispatchMessageW")
	pPostQuitMessage     = user32.NewProc("PostQuitMessage")
	pPostMessageW        = user32.NewProc("PostMessageW")
	pSendMessageW        = user32.NewProc("SendMessageW")
	pShowWindow          = user32.NewProc("ShowWindow")
	pUpdateWindow        = user32.NewProc("UpdateWindow")
	pDestroyWindow       = user32.NewProc("DestroyWindow")
	pSetWindowTextW      = user32.NewProc("SetWindowTextW")
	pGetWindowTextW      = user32.NewProc("GetWindowTextW")
	pGetWindowTextLenW   = user32.NewProc("GetWindowTextLengthW")
	pEnableWindow        = user32.NewProc("EnableWindow")
	pMessageBoxW         = user32.NewProc("MessageBoxW")
	pLoadCursorW         = user32.NewProc("LoadCursorW")
	pLoadImageW          = user32.NewProc("LoadImageW")
	pInvalidateRect      = user32.NewProc("InvalidateRect")
	pBeginPaint          = user32.NewProc("BeginPaint")
	pEndPaint            = user32.NewProc("EndPaint")
	pGetClientRect       = user32.NewProc("GetClientRect")
	pFillRect            = user32.NewProc("FillRect")
	pDrawTextW           = user32.NewProc("DrawTextW")
	pGetDC               = user32.NewProc("GetDC")
	pReleaseDC           = user32.NewProc("ReleaseDC")
	pGetSystemMetrics    = user32.NewProc("GetSystemMetrics")
	pAdjustWindowRectEx  = user32.NewProc("AdjustWindowRectEx")
	pSetFocus            = user32.NewProc("SetFocus")
	pSetForegroundWindow = user32.NewProc("SetForegroundWindow")

	pCreateFontW          = gdi32.NewProc("CreateFontW")
	pSelectObject         = gdi32.NewProc("SelectObject")
	pDeleteObject         = gdi32.NewProc("DeleteObject")
	pDeleteDC             = gdi32.NewProc("DeleteDC")
	pSetBkMode            = gdi32.NewProc("SetBkMode")
	pSetBkColor           = gdi32.NewProc("SetBkColor")
	pSetTextColor         = gdi32.NewProc("SetTextColor")
	pCreateSolidBrush     = gdi32.NewProc("CreateSolidBrush")
	pCreateCompatibleDC   = gdi32.NewProc("CreateCompatibleDC")
	pCreateCompatibleBmp  = gdi32.NewProc("CreateCompatibleBitmap")
	pCreateDIBSection     = gdi32.NewProc("CreateDIBSection")
	pBitBlt               = gdi32.NewProc("BitBlt")
	pStretchBlt           = gdi32.NewProc("StretchBlt")
	pSetStretchBltMode    = gdi32.NewProc("SetStretchBltMode")
	pSetBrushOrgEx        = gdi32.NewProc("SetBrushOrgEx")
	pGetDeviceCaps        = gdi32.NewProc("GetDeviceCaps")
	pGetModuleHandleW     = kernel32.NewProc("GetModuleHandleW")
	pGetDiskFreeSpaceExW  = kernel32.NewProc("GetDiskFreeSpaceExW")
	pSHBrowseForFolderW   = shell32.NewProc("SHBrowseForFolderW")
	pSHGetPathFromIDListW = shell32.NewProc("SHGetPathFromIDListW")
	pCoInitializeEx       = ole32.NewProc("CoInitializeEx")
	pCoTaskMemFree        = ole32.NewProc("CoTaskMemFree")
	pInitCommonControlsEx = comctl32.NewProc("InitCommonControlsEx")
)

const (
	wsCaption, wsSysMenu, wsMinimizeBox = 0x00C00000, 0x00080000, 0x00020000
	wsChild, wsVisible, wsTabStop       = 0x40000000, 0x10000000, 0x00010000
	wsClipChildren, wsGroup             = 0x02000000, 0x00020000
	wsExClientEdge, wsExControlParent   = 0x200, 0x10000
	ssNoPrefix, esAutoHScroll           = 0x80, 0x80
	bsDefPush, bsAutoCheck              = 1, 3
	wmDestroy, wmPaint, wmClose         = 0x2, 0xF, 0x10
	wmEraseBkgnd, wmSetFont, wmSetIcon  = 0x14, 0x30, 0x80
	wmCommand, wmCtlColorStatic         = 0x111, 0x138
	wmCtlColorBtn                       = 0x135
	wmApp                               = 0x8000
	bmGetCheck, bmSetCheck              = 0xF0, 0xF1
	pbmSetPos, pbmSetRange32            = 0x402, 0x406
	dmSetDefID                          = 0x401
	enChange                            = 0x300
)

type wndClassEx struct {
	size       uint32
	style      uint32
	wndProc    uintptr
	clsExtra   int32
	wndExtra   int32
	instance   uintptr
	icon       uintptr
	cursor     uintptr
	background uintptr
	menuName   *uint16
	className  *uint16
	iconSm     uintptr
}
type point struct{ x, y int32 }
type msgT struct {
	hwnd    uintptr
	message uint32
	wParam  uintptr
	lParam  uintptr
	time    uint32
	pt      point
	private uint32
}
type rect struct{ l, t, r, b int32 }
type paintStruct struct {
	hdc        uintptr
	erase      int32
	rcPaint    rect
	restore    int32
	incUpdate  int32
	rgbReserve [32]byte
}
type bitmapInfoHeader struct {
	size          uint32
	width, height int32
	planes, bits  uint16
	compression   uint32
	sizeImage     uint32
	xppm, yppm    int32
	clrUsed       uint32
	clrImportant  uint32
}
type browseInfo struct {
	owner       uintptr
	root        uintptr
	displayName *uint16
	title       *uint16
	flags       uint32
	fn          uintptr
	lParam      uintptr
	image       int32
}

func u16(s string) *uint16 { p, _ := syscall.UTF16PtrFromString(s); return p }
func rgb(r, g, b byte) uintptr { return uintptr(r) | uintptr(g)<<8 | uintptr(b)<<16 }
func send(h uintptr, m uint32, w, l uintptr) uintptr {
	r, _, _ := pSendMessageW.Call(h, uintptr(m), w, l)
	return r
}

/* ---------- state ---------- */

var (
	hInst, hwnd                        uintptr
	dpi                                = 96
	page                               = 0
	fontBody, fontTitle, fontHead      uintptr
	fontSmall                          uintptr
	brWhite, brBar, brLine             uintptr
	bannerDC, headerDC                 uintptr
	bannerW, bannerH, headerW, headerH int32
	ctl                                = map[string]uintptr{}
	pageOf                             = map[string][]int{}
	installDir                         string
	cancel                             atomic.Bool
	busy                               bool
	pmu                                sync.Mutex
	pStatus, pDetail                   string
	pFrac                              float64
	pDone                              bool
	pErr                               error
)

const W, H, barY = 600, 390, 340

func sc(v int) int32 { return int32(v * dpi / 96) }

func mkFont(pt int, weight int, face string) uintptr {
	h, _, _ := pCreateFontW.Call(uintptr(uint32(-int32(pt*dpi/72))), 0, 0, 0, uintptr(weight), 0, 0, 0, 1, 0, 0, 5, 0, uintptr(unsafe.Pointer(u16(face))))
	return h
}

// an image as a memory DC, for StretchBlt
func imageDC(b []byte) (uintptr, int32, int32) {
	im, err := png.Decode(bytes.NewReader(b))
	if err != nil {
		return 0, 0, 0
	}
	r := im.Bounds()
	rgba := image.NewRGBA(image.Rect(0, 0, r.Dx(), r.Dy()))
	draw.Draw(rgba, rgba.Bounds(), im, r.Min, draw.Src)
	bi := bitmapInfoHeader{size: 40, width: int32(r.Dx()), height: -int32(r.Dy()), planes: 1, bits: 32}
	var bits uintptr
	hb, _, _ := pCreateDIBSection.Call(0, uintptr(unsafe.Pointer(&bi)), 0, uintptr(unsafe.Pointer(&bits)), 0, 0)
	if hb == 0 || bits == 0 {
		return 0, 0, 0
	}
	n := r.Dx() * r.Dy() * 4
	dst := unsafe.Slice((*byte)(unsafe.Pointer(bits)), n)
	for i := 0; i < n; i += 4 { // RGBA -> BGRA
		dst[i], dst[i+1], dst[i+2], dst[i+3] = rgba.Pix[i+2], rgba.Pix[i+1], rgba.Pix[i], 255
	}
	dc, _, _ := pCreateCompatibleDC.Call(0)
	pSelectObject.Call(dc, hb)
	return dc, int32(r.Dx()), int32(r.Dy())
}

func child(class, text string, style uint32, exStyle uint32, x, y, w, h int, id int, font uintptr, pages ...int) uintptr {
	c, _, _ := pCreateWindowExW.Call(uintptr(exStyle), uintptr(unsafe.Pointer(u16(class))), uintptr(unsafe.Pointer(u16(text))),
		uintptr(wsChild|style), uintptr(sc(x)), uintptr(sc(y)), uintptr(sc(w)), uintptr(sc(h)), hwnd, uintptr(id), hInst, 0)
	send(c, wmSetFont, font, 1)
	return c
}

func setText(h uintptr, s string) { pSetWindowTextW.Call(h, uintptr(unsafe.Pointer(u16(s)))) }
func getText(h uintptr) string {
	n, _, _ := pGetWindowTextLenW.Call(h)
	b := make([]uint16, n+1)
	pGetWindowTextW.Call(h, uintptr(unsafe.Pointer(&b[0])), n+1)
	return syscall.UTF16ToString(b)
}
func show(h uintptr, on bool) {
	v := uintptr(0)
	if on {
		v = 5
	}
	pShowWindow.Call(h, v)
}
func enable(h uintptr, on bool) {
	v := uintptr(0)
	if on {
		v = 1
	}
	pEnableWindow.Call(h, v)
}
func checked(h uintptr) bool { return send(h, bmGetCheck, 0, 0) == 1 }

func msgBox(text string, flags uintptr) uintptr {
	r, _, _ := pMessageBoxW.Call(hwnd, uintptr(unsafe.Pointer(u16(text))), uintptr(unsafe.Pointer(u16(appName+" Setup"))), flags)
	return r
}

/* ---------- pages ---------- */

func setPage(p int) {
	page = p
	for name, ps := range pageOf {
		on := false
		for _, q := range ps {
			if q == p {
				on = true
			}
		}
		show(ctl[name], on)
	}
	show(ctl["existing"], false)
	b, n, c := ctl["back"], ctl["next"], ctl["cancel"]
	switch p {
	case 0:
		enable(b, false)
		setText(n, "&Next >")
		enable(n, true)
		enable(c, true)
	case 1:
		enable(b, true)
		setText(n, "&Install")
		enable(n, true)
		enable(c, true)
		refreshLocation()
	case 2:
		enable(b, false)
		enable(n, false)
		enable(c, true)
	case 3:
		show(b, false)
		show(c, false)
		setText(n, "&Finish")
		enable(n, true)
	}
	pSetFocus.Call(n)
	pInvalidateRect.Call(hwnd, 0, 1)
}

func diskFree(dir string) (uint64, bool) {
	d := dir
	for {
		if _, err := os.Stat(d); err == nil {
			break
		}
		p := filepath.Dir(d)
		if p == d {
			return 0, false
		}
		d = p
	}
	var free, total, totalFree uint64
	r, _, _ := pGetDiskFreeSpaceExW.Call(uintptr(unsafe.Pointer(u16(d))), uintptr(unsafe.Pointer(&free)), uintptr(unsafe.Pointer(&total)), uintptr(unsafe.Pointer(&totalFree)))
	return free, r != 0
}

func refreshLocation() {
	dir := strings.TrimSpace(getText(ctl["path"]))
	s := fmt.Sprintf("Space required: about %d MB", gameSize())
	if f, ok := diskFree(dir); ok {
		if f > 1<<30 {
			s += fmt.Sprintf("\nSpace available: %.1f GB", float64(f)/(1<<30))
		} else {
			s += fmt.Sprintf("\nSpace available: %d MB", f>>20)
		}
	}
	setText(ctl["space"], s)
	ex := dir != "" && alreadyInstalled(dir)
	show(ctl["existing"], ex && page == 1)
	if page == 1 {
		if ex {
			setText(ctl["next"], "&Update")
		} else {
			setText(ctl["next"], "&Install")
		}
	}
}

func browse() {
	name := make([]uint16, 260)
	bi := browseInfo{owner: hwnd, displayName: &name[0], title: u16("Choose the folder to install Arberia Deathmatch in:"), flags: 0x1 | 0x40}
	pidl, _, _ := pSHBrowseForFolderW.Call(uintptr(unsafe.Pointer(&bi)))
	if pidl == 0 {
		return
	}
	buf := make([]uint16, 1024)
	pSHGetPathFromIDListW.Call(pidl, uintptr(unsafe.Pointer(&buf[0])))
	pCoTaskMemFree.Call(pidl)
	d := syscall.UTF16ToString(buf)
	if d == "" {
		return
	}
	if !strings.EqualFold(filepath.Base(d), appName) {
		d = filepath.Join(d, appName)
	}
	setText(ctl["path"], d)
	refreshLocation()
}

func startInstall() {
	dir := strings.Trim(strings.TrimSpace(getText(ctl["path"])), "\"")
	if dir == "" || !filepath.IsAbs(dir) {
		msgBox("Please choose a full folder path, like C:\\Games\\Arberia Deathmatch.", 0x30)
		return
	}
	if f, ok := diskFree(dir); ok && f < 450<<20 {
		if msgBox(fmt.Sprintf("There may not be enough free space on that drive (about %d MB is needed). Install anyway?", gameSize()), 0x4|0x30) != 6 {
			return
		}
	}
	installDir = filepath.Clean(dir)
	desktop := checked(ctl["desk"])
	steam := SteamFound() && checked(ctl["steam"])
	if steam && SteamRunning() {
		if msgBox("Steam is open. To add Arberia Deathmatch to your library, Setup will close Steam and open it again when it's done.", 0x1|0x40) != 1 {
			return
		}
	}
	cancel.Store(false)
	busy = true
	pmu.Lock()
	pStatus, pDetail, pFrac, pDone, pErr = "Starting...", "", 0, false, nil
	pmu.Unlock()
	setPage(2)
	go func() {
		err := Install(installDir, desktop, steam, &cancel, func(s string, f float64, d string) {
			pmu.Lock()
			pStatus, pFrac, pDetail = s, f, d
			pmu.Unlock()
			pPostMessageW.Call(hwnd, wmApp+1, 0, 0)
		})
		pmu.Lock()
		pDone, pErr = true, err
		pmu.Unlock()
		pPostMessageW.Call(hwnd, wmApp+2, 0, 0)
	}()
}

func onProgress() {
	pmu.Lock()
	s, d, f := pStatus, pDetail, pFrac
	pmu.Unlock()
	if cancel.Load() {
		s = "Cancelling..."
	}
	setText(ctl["status"], s)
	setText(ctl["detail"], d)
	send(ctl["bar"], pbmSetPos, uintptr(int(f*1000)), 0)
}

func onDone() {
	busy = false
	pmu.Lock()
	err := pErr
	pmu.Unlock()
	if err == errCancelled {
		pDestroyWindow.Call(hwnd)
		return
	}
	if err != nil {
		msgBox(err.Error(), 0x10)
		setPage(1)
		return
	}
	send(ctl["bar"], pbmSetPos, 1000, 0)
	desk := checked(ctl["desk"])
	t := "Setup has installed Arberia Deathmatch " + gameVersion() + " on your computer.\n\nYou can start it from the Start Menu"
	if desk {
		t += " or your Desktop"
	}
	t += "."
	if SteamResult != "" {
		t += "\n\n" + SteamResult
	}
	t += "\n\nThe game tells you when there is a new version."
	setText(ctl["fbody"], t)
	setPage(3)
}

func askCancel() {
	if page == 3 {
		pDestroyWindow.Call(hwnd)
		return
	}
	if msgBox("Are you sure you want to cancel Arberia Deathmatch Setup?", 0x4|0x20) != 6 {
		return
	}
	if busy {
		cancel.Store(true)
		enable(ctl["cancel"], false)
		onProgress()
		return
	}
	pDestroyWindow.Call(hwnd)
}

/* ---------- painting ---------- */

func drawText(dc uintptr, s string, font uintptr, color uintptr, r rect, flags uintptr) {
	pSelectObject.Call(dc, font)
	pSetTextColor.Call(dc, color)
	p := u16(s)
	pDrawTextW.Call(dc, uintptr(unsafe.Pointer(p)), ^uintptr(0), uintptr(unsafe.Pointer(&r)), flags)
}

func paint() {
	var ps paintStruct
	hdc, _, _ := pBeginPaint.Call(hwnd, uintptr(unsafe.Pointer(&ps)))
	var cr rect
	pGetClientRect.Call(hwnd, uintptr(unsafe.Pointer(&cr)))
	mdc, _, _ := pCreateCompatibleDC.Call(hdc)
	mbm, _, _ := pCreateCompatibleBmp.Call(hdc, uintptr(cr.r), uintptr(cr.b))
	old, _, _ := pSelectObject.Call(mdc, mbm)
	pSetBkMode.Call(mdc, 1)
	pFillRect.Call(mdc, uintptr(unsafe.Pointer(&rect{0, 0, cr.r, sc(barY)})), brWhite)
	pFillRect.Call(mdc, uintptr(unsafe.Pointer(&rect{0, sc(barY), cr.r, cr.b})), brBar)
	pFillRect.Call(mdc, uintptr(unsafe.Pointer(&rect{0, sc(barY), cr.r, sc(barY) + 1})), brLine)
	pSetStretchBltMode.Call(mdc, 4)
	pSetBrushOrgEx.Call(mdc, 0, 0, 0)
	if page == 0 || page == 3 {
		if bannerDC != 0 {
			pStretchBlt.Call(mdc, 0, 0, uintptr(sc(200)), uintptr(sc(barY)), bannerDC, 0, 0, uintptr(bannerW), uintptr(bannerH), 0xCC0020)
		}
	} else {
		if headerDC != 0 {
			pStretchBlt.Call(mdc, 0, 0, uintptr(cr.r), uintptr(sc(64)), headerDC, 0, 0, uintptr(headerW), uintptr(headerH), 0xCC0020)
		}
		pFillRect.Call(mdc, uintptr(unsafe.Pointer(&rect{0, sc(64), cr.r, sc(64) + 1})), brLine)
		title, sub := "Choose Install Location", "Choose the folder to install Arberia Deathmatch in."
		if page == 2 {
			title, sub = "Installing", "Please wait while Arberia Deathmatch is being installed."
		}
		drawText(mdc, title, fontHead, rgb(20, 18, 28), rect{sc(18), sc(13), sc(360), sc(34)}, 0x20|0x800)
		drawText(mdc, sub, fontBody, rgb(80, 78, 90), rect{sc(28), sc(36), sc(380), sc(58)}, 0x20|0x800|0x8000)
	}
	drawText(mdc, appName+" "+gameVersion(), fontSmall, rgb(150, 148, 158), rect{sc(14), sc(barY + 16), sc(240), sc(barY + 36)}, 0x20|0x800)
	pBitBlt.Call(hdc, 0, 0, uintptr(cr.r), uintptr(cr.b), mdc, 0, 0, 0xCC0020)
	pSelectObject.Call(mdc, old)
	pDeleteObject.Call(mbm)
	pDeleteDC.Call(mdc)
	pEndPaint.Call(hwnd, uintptr(unsafe.Pointer(&ps)))
}

/* ---------- window ---------- */

func wndProc(h uintptr, m uint32, w, l uintptr) uintptr {
	switch m {
	case wmPaint:
		paint()
		return 0
	case wmEraseBkgnd:
		return 1
	case wmCtlColorBtn: // push buttons sit on the grey bar
		return brBar
	case wmCtlColorStatic:
		pSetBkMode.Call(w, 1)
		pSetBkColor.Call(w, rgb(255, 255, 255))
		if l == ctl["detail"] {
			pSetTextColor.Call(w, rgb(110, 108, 120))
		} else {
			pSetTextColor.Call(w, rgb(26, 24, 34))
		}
		return brWhite
	case wmCommand:
		id, code := int(w&0xFFFF), int((w>>16)&0xFFFF)
		switch {
		case id == 101 || id == 1: // Next / Install / Finish, or Enter
			if code != 0 && id != 1 {
				break
			}
			switch page {
			case 0:
				setPage(1)
			case 1:
				startInstall()
			case 3:
				if checked(ctl["play"]) {
					Launch(installDir)
				}
				pDestroyWindow.Call(hwnd)
			}
		case id == 100 && page == 1:
			setPage(0)
		case id == 102 || id == 2: // Cancel or Esc
			askCancel()
		case id == 103:
			browse()
		case id == 104 && code == enChange:
			refreshLocation()
		}
		return 0
	case wmApp + 1:
		onProgress()
		return 0
	case wmApp + 2:
		onDone()
		return 0
	case wmClose:
		askCancel()
		return 0
	case wmDestroy:
		pPostQuitMessage.Call(0)
		return 0
	}
	r, _, _ := pDefWindowProcW.Call(h, uintptr(m), w, l)
	return r
}

func main() {
	runtime.LockOSThread()
	pCoInitializeEx.Call(0, 2)
	icc := [2]uint32{8, 0x20 | 0x4000}
	pInitCommonControlsEx.Call(uintptr(unsafe.Pointer(&icc)))
	hInst, _, _ = pGetModuleHandleW.Call(0)
	sdc, _, _ := pGetDC.Call(0)
	if d, _, _ := pGetDeviceCaps.Call(sdc, 88); d >= 96 {
		dpi = int(d)
	}
	pReleaseDC.Call(0, sdc)

	fontBody = mkFont(9, 400, "Segoe UI")
	fontSmall = mkFont(8, 400, "Segoe UI")
	fontHead = mkFont(10, 700, "Segoe UI")
	fontTitle = mkFont(15, 600, "Segoe UI Semibold")
	brWhite, _, _ = pCreateSolidBrush.Call(rgb(255, 255, 255))
	brBar, _, _ = pCreateSolidBrush.Call(rgb(240, 240, 242))
	brLine, _, _ = pCreateSolidBrush.Call(rgb(214, 214, 220))
	bannerDC, bannerW, bannerH = imageDC(bannerPNG)
	headerDC, headerW, headerH = imageDC(headerPNG)

	icon, _, _ := pLoadImageW.Call(hInst, 1, 1, 0, 0, 0x40|0x8000)
	smW, _, _ := pGetSystemMetrics.Call(49)
	iconSm, _, _ := pLoadImageW.Call(hInst, 1, 1, smW, smW, 0x8000)
	cursor, _, _ := pLoadCursorW.Call(0, 32512)
	cls := u16("ArberiaSetup")
	wc := wndClassEx{style: 3, wndProc: syscall.NewCallback(wndProc), instance: hInst, icon: icon, cursor: cursor, background: 0, className: cls, iconSm: iconSm}
	wc.size = uint32(unsafe.Sizeof(wc))
	pRegisterClassExW.Call(uintptr(unsafe.Pointer(&wc)))

	style := uint32(wsCaption | wsSysMenu | wsMinimizeBox | wsClipChildren)
	wr := rect{0, 0, sc(W), sc(H)}
	pAdjustWindowRectEx.Call(uintptr(unsafe.Pointer(&wr)), uintptr(style), 0, wsExControlParent)
	ww, wh := wr.r-wr.l, wr.b-wr.t
	sw, _, _ := pGetSystemMetrics.Call(0)
	sh, _, _ := pGetSystemMetrics.Call(1)
	hwnd, _, _ = pCreateWindowExW.Call(wsExControlParent, uintptr(unsafe.Pointer(cls)), uintptr(unsafe.Pointer(u16(appName+" Setup"))), uintptr(style),
		uintptr((int32(sw)-ww)/2), uintptr((int32(sh)-wh)/2), uintptr(ww), uintptr(wh), 0, 0, hInst, 0)
	if hwnd == 0 {
		pMessageBoxW.Call(0, uintptr(unsafe.Pointer(u16("Setup couldn't open its window."))), uintptr(unsafe.Pointer(u16(appName+" Setup"))), 0x10)
		return
	}

	ver := gameVersion()
	/* Welcome */
	ctl["wtitle"] = child("STATIC", "Welcome to the Arberia Deathmatch Setup", ssNoPrefix, 0, 222, 22, 360, 64, 0, fontTitle)
	ctl["wbody"] = child("STATIC", "This will install Arberia Deathmatch "+ver+" on your computer.\n\n"+
		"If you have the older version, your cosmetics, loot boxes, ledger, keys and settings come along the first time you play.\n\n"+
		"Click Next to continue, or Cancel to exit Setup.", ssNoPrefix, 0, 222, 96, 356, 220, 0, fontBody)
	pageOf["wtitle"], pageOf["wbody"] = []int{0}, []int{0}
	/* Location */
	ctl["loc"] = child("STATIC", "Setup will install Arberia Deathmatch in the following folder. To install in a different folder, click Browse and choose another one.", ssNoPrefix, 0, 28, 84, 544, 36, 0, fontBody)
	ctl["path"] = child("EDIT", defaultDir(), wsTabStop|esAutoHScroll|wsGroup, wsExClientEdge, 28, 130, 446, 24, 104, fontBody)
	ctl["browse"] = child("BUTTON", "B&rowse...", wsTabStop, 0, 482, 129, 90, 26, 103, fontBody)
	ctl["space"] = child("STATIC", "", ssNoPrefix, 0, 28, 166, 544, 36, 0, fontBody)
	ctl["desk"] = child("BUTTON", "Create a &desktop shortcut", wsTabStop|bsAutoCheck, 0, 28, 214, 400, 22, 105, fontBody)
	send(ctl["desk"], bmSetCheck, 1, 0)
	ctl["steam"] = child("BUTTON", "Add to &Steam as a non-Steam game", wsTabStop|bsAutoCheck, 0, 28, 240, 400, 22, 107, fontBody)
	if !SteamFound() {
		setText(ctl["steam"], "Add to Steam as a non-Steam game (Steam isn't installed)")
		enable(ctl["steam"], false)
	}
	ctl["existing"] = child("STATIC", "Arberia Deathmatch is already installed in this folder. Setup will update it to "+ver+". Your saves and settings are kept.", ssNoPrefix, 0, 28, 278, 544, 40, 0, fontBody)
	for _, k := range []string{"loc", "path", "browse", "space", "desk", "steam"} {
		pageOf[k] = []int{1}
	}
	/* Installing */
	ctl["status"] = child("STATIC", "", ssNoPrefix, 0, 28, 96, 544, 20, 0, fontBody)
	ctl["bar"] = child("msctls_progress32", "", 0, 0, 28, 124, 544, 18, 0, fontBody)
	send(ctl["bar"], pbmSetRange32, 0, 1000)
	ctl["detail"] = child("STATIC", "", ssNoPrefix, 0, 28, 150, 544, 20, 0, fontBody)
	pageOf["status"], pageOf["bar"], pageOf["detail"] = []int{2}, []int{2}, []int{2}
	/* Finished */
	ctl["ftitle"] = child("STATIC", "Arberia Deathmatch is installed", ssNoPrefix, 0, 222, 22, 360, 64, 0, fontTitle)
	ctl["fbody"] = child("STATIC", "", ssNoPrefix, 0, 222, 90, 356, 164, 0, fontBody)
	ctl["play"] = child("BUTTON", "&Play Arberia Deathmatch now", wsTabStop|bsAutoCheck, 0, 222, 262, 340, 22, 106, fontBody)
	send(ctl["play"], bmSetCheck, 1, 0)
	pageOf["ftitle"], pageOf["fbody"], pageOf["play"] = []int{3}, []int{3}, []int{3}
	/* buttons */
	ctl["back"] = child("BUTTON", "< &Back", wsTabStop|wsVisible, 0, W-14-84*3-10, barY+13, 84, 26, 100, fontBody)
	ctl["next"] = child("BUTTON", "&Next >", wsTabStop|wsVisible|bsDefPush, 0, W-14-84*2-10, barY+13, 84, 26, 101, fontBody)
	ctl["cancel"] = child("BUTTON", "Cancel", wsTabStop|wsVisible, 0, W-14-84, barY+13, 84, 26, 102, fontBody)
	send(hwnd, dmSetDefID, 101, 0)

	setPage(0)
	pShowWindow.Call(hwnd, 5)
	pUpdateWindow.Call(hwnd)
	pSetForegroundWindow.Call(hwnd)

	var m msgT
	for {
		r, _, _ := pGetMessageW.Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0)
		if r == 0 || int32(r) == -1 {
			break
		}
		if d, _, _ := pIsDialogMessageW.Call(hwnd, uintptr(unsafe.Pointer(&m))); d != 0 {
			continue
		}
		pTranslateMessage.Call(uintptr(unsafe.Pointer(&m)))
		pDispatchMessageW.Call(uintptr(unsafe.Pointer(&m)))
	}
}
