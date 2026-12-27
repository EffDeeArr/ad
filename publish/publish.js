#!/usr/bin/env node
// Puts a version of Arberia Deathmatch on GitHub: the source on the main branch, and a release with the setup program, the Linux and Mac
// versions, the single files the game's own updater fetches, and the last update of the older game. Start it with PUBLISH.bat or PUBLISH.sh.
//   node publish.js            asks what to do
//   node publish.js build      only makes the downloads, in the "out" folder; nothing leaves this computer
//   node publish.js test       a test release: people can download it from the releases page, nobody is offered it as an update, main stays as it is
//   node publish.js live       the real thing: main is replaced and every player is offered this version
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), zlib = require('zlib'), crypto = require('crypto'), os = require('os'), readline = require('readline');
const here = __dirname, game = path.resolve(here, '..'), out = path.join(here, 'out');
const REPO = 'EffDeeArr/ad', API = process.env.ARBERIA_GH_API || 'https://api.github.com', REMOTE = process.env.ARBERIA_GIT_REMOTE || 'https://github.com/' + REPO + '.git';
const DL = process.env.ARBERIA_GH_DL || 'https://github.com/' + REPO + '/releases';
const TOKEN_FILE = path.join(os.homedir(), '.arberia-publish-token');
const say = s => console.log(s), die = s => { console.error('\nSTOPPED: ' + s); process.exit(1); };
const ask = q => new Promise(r => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, a => { rl.close(); r(a.trim()); }); });
const ver = fs.readFileSync(path.join(game, 'version.txt'), 'utf8').trim(), tag = 'v' + ver;
const MB = n => (n / 1048576).toFixed(1) + ' MB';
// ---- which files make up the game on each system: [name in the game's folder, where it is here, may it be run]
function files() {
  const W = [], L = [], M = [], add = (a, n, f, x) => a.push([n, f, !!x]), G = f => path.join(game, f);
  const walk = (d, r) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), r + e.name + '/') : [[r + e.name, path.join(d, e.name)]]);
  for (const [n, f] of walk(game, '')) {
    if (n.startsWith('release/') || n === 'source.zip' || n === 'arberia.exe' || /profile\.txt|installed\.txt|\.old-|^\.update/.test(n)) continue;
    if (/\.(exe|dll)$/i.test(n)) add(W, n, f);
    else if (/\.(so|x86_64)$/.test(n) || /(^|\/)arberia-(helper|steam)$/.test(n)) add(L, n, f, 1);
    else { add(W, n, f); add(L, n, f); if (/^arberia\//.test(n)) add(M, 'Resources/' + n, f); else if (/^(LICENSE|README)/.test(n)) add(M, 'Resources/' + n, f); }
  }
  for (const [n, f] of walk(path.join(here, 'mac'), '')) add(M, n, f, /^MacOS\//.test(n) || /\.dylib$/.test(n));
  return { windows: W, linux: L, darwin: M };
}
const shaFile = f => { const h = crypto.createHash('sha256'), fd = fs.openSync(f, 'r'), b = Buffer.alloc(1 << 20); for (let n; (n = fs.readSync(fd, b, 0, b.length, null));) h.update(b.subarray(0, n)); fs.closeSync(fd); return h.digest('hex'); };
// ---- zip, written straight to disk. Files that are already packed (pk3, zip) go in as they are
let T = null; const crc32 = (b, c0) => { if (!T) { T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c; } } let c = ~(c0 || 0); for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zipTo(dst, list, stub) {   // list: [name, file or Buffer, run]; stub: a program the zip is stuck to
  const fd = fs.openSync(dst, 'w'); let off = 0; const cen = []; const put = b => { let p = 0; while (p < b.length) p += fs.writeSync(fd, b, p, b.length - p); off += b.length; };
  if (stub) put(fs.readFileSync(stub));
  const base = 0;   // offsets count from the start of the program, which is what Go's reader wants
  for (const [n, f, x] of list) {
    const d = Buffer.isBuffer(f) ? f : fs.readFileSync(f), store = /\.(pk3|zip)$/.test(n), z = store ? d : zlib.deflateRawSync(d, { level: 9 }), nb = Buffer.from(n), c = crc32(d);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(store ? 0 : 8, 8); h.writeUInt16LE(0x5b21, 12); h.writeUInt32LE(c, 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(nb.length, 26);
    const e = Buffer.alloc(46); e.writeUInt32LE(0x02014b50, 0); e.writeUInt16LE(0x314, 4); e.writeUInt16LE(20, 6); e.writeUInt16LE(0x800, 8); e.writeUInt16LE(store ? 0 : 8, 10); e.writeUInt16LE(0x5b21, 14); e.writeUInt32LE(c, 16); e.writeUInt32LE(z.length, 20); e.writeUInt32LE(d.length, 24); e.writeUInt16LE(nb.length, 28); e.writeUInt32LE(((x ? 0o100755 : 0o100644) << 16) >>> 0, 38); e.writeUInt32LE(off - base, 42);
    put(h); put(nb); put(z); cen.push(e, nb);
  }
  const cd = Buffer.concat(cen), eo = Buffer.alloc(22), at = off; eo.writeUInt32LE(0x06054b50, 0); eo.writeUInt16LE(list.length, 8); eo.writeUInt16LE(list.length, 10); eo.writeUInt32LE(cd.length, 12); eo.writeUInt32LE(at - base, 16); put(cd); put(eo); fs.closeSync(fd);
}
function unzip(b) { let e = b.length - 22; while (b.readUInt32LE(e) !== 0x06054b50) e--; let p = b.readUInt32LE(e + 16); const o = new Map(); for (let i = b.readUInt16LE(e + 10); i--;) { const m = b.readUInt16LE(p + 10), cs = b.readUInt32LE(p + 20), nl = b.readUInt16LE(p + 28), lo = b.readUInt32LE(p + 42), n = b.toString('utf8', p + 46, p + 46 + nl), s = lo + 30 + b.readUInt16LE(lo + 26) + b.readUInt16LE(lo + 28), r = b.subarray(s, s + cs); if (!n.endsWith('/')) o.set(n, m ? zlib.inflateRawSync(r) : r); p += 46 + nl + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32); } return o; }
// ---- the downloads
function build(prev, relTag) {
  fs.mkdirSync(out, { recursive: true }); const F = files(), ups = new Map(), old = new Map(), man = { version: ver, os: {} };
  if (prev && prev.os) for (const o in prev.os) for (const f of prev.os[o]) old.set(f.h, f.u);
  const seen = new Map();
  for (const o in F) man.os[o] = F[o].map(([n, f]) => {
    let h = seen.get(f); if (!h) seen.set(f, h = shaFile(f)); const size = fs.statSync(f).size; let u = old.get(h);
    if (!u) { const a = h.slice(0, 12) + '-' + path.basename(f).replace(/[^A-Za-z0-9._-]/g, '.'); u = DL + '/download/' + relTag + '/' + a; ups.set(a, f); }
    return { p: n, h, s: size, u };
  });
  const w = (n, b) => { fs.writeFileSync(path.join(out, n), b); return path.join(out, n); };
  say('Making the Windows setup program...'); zipTo(path.join(out, 'ArberiaDeathmatchInstaller.exe'), F.windows, path.join(here, 'setup.exe'));
  say('Making the Linux version...'); zipTo(path.join(out, 'ArberiaDeathmatch-Linux.zip'), F.linux.map(([n, f, x]) => ['ArberiaDeathmatch/' + n, f, x]));
  say('Making the Mac version...'); zipTo(path.join(out, 'ArberiaDeathmatch-Mac.zip'), F.darwin.map(([n, f, x]) => ['Arberia Deathmatch.app/Contents/' + n, f, x]).concat([['READ ME FIRST.txt', Buffer.from('Drag Arberia Deathmatch to Applications and open it.\r\n\r\nIt isn\'t signed by Apple. If macOS blocks it: System Settings > Privacy & Security > Open Anyway.\r\n')]]));
  say('Making the older game\'s last update...');
  const g = unzip(fs.readFileSync(path.join(here, 'mover', 'old-game-files.zip'))), pj = JSON.parse(g.get('patch.json')); g.delete('patch.json');
  g.set('old-main.js', g.get('main.js')); g.set('main.js', fs.readFileSync(path.join(here, 'mover', 'main.js'))); g.set('moving.html', fs.readFileSync(path.join(here, 'mover', 'moving.html')));
  const pk = JSON.parse(g.get('package.json')); pk.version = ver; g.set('package.json', Buffer.from(JSON.stringify(pk, null, 2)));
  const hs = {}; for (const [n, d] of g) hs[n] = crypto.createHash('sha1').update(d).digest('hex');
  zipTo(path.join(out, 'game-files.zip'), [['patch.json', Buffer.from(JSON.stringify({ to: ver, deleted: pj.deleted || [], hashes: hs }))], ...[...g].map(([n, d]) => [n, d])]);
  w('arberia-files.json', JSON.stringify(man));
  const list = [...ups].map(([n, f]) => [n, f]).concat(['ArberiaDeathmatch-Linux.zip', 'ArberiaDeathmatch-Mac.zip', 'ArberiaDeathmatchInstaller.exe', 'game-files.zip', 'arberia-files.json'].map(n => [n, path.join(out, n)]));
  say('Made in ' + out + ':'); for (const [n, f] of list) say('  ' + n + '  ' + MB(fs.statSync(f).size)); return list;
}
// ---- GitHub
async function gh(method, url, token, body, raw) { let last; for (let t = 1; t <= 4; t++) { try { const r = await fetch(url.startsWith('http') ? url : API + url, { method, headers: Object.assign({ 'User-Agent': 'ArberiaPublisher', Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token }, raw ? { 'Content-Type': 'application/octet-stream' } : body ? { 'Content-Type': 'application/json' } : {}), body: raw || (body ? JSON.stringify(body) : undefined) }); const tx = await r.text(); let j = null; try { j = JSON.parse(tx); } catch (e) {} return { status: r.status, json: j, text: tx }; } catch (e) { last = e; await new Promise(r => setTimeout(r, 1500 * t)); } } throw last; }
async function upload(url, token, file) {   // through curl (it comes with Windows 10/11), which copes with slow connections; plain fetch otherwise
  const o = path.join(os.tmpdir(), 'arb-upload-' + process.pid + '.txt'), cfg = path.join(os.tmpdir(), 'arb-curl-' + process.pid + '.txt');
  fs.writeFileSync(cfg, 'header = "Authorization: Bearer ' + token + '"\n', { mode: 0o600 });
  try { const c = cp.spawnSync(process.platform === 'win32' ? 'curl.exe' : 'curl', ['-sS', '-K', cfg, '-X', 'POST', '-H', 'Accept: application/vnd.github+json', '-H', 'Content-Type: application/octet-stream', '--data-binary', '@' + file, '--connect-timeout', '30', '--max-time', '3600', '-o', o, '-w', '%{http_code}', url], { encoding: 'utf8' }); if (!c.error && c.status === 0) { let t = ''; try { t = fs.readFileSync(o, 'utf8'); } catch (e) {} return { status: parseInt(c.stdout, 10), text: t }; } if (!c.error) return { status: 0, text: c.stderr }; } finally { try { fs.unlinkSync(cfg); } catch (e) {} try { fs.unlinkSync(o); } catch (e) {} }
  try { return await gh('POST', url, token, null, fs.readFileSync(file)); } catch (e) { return { status: 0, text: String(e) }; }
}
function pushMain(token) {   // the main branch becomes this version's source, on top of what is there, so nothing in its history is lost
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'arb-main-')), pre = ['-c', 'user.name=EffDeeArr', '-c', 'user.email=EffDeeArr@users.noreply.github.com', '-c', 'core.autocrlf=false', '-c', 'core.longpaths=true']; if (/^https:/.test(REMOTE)) pre.push('-c', 'http.extraheader=Authorization: basic ' + Buffer.from('x-access-token:' + token).toString('base64'));
  const git = (...a) => { const r = cp.spawnSync('git', pre.concat(a), { cwd: d, encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.error) die('Git is not installed. Get it from https://git-scm.com/downloads and run this again.'); return r; }, must = (...a) => { const r = git(...a); if (r.status) die('git ' + a[0] + ' failed:\n' + r.stderr); return r; };
  say('\nPutting the source on the main branch (a minute or two)...'); must('init', '-q'); must('remote', 'add', 'origin', REMOTE); const has = git('fetch', '-q', '--depth', '1', 'origin', 'main').status === 0;
  if (has) { must('update-ref', 'refs/heads/main', 'FETCH_HEAD'); const keep = 'before-new-engine'; if (git('ls-remote', '--exit-code', '--heads', 'origin', keep).status !== 0) { const r = git('push', '-q', 'origin', 'FETCH_HEAD:refs/heads/' + keep); if (r.status) die('Could not keep a copy of the old main branch:\n' + r.stderr); say('The old main branch is kept as "' + keep + '".'); } }
  must('symbolic-ref', 'HEAD', 'refs/heads/main');
  for (const [n, b] of unzip(fs.readFileSync(path.join(game, 'source.zip')))) { const f = path.join(d, ...n.split('/')); if (!path.resolve(f).startsWith(path.resolve(d) + path.sep)) continue; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); }
  fs.copyFileSync(path.join(here, 'README.md'), path.join(d, 'README.md')); fs.copyFileSync(path.join(game, 'LICENSE-GPL.txt'), path.join(d, 'LICENSE')); fs.writeFileSync(path.join(d, '.gitattributes'), '* -text\n');
  say('  sending it...'); must('add', '-A', '-f', '.'); const c = git('commit', '-q', '-m', 'Version ' + ver); if (c.status && !/nothing to commit/.test(c.stdout + c.stderr)) die('git commit failed:\n' + c.stdout + c.stderr); const p = git('push', '-q', 'origin', 'main'); if (p.status) die('Uploading the source failed:\n' + p.stderr); say('Source is on the main branch.'); try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {}
}
(async () => {
  say('Arberia Deathmatch ' + ver + '\n'); let what = process.argv[2];
  if (!what) { say('1  Test release (on the releases page, nobody is offered it)\n2  Real release (replaces the main branch, every player is offered it)\n'); what = { 1: 'test', 2: 'live' }[await ask('Which one? ')]; }
  if (what === 'build') { build(null, tag); return; } if (what !== 'test' && what !== 'live') die('Nothing done.');
  if (what === 'live' && process.argv[3] !== 'yes' && (await ask('This moves every player to the new engine. Type yes to go on: ')) !== 'yes') die('Nothing done.');
  let token = process.env.GITHUB_TOKEN || ''; try { if (!token) token = fs.readFileSync(TOKEN_FILE, 'utf8').trim(); } catch (e) {}
  if (!token) { say('First time: this needs a GitHub access token.\n  1. Open https://github.com/settings/personal-access-tokens/new (log in as EffDeeArr)\n  2. Repository access: "Only select repositories" -> ad\n  3. Repository permissions: Contents: Read and write\n  4. Generate token and copy it\n'); token = await ask('Paste it here and press Enter: '); }
  const me = await gh('GET', '/user', token).catch(e => ({ status: 0 })); if (me.status !== 200) die('GitHub did not accept the token (' + me.status + '). Delete .arberia-publish-token in your user folder and run this again.');
  fs.writeFileSync(TOKEN_FILE, token + '\n', { mode: 0o600 }); say('Logged in as ' + me.json.login + '.');
  let prev = null; try { const r = await fetch(DL + '/latest/download/arberia-files.json'); if (r.ok) prev = await r.json(); } catch (e) {}
  if (what === 'live' && prev && prev.version === ver) die('Version ' + ver + ' is already out, so nobody would be offered this. Get a build with a higher version number.');
  const relTag = what === 'test' ? tag + '-test' : tag, list = build(what === 'live' ? prev : null, relTag); if (what === 'live') pushMain(token);
  const l = await gh('GET', '/repos/' + REPO + '/releases?per_page=30', token); let rel = l.status === 200 && Array.isArray(l.json) ? l.json.find(r => r.tag_name === relTag) : null; const name = 'Arberia Deathmatch ' + ver + (what === 'test' ? ' (test)' : ''), body = 'Windows: ArberiaDeathmatchInstaller.exe\nMac: ArberiaDeathmatch-Mac.zip\nLinux: ArberiaDeathmatch-Linux.zip\n\nThe other files are for the game\'s updater.';
  if (rel) { const d = await gh('PATCH', '/repos/' + REPO + '/releases/' + rel.id, token, { draft: true }); if (d.status === 200) rel = d.json; } else { const c = await gh('POST', '/repos/' + REPO + '/releases', token, { tag_name: relTag, target_commitish: 'main', name, body, draft: true, prerelease: true }); if (c.status !== 201) die('Could not make the release (' + c.status + '): ' + c.text); rel = c.json; }
  const up = String(rel.upload_url).replace(/\{.*$/, ''), on = async () => { let o = []; for (let p = 1; p < 9; p++) { const r = await gh('GET', '/repos/' + REPO + '/releases/' + rel.id + '/assets?per_page=100&page=' + p, token); if (r.status !== 200 || !r.json.length) break; o = o.concat(r.json); if (r.json.length < 100) break; } return o; };
  say('\nUploading...'); let there = await on();
  for (const [n, f] of list) { const size = fs.statSync(f).size; for (let t = 1; ; t++) { let a = there.find(x => x.name === n); if (a && a.state === 'uploaded' && a.size === size && /^[0-9a-f]{12}-/.test(n)) break; if (a) await gh('DELETE', '/repos/' + REPO + '/releases/assets/' + a.id, token); say('  sending ' + n + '  ' + MB(size) + ' (' + (list.findIndex(q => q[0] === n) + 1) + ' of ' + list.length + ')'); const r = await upload(up + '?name=' + encodeURIComponent(n), token, f); there = await on(); a = there.find(x => x.name === n); if (r.status === 201 && a && a.state === 'uploaded' && a.size === size) break; if (t >= 4) die('Uploading ' + n + ' failed (' + r.status + '): ' + r.text + '\nThe release is still hidden, so nobody is affected. Run this again to carry on.'); say('  ' + n + ' did not arrive whole, again...'); } }
  // public as a pre-release first; it becomes the one players are offered only once its files really download
  let p = await gh('PATCH', '/repos/' + REPO + '/releases/' + rel.id, token, { draft: false, prerelease: true, name, body }); if (p.status !== 200) die('Could not show the release (' + p.status + '): ' + p.text);
  if (what === 'live') { say('\nChecking that players can download it...'); for (const n of ['game-files.zip', 'arberia-files.json']) { const a = (await on()).find(x => x.name === n); let ok = 0; const t0 = Date.now(); while (ok < 2) { let why = ''; try { const r = await fetch(a.browser_download_url), b = Buffer.from(await r.arrayBuffer()); if (r.ok && b.length === a.size) ok++; else { ok = 0; why = 'GitHub answered ' + r.status; } } catch (e) { ok = 0; why = String(e); } if (ok < 2) { if (Date.now() - t0 > 1500000) die(n + ' would not download (' + why + '). The release stays a pre-release, so nobody is offered it. Run this again later.'); await new Promise(r => setTimeout(r, why ? 20000 : 1000)); } } }
    p = await gh('PATCH', '/repos/' + REPO + '/releases/' + rel.id, token, { prerelease: false, make_latest: 'true' }); if (p.status !== 200) die('Could not make it the latest release: ' + p.text); say('Players are now offered ' + ver + '.'); }
  say('\nDone: https://github.com/' + REPO + '/releases/tag/' + relTag);
})().catch(e => die(String(e && e.stack || e)));
