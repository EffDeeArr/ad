package main

// Asks the router for an open port: NAT-PMP first (one packet), then UPnP.

import (
	"bytes"
	"encoding/binary"
	"encoding/xml"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"time"
)

func portMap(port int) (string, func()) {
	if os.Getenv("ARBERIA_NOMAP") != "" {
		return "", nil
	}
	if a, un := natpmp(port); a != "" {
		return a, un
	}
	return upnp(port)
}
func outIP() net.IP {
	c, err := net.Dial("udp4", "8.8.8.8:53")
	if err != nil {
		return nil
	}
	defer c.Close()
	return c.LocalAddr().(*net.UDPAddr).IP
}
func gateway() net.IP {
	if runtime.GOOS == "linux" {
		b, _ := os.ReadFile("/proc/net/route")
		for _, l := range strings.Split(string(b), "\n") {
			f := strings.Fields(l)
			if len(f) > 2 && f[1] == "00000000" {
				if v, err := strconv.ParseUint(f[2], 16, 32); err == nil {
					return net.IPv4(byte(v), byte(v>>8), byte(v>>16), byte(v>>24))
				}
			}
		}
		return nil
	}
	var o []byte
	if runtime.GOOS == "darwin" {
		o, _ = exec.Command("route", "-n", "get", "default").Output()
		if m := regexp.MustCompile(`gateway: ([\d.]+)`).FindSubmatch(o); m != nil {
			return net.ParseIP(string(m[1]))
		}
	}
	if ip := outIP(); ip != nil { // nearly every home router is the first address of its network
		v := ip.To4()
		return net.IPv4(v[0], v[1], v[2], 1)
	}
	return nil
}
func natpmp(port int) (string, func()) {
	gw := gateway()
	if gw == nil {
		return "", nil
	}
	c, err := net.DialUDP("udp4", nil, &net.UDPAddr{IP: gw, Port: 5351})
	if err != nil {
		return "", nil
	}
	defer c.Close()
	ask := func(q []byte, n int) []byte {
		for i := 0; i < 3; i++ {
			c.Write(q)
			c.SetReadDeadline(time.Now().Add(time.Duration(250<<i) * time.Millisecond))
			b := make([]byte, 64)
			if k, err := c.Read(b); err == nil && k >= n && b[1] == q[1]+128 && b[2] == 0 && b[3] == 0 {
				return b[:k]
			}
		}
		return nil
	}
	r := ask([]byte{0, 0}, 12)
	if r == nil {
		return "", nil
	}
	ip := net.IPv4(r[8], r[9], r[10], r[11])
	q := make([]byte, 12)
	q[1] = 1
	binary.BigEndian.PutUint16(q[4:], uint16(port))
	binary.BigEndian.PutUint16(q[6:], uint16(port))
	binary.BigEndian.PutUint32(q[8:], 7200)
	m := ask(q, 16)
	if m == nil {
		return "", nil
	}
	ext := int(binary.BigEndian.Uint16(m[10:]))
	return net.JoinHostPort(ip.String(), strconv.Itoa(ext)), func() {
		if d, err := net.DialUDP("udp4", nil, &net.UDPAddr{IP: gw, Port: 5351}); err == nil {
			binary.BigEndian.PutUint32(q[8:], 0)
			binary.BigEndian.PutUint16(q[6:], 0)
			d.Write(q)
			d.Close()
		}
	}
}

type upSvc struct {
	Type string `xml:"serviceType"`
	Ctl  string `xml:"controlURL"`
}
type upDev struct {
	Svc []upSvc `xml:"serviceList>service"`
	Dev []upDev `xml:"deviceList>device"`
}

func (d upDev) find() *upSvc {
	for i := range d.Svc {
		if strings.Contains(d.Svc[i].Type, ":WANIPConnection:") || strings.Contains(d.Svc[i].Type, ":WANPPPConnection:") {
			return &d.Svc[i]
		}
	}
	for _, x := range d.Dev {
		if s := x.find(); s != nil {
			return s
		}
	}
	return nil
}
func upnp(port int) (string, func()) {
	me := outIP()
	if me == nil {
		return "", nil
	}
	c, err := net.ListenUDP("udp4", &net.UDPAddr{IP: me})
	if err != nil {
		return "", nil
	}
	defer c.Close()
	to := &net.UDPAddr{IP: net.IPv4(239, 255, 255, 250), Port: 1900}
	for _, st := range []string{"urn:schemas-upnp-org:device:InternetGatewayDevice:1", "urn:schemas-upnp-org:device:InternetGatewayDevice:2"} {
		c.WriteToUDP([]byte("M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: \"ssdp:discover\"\r\nMX: 2\r\nST: "+st+"\r\n\r\n"), to)
	}
	c.SetReadDeadline(time.Now().Add(3 * time.Second))
	b := make([]byte, 4096)
	cl := &http.Client{Timeout: 5 * time.Second}
	seen := map[string]bool{}
	for {
		n, from, err := c.ReadFromUDP(b)
		if err != nil {
			return "", nil
		}
		m := regexp.MustCompile(`(?im)^location:\s*(\S+)`).FindSubmatch(b[:n])
		if m == nil || seen[string(m[1])] {
			continue
		}
		loc := string(m[1])
		seen[loc] = true
		u, err := url.Parse(loc)
		if err != nil || u.Hostname() != from.IP.String() { // only the router that answered
			continue
		}
		r, err := cl.Get(loc)
		if err != nil {
			continue
		}
		body, _ := io.ReadAll(io.LimitReader(r.Body, 1<<20))
		r.Body.Close()
		var root struct {
			Dev upDev `xml:"device"`
		}
		if xml.Unmarshal(body, &root) != nil {
			continue
		}
		s := root.Dev.find()
		if s == nil {
			continue
		}
		cu, err := u.Parse(s.Ctl)
		if err != nil {
			continue
		}
		soap := func(act, args string) string {
			q := `<?xml version="1.0"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body><u:` + act + ` xmlns:u="` + s.Type + `">` + args + `</u:` + act + `></s:Body></s:Envelope>`
			rq, _ := http.NewRequest("POST", cu.String(), bytes.NewReader([]byte(q)))
			rq.Header.Set("Content-Type", `text/xml; charset="utf-8"`)
			rq.Header["SOAPAction"] = []string{`"` + s.Type + `#` + act + `"`}
			r, err := cl.Do(rq)
			if err != nil {
				return ""
			}
			defer r.Body.Close()
			o, _ := io.ReadAll(io.LimitReader(r.Body, 1<<16))
			if r.StatusCode != 200 {
				return ""
			}
			return string(o)
		}
		x := regexp.MustCompile(`<NewExternalIPAddress>([\d.]+)<`).FindStringSubmatch(soap("GetExternalIPAddress", ""))
		if x == nil {
			continue
		}
		add := func(lease int) string {
			return soap("AddPortMapping", fmt.Sprintf("<NewRemoteHost></NewRemoteHost><NewExternalPort>%d</NewExternalPort><NewProtocol>UDP</NewProtocol><NewInternalPort>%d</NewInternalPort><NewInternalClient>%s</NewInternalClient><NewEnabled>1</NewEnabled><NewPortMappingDescription>Arberia Deathmatch</NewPortMappingDescription><NewLeaseDuration>%d</NewLeaseDuration>", port, port, me, lease))
		}
		if add(7200) == "" && add(0) == "" {
			continue
		}
		return net.JoinHostPort(x[1], strconv.Itoa(port)), func() {
			soap("DeletePortMapping", fmt.Sprintf("<NewRemoteHost></NewRemoteHost><NewExternalPort>%d</NewExternalPort><NewProtocol>UDP</NewProtocol>", port))
		}
	}
}
