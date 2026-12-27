const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(6000);await p.screenshot({path:'ref/title.png'});
await p.evaluate(()=>{newRun('')});await p.waitForTimeout(1500);await p.screenshot({path:'ref/cards.png'});
await p.evaluate(()=>{fl=3;seed=7932;startFloor();state='play';P.inv=1e9});await p.waitForTimeout(6000);await p.screenshot({path:'ref/hud.png'});await b.close()})()
