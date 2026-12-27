const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:640,height:360}});await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(5000);
console.log(await p.evaluate(()=>{newRun('');const out=[];
for(const [k,s] of[['',777],['',31],['city',777],['west',99],['railway',5]]){seed=s;fl=3;DBGT=k;startFloor();DBGT='';
 let z0=1e9,z1=-1e9;for(let i=2;i<SW.TPo.length;i+=3){z0=Math.min(z0,SW.TPo[i]);z1=Math.max(z1,SW.TPo[i])}
 out.push(`== ${k||'dungeon'} ${s} floorKind ${floorKind(3)} P ${P.x},${P.y},${P.z} a ${P.a} z ${z0}..${z1} mats ${SW.mats.map((m,i)=>m+'/'+SW.MT[i].length).join(' ')} brushes ${SW.nB} flags ${[...new Set(SW.FFl)]} cls ${[...new Set(SW.FCls)]}`);
 out.push(' ex '+JSON.stringify(ex)+' TH '+JSON.stringify(TH).slice(0,200));
 for(const e of E.slice(0,30))out.push('  E '+[e.name,e.kind,(e.traits||[]).join('+'),'hum'+(e.hum?1:0),'boss'+(e.boss?1:0),'gun '+(e.gun||''),'hp'+(e.hp|0),'spd'+e.spd.toFixed(1),'dmg'+(e.dmg|0),'r'+e.r,'spr '+(e.spr?(e.spr.length||Object.keys(e.spr).slice(0,4)):'-'),'an '+(e.spr&&e.spr.__an?Object.keys(e.spr.__an):''),'fr '+(e.fr?Object.keys(e.fr).slice(0,8):'')].join(' | '));
 out.push(' props '+[...new Set(PRP.map(q=>q.m))].slice(0,60).join(','))}
 for(const fn of['mkMon','genMon','genHuman','aiStep','fire','hit','kill','update','mvMesh','drawMesh','propBoxes','shopInit','newRun','choose'])out.push(fn+' '+(typeof window[fn]=='function'?window[fn].length+' '+String(window[fn]).length:'-'));
 return out.join('\n')}));await b.close()})();
