// the held weapons in their moving parts, and every hand-keyed move: fire, reload, reload from empty, dual reload, inspect
const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));p.on('console',m=>console.log('C',m.text().slice(0,200)));p.on('framenavigated',f=>console.log('NAV',f.url().slice(0,90)));p.on('crash',()=>console.log('CRASH'));await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(4000);
const H=fs.readFileSync('/mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html','utf8'),h0=H.indexOf('function vmDraw(bx,by,w){'),h1=H.indexOf('const F=VM_F,out=[]',h0);const SRC=H.slice(h0,h1);
const M=await p.evaluate((SRC)=>{newRun('');window.requestAnimationFrame=()=>0;state='play';
 (0,eval)('vmDraw='+SRC+'if(window.CAPV){const G={};for(const g in GA){const q=GA[g];if(q)G[g]=q}CAPV.r={g:[gx,gy,gz,pitch,yaw,roll,DWS],GA:G}}}');
 vmFlow=()=>({x:0,y:0,z:0,r:0,yw:0});vmSpring=()=>({x:0,y:0,z:0,p:0,r:0});vmCues=()=>0;vmFireCues=()=>0;window.CAPV={};
 const R5=x=>Math.round((x||0)*1e5)/1e5,o={w:[],sk:{},base:[]};
 const Fc=(w)=>{const a=vmBuild(Object.assign({hue:205},w)),c=vmBuild(Object.assign({hue:25},w));return a.F.map((f,i)=>f.p&&f.p.length>2?{p:f.p.map(v=>v.map(R5)),n:f.n.map(R5),c:f.c.map(Math.round),d:c.F[i]&&c.F[i].p.length==f.p.length?c.F[i].c.map(Math.round):f.c.map(Math.round),e:f.e?1:0,a:f.a||0,g:f.g||0,hid:f.hid?1:0,hm:f.hm?1:0,cs:f.cs===undefined?-1:f.cs,bi:f.bi!==undefined?1:0}:null).filter(Boolean)};
 const samp=()=>{vmDraw(0,0,Wp);return CAPV.r};
 const pack=(S,b0)=>{const gs=new Set();for(const s of S)for(const g in s.GA)gs.add(+g);const G=[...gs].sort((a,b)=>a-b);return{G,d:S.map(s=>[s.g.slice(0,6).map((v,i)=>R5(v-b0[i])),...G.map(g=>{const q=s.GA[g]||{};const pv=q.pv||[0,0,0];return[R5(q.rx),R5(q.ry),R5(q.rz),R5(q.tx),R5(q.ty),R5(q.tz),R5(pv[0]),R5(pv[1]),R5(pv[2]),(q.hide?1:0)|(q.on?2:0)|(q.hm>.5?4:0)|(s.GA[g]?0:8)]})])}};
 P.reload=0;P.kick=0;P.msd=0;P.ir=0;P.zoom=0;P.blkA=0;P.bob=0;P.drA=0;P.drT=0;P.mgA=0;P.fsN=1;P.fsT=-99;P.ammo=6;const T0=1000;
 WT.forEach((t,i)=>{window.__st=t.t;console.log("W",t.t);const w={k:t.t,hue:205,m:t.m?1:0,name:t.t,mag:10,rate:3,dmg:1,range:2,perk:''};Wp=w;T=T0;VM_T=T;const e={k:t.t,F:Fc({k:t.t,m:w.m}),tip:vmBuild({k:t.t,hue:205,m:w.m}).tip,hidG:vmBuild({k:t.t,hue:205,m:w.m}).hidG||[],clips:{}};
  const b={};for(const c of[true,false]){VMCEN=c;b[c?0:1]=samp().g.map(R5)}e.base=[b[0],b[1]];VMCEN=true;const b0=b[0];
  e.clips.idle=Object.assign(pack([samp()],b0),{t:1});
  if(VM_FIRE[t.t])for(const em of[0,1]){if(em&&t.t!='Pistol')continue;const S=[];P.ammo=em?0:6;for(let j=0;j<=75;j++){P.fsT=T0;T=T0+j/60+1e-4;S.push(samp())}P.fsT=-99;T=T0;P.ammo=6;e.clips[em?'fireE':'fire']=Object.assign(pack(S,b0),{t:75/60})}
  if(!w.m){for(const v of['','_e','dw']){if(v=='_e'&&!VM_RL[t.t+'_e'])continue;const S=[];if(v=='dw'){VM_DW=1}const bb=v=='dw'?samp().g.map(R5):b0;if(v=='dw')e.baseDW=bb;for(let j=0;j<=72;j++){P.reloadMax=1;P.reload=1-Math.min(.99999,j/72);if(P.reload<=0)P.reload=1e-5;P.ammo=v=='_e'?0:3;VM_CU.lk=null;S.push(samp())}VM_DW=0;P.reload=0;P.ammo=6;const c=pack(S,bb);c.t=1;c.cues=v=='dw'?VM_RL.dw.cues:(VM_RL[t.t+v]||{cues:[]}).cues;e.clips['reload'+v]=c}}
  if(w.m&&t.t!='Chain flail'){VM_DW=0}
  {const S=[],D=inspDur(t.t);for(let j=0;j<=96;j++){INSP.on=1;INSP.k=t.t;INSP.t0=T0;T=T0+Math.min(.9999,j/96)*D;state='play';INSP.dbg={k:t.t,u:Math.min(.9999,j/96)*D};S.push(samp())}INSP.dbg=null;INSP.on=0;T=T0;e.clips.insp=Object.assign(pack(S,b0),{t:D})}
  o.w.push(e)});
 console.log("A"); {const e={k:'gs',F:Fc({k:'Ninja sword',m:1,gs:1}),tip:[[0,0,1]],hidG:[]};Wp={k:'Ninja sword',hue:205,m:1,gs:1};try{e.base=[samp().g.map(R5)]}catch(x){}o.w.push(e)}
 console.log("B"); {const h=westPeacemaker();const e={k:'pm',F:Fc({k:h.k||'Hand cannon',m:0,pm:1}),tip:vmBuild({k:h.k||'Hand cannon',hue:h.hue,m:0,pm:1}).tip,hidG:[],hue:h.hue};o.w.push(e)}
 {const e={k:'shield',F:shMesh().map(f=>({p:f.p.map(v=>v.map(R5)),n:f.n.map(R5),c:f.c.map(Math.round),d:f.c.map(Math.round),e:0,a:0,g:0,hid:0,hm:0,cs:-1,bi:0})),tip:[[0,0,1]],hidG:[]};o.w.push(e)}
 console.log("C"); {const e={k:'fist',F:Fc({k:'Hands',m:1,fist:1}),tip:[[0,0,1]],hidG:[]};o.w.push(e)}
 COS.forEach((c,i)=>{if(!c||c.k!='weapon skin')return;console.log("S",i,c.w);o.sk[i]={w:c.w,F:Fc({k:c.w,m:WT.find(q=>q.t==c.w).m?1:0,sk:i})}});
 console.log("Z"); o.vmsnd=Object.keys(VM_SND);o.fcue=VM_FCUE;o.km=VM_KM;window.__J=JSON.stringify(o);return window.__J.length},SRC);let J='';for(let i=0;i<M;i+=4e6)J+=await p.evaluate(i=>__J.slice(i,i+4e6),i);const Q=JSON.parse(J);
fs.writeFileSync('exp3/vm3.json',J);for(const e of Q.w)console.log(e.k,e.F.length,'g',[...new Set(e.F.map(f=>f.g))].join(),Object.entries(e.clips||{}).map(([k,c])=>k+':'+c.d.length+'x'+c.G.join('/')).join(' '),(e.base||[]).join(' | '));console.log(Object.keys(Q.sk).length,'skins');await b.close()})().catch(e=>{console.log(e);process.exit(1)});
