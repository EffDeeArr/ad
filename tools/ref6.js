const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720}});await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(5000);
const click=async t=>p.evaluate(t=>{const e=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.innerText.trim()==t)[0];if(e)e.click();return !!e},t);
console.log(await click('Settings'));await p.waitForTimeout(700);await p.screenshot({path:'ref/set0.png'});
const o=await p.evaluate(()=>{const out=[];const B=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).slice(-1)[0];let r=B;while(r.parentElement&&r.parentElement!=document.body&&r.parentElement.tagName!='BODY')r=r.parentElement;out.push(r.id+' '+r.className);out.push(r.innerHTML.replace(/data:image[^"')]*/g,'').slice(0,60000));return out});console.log(o[0]);fs.writeFileSync('ref/set.html',o[1]);
await b.close()})()
