/* ===== hitch.js (0.9.531): Settings > Display > Stutter check =====
   Records 20 seconds of play and reports the slow frames: how long each took, how much of it was the game's own work (update, drawing,
   people, the gun) and how much happened outside it (the browser's memory sweeps, the compositor, the driver), and whether the memory
   in use dropped on that frame (a sweep). The report is shown on a card and copied, ready to paste. */
(function(){
const H={armed:false,on:false,f:[],cur:null,last:0,play:0,DUR:20};window.HITCH=H;
const now=()=>performance.now(),heap=()=>{try{return performance.memory?performance.memory.usedJSHeapSize/1048576:0}catch(e){return 0}};
H.arm=function(){H.armed=true;H.on=false;H.f=[];H.play=0;H.last=0};
function begin(){H.on=true;H.armed=false;H.f=[];H.play=0;H.last=0}
function finish(){H.on=false;try{show(report())}catch(e){console.error(e)}}
function report(){const F=H.f.slice(1);if(F.length<10)return 'Not enough frames recorded.';
 const g=F.map(f=>f.gap).sort((a,b)=>a-b),med=g[g.length>>1],p99=g[(g.length*.99)|0],avg=F.reduce((a,f)=>a+f.gap,0)/F.length;
 const long=F.filter(f=>f.gap>Math.max(med*2.5,med+8));
 const gc=long.filter(f=>f.dh<-1.5).length,work=long.filter(f=>(f.upd+f.rnd)>f.gap*.6).length;
 const W=typeof window.W!='undefined'?window.W:0,Hh=typeof window.H!='undefined'?window.H:0;
 let natv='';try{natv=window.ARBN?ARBN.state:''}catch(e){}
 const L=[];L.push('Arberia stutter report '+(typeof GAME_VER!='undefined'?GAME_VER:''));
 L.push('frames '+F.length+'  avg '+(1000/avg).toFixed(0)+' fps  median '+med.toFixed(1)+' ms  99% '+p99.toFixed(1)+' ms  worst '+g[g.length-1].toFixed(1)+' ms');
 L.push('cap '+(typeof FPSCAP!='undefined'?FPSCAP:'?')+'  canvas '+(()=>{const c=document.querySelector('canvas');return c?c.width+'x'+c.height:''})()+'  native '+(natv||'off')+'  anime '+(window.ANIME&&ANIME.on?1:0)+'  heap '+heap().toFixed(0)+' MB');
 L.push('slow frames '+long.length+'  with a memory sweep '+gc+'  mostly game work '+work+'  mostly outside the game '+(long.length-work));
 L.push('worst frames (ms): total | update | draw (people, gun) | outside | memory change MB');
 for(const f of [...long].sort((a,b)=>b.gap-a.gap).slice(0,15))L.push(' '+f.gap.toFixed(1)+' | '+f.upd.toFixed(1)+' | '+f.rnd.toFixed(1)+' ('+f.hum.toFixed(1)+', '+f.vm.toFixed(1)+') | '+Math.max(0,f.gap-f.upd-f.rnd).toFixed(1)+' | '+f.dh.toFixed(1));
 /* the average split of an ordinary frame, for comparison */const q=F.filter(f=>f.gap<=med*1.2);if(q.length){const a=k=>(q.reduce((s,f)=>s+f[k],0)/q.length).toFixed(1);L.push('ordinary frame: update '+a('upd')+'  draw '+a('rnd')+' (people '+a('hum')+', gun '+a('vm')+')')}
 return L.join('\n')}
function show(t){let el=document.getElementById('hitchr');if(el)el.remove();el=document.createElement('div');el.id='hitchr';
 el.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-.6deg);z-index:99998;background:#f4ead2;color:#2a1e2e;border:3px solid #2a1e2e;box-shadow:6px 6px 0 #5b3b6b;padding:14px 16px;max-width:min(92vw,760px);font:13px/1.35 monospace;user-select:text;-webkit-user-select:text';
 el.innerHTML='<div style="font:bold 16px sans-serif;margin-bottom:6px">Stutter check</div><pre style="white-space:pre-wrap;margin:0 0 10px;user-select:text;-webkit-user-select:text"></pre><button id="hitchc">Copy</button> <button id="hitchx">Close</button> <span id="hitchm"></span>';
 el.querySelector('pre').textContent=t;document.body.appendChild(el);
 const cp=()=>{try{navigator.clipboard.writeText(t).then(()=>{el.querySelector('#hitchm').textContent='Copied.'}).catch(()=>{})}catch(e){}};cp();
 el.querySelector('#hitchc').onclick=cp;el.querySelector('#hitchx').onclick=()=>el.remove();try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
H.report=report;
addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#htb');if(!b)return;H.arm();b.textContent='Ready: play for 20 seconds'});
/* wrapped after every other add-on has wrapped, so the times cover all of their work too */
addEventListener('load',()=>setTimeout(()=>{try{
 const W2=(name,fn)=>{const f=window[fn];if(typeof f!='function')return;window[fn]=function(){if(!H.on||!H.cur)return f.apply(this,arguments);const a=now();try{return f.apply(this,arguments)}finally{H.cur[name]+=now()-a}}};
 {const _u=update;update=function(dt){const t=now();
   if(H.armed&&typeof state!='undefined'&&state=='play')begin();
   if(H.on){const hp=heap();if(H.cur&&H.last){H.cur.gap=t-H.last;H.f.push(H.cur)}H.last=t;H.cur={gap:0,upd:0,rnd:0,hum:0,vm:0,dh:H.ph?hp-H.ph:0};H.ph=hp;if(typeof state!='undefined'&&state=='play')H.play+=dt||0;if(H.play>=H.DUR){H.cur=null;finish()}}
   if(!H.on||!H.cur)return _u.apply(this,arguments);const a=now();try{return _u.apply(this,arguments)}finally{if(H.cur)H.cur.upd+=now()-a}}}
 {const _r=render;render=function(){if(!H.on||!H.cur)return _r.apply(this,arguments);const a=now();try{return _r.apply(this,arguments)}finally{if(H.cur)H.cur.rnd+=now()-a}}}
 W2('hum','drawHum');W2('vm','vmDraw');
}catch(e){console.error(e)}},0));
})();
