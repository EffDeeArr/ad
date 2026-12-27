const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(4000);
const M=await p.evaluate(()=>{const cl=F=>F.filter(f=>f&&f.p&&f.p.length>2).map(f=>({p:f.p,n:f.n||null,c:f.c.map(x=>Math.max(0,Math.min(255,Math.round(x)))),e:f.e||f.em?1:0}));const D=[44,46,54];
 const bulb=[...vmBox(0,.09,0,.05,.05,.05,D),...vmCyl(0,-.02,0,.055,.09,[255,240,200],{ax:'y',n:8,e:1}).map(f=>(f.e=1,f)),...vmCyl(0,.075,0,.12,.03,D,{ax:'y',n:10})];
 return{wall:cl(lampMesh([255,255,255],0)),street:cl(CELPROPS.lamp()),bulb:cl(bulb),cord:cl(vmBox(0,.5,0,.012,1,.012,D))}});
fs.writeFileSync('/home/claude/q3/exp3/lamps_.json',JSON.stringify(M));console.log(Object.keys(M).map(k=>k+M[k].length));await b.close()})()
