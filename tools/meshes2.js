const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(4000);
const M=await p.evaluate(()=>{const o={_lord:{},_scale:{}};const cl=F=>F.filter(f=>f&&f.p&&f.p.length>2).map(f=>({p:f.p.map(v=>v.map(x=>+x.toFixed(3))),n:f.n?f.n.map(x=>+x.toFixed(2)):null,c:f.c.map(x=>Math.max(0,Math.min(255,Math.round(x)))),e:f.e?1:0}));
newRun('');const KS=['thorn','wyrm','colossus','bog','scarecrow','cinder'];
const mk=(k,a)=>{const e=Object.assign({owm:k,st:'idle',anim:0,mv:0,flash:0,ph2:0,rise:0,tongue:0,stT:0,fired:0},a);T=a.T||0;return cl(owBossMesh(e))};
const cyc=(n,L,f)=>{const r=[];for(let i=0;i<n;i++)r.push(f(i/n*L,i/n,i));return r},CL={
 thorn:k=>[cyc(12,1.963,t=>mk(k,{T:t})),cyc(12,1.963,t=>mk(k,{T:t,mv:1})),cyc(8,1,(t,u,i)=>mk(k,{st:'slam',anim:i/7})),cyc(8,1,(t,u,i)=>mk(k,{st:'roots',anim:.05*i})),cyc(8,1,(t,u,i)=>mk(k,{st:'summon',anim:i/7}))],
 wyrm:k=>[cyc(12,2.094,t=>mk(k,{T:t,st:'under'})),cyc(12,1.571,t=>mk(k,{T:t,rise:1,st:'up'})),cyc(8,1,(t,u,i)=>mk(k,{rise:.06+.94*i/7,st:'burst'})),[],[]],
 colossus:k=>[cyc(12,2.856,t=>mk(k,{T:t})),cyc(12,2.856,t=>mk(k,{T:t,mv:1})),cyc(8,1,(t,u,i)=>mk(k,{st:'throw',anim:i/7})),cyc(8,1,(t,u,i)=>mk(k,{st:'stomp',anim:i/7})),[]],
 bog:k=>[cyc(12,2.094,t=>mk(k,{T:t})),cyc(12,2.094,t=>mk(k,{T:t,st:'leap',air:1,anim:1})),cyc(8,1,(t,u,i)=>mk(k,{st:'leap',anim:i/7})),cyc(8,1,(t,u,i)=>mk(k,{st:'spit',anim:.3*i/7})),cyc(8,1,(t,u,i)=>mk(k,{st:'tongue',tongue:1.2*(i+.5)}))],
 scarecrow:k=>[cyc(12,2.094,t=>mk(k,{T:t})),cyc(12,2.094,t=>mk(k,{T:t,st:'crows'})),cyc(8,1,(t,u,i)=>mk(k,{st:'scythe',anim:i/7})),[],[]],
 cinder:k=>[cyc(12,2.094,t=>mk(k,{T:t})),cyc(12,2.094,t=>mk(k,{T:t,mv:1})),cyc(8,1,(t,u,i)=>mk(k,{st:'nova',anim:i/7})),cyc(8,1,(t,u,i)=>mk(k,{st:'charge',dash:1,mv:1,T:i*.2})),[]]};
for(const k of KS){const clips=CL[k](k),G=new Map(),tab=[];clips.forEach((c,ci)=>{tab.push(c.map(F=>{const s=F.map(f=>f.p.length+(f.e?'e':'')).join();let g=G.get(s);if(!g)G.set(s,g={i:G.size,fr:[]});g.fr.push(F);return[g.i,g.fr.length-1]}))});for(const g of G.values())o['ld_'+k+'_'+g.i]=g.fr;o._lord[k]={n:G.size,tab,f:clips[0][0].length}}
/* Vesperax in pieces */
const P0={t:0,flash:0,dim:1,ph:0,eye:.05001,core:0,lean:-.1,roll:0,hp_:0,hr:0,halo:0,hl:1,jaw:0,hand:[[-26,0,14],[26,0,14]],curl:[0,0],broken:[0,0]},R=a=>ctdMesh(Object.assign({},P0,a,{hand:(a.hand||P0.hand).map(h=>h.slice())}));
const base=R({}),key=f=>f.p.map(v=>v.map(x=>x.toFixed(2)).join()).join('|'),diff=(a)=>{const F=R(a),s=new Set();if(F.length!=base.length){return null}F.forEach((f,i)=>{if(key(f)!=key(base[i]))s.add(i)});return s};
const dHand=diff({hand:[[-20,6,20],[20,6,20]]}),dCurl=diff({curl:[1,1]}),dHead=diff({hp_:.3}),dHalo=diff({halo:.05}),dJaw=diff({jaw:1}),dEye=diff({eye:.9}),dCore=diff({core:.9});
o._dbg=[base.length,dHand&&dHand.size,dHead&&dHead.size,dHalo&&dHalo.size,dJaw&&dJaw.size,dEye&&dEye.size,dCore&&dCore.size];
/* arms start where the first hand-dependent face is */
const h0=Math.min(...dHand),U_=[...Array(h0).keys()];const pick=(F,f)=>cl(U_.filter(f).map(i=>F[i]).filter(Boolean));
const haloN=[...dHalo].filter(i=>i<h0);/* ring one and the counter-turning ring two */
const has=(s,i)=>s&&s.has(i);
const Rg=(F,ids)=>cl(ids.map(i=>F[i]));
const body=U_.filter(i=>!has(dHead,i)&&!has(dHalo,i)&&!has(dCore,i)),head=U_.filter(i=>has(dHead,i)&&!has(dJaw,i)&&!has(dEye,i)),jaw=U_.filter(i=>has(dHead,i)&&has(dJaw,i)&&!has(dEye,i)),eye=U_.filter(i=>has(dHead,i)&&has(dEye,i)),core=U_.filter(i=>!has(dHead,i)&&has(dCore,i));
const cenR=i=>{const f=base[i];let x=0,y=0;for(const v of f.p){x+=v[0];y+=v[1]}x/=f.p.length;y/=f.p.length;return Math.hypot(x,y-39)};const ring1=haloN.filter(i=>cenR(i)>10),ring2=haloN.filter(i=>cenR(i)<=10);
const rel=(F,c)=>F.map(f=>Object.assign(f,{p:f.p.map(v=>[+(v[0]-c[0]).toFixed(3),+(v[1]-c[1]).toFixed(3),+(v[2]-c[2]).toFixed(3)])}));
for(const ph of[0,2]){const s=ph?'2':'',Bp=R({ph});o['vx_body'+s]=Rg(Bp,body);o['vx_head'+s]=Rg(Bp,head);const seq=(a)=>[0,.25,.5,.75,1].map(u=>R(Object.assign({ph},a(u))));
 o['vx_jaw'+s]=seq(u=>({jaw:u})).map(F=>Rg(F,jaw));o['vx_eye'+s]=seq(u=>({eye:.0501+u*.94})).map(F=>Rg(F,eye));o['vx_core'+s]=seq(u=>({core:u})).map(F=>Rg(F,core));o['vx_ringa'+s]=rel(Rg(Bp,ring1),[0,39,-8]);o['vx_ringb'+s]=rel(Rg(Bp,ring2),[0,39,-8]);
 /* limbs, along +z from the joint; the hand flat, palm down, pointing +z */
 const K=c=>c,OB=CQC.OB,OB2=CQC.OB2,OB3=CQC.OB3,BN=CQC.BN,GD=CQC.GD,AC=ph>=2?[255,70,100]:CQC.VI,GL=ph>=2?[255,200,210]:CQC.CY,Z=(a)=>[0,0,a];
 o['vx_arm'+s]=cl([...cqLimb(Z(0),Z(19),3.4,2.6,8,OB2),...cqLimb(Z(3),Z(7),3.75,3.5,8,OB),...cqLimb(Z(19),[0,1.7,23],1.3,0,5,OB3)]);
 o['vx_fore'+s]=cl([...cqLimb(Z(0),Z(20),2.6,2,8,OB2),...cqLimb(Z(6),Z(10.5),2.95,2.75,8,GD),...cqLimb(Z(7.5),Z(8.4),3.05,3.05,8,AC,1)]);
 {const F=[];for(let i=0;i<5;i++){const a=i/5*6.2832,d=cqN([Math.cos(a)*.6,Math.sin(a)*.6,1+Math.sin(a+1)*.4]);F.push(...cqLimb([0,0,0],d.map(v=>v*(2.4+i%2)),1,0,3,i%2?AC:OB3,i%2))}F.push(...LM.gm(0,0,.6,1.1,1.1,1,1,5,GL,{e:1}));o['vx_stump'+s]=cl(F)}
 for(const k of[0,1]){const sd=k?1:-1;o['vx_hand'+k+s]=[0,.25,.5,.75,1].map(curl=>{const F=[],add=f=>F.push(...f),Pq=(a,b,c)=>[b,c,a];add(cqHex([Pq(-3,-3.2,1),Pq(-3,3.2,1),Pq(3.8,3.6,.6),Pq(3.8,-3.6,.6),Pq(-3,-2.9,-.7),Pq(-3,2.9,-.7),Pq(3.8,3.2,-.5),Pq(3.8,-3.2,-.5)],OB2));
  for(let i=0;i<4;i++){const q=-2.7+i*1.8,a=Pq(3.6,q,0),m=Pq(7+(i==1||i==2?.9:0),q*1.2,-1-curl*1.4),b=Pq(9.4+(i==1||i==2?1.1:0),q*1.25,-3-curl*2.4);add(cqLimb(a,m,.75,.6,5,OB3));add(cqLimb(m,b,.6,0,5,BN))}
  add(cqLimb(Pq(0,-sd*3.2,0),Pq(2.4,-sd*5.8,-1.2),.75,.55,5,OB3));add(cqLimb(Pq(2.4,-sd*5.8,-1.2),Pq(4.2,-sd*6.9,-2.7),.55,0,5,BN));add(LM.gm(0,1.05,.4,1.1,1.1,.15,.1,4,AC,{e:1}));return cl(F)})}}
for(const k in o)if(k.startsWith('vx_'))o._scale[k]=53.1/8;
return o});
fs.writeFileSync('exp3/meshes_boss.json',JSON.stringify(M));for(const k in M._lord)console.log(k,M._lord[k].n,M._lord[k].f);console.log(M._dbg.join(' '));for(const k in M)if(k.startsWith('vx_'))console.log(k,Array.isArray(M[k][0])?M[k].map(f=>f.length).join():M[k].length);await b.close()})()
