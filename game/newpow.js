/* ===== newpow.js (0.9.429): six new powers =====
   Rabble Rouser: your hits sometimes turn a monster on its nearest neighbour (infight.js does the fighting).
   Recall Rounds: shots that miss stay stuck in the walls, glowing; starting a reload rips them all back to you, through anything in the way.
   Copycat: killing a monster with traits (swift, armored, volatile...) gives you the same trait for 5 seconds (0.9.430: was 10).
   Architect: hold crouch for a second and a waist-high wall of the floor's own stone rises in front of you (breakable, like any wall).
   Blood Money: at a shop's register, whatever you can't cover in money you can pay in HP, a dollar a point.
   Bloodhound: the floor's key, its chests and its secret rooms are marked on your minimap.
   None of them are offered in versus modes; all work in single player and co-op. */
const NWPV=()=>typeof DM!='undefined'&&DM&&!(typeof CO=='function'&&CO());
const NWP={rc:[],fly:[],cp:{},cpP:null,arT:0,arCd:0,arUp:1,rl0:0,am0:0,msg:'',msgT:0};
const nwp=k=>typeof P=='object'&&P&&P.pw&&(P.pw[k]|0)>0;
function npSay(t,d){NWP.msg=t;NWP.msgT=d||2}

/* ---- Rabble Rouser ---- */
function npRabble(e){if(!e||e.dead||!ifCan(e))return;let b=null,bd=10;for(const o of E){if(o===e||o.dead||o.tur||o.rp||o.pup||o.dsp)continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}}if(!b)return;
 e.ift=b;e.ift0=T;e.iftT=T;e.rabT=T+6;e.aggro=1;try{snd(300,.25,'sawtooth',.06,-200,e);snd(180,.3,'square',.04,-60,e)}catch(er){}
 try{for(let i=0;i<10;i++)ptcPush({x:e.x,y:e.y,z:(e.z||0)+.9,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:1+Math.random()*2,life:.5,l0:.5,t:S.spark,s:.18,g:3},null)}catch(er){}}

/* ---- Recall Rounds ---- */
let NWPF=0;
function npRecallLaunch(){if(!NWP.rc.length)return;const n=NWP.rc.length;for(const b of NWP.rc)NWP.fly.push({x:b.x,y:b.y,z:b.z,d:b.d,hit:new Set(),t:0,dl:Math.random()*.12});NWP.rc=[];
 try{snd(1400,.35,'sawtooth',.04,-1100);snd(500,.3,'sine',.05,600)}catch(e){}if(n>=6)npSay('RECALLED '+n,1.2)}
function npRecallStep(dt){if(!NWP.fly.length)return;const tz=(P.z||0)+.6;for(let i=NWP.fly.length-1;i>=0;i--){const b=NWP.fly[i];b.t+=dt;if(b.t<b.dl)continue;
  const dx=P.x-b.x,dy=P.y-b.y,dz=tz-b.z,d=Math.hypot(dx,dy,dz),st=Math.min(d,32*dt);if(d<.35){NWP.fly.splice(i,1);continue}
  const ox=b.x,oy=b.y;b.x+=dx/d*st;b.y+=dy/d*st;b.z+=dz/d*st;
  for(const e of E){if(e.dead||b.hit.has(e)||e.rp||e.pup)continue;const ex_=e.x-ox,ey=e.y-oy,sx=b.x-ox,sy=b.y-oy,L=sx*sx+sy*sy||1e-6,u=Math.max(0,Math.min(1,(ex_*sx+ey*sy)/L)),px=ox+sx*u-e.x,py=oy+sy*u-e.y;
   if(px*px+py*py<((e.r||.3)+.12)**2){b.hit.add(e);try{hit(e,b.d*.75,Wp)}catch(er){}try{snd(900,.05,'square',.03,-300,e)}catch(er){}}}
  try{ptcPush({x:b.x,y:b.y,z:b.z,vx:0,vy:0,vz:0,life:.14,l0:.14,t:S.spark,s:.12,g:0},null)}catch(er){}}}
let NWPSL=null;
function npSlugMesh(){if(NWPSL)return NWPSL;const{bx}=LM;NWPSL=[...bx(0,0,0,.05,.05,.05,[255,214,110],{e:1}),...bx(0,0,0,.025,.025,.09,[255,250,220],{e:1})];return NWPSL}

/* ---- Copycat ---- */
const NWPT={swift:{n:'SWIFT',on:()=>{P.sp+=.35},off:p=>{p.sp-=.35}},armored:{n:'ARMORED',on:()=>{P.am=(P.am||1)*.6},off:p=>{p.am=(p.am||1)/.6}},
 splitter:{n:'SPLITTER',pw:'boom'},phaser:{n:'PHASER',pw:'ifr'},regen:{n:'REGEN',pw:'rreg'},volatile:{n:'VOLATILE',pw:'corpse'},shooter:{n:'SHOOTER',pw:'pierce'},
 charger:{n:'CHARGER',on:()=>{P.dm*=1.3},off:p=>{p.dm/=1.3}},frenzied:{n:'FRENZIED',on:()=>{P.rf*=1.4},off:p=>{p.rf/=1.4}}};
function npCopy(tr){const d=NWPT[tr];if(!d)return;if(NWP.cpP!==P){NWP.cp={};NWP.cpP=P}const c=NWP.cp[tr];if(c){c.t=5;return}
 NWP.cp[tr]={t:5};if(d.pw)P.pw[d.pw]=(P.pw[d.pw]|0)+1;else d.on();npSay('COPIED: '+d.n,1.6);try{snd(700,.1,'triangle',.05,500);setTimeout(()=>snd(1100,.12,'triangle',.05,300),70)}catch(e){}}
function npCopyStep(dt){if(NWP.cpP!==P){NWP.cp={};NWP.cpP=P;return}for(const k in NWP.cp){const c=NWP.cp[k];c.t-=dt;if(c.t<=0){const d=NWPT[k];if(d.pw){P.pw[d.pw]=(P.pw[d.pw]|0)-1;if(P.pw[d.pw]<=0)delete P.pw[d.pw]}else d.off(P);delete NWP.cp[k]}}}

/* ---- Architect ---- */
function npBuild(cx,cy,a,net){const V=VX;if(!V||!V.mats||!V.mats.length)return false;const W=V.W,n=V.n,NZ=V.NZ,VZ=V.VZ,H=Math.min(NZ,Math.max(2,Math.round(.78/VZ))),px=-Math.sin(a),py=Math.cos(a),fx=Math.cos(a),fy=Math.sin(a);
 let put=0,X0=1e9,Y0=1e9,X1=-1,Y1=-1;const seen=new Set();
 for(let s=-.9;s<=.9;s+=.12)for(let t=-.22;t<=.22;t+=.11){const x=cx+px*s+fx*t,y=cy+py*s+fy*t,X=Math.floor(x*4),Y=Math.floor(y*4);if(X<4||Y<4||X>=W-4||Y>=W-4)continue;const key=Y*W+X;if(seen.has(key))continue;seen.add(key);
  const c=(Y>>2)*n+(X>>2);if(V.ctp[c]==1||g[c]&&V.ctp[c]!=2||pit[c]||Math.abs(FH[c]||0)>.01||blk[c])continue;
  const vx=(X+.5)/4,vy=(Y+.5)/4;if(!net){if(Math.hypot(vx-P.x,vy-P.y)<.42)continue}let busy=false;for(const e of E)if(!e.dead&&Math.hypot(vx-e.x,vy-e.y)<(e.r||.3)+.1){busy=true;break}if(busy)continue;
  for(let Z=0;Z<H;Z++){const o=(Z*W+Y)*W+X;if(V.d[o])continue;V.d[o]=1;V.cnt[c]++;put++}if(V.ctp[c]==0)V.ctp[c]=2;
  X0=Math.min(X0,X);Y0=Math.min(Y0,Y);X1=Math.max(X1,X);Y1=Math.max(Y1,Y)}
 if(!put)return false;try{vxDirty(X0,Y0,X1,Y1)}catch(e){}
 try{snd(70,.6,'sawtooth',.08,40,{x:cx,y:cy,r:6});snd(140,.4,'square',.04,-60,{x:cx,y:cy,r:6});for(let i=0;i<18;i++)ptcPush({x:cx+px*(Math.random()-.5)*1.8,y:cy+py*(Math.random()-.5)*1.8,z:.05,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:.8+Math.random()*1.5,life:.8,l0:.8,t:S.dust,s:.5,g:4},0)}catch(e){}
 if(!net&&typeof CO=='function'&&CO())try{netSend({t:'kdr',fl,k:'b',x:+cx.toFixed(3),y:+cy.toFixed(3),a:+a.toFixed(4)})}catch(e){}return true}
function npArchStep(dt){if(NWP.arCd>0)NWP.arCd-=dt;const cr=(P.cr||0)>.9&&!(P.deadT>0)&&!SHOPF;if(!cr){NWP.arT=0;NWP.arUp=1;return}if(!NWP.arUp||NWP.arCd>0||!VX)return;NWP.arT+=dt;
 if(NWP.arT>=1){NWP.arT=0;NWP.arUp=0;const cx=P.x+Math.cos(P.a)*1.25,cy=P.y+Math.sin(P.a)*1.25;if(npBuild(cx,cy,P.a))NWP.arCd=5;else npSay('NO ROOM TO BUILD',1.2)}}

/* ---- Bloodhound ---- */
function npHound(mx,my,MSx,ox,oy,scroll){if(!nwp('hound'))return;const c=ctx,pt=(x,y)=>[mx+(x-ox)*MSx,my+(y-oy)*MSx],ok=(x,y)=>!scroll||(x-ox>=1&&y-oy>=1&&x-ox<=63&&y-oy<=63);c.save();
 try{for(const s of(typeof SECR!='undefined'&&SECR?SECR:[])){if(!ok(s.x+s.w/2,s.y+s.h/2))continue;const[a,b]=pt(s.x,s.y);c.strokeStyle='#d69cff';c.lineWidth=1;c.setLineDash([1.5,1.5]);c.strokeRect(a,b,s.w*MSx,s.h*MSx);c.setLineDash([])}}catch(e){}
 for(const ch of CH){if(ch.open||ch.op||ch.used||!ok(ch.x,ch.y))continue;const[a,b]=pt(ch.x,ch.y),bl=.6+.4*Math.sin(T*5);c.globalAlpha=bl;c.fillStyle='#1a1424';c.fillRect(a-2.8,b-2.8,5.6,5.6);c.fillStyle=ch.cur?'#ff7ab0':'#ffc24a';c.fillRect(a-1.9,b-1.9,3.8,3.8);c.fillStyle='#1a1424';c.fillRect(a-1.9,b-.3,3.8,.7);c.globalAlpha=1}
 if(typeof KD!='undefined'&&KD&&!KD.got&&ok(KD.key.x,KD.key.y)){const[a,b]=pt(KD.key.x,KD.key.y),col=KDC[KD.col].h;c.fillStyle='#1a1424';c.beginPath();c.arc(a,b-1,2.6,0,6.2832);c.fill();c.fillRect(a-1.2,b,2.4,4.5);c.fillStyle=col;c.beginPath();c.arc(a,b-1,1.7,0,6.2832);c.fill();c.fillRect(a-.5,b,1,3.8);c.fillRect(a,b+2.6,1.6,.9)}
 c.restore()}

/* ---- shop shelf models: a bullhorn, a magnet pulling bullets, a cat-eared mask, bricks and a trowel, a coin and a drop of blood, a magnifier over a map ---- */
function npShopIcon(id){const B=vmBox,C=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'y',n:8},o)),Z=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'z',n:12},o)),S=shSph,
 RD=[206,48,56],YL=[255,214,70],GY=[150,154,166],DG=[70,72,84],BK=[30,30,38],GD=[232,184,60],WH=[244,244,238],CY=[120,230,255],BR=[150,104,62],ST=[132,128,140];
 switch(id){
 case'rabble':return[...Z(0,.13,-.07,.026,.13,RD,{r2:.075}),...Z(0,.13,.06,.078,.014,YL),...Z(0,.13,-.085,.03,.02,DG),...B(0,.07,-.035,.026,.08,.026,BK),...B(0,.115,-.02,.02,.02,.05,BK)];
 case'recall':return[...B(-.052,.085,0,.036,.12,.042,RD),...B(.052,.085,0,.036,.12,.042,RD),...B(0,.03,0,.14,.036,.042,RD),...B(-.052,.155,0,.038,.03,.044,GY),...B(.052,.155,0,.038,.03,.044,GY),
  ...C(-.03,.21,0,.012,.035,GD),...C(-.03,.245,0,.012,.012,[200,120,40],{r2:.003}),...C(.035,.235,0,.012,.035,GD),...C(.035,.27,0,.012,.012,[200,120,40],{r2:.003}),...B(0,.205,0,.012,.012,.012,[255,240,170],{e:1}),...B(.005,.25,0,.01,.01,.01,[255,240,170],{e:1})];
 case'copy':return[...B(0,.11,0,.17,.12,.022,WH),...B(0,.045,0,.12,.02,.022,WH),...B(-.06,.185,0,.045,.045,.022,WH,{rz:.78}),...B(.06,.185,0,.045,.045,.022,WH,{rz:.78}),...B(-.06,.18,.012,.022,.022,.004,[240,150,170],{rz:.78}),...B(.06,.18,.012,.022,.022,.004,[240,150,170],{rz:.78}),
  ...B(-.04,.12,.012,.035,.022,.006,BK),...B(.04,.12,.012,.035,.022,.006,BK),...B(0,.085,.012,.014,.01,.006,[240,150,170]),...B(-.045,.075,.012,.04,.004,.004,DG,{rz:.15}),...B(.045,.075,.012,.04,.004,.004,DG,{rz:-.15})];
 case'arch':return[...B(-.045,.025,0,.085,.045,.07,ST),...B(.045,.025,0,.085,.045,.07,[120,116,128]),...B(0,.073,0,.085,.045,.07,[140,136,150]),...B(-.09,.073,0,.04,.045,.07,ST),...B(.09,.073,0,.04,.045,.07,[120,116,128]),
  ...B(.03,.135,.01,.09,.008,.06,[200,204,214],{rz:-.35}),...B(-.025,.155,.01,.03,.014,.014,DG,{rz:-.35}),...B(-.06,.172,.01,.05,.022,.022,BR,{rz:-.35})];
 case'blood':return[...Z(-.03,.09,0,.07,.018,GD),...Z(-.03,.09,.018,.05,.004,[255,226,120]),...B(-.03,.09,.021,.012,.06,.003,[190,140,40]),...B(-.03,.09,.021,.04,.012,.003,[190,140,40]),
  ...S(.065,.05,.02,.035,[200,24,40]),...C(.065,.06,.02,.03,.06,[200,24,40],{r2:.002})];
 case'hound':return[...B(0,.012,0,.21,.012,.16,[236,222,180]),...B(-.05,.02,-.03,.03,.004,.004,RD,{ry:.78}),...B(-.05,.02,-.03,.03,.004,.004,RD,{ry:-.78}),...B(.03,.02,.04,.05,.004,.004,BR),...B(.0,.02,-.05,.004,.004,.06,BR),
  ...Z(.035,.115,0,.055,.014,DG),...Z(.035,.115,.002,.045,.012,CY,{e:1}),...B(-.025,.05,.006,.022,.085,.022,BR,{rz:-.72}),...B(-.004,.074,.006,.026,.02,.026,DG,{rz:-.72})];
 }return null}
/* ---- the little HUD: copied traits, and messages ---- */
function npHud(){if(state!='play'||typeof ctx=='undefined')return;const c=ctx;c.save();c.setTransform(U,0,0,U,0,0);const lh=c.canvas.height/U;c.textBaseline='middle';
 const ks=Object.keys(NWP.cp);if(ks.length&&NWP.cpP===P){c.textAlign='left';c.font='6px "DotGothic16",monospace';let y=lh-62;for(const k of ks){const t=Math.ceil(NWP.cp[k].t),s=NWPT[k].n+' '+t;c.fillStyle='#1a1424';c.fillText(s,9,y+1);c.fillStyle=UIK.gold||'#ffc24a';c.fillText(s,8,y);y-=8}}
 if(NWP.arT>0&&NWP.arUp&&NWP.arCd<=0){c.strokeStyle='#1a1424';c.lineWidth=3;c.beginPath();c.arc(LW/2,lh/2,7,-Math.PI/2,-Math.PI/2+NWP.arT*6.2832);c.stroke();c.strokeStyle=UIK.cream||'#fff4e2';c.lineWidth=1.5;c.stroke()}
 if(NWP.msgT>0&&NWP.msg){c.globalAlpha=Math.min(1,NWP.msgT*2);c.textAlign='center';c.font='bold 9px "DotGothic16",monospace';c.fillStyle='#000';c.fillText(NWP.msg,LW/2+1,lh*.3+1);c.fillStyle=UIK.goldHi||'#ffe27a';c.fillText(NWP.msg,LW/2,lh*.3);c.globalAlpha=1}c.restore()}

addEventListener('load',()=>{
 /* the cards (POW and the sets live in the page's main script, which runs after this file) */
 POW.push(
  {id:'rabble',n:'Rabble Rouser',get sp(){return NWPV()},d:'Hits have a 5% chance to turn the target on the nearest monster.'},
  {id:'recall',n:'Recall Rounds',get sp(){return NWPV()},d:'Missed shots stick in walls. Reloading pulls them back through enemies.'},
  {id:'copy',n:'Copycat',get sp(){return NWPV()},d:'Kill a monster with a trait to copy that trait for 5s.'},
  {id:'arch',n:'Architect',get sp(){return NWPV()},d:'Hold crouch for 1s to raise a stone wall in front of you. 5s cooldown.'},
  {id:'blood',n:'Blood Money',get sp(){return NWPV()},d:'Pay for shop items with HP when you are short on money.'},
  {id:'hound',n:'Bloodhound',get sp(){return NWPV()},d:'Keys, chests and secret rooms show on your minimap.'});
 try{for(const k of['rabble','recall','copy','arch','blood','hound'])UNIQ.add(k);GUNPW.add('recall')}catch(e){}
 /* their shop models (0.9.430) */
 {const _si=shIcon0;shIcon0=function(id,col,dk){const m=npShopIcon(id);return m||_si(id,col,dk)}}
 /* Rabble Rouser and Copycat watch your hits */
 {const _h=hit;hit=function(e,a,w){const r=_h(e,a,w);try{if(e){e.lastPH=T;if(nwp('rabble')&&!e.dead&&Math.random()<.05){if(typeof CLI=='function'&&CLI()){if(e.nid!==undefined)netSend({t:'kdr',fl,k:'r',n:e.nid})}else npRabble(e)}}}catch(er){}return r}}
 {const _k=kill;kill=function(e,...a){try{if(e&&!e.dead&&nwp('copy')&&T-(e.lastPH||-9)<.7&&Array.isArray(e.traits))for(const t of e.traits)npCopy(t)}catch(er){}return _k(e,...a)}}
 /* Recall Rounds: remember where your missed shots ended up */
 {const _f=fire;fire=function(...a){NWPF=1;try{return _f.apply(this,a)}finally{NWPF=0}}}
 {const _i=impact;impact=function(a,wd,melee,hz){try{if(NWPF&&!melee&&nwp('recall')&&Wp&&!Wp.m&&wd<40){const c=Math.cos(a),s=Math.sin(a),d=Math.max(.05,wd-.05);
   NWP.rc.push({x:P.x+c*d,y:P.y+s*d,z:SW?(hz!==undefined?hz:EZ):.5,d:(Array.isArray(Wp.dmg)?(Wp.dmg[0]+Wp.dmg[1])/2:Wp.dmg||10)*(P.dm||1)});if(NWP.rc.length>40)NWP.rc.shift()}}catch(er){}return _i(a,wd,melee,hz)}}
 {const _l=swList;swList=function(){const L=_l();try{if(nwp('recall'))for(const b of NWP.rc)L.push({q:12,cr:{x:b.x,y:b.y,z:b.z-.03,s:1,yaw:0,mesh:npSlugMesh(),life:99,flash:0},x:b.x,y:b.y})}catch(er){}return L}}
 {const _u=update;update=function(dt){const d=Math.min(dt,.1);if(state=='play'&&typeof P=='object'&&P){try{
   if(nwp('recall')){const rl=(P.reload||0)>0;if(rl&&!NWP.rl0)npRecallLaunch();else if(!rl&&(P.ammo|0)>(NWP.am0|0)+1&&NWP.rc.length)npRecallLaunch();NWP.rl0=rl;NWP.am0=P.ammo|0}
   npRecallStep(d);npCopyStep(d);if(nwp('arch'))npArchStep(d);if(NWP.msgT>0)NWP.msgT-=d}catch(er){console.error(er)}}return _u(dt)}}
 {const _r=render;render=function(...a){const r=_r.apply(this,a);try{npHud()}catch(er){}return r}}
 {const _pm=pingMini;pingMini=function(mx,my,MSx,ox,oy,scroll){try{npHound(mx,my,MSx,ox,oy,scroll)}catch(er){}return _pm(mx,my,MSx,ox,oy,scroll)}}
 {const _sf=startFloor;startFloor=function(...a){NWP.rc=[];NWP.fly=[];NWP.arT=0;NWP.arCd=0;return _sf.apply(this,a)}}
 /* co-op: a guest's Rabble Rouser roll (the host runs the monsters), and walls someone built */
 {const _kn=kdNet;kdNet=function(o){if(o.k=='r'){if(o.fl==fl&&!(typeof CLI=='function'&&CLI())){const e=NIDMAP[o.n|0];if(e)npRabble(e)}return}if(o.k=='b'){if(o.fl==fl&&VX)npBuild(+o.x,+o.y,+o.a,1);return}return _kn(o)}}
});
