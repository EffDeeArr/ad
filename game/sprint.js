/* ===== sprint.js (0.9.438): two movement powers =====
   Tactical Sprint: hold Shift while moving forward to sprint 50% faster with the gun lowered; double-tap Shift for a 2 s burst at 90%
   (gun canted up at the shoulder, anime speed lines), 6 s cooldown. Shooting (or melee) cancels the sprint at once and the gun comes up in 0.15 s.
   Shift is only "hold breath" while scoped, so the two never clash.
   Slide: press crouch while moving to slide: a fast low slide (longer and faster out of a sprint) that eases off over ~0.8 s.
   You can shoot the whole way and take half damage; jumping keeps the speed. A crouch press while standing still is untouched, so
   Architect's hold-crouch wall still works (and never fires off the back of a slide).
   Everything here is local to your own player: other players already see you crouch/move through the normal position updates. */

let TSL={k:1,on:0,pose:0,bpose:0,spose:0,burst:0,bcd:0,lastSh:-9,shWas:0,raise:0,sld:null,scd:0,crWas:0,fov:0,ez:0,lines:0,dustT:0,noArch:0};
const tslHas=id=>typeof P=='object'&&P&&P.pw&&(P.pw[id]|0)>0;
const tslOff=()=>state!='play'||!P||P.deadT>0||P.falling>0||SHOPF||(typeof RACE!='undefined'&&RACE)||(typeof CS!='undefined'&&CS&&CS.on)||(typeof INTRO!='undefined'&&INTRO);
const tslGround=()=>(typeof SW!='undefined'&&SW)?!!P.gr:!((P.jz||0)>0);
const tslSC=()=>(typeof SW!='undefined'&&SW)?SW.SC:1;

function tslEndSlide(){const s=TSL.sld;if(!s)return;TSL.sld=null;TSL.scd=.35;if(s.am)P.am=(P.am||1)/.5}
function tslReset(){if(TSL.sld)tslEndSlide();TSL.on=0;TSL.k=1;TSL.burst=0;TSL.raise=0;/* 0.9.489: the poses too, or a run that ends mid-sprint starts the next one with the gun stuck in the running pose */TSL.pose=0;TSL.bpose=0;TSL.spose=0;TSL.fov=0;TSL.lines=0;TSL.ez=0}

/* before the game's own update: read the keys, then either scale your speed (sprint) or drive it (slide) */
function tslPre(dt){
 const sc=tslSC(),sh=!!(keys.ShiftLeft||keys.ShiftRight),fwd=!!keys.KeyW&&!keys.KeyS,cr=!!(keys.ControlLeft||keys.ControlRight),spd=Math.hypot(P.mvx||0,P.mvy||0);
 if(TSL.raise>0)TSL.raise-=dt;if(TSL.bcd>0)TSL.bcd-=dt;if(TSL.burst>0)TSL.burst-=dt;if(TSL.scd>0)TSL.scd-=dt;
 /* --- Tactical Sprint --- */
 if(tslHas('tsp')){const scoped=(P.zoom||0)>.05;
  if(sh&&!TSL.shWas){if(T-TSL.lastSh<.3&&TSL.bcd<=0&&fwd&&!scoped){TSL.burst=2;TSL.bcd=8;try{snd(260,.35,'sawtooth',.05,900);snd(900,.25,'triangle',.04,-500)}catch(e){}}TSL.lastSh=T}
  TSL.on=sh&&fwd&&!scoped&&!TSL.sld&&(P.cr||0)<.5&&TSL.raise<=0&&!mdown?1:0;
  if(!TSL.on)TSL.burst=0}else{TSL.on=0;TSL.burst=0}
 TSL.shWas=sh;
 const tk=TSL.on?(TSL.burst>0?1.9:1.5):1;TSL.k+=(tk-TSL.k)*Math.min(1,dt*(tk>TSL.k?7:10));
 /* --- Slide --- */
 if(tslHas('sld')){
  if(cr&&!TSL.crWas&&!TSL.sld&&TSL.scd<=0&&tslGround()&&spd>.45*PSPD*sc&&!(P.zoom>.3)){
   const out=TSL.k>1.2,v0=Math.max(spd*1.6,PSPD*sc*2.3)*(out?1.2:1),dur=out?.95:.8,dx=(P.mvx||0)/spd,dy=(P.mvy||0)/spd;
   TSL.sld={t:0,dur,v0,v1:PSPD*sc*.9,dx,dy,am:1,x:P.x,y:P.y,stuck:0};P.am=(P.am||1)*.5;TSL.noArch=1;TSL.on=0;
   try{snd(170,.5,'sawtooth',.045,-110);snd(95,.3,'square',.03,-40)}catch(e){}}
  if(!cr)TSL.noArch=0}
 TSL.crWas=cr;
 const S=TSL.sld;if(S){S.t+=dt;if(S.t>=S.dur||!tslGround()&&S.t>.08){tslEndSlide();return null}
  const u=S.t/S.dur,v=S.v1+(S.v0-S.v1)*Math.pow(1-u,1.3);
  /* hold the movement keys off for this update and pre-load the speed so the game's own easing lands exactly on the slide speed,
     then let the game move you (walls, pits and stairs all work as normal) */
  const k=tslGround()?24:2.2,A=1-Math.exp(-k*dt),pre=1/Math.max(.05,1-A);P.mvx=S.dx*v*pre;P.mvy=S.dy*v*pre;S.x=P.x;S.y=P.y;S.v=v;
  const sv=keys;keys=Object.assign({},keys,{KeyW:false,KeyA:false,KeyS:false,KeyD:false,ControlLeft:true});return sv}
 return null}

function tslPost(dt,savedKeys){
 if(savedKeys){const S=TSL.sld;const jumped=!!(keys.Space||savedKeys.Space)&&!tslGround();keys=savedKeys;
  if(S){const moved=Math.hypot(P.x-S.x,P.y-S.y),want=S.v*dt;if(want>0&&moved<want*.3){if(++S.stuck>=3)tslEndSlide()}else S.stuck=0;if(jumped)tslEndSlide()}}
 /* dust kicked up in front of you while sliding */
 if(TSL.sld&&typeof ptcPush=='function'&&typeof S!='undefined'&&S.dust){TSL.dustT-=dt;if(TSL.dustT<=0){TSL.dustT=.04;const c=Math.cos(P.a),s=Math.sin(P.a);
  for(const sd of[-1,1])try{ptcPush({x:P.x+c*.55+(-s)*sd*.32,y:P.y+s*.55+c*sd*.32,z:.04,vx:-(P.mvx||0)*.35+(-s)*sd*.6,vy:-(P.mvy||0)*.35+c*sd*.6,vz:.4+Math.random()*.6,life:.45,l0:.45,t:S.dust,s:.35,g:3})}catch(e){}}}
 /* the poses the gun and camera ease toward */
 const e=(cur,t,r)=>cur+(t-cur)*Math.min(1,dt*r);
 TSL.pose=e(TSL.pose,TSL.on&&TSL.burst<=0?1:0,TSL.on?9:16);TSL.bpose=e(TSL.bpose,TSL.on&&TSL.burst>0?1:0,TSL.on?9:16);TSL.spose=e(TSL.spose,TSL.sld?1:0,TSL.sld?14:8);
 TSL.fov=e(TSL.fov,TSL.sld?9:TSL.on?(TSL.burst>0?11:6):0,6);TSL.lines=e(TSL.lines,TSL.sld||(TSL.on&&TSL.burst>0)?1:0,8)}

/* the speed lines (an anime-style rush around the edges) and the burst readiness chevrons */
function tslHud(){if(state!='play'||typeof ctx=='undefined')return;const c=ctx;c.save();c.setTransform(U,0,0,U,0,0);const lh=c.canvas.height/U;
 if(TSL.lines>.02){c.globalAlpha=.22*TSL.lines;c.strokeStyle='#fff4e2';c.lineCap='round';const cx=LW/2,cy=lh/2,R0=Math.min(LW,lh)*.42;
  for(let i=0;i<26;i++){const a=i*2.399+Math.floor(T*14)*1.7,r0=R0*(1+.18*((i*7)%5)/5),L=R0*(.35+.25*(((i*13)%7)/7));c.lineWidth=.6+((i*3)%4)*.45;c.beginPath();c.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);c.lineTo(cx+Math.cos(a)*(r0+L),cy+Math.sin(a)*(r0+L));c.stroke()}c.globalAlpha=1}
 if(tslHas('tsp')){const x=LW/2,y=lh-48,rdy=TSL.bcd<=0,f=rdy?1:Math.max(0,1-TSL.bcd/8),ink=UIK.ink||'#1a1424',gold=UIK.gold||'#ffc24a';
  const chev=(dx,col)=>{c.beginPath();c.moveTo(x+dx-3,y-3.5);c.lineTo(x+dx+1.5,y);c.lineTo(x+dx-3,y+3.5);c.lineWidth=2.6;c.strokeStyle=ink;c.stroke();c.lineWidth=1.3;c.strokeStyle=col;c.stroke()};
  c.globalAlpha=TSL.burst>0?.5+.5*Math.abs(Math.sin(T*12)):rdy?.95:.55;chev(-3,rdy?gold:'#8a8296');chev(3,rdy?gold:'#8a8296');
  if(!rdy){c.globalAlpha=.9;c.fillStyle=ink;c.fillRect(x-7,y+6,14,2.2);c.fillStyle=gold;c.fillRect(x-7,y+6,14*f,2.2)}c.globalAlpha=1}
 c.restore()}

/* shop models: a winged running shoe (Tactical Sprint), a knee pad with a scuffed shine (Slide) */
function tslShopIcon(id){try{const B=vmBox,Z=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'z',n:12},o)),RD=[214,52,64],WH=[244,244,238],BK=[36,34,44],GD=[255,206,84],CY=[120,236,255],GY=[120,124,136],DG=[60,62,74];
 if(id=='tsp')return[...B(0,.02,0,.2,.03,.075,WH),...B(-.02,.055,0,.15,.05,.07,RD),...B(.06,.04,0,.07,.035,.068,RD),...B(-.075,.095,0,.045,.07,.066,RD),...B(-.075,.135,0,.05,.018,.07,WH),
  ...B(-.01,.06,.037,.08,.008,.003,WH,{rz:.35}),...B(.02,.06,.037,.06,.008,.003,WH,{rz:.35}),...B(.03,.072,0,.03,.006,.072,BK),...B(.005,.08,0,.03,.006,.072,BK),
  ...B(-.11,.12,.0,.07,.012,.01,GD,{rz:.6,e:1}),...B(-.12,.1,.0,.07,.012,.01,GD,{rz:.35,e:1}),...B(-.12,.08,.0,.06,.012,.01,GD,{rz:.12,e:1})];
 if(id=='sld'){const OR=[255,138,48],TN=[196,170,128],m=[...B(0,.085,0,.12,.17,.04,BK),...B(0,.17,0,.1,.02,.04,BK),...B(0,.0,0,.1,.02,.04,BK),
  ...B(0,.03,-.004,.26,.028,.03,TN),...B(0,.14,-.004,.26,.028,.03,TN),...B(-.125,.03,-.004,.02,.034,.034,GY),...B(.125,.14,-.004,.02,.034,.034,GY),
  ...Z(0,.09,.022,.052,.012,OR),...Z(0,.09,.03,.03,.006,[255,186,110]),...B(-.016,.105,.034,.018,.006,.002,WH,{e:1})];
  for(let k=0;k<3;k++)m.push(...B(-.035+k*.03,.03+k*.008,.024,.04,.004,.002,WH,{rz:.5}));return m}
 }catch(e){}return null}

addEventListener('load',()=>{try{
 const vs=()=>typeof DM!='undefined'&&DM&&!(typeof CO=='function'&&CO());
 POW.push({id:'tsp',n:'Tactical Sprint',get sp(){return vs()},d:'Hold Shift to sprint 50% faster. Double-tap Shift for a 2s burst at 90%. 6s cooldown.'},
          {id:'sld',n:'Slide',get sp(){return vs()},d:'Press crouch while moving to slide. You can shoot while sliding and take half damage.'});
 try{UNIQ.add('tsp');UNIQ.add('sld')}catch(e){}

 {const _u=update;update=function(dt){if(tslOff()||!(tslHas('tsp')||tslHas('sld'))){if(TSL.sld||TSL.on||TSL.pose||TSL.bpose||TSL.spose||TSL.fov)tslReset();return _u(dt)}
   const d=Math.min(dt,.1);let sv=null;try{sv=tslPre(d)}catch(e){console.error(e)}const sp0=P.sp;const ps=P;P.sp=(P.sp||1)*TSL.k;const spK=P.sp;
   /* put the base speed back. (This used to compare against TSL.k, which firing changes mid-frame, so a shot while sprinting
      left the sprint multiplier baked in for good.) Anything the frame added on top, like a speed power, is kept. */
   try{return _u(dt)}finally{if(ps===P)P.sp=P.sp===spK?sp0:(sp0||1)+(P.sp-spK);try{tslPost(d,sv)}catch(e){if(sv)keys=sv}}}}
 /* shooting or swinging cancels the sprint; the gun takes 0.15 s to come up */
 {const _f=fire;fire=function(...a){if(TSL.on||TSL.pose>.5||TSL.bpose>.5){TSL.on=0;TSL.burst=0;TSL.k=Math.min(TSL.k,1.15);TSL.raise=.15;return}if(TSL.raise>0)return;return _f.apply(this,a)}}
 /* Architect's hold-crouch wall doesn't go off at the end of a slide */
 try{if(typeof npArchStep=='function'){const _a=npArchStep;npArchStep=function(dt){if(TSL.sld||TSL.noArch){if(typeof NWP!='undefined')NWP.arT=0;return}return _a(dt)}}}catch(e){}
 /* camera: wider while fast, lower in a slide (only for the picture: the real values are put back after) */
 {const _r=render;render=function(...a){const fo=TSL.fov,dz=TSL.spose*.11*tslSC();if(fo<.05&&dz<.001){const r=_r.apply(this,a);try{if(TSL.lines>.02||tslHas('tsp'))tslHud()}catch(e){}return r}
   const f0=typeof FOVD=='number'?FOVD:null,e0=typeof EZ=='number'?EZ:null;try{if(f0!==null)FOVD=f0+fo;if(e0!==null)EZ=e0-dz;return _r.apply(this,a)}finally{if(f0!==null)FOVD=f0;if(e0!==null)EZ=e0;try{tslHud()}catch(e){}}}}
 /* the gun: lowered and swaying in a sprint, up at the shoulder in a burst, canted in a slide */
 {const _vd=vmDraw;vmDraw=function(bx,by,w){const p=TSL.pose,b=TSL.bpose,s=TSL.spose;if(VM_IC||(p<.01&&b<.01&&s<.01))return _vd(bx,by,w);
   const c=ctx,ph=T*13.5,sw=Math.sin(ph),bb=Math.abs(Math.cos(ph));c.save();
   const px=bx+70,py=by+40;c.translate(px,py);
   c.translate(p*(10+5*sw)+b*(-26+3*sw)+s*(-4),p*(22+5*bb)+b*(-6+4*bb)+s*(9));
   c.rotate(p*(-.32+.035*sw)+b*(.42+.03*sw)+s*(-.08));c.translate(-px,-py);
   try{return _vd(bx,by,w)}finally{c.restore()}}}
 /* shop shelf models */
 {const _si=shIcon0;shIcon0=function(id,col,dk){if(id=='tsp'||id=='sld'){const m=tslShopIcon(id);if(m)return m}return _si(id,col,dk)}}
 /* a new floor or a death starts clean */
 {const _sf=startFloor;startFloor=function(...a){tslReset();TSL.bcd=0;return _sf.apply(this,a)}}
}catch(er){console.error('sprint.js',er)}});
