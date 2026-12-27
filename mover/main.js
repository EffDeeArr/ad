// Arberia Deathmatch moved to a new engine. This is the last update of the older game: it fetches the new one, starts it, and from then on just
// starts it (so shortcuts and Steam entries keep working). If the download can't be done, the older game is still here (old-main.js).
if (process.argv.includes('--old-arberia')) { process.env.ARBERIA_NO_UPDATE = '1'; require('./old-main.js'); } else {
const { app, BrowserWindow, ipcMain, net } = require('electron');
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
try { const ad = app.getPath('appData'), o = path.join(ad, 'Loaded Dice'), n = path.join(ad, 'Arberia Deathmatch'); if (fs.existsSync(o) && !fs.existsSync(n)) app.setPath('userData', o); } catch (e) {}
const LIST = process.env.ARBERIA_UPDATE_URL || 'https://github.com/EffDeeArr/ad/releases/latest/download/arberia-files.json';
const OS = { win32: 'windows', linux: 'linux', darwin: 'darwin' }[process.platform], EXE = { win32: 'Arberia Deathmatch.exe', linux: 'arberia.x86_64', darwin: 'MacOS/arberia' }[process.platform];
const mac = process.platform === 'darwin', bin = f => /(^|\/)(arberia[^/.]*|arberia\.x86_64|[^/]*\.(so|dylib|sh))$/.test(f);
// next to the older game when that folder can be written to, otherwise with the player's own data
function places() { const d = []; if (!mac) d.push(path.join(process.env.PORTABLE_EXECUTABLE_DIR || (process.env.APPIMAGE ? path.dirname(process.env.APPIMAGE) : path.dirname(process.execPath)), 'Arberia')); d.push(path.join(app.getPath('userData'), 'Arberia')); return d.map(x => mac ? path.join(x, 'Arberia Deathmatch.app', 'Contents') : x); }
const have = () => places().find(d => fs.existsSync(path.join(d, 'installed.txt')) && fs.existsSync(path.join(d, EXE)));
const shaOf = f => new Promise(r => { const h = crypto.createHash('sha256'), s = fs.createReadStream(f); s.on('data', b => h.update(b)); s.on('error', () => r('')); s.on('end', () => r(h.digest('hex'))); });
const okPath = p => typeof p === 'string' && p && !p.includes('..') && !/[\\:]/.test(p) && !p.startsWith('/');
function play(dir) {
  const args = process.argv.slice(1).filter(a => a.startsWith('+')), i = process.argv.indexOf('+net_join'); if (i > 0 && process.argv[i + 1]) args.push(process.argv[i + 1]);
  const env = Object.assign({}, process.env); delete env.ELECTRON_RUN_AS_NODE;
  const c = cp.spawn(path.join(dir, EXE), args, { cwd: mac ? path.join(dir, 'MacOS') : dir, stdio: 'ignore', env });
  c.on('error', () => old()); c.on('exit', () => app.exit(0)); if (win) { const w = win; win = null; w.destroy(); }
}
let win = null, wentOld = false;
function old() { if (wentOld) return; wentOld = true; app.relaunch({ args: process.argv.slice(1).concat('--old-arberia') }); app.exit(0); }   // it has to be there from the very start
const ui = o => { try { if (win) win.webContents.executeJavaScript('show(' + JSON.stringify(o) + ')').catch(() => {}); } catch (e) {} };
async function get(url, file, step) {
  const r = await net.fetch(url, { headers: { 'User-Agent': 'ArberiaDeathmatch' } }); if (!r.ok) throw new Error('the server answered ' + r.status);
  if (!file) return Buffer.from(await r.arrayBuffer());
  const w = fs.createWriteStream(file), h = crypto.createHash('sha256'), rd = r.body.getReader(); let n = 0, bad = null; w.on('error', e => { bad = e; });
  for (;;) { const { done, value } = await rd.read(); if (done) break; const b = Buffer.from(value); h.update(b); n += b.length; if (bad) throw bad; if (!w.write(b)) await new Promise(s => { const k = () => { w.off('drain', k); w.off('error', k); s(); }; w.on('drain', k); w.on('error', k); }); step(n); }
  await new Promise(s => w.end(s)); if (bad) throw bad; return h.digest('hex');
}
async function fetchGame() {
  const l = JSON.parse((await get(LIST)).toString('utf8')), F = l.os && l.os[OS]; if (!F || !F.length) throw new Error('there is no version for this computer yet');
  let dir = null; for (const d of places()) { try { fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, '.w'), ''); fs.unlinkSync(path.join(d, '.w')); dir = d; break; } catch (e) {} } if (!dir) throw new Error('no folder to put it in');
  const total = F.reduce((a, f) => a + f.s, 0); let got = 0;
  for (const f of F) {
    if (!okPath(f.p) || !/^[0-9a-f]{64}$/.test(f.h)) throw new Error('the list of files is damaged');
    const dst = path.join(dir, ...f.p.split('/')); fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (!(fs.existsSync(dst) && await shaOf(dst) === f.h)) {
      let err = null;
      for (let t = 0; t < 4; t++) { if (t) await new Promise(r => setTimeout(r, 2000 * t)); try { const h = await get(f.u, dst + '.part', n => ui({ got: got + n, total, v: l.version })); if (h !== f.h) throw new Error('a file arrived damaged'); fs.rmSync(dst, { force: true }); fs.renameSync(dst + '.part', dst); err = null; break; } catch (e) { err = e; } }
      if (err) throw err;
    }
    if (process.platform !== 'win32' && bin(f.p)) fs.chmodSync(dst, 0o755);
    got += f.s; ui({ got, total, v: l.version });
  }
  fs.writeFileSync(path.join(dir, 'installed.txt'), l.version + '\n'); return dir;
}
async function go() { try { const d = await fetchGame(); ui({ start: 1 }); setTimeout(() => play(d), 600); } catch (e) { ui({ err: String(e && e.message || e) }); } }
if (process.argv.includes('--no-sandbox') || process.env.ARBERIA_NOSANDBOX === '1') app.commandLine.appendSwitch('no-sandbox');
if (!app.requestSingleInstanceLock()) app.exit(0);
else {
  ipcMain.on('mv', (e, a) => { if (a === 'again') go(); else if (a === 'old') old(); else if (a === 'quit') app.exit(0); });
  app.on('window-all-closed', () => {});
  app.whenReady().then(() => {
    const d = have(); if (d) return play(d);
    win = new BrowserWindow({ width: 560, height: 330, resizable: false, frame: false, backgroundColor: '#14102a', icon: path.join(__dirname, 'build', 'icon.png'), webPreferences: { nodeIntegration: true, contextIsolation: false } });
    win.on('closed', () => { if (win && !wentOld) app.exit(0); }); win.webContents.once('did-finish-load', go); win.loadFile(path.join(__dirname, 'moving.html'));
  });
}
}
