'use strict';
// Checks GitHub for a newer release and installs it (the same job as Updater.exe, done inside the game).
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const REPO = 'EffDeeArr/ad', ASSET = 'game-files.zip';
const norm = v => /^0\.\d+\.0$/.test(v) ? v.slice(0, -2) : v;
const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const safe = n => typeof n === 'string' && n && !n.includes('..') && !n.startsWith('/') && !n.includes('\\') && !n.includes(':');

// onProg (optional): called with (bytes so far, total bytes or 0 when the server does not say) while the file comes in
async function getBuf(f, url, limit, accept, onProg) {
  const r = await f(url, { headers: { 'User-Agent': 'ArberiaDeathmatch', Accept: accept || 'application/vnd.github+json' }, signal: AbortSignal.timeout(300000) });
  if (!r.ok) { const e = new Error(url + ' answered ' + r.status); e.status = r.status; throw e; }
  let b;
  if (onProg && r.body && r.body.getReader) {
    const total = +(r.headers.get('content-length') || 0), rd = r.body.getReader(), parts = []; let got = 0;
    onProg(0, total);
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(Buffer.from(value)); got += value.length; if (got > limit) throw new Error('download too large'); onProg(got, total); }
    b = Buffer.concat(parts);
  } else b = Buffer.from(await r.arrayBuffer());
  if (b.length > limit) throw new Error('download too large');
  return b;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
// GitHub's file servers now and then answer 502/503/504 (or time out), and GitHub's edge can keep serving a cached 504 for one exact file URL for a while
// after a release goes out. So every download attempt adds a unique ?arbt=... to the URL (GitHub ignores it, but no cache can answer it with an old 504),
// each download is tried several times with a pause in between, over two routes to the same file: the normal release download link and GitHub's API
// download link. Only a missing file (404) gives up early.
const bust = (u, k) => u + (u.includes('?') ? '&' : '?') + 'arbt=' + Date.now().toString(36) + k;
async function getRetry(f, routes, limit, onTry, onProg) {
  let last;
  for (let t = 0; t < 4; t++) {
    for (const [url, accept] of routes) {
      if (!url) continue;
      try { if (onTry) onTry(t, url); return await getBuf(f, accept === 'application/octet-stream' ? bust(url, t) : url, limit, accept, onProg); }
      catch (e) { last = e; if (e.status === 404 || e.status === 401 || e.status === 403) continue; }
    }
    if (t < 3) await sleep([2000, 5000, 12000][t]);
  }
  throw last;
}
// newest release: { version, url } or null when there is none.
// Two ways to ask, tried in turn each round: GitHub's API (which also says whether the file is fully uploaded), and - when the API is down or
// rate-limited (it answers 502/503/504/403 now and then) - GitHub's plain web link .../releases/latest, which redirects to the newest release's page;
// its address holds the version. tools/publish.js only marks a release "latest" once its update file downloads properly, so both agree.
function fromApi(buf) {
  const j = JSON.parse(buf.toString('utf8'));
  const a = (j.assets || []).find(x => x.name === ASSET);
  // a release whose update file is not fully uploaded yet (still being published, or a failed upload) is not offered
  if (!j.tag_name || !a || (a.state && a.state !== 'uploaded') || !(a.size > 0)) return null;
  return { version: String(j.tag_name).replace(/^v/, ''), url: a.browser_download_url, api: a.url, size: a.size };
}
const TAGRE = /\/releases\/tag\/([^/?#"'<>\s]+)/;
async function fromWeb(f) {
  const u = 'https://github.com/' + REPO + '/releases/latest';
  const r = await f(u, { headers: { 'User-Agent': 'ArberiaDeathmatch', Accept: 'text/html' }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) { const e = new Error(u + ' answered ' + r.status); e.status = r.status; throw e; }
  let m = TAGRE.exec(String(r.url || ''));
  if (!m) { const t = Buffer.from(await r.arrayBuffer()).subarray(0, 4 << 20).toString('utf8'); m = new RegExp('/' + REPO.replace('/', '\\/') + TAGRE.source).exec(t); }
  else { try { r.body && r.body.cancel && r.body.cancel(); } catch (e) {} }
  if (!m) throw new Error(u + ' did not say which version is the newest');
  const tag = decodeURIComponent(m[1]);
  return { version: tag.replace(/^v/, ''), url: 'https://github.com/' + REPO + '/releases/download/' + encodeURIComponent(tag) + '/' + ASSET, api: 'https://github.com/' + REPO + '/releases/latest/download/' + ASSET, size: 0, web: true };
}
async function latest(f, api) {
  const au = (api || 'https://api.github.com') + '/repos/' + REPO + '/releases/latest';
  let last;
  for (let t = 0; t < 4; t++) {
    try { return fromApi(await getBuf(f, au, 4 << 20)); } catch (e) { last = e; if (e instanceof SyntaxError) last = new Error(au + ' sent an answer that was not understood'); }
    if (!api) { try { return await fromWeb(f); } catch (e) { if (e.status === 404) return null; } }   // 404: the repository has no release yet
    if (t < 3) await sleep([2000, 5000, 12000][t]);
  }
  throw last;
}
// reads every entry of a zip (stored or deflate) into a Map name -> Buffer
function unzip(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip');
  const n = buf.readUInt16LE(e + 10);
  let p = buf.readUInt32LE(e + 16);
  const out = new Map();
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('bad zip');
    const method = buf.readUInt16LE(p + 10), csz = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl);
    const ds = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28), raw = buf.subarray(ds, ds + csz);
    if (!name.endsWith('/')) out.set(name, method === 8 ? zlib.inflateRawSync(raw) : raw);
    p += 46 + nl + el + cl;
  }
  return out;
}
// writes a file; a program that is still running (the native renderer) cannot be overwritten on Windows, but it can be renamed out of the way
function put(dst, data) {
  try { fs.writeFileSync(dst, data); return; } catch (e) { if (!['EBUSY', 'EPERM', 'EACCES'].includes(e.code)) throw e; }
  const side = dst + '.old-' + Date.now();
  fs.renameSync(dst, side);
  try { fs.writeFileSync(dst, data); } catch (e) { try { fs.renameSync(side, dst); } catch (e2) {} throw e; }
  try { fs.unlinkSync(side); } catch (e) {}
}
// removes leftovers of renamed-aside files from earlier updates
function sweep(dir) { try { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') sweep(f); } else if (/\.old-\d+$/.test(e.name)) { try { fs.unlinkSync(f); } catch (x) {} } } } catch (e) {} }
// only one backup is kept: the version being replaced now. Backups of older versions go.
function pruneBackups(appDir, keep) {
  const res = path.dirname(appDir);
  try { for (const e of fs.readdirSync(res, { withFileTypes: true })) { const f = path.join(res, e.name); if (e.isDirectory() && /^app-backup-/.test(e.name) && f !== keep) { try { fs.rmSync(f, { recursive: true, force: true }); } catch (x) {} } } } catch (e) {}
  try { fs.rmSync(keep, { recursive: true, force: true }); } catch (e) {}   // a fresh copy, not files from an older run mixed in
}
// downloads the release and installs it into appDir; throws before touching anything if the download is not valid
// prog (optional): { onTry(attempt, url), onProg(got, total), onCheck() } for an updating screen
async function download(f, rel, prog) { prog = prog || {}; const buf = await getRetry(f, [[rel.url, 'application/octet-stream'], [rel.api, 'application/octet-stream']], 200 << 20, prog.onTry, prog.onProg); if (prog.onCheck) prog.onCheck(); verify(buf, rel); return buf; }
function verify(buf, rel) {
  const files = unzip(buf);
  const m = JSON.parse((files.get('patch.json') || Buffer.from('{}')).toString('utf8'));
  if (m.to !== rel.version || !m.hashes) throw new Error('update file list does not match the release');
  for (const [name, data] of files) {
    if (name === 'patch.json') continue;
    if (!safe(name) || !m.hashes[name] || sha1(data) !== m.hashes[name]) throw new Error('checksum failed for ' + name);
  }
  return { files, m };
}
async function install(f, appDir, rel, curVer) { return apply(await download(f, rel), appDir, rel, curVer); }
function apply(buf, appDir, rel, curVer) {
  const files = unzip(buf);
  const m = JSON.parse((files.get('patch.json') || Buffer.from('{}')).toString('utf8'));
  if (m.to !== rel.version || !m.hashes) throw new Error('update file list does not match the release');
  for (const [name, data] of files) {
    if (name === 'patch.json') continue;
    if (!safe(name) || !m.hashes[name] || sha1(data) !== m.hashes[name]) throw new Error('checksum failed for ' + name);
  }
  sweep(appDir);
  const bak = path.join(path.dirname(appDir), 'app-backup-' + String(curVer).replace(/[\\/:]/g, '_'));
  pruneBackups(appDir, bak);
  let n = 0;
  for (const [name, data] of files) {
    if (name === 'patch.json') continue;
    const dst = path.join(appDir, ...name.split('/'));
    let old = null; try { old = fs.readFileSync(dst); } catch (e) {}
    if (old && sha1(old) === m.hashes[name]) continue;
    if (old) { const bp = path.join(bak, ...name.split('/')); fs.mkdirSync(path.dirname(bp), { recursive: true }); fs.writeFileSync(bp, old); }
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    put(dst, data); n++;
  }
  for (const d of m.deleted || []) {
    if (!safe(d)) continue;
    const dst = path.join(appDir, ...d.split('/'));
    try { const old = fs.readFileSync(dst), bp = path.join(bak, ...d.split('/')); fs.mkdirSync(path.dirname(bp), { recursive: true }); fs.writeFileSync(bp, old); fs.unlinkSync(dst); } catch (e) {}
  }
  return n;
}
module.exports = { latest, install, download, apply, norm, unzip };

// ---- helper mode: the game starts this (a copy of this file, run by the game's own program in node mode) when the player picks "Update and restart".
// It waits until the game has closed completely (so nothing is locked any more), installs the downloaded update, and starts the game again.
if (require.main === module && process.argv[2] === '--apply') {
  const { spawn } = require('child_process');
  const job = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    for (let i = 0; i < 360 && alive(job.pid); i++) await sleep(250);   // up to 90 s
    await sleep(800);
    let err = null;
    for (let t = 0; t < 12; t++) {   // a file may stay locked for a moment after the program ends (virus scanner, the renderer window closing)
      try { apply(fs.readFileSync(job.zip), job.appDir, job.rel, job.cur); err = null; break; } catch (e) { err = e; await sleep(1000); }
    }
    try { fs.writeFileSync(job.log, err ? 'The update to ' + job.rel.version + ' could not be installed: ' + (err.message || err) + '\nYour game was left as it was.' : ''); if (!err) fs.unlinkSync(job.log); } catch (e) {}
    if (!err) { try { fs.unlinkSync(job.zip); } catch (e) {} }
    const env = Object.assign({}, process.env); delete env.ELECTRON_RUN_AS_NODE;
    try { spawn(job.exe, job.args || [], { detached: true, stdio: 'ignore', env, cwd: path.dirname(job.exe) }).unref(); } catch (e) {}
    process.exit(0);
  })();
}
