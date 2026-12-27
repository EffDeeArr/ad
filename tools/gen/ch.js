// usage: node ch.js script.js  -> runs the real game in a browser with the helpers loaded
const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:320,height:200}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1;window.VXOFF=0});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(4000);
await p.evaluate(()=>{newRun('');window.requestAnimationFrame=()=>0});await p.addScriptTag({content:fs.readFileSync('dump.js','utf8')+fs.readFileSync('run1.js','utf8')+fs.readFileSync('roles.js','utf8')});
await require(process.argv[2])(p,b);await b.close()})();
