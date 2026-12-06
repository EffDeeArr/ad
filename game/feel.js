/* ===== feel.js (0.9.413): how shooting feels =====
   - Hit markers: four short ticks round the crosshair on every hit (yellow for a headshot), a bigger red X that pops on a kill; a kill makes its own
     sound (a deep thud with a bright ring on top), a headshot kill a sharper one.
   - Impacts by surface: a bullet that hits a wall leaves a mark and throws debris that suits what the wall is made of, with its own little sound:
     stone and brick (grey chips, a puff of dust, a gritty crack), metal (a bright dent, a shower of sparks, a ping, now and then a ricochet whine) and
     wood (a splintered hole, splinters, a dull knock).
   - Casings: every gun that throws brass throws it (the Scattergun a red shell when it pumps, the Sniper a big case when the bolt comes back, the Hand
     cannon dumps six when it reloads), and each one tinkles on the floor a moment later.
   - Muzzle flashes light the room for gunmen too, not only for you (with Lighting on).
   - Tells: a monster that is about to bite or claw you rears back for a moment first (a red glint and a growl), and a gunman or spitter about to fire
     shows a white glint at its gun with a faint ring. In co-op the host tells everyone.
   (The gun model's own recoil is in index.html: vmSpring kicks harder than before.) */
const HMK={t:-9,k:0,h:0};
function hmMark(kill,head){HMK.t=T;HMK.k=kill?1:0;HMK.h=head?1:0;HMK.rt=performance.now()}
function hmDraw(){if(state!='play'||typeof ctx=='undefined')return;const now=performance.now(),age=(now-(HMK.rt||0))/1000,life=HMK.k?.5:.26;if(!(age>=0&&age<life))return;
 if(P&&(P.zoom>.6||P.deadT>0))return;const a=1-age/life,cx=LW/2,cy=LH/2,pop=HMK.k?1+.6*Math.max(0,1-age/.08):1,g0=(HMK.k?4:3.5)*pop,l=(HMK.k?5.5:3.5)*pop,col=HMK.k?(UIK.redHi||'#ff3030'):HMK.h?(UIK.goldHi||'#ffd24a'):'#ffffff';
 ctx.save();ctx.setTransform(U,0,0,U,0,0);ctx.globalAlpha=Math.min(1,a*1.6);ctx.lineCap='square';
 for(const pass of[0,1]){ctx.strokeStyle=pass?col:'rgba(0,0,0,.75)';ctx.lineWidth=(HMK.k?1.6:1.1)+(pass?0:1.4);ctx.beginPath();for(const[sx,sy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){ctx.moveTo(cx+sx*g0,cy+sy*g0);ctx.lineTo(cx+sx*(g0+l),cy+sy*(g0+l))}ctx.stroke()}
 ctx.restore()}
function hmKillSnd(head){try{const t=performance.now();if(t-(hmKillSnd.t||0)<70)return;hmKillSnd.t=t;
 snd(95,.16,'sine',.16,-45);snd(head?1760:1320,.18,'triangle',.05,head?-260:-160);setTimeout(()=>snd(head?2640:1980,.14,'sine',.03,-200),35);if(head)snd(3400,.05,'square',.012,-1200)}catch(e){}}
/* ---------- surfaces ---------- */
const FEMAT={0:'s',1:'s',2:'s',3:'s',4:'s',5:'m',6:'m',7:'s',8:'w',9:'m'};
function feMat(x,y){try{const i=(y|0)*N+(x|0);if(i<0||i>=N*N||!g[i])return's';if(GR&&GR.west)return'w';if(GR&&(GR.city||GR.rail||GR.cq||GR.br))return's';if(TH&&TH.mine)return(((x|0)*7+(y|0)*13)%3==0)?'w':'s';
 if(typeof CAS!='undefined'&&CAS||typeof SPC!='undefined'&&SPC)return'm';const w=TH&&TH.w;if(!w)return's';return FEMAT[w[(g[i]-1)%w.length]]||'s'}catch(e){return's'}}
let FES=null;function feTex(){if(FES)return FES;const T_={};
 T_.holeM=mk(g=>{const r=g.createRadialGradient(32,32,2,32,32,16);r.addColorStop(0,'rgba(20,20,26,.95)');r.addColorStop(.45,'rgba(70,72,84,.9)');r.addColorStop(.7,'rgba(210,214,226,.85)');r.addColorStop(1,'rgba(160,164,176,0)');g.fillStyle=r;g.beginPath();g.arc(32,32,16,0,7);g.fill()});
 T_.holeW=mk(g=>{g.fillStyle='rgba(26,14,6,.95)';g.beginPath();g.arc(32,32,8,0,7);g.fill();g.strokeStyle='rgba(40,22,8,.9)';g.lineWidth=2.5;for(let i=0;i<9;i++){const a=i*.7+.2,l=13+(i%3)*6;g.beginPath();g.moveTo(32+Math.cos(a)*7,32+Math.sin(a)*7);g.lineTo(32+Math.cos(a)*l,32+Math.sin(a)*l*.55);g.stroke()}g.fillStyle='rgba(214,170,110,.55)';for(let i=0;i<5;i++){const a=i*1.3+.6;g.fillRect(32+Math.cos(a)*11,32+Math.sin(a)*7,3,2)}});
 T_.chip=mk(g=>{g.fillStyle='#8d8a86';g.beginPath();g.moveTo(20,18);g.lineTo(46,22);g.lineTo(40,46);g.lineTo(16,40);g.closePath();g.fill();g.fillStyle='#b8b4ae';g.fillRect(24,22,10,8)});
 T_.splint=mk(g=>{g.fillStyle='#a8743c';g.save();g.translate(32,32);g.rotate(.5);g.fillRect(-20,-4,40,8);g.fillStyle='#d9a868';g.fillRect(-18,-3,30,3);g.restore()});
 T_.shell=mk(g=>{g.fillStyle='#8c1e1e';g.fillRect(25,14,14,30);g.fillStyle='#c93a30';g.fillRect(26,14,7,30);g.fillStyle='#d8b050';g.fillRect(24,42,16,9);g.fillStyle='#fff0a8';g.fillRect(26,43,4,7)});
 T_.bigb=mk(g=>{g.fillStyle='#8a6420';g.fillRect(26,10,12,40);g.fillStyle='#e8bf58';g.fillRect(27,10,10,38);g.fillStyle='#fff2b0';g.fillRect(27,12,3,34);g.fillStyle='#6b4a14';g.fillRect(26,46,12,5)});
 T_.glint=mk(g=>{g.translate(32,32);const r=g.createRadialGradient(0,0,0,0,0,10);r.addColorStop(0,'#fff');r.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=r;g.fillRect(-12,-12,24,24);g.fillStyle='#fffbe8';for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(-2.4,0);g.lineTo(0,-30);g.lineTo(2.4,0);g.fill()}});
 T_.glintR=mk(g=>{g.translate(32,32);const r=g.createRadialGradient(0,0,0,0,0,12);r.addColorStop(0,'#fff0f0');r.addColorStop(.4,'#ff3a2a');r.addColorStop(1,'rgba(255,40,20,0)');g.fillStyle=r;g.fillRect(-14,-14,28,28);g.fillStyle='#ff5a40';for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(-2.6,0);g.lineTo(0,-28);g.lineTo(2.6,0);g.fill()}});
 return FES=T_}
/* one impact noise: a short filtered burst and a tone; quiet, placed in the room */
let FEIT=0;/* 0.9.422: silent: the bullet-impact pings and the casing tinks squeaked on every shot */function feImpSnd(m,x,y){return;const t=performance.now();if(t-FEIT<28)return;FEIT=t;const src={x,y,r:3};try{
 if(m=='m'){snd(2100+Math.random()*900,.07,'sine',.035,-300,src);snd(4200+Math.random()*800,.03,'square',.008,-1500,src);if(Math.random()<.22)setTimeout(()=>snd(2600+Math.random()*1400,.24,'sine',.022,-1300,src),20)}
 else if(m=='w'){snd(240+Math.random()*60,.07,'triangle',.06,-90,src);snd(820,.03,'square',.012,-400,src)}
 else{snd(180+Math.random()*50,.05,'square',.03,-80,src);snd(1500+Math.random()*700,.04,'sawtooth',.012,-900,src)}}catch(e){}}
/* the player's bullet hitting a wall (replaces the old one-size-fits-all spark) */
function feImpact(a,wd,melee,hz){const c=Math.cos(a),s=Math.sin(a),d=Math.max(.05,wd-.06),x=P.x+c*d,y=P.y+s*d,z=SW?(hz!==undefined?hz:EZ):Math.max(.04,Math.min(.96,EZ+(P.pt||0)*d+(Math.random()-.5)*.06)),zr=SW?0:z,zb=SW?z:undefined;
 const m=feMat(x+c*.12,y+s*.12),X=feTex();
 DEC.push({x,y,z,t:melee?S.gash:m=='m'?X.holeM:m=='w'?X.holeW:S.hole,age:0,sz:melee?.26:m=='m'?.1:.11});if(DEC.length>200)DEC.shift();
 const back=(n,sp0,sp1,spr,t,sz,gr,life,vz)=>{for(let i=0;i<n;i++){const sp=sp0+Math.random()*(sp1-sp0),aa=a+Math.PI+(Math.random()-.5)*spr;ptcPush({x:x-c*.03,y:y-s*.03,z:zr,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,vz:(vz||1)*(.3+Math.random()*1.7),life:life*(.7+Math.random()*.6),l0:life,t,s:sz*(.7+Math.random()*.6),g:gr},zb)}};
 if(m=='m'){back(9,2,5,1.6,S.spark,.045,9,.35,1.2)}
 else if(m=='w'){back(5,1.2,3,1.4,X.splint,.05,9,.7,1.3);back(1,0,.2,.5,S.dust,.16,0,.4,.2)}
 else{back(5,1.2,3,1.4,X.chip,.035,9,.6,1.2);back(2,.4,.9,1.2,S.dust,.2,0,.55,.25);back(2,1.5,3,1.2,S.spark,.035,9,.2)}
 if(!melee)feImpSnd(m,x,y);
 if(VX)try{vxShot(a,wd,melee,hz)}catch(er){}}
/* ---------- casings ---------- */
function feTink(kind,sc){return;const n=kind=='shell'?2:3;for(let i=0;i<n;i++)setTimeout(()=>{try{if(kind=='shell')snd(520+Math.random()*160,.05,'triangle',.03/(i+1),-120);else snd((kind=='big'?2400:3400)+Math.random()*1400,.035,'triangle',.016/(i+1)*(sc||1),-400)}catch(e){}},360+i*(110+Math.random()*60)+Math.random()*80)}
function feEject(kind,sc){try{if(PTC.length>700)return;const X=feTex(),a=P.a,rx=-Math.sin(a),ry=Math.cos(a),sp=.9+Math.random()*.9,t=kind=='shell'?X.shell:kind=='big'?X.bigb:S.brass;if(!t)return;
 ptcPush({x:P.x+Math.cos(a)*.25+rx*.12,y:P.y+Math.sin(a)*.25+ry*.12,z:.38,vx:rx*sp+Math.cos(a)*.2,vy:ry*sp+Math.sin(a)*.2,vz:1.3+Math.random()*1.1,life:1.1,l0:1.1,t,s:(kind=='shell'?.05:kind=='big'?.05:.035)*(sc||1)+.02,g:9});feTink(kind,sc)}catch(e){}}
/* ---------- tells ---------- */
function tellFx(e,k){try{if(!e||e.dead)return;const X=feTex(),z=SW?swEZ(e)+SW.HH*(k?.75:.6)*(e.sc||1):.55;
 if(k){ptcPush({x:e.x,y:e.y,z,vx:0,vy:0,vz:0,life:.26,l0:.26,t:X.glintR,s:.3*(e.sc||1),g:0},SW?null:undefined);snd(130,.2,'sawtooth',.05,-60,e);snd(520,.12,'triangle',.02,260,e)}
 else{const a=Math.atan2(P.y-e.y,P.x-e.x);ptcPush({x:e.x+Math.cos(a)*.3,y:e.y+Math.sin(a)*.3,z,vx:0,vy:0,vz:0,life:.24,l0:.24,t:X.glint,s:.26,g:0},SW?null:undefined);snd(2700,.12,'sine',.022,500,e)}
 if(typeof HOSTCO=='function'&&HOSTCO()&&e.nid!==undefined)netSend({t:'amx',fl,k:'tl',n:e.nid,s:k?1:0})}catch(er){}}
addEventListener('load',()=>{
 /* hit markers and the kill sound (single player, co-op and PvP alike: whatever you hit) */
 {const _h=hit;hit=function(e,a,w,...r){const hp0=e&&e.hp,head=(typeof LZN!='undefined'&&LZN==3);const res=_h(e,a,w,...r);try{if(e&&state=='play'&&!(e.owc)&&hp0>0){const dead=e.dead||e.hp<=0;hmMark(dead,head);if(dead)hmKillSnd(head)}}catch(er){}return res}}
 {const _r=render;render=function(...a){const res=_r.apply(this,a);try{hmDraw()}catch(er){}return res}}
 impact=feImpact;
 /* casings */
 {const _e=ejectBrass;ejectBrass=function(sc){const n=PTC.length;_e(sc);if(PTC.length>n)feTink('b',sc)}}
 {const _f=fire;fire=function(...a){const n0=P.fsN|0;const r=_f.apply(this,a);try{if((P.fsN|0)!==n0&&Wp&&!Wp.m){const k=Wp.k;if(k=='Scattergun')setTimeout(()=>feEject('shell',1),300);else if(k=='Sniper')setTimeout(()=>feEject('big',1.2),700);else if(k=='Fan gun')feEject('shell',.8)}}catch(er){}return r}}
 {const _u=update;update=function(dt){const r0=P&&P.reload;_u(dt);try{if(P&&Wp&&Wp.k=='Hand cannon'&&!(r0>0)&&P.reload>0)for(let i=0;i<6;i++)setTimeout(()=>feEject('b',1.1),180+i*45)}catch(er){}}}
 /* gunmen's muzzle flashes light the room */
 {const _hf=hfire;hfire=function(e,ux,uy,d){const c0=e.cd;const r=_hf(e,ux,uy,d);try{if(e.cd!==c0&&typeof ltPush=='function')ltPush(e.x+ux*.4,e.y+uy*.4,SW?swEZ(e)+SW.HH*.55:.45,3.2,[1,.78,.42],.08,1.5)}catch(er){}return r}}
 /* tells for gunmen and spitters (the bite's wind-up is in aiStep): the moment the next shot is a third of a second away */
 {const _a=aiRun;aiRun=function(e,dt,ts,SCF){const c0=e&&e.cd,sw0=e&&e.swN;const r=_a(e,dt,ts,SCF);try{if(e&&!e.dead&&!e.pup&&!e.boss&&e.aggro&&(typeof CLI!='function'||!CLI())){
  const sh=e.traits&&e.traits.includes('shooter');if(sh&&c0>=.38&&e.cd<.38&&e.cd>0&&(e.lt||0)>.1&&Math.hypot(e.x-P.x,e.y-P.y)<14*(SW?SW.SC:1))tellFx(e,0);
  if(e.melee&&e.swN!==sw0)tellFx(e,1)}}catch(er){}return r}}
 {const _om=onMsg;onMsg=function(o){if(o&&o.t=='amx'&&o.k=='tl'){try{if(typeof CLI=='function'&&CLI()&&(o.fl|0)===fl){const e=NIDMAP[o.n|0];if(e)tellFx(e,o.s?1:0)}}catch(er){}return}return _om(o)}}
});
