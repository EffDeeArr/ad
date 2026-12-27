const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720}});await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(5000);
const shot=async n=>{await p.waitForTimeout(900);await p.screenshot({path:'ref/'+n+'.png'})};
await p.evaluate(()=>{newRun('')});await p.waitForTimeout(700);await p.keyboard.press('1');await shot('r_power');await p.keyboard.press('1');await p.waitForTimeout(1500);
await p.evaluate(()=>{fl=3;seed=7932;startFloor();state='play';P.inv=1e9;P.money=200;for(const k of['nova','frag','blink','turret'])give(POW.find(q=>q.id==k));P.novaCd=5});await shot('r_hud');
await p.evaluate(()=>{nextFloor()});await shot('r_next');await p.keyboard.press('1');await p.waitForTimeout(1500);
await p.evaluate(()=>{state='play';fl=5;bossFl=1;nextFloor()});await shot('r_boss');
fs.writeFileSync('ref/card.html',await p.evaluate(()=>ov.innerHTML.slice(0,6000)));
await b.close()})()
