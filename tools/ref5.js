const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720}});await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(5000);
const click=async t=>p.evaluate(t=>{const e=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.innerText.trim()==t)[0];if(e)e.click();return !!e},t);
console.log(await click('Settings'));await p.waitForTimeout(700);await p.screenshot({path:'ref/set0.png'});
const vis=()=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.innerText.trim()).join(' | '));console.log(await vis());
const tabs=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/tab/i.test(b.className+b.id+(b.parentElement.className||''))).map(b=>b.innerText.trim()));console.log('tabs',tabs);
let i=1;for(const t of tabs){await click(t);await p.waitForTimeout(500);await p.screenshot({path:'ref/set'+(i++)+'.png'});console.log('=== '+t+'\n'+await p.evaluate(()=>{const o=document.getElementById('ov');return (o&&o.innerText||document.body.innerText).slice(0,2500)}))}
await b.close()})()
