/* ===== tele.js (0.9.418): floor 29's way out is a teleporter =====
   Instead of the exit portal, floor 29 has a teleporter standing where the exit is: a pad on a low plinth, three pylons and a ring overhead.
   It's dark until the floor is clear, then it powers up (a column of light, rings climbing it). Step onto it and it takes you: you're held on the
   pad while it charges, the light rises round you and the screen goes white, and you arrive on floor 30 out of that white.
   Co-op works like the portal: whoever steps on sends the group on. */
function tpX(){return typeof fl=='number'&&fl==29&&(!NET&&!DM||(typeof CO=='function'&&CO()))&&!MAPT&&!BN.on&&!(typeof OW!='undefined'&&OW)}
let TP=null,TPW=0,TPA=0,TPM=null;
const TP_D=1.9;
/* the teleporter, in its own frame (y up), about 1.2 tall; 'on' once the floor is clear, 'k' how far through the jump */
function tpMesh(on,k){const{tb,sp,gm,bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},t=T,DK=[46,50,64],ST=[92,100,122],TR=[150,160,184],CY=on?[90,235,255]:[44,70,86],WH=[230,252,255],DIM=[30,44,56];
 /* the plinth and the pad */
 add(tb(0,0,0,.66,.6,.07,8,DK,{a0:Math.PI/8}));add(tb(0,.07,0,.54,.5,.035,8,ST,{a0:Math.PI/8}));
 for(let i=0;i<16;i++){const a=i/16*6.2832,lit=on&&((i+Math.floor(t*10))%4!=0);add(bx(Math.cos(a)*.57,.074,Math.sin(a)*.57,.13,.012,.045,lit?CY:DIM,{e:lit?1:0,ry:-a+Math.PI/2}))}
 add(tb(0,.105,0,.24,.22,.018,12,on?CY:DIM,{e:on?1:0}));add(tb(0,.105,0,.12,.1,.024,12,on?WH:DIM,{e:on?1:0}));
 /* three pylons, leaning in a little, with a light strip and a glowing tip */
 for(let i=0;i<3;i++){const a=Math.PI/2+i*2.0944,x=Math.cos(a)*.5,z=Math.sin(a)*.5,ix=-Math.cos(a),iz=-Math.sin(a);
  add(tb(x,.07,z,.075,.05,1.0,6,ST,{rx:iz*.06,rz:-ix*.06,pv:[x,.07,z]}));add(tb(x,.07,z,.1,.09,.16,6,DK));
  add(bx(x+ix*.06,.55,z+iz*.06,.03,.7,.03,CY,{e:on?1:0}));
  add(gm(x+ix*.04,1.12,z+iz*.04,.06,.06,.1,.06,4,on?WH:DIM,{e:on?1:0,ry:t*2+i}))}
 /* the crown ring overhead, held by the pylon tips */
 for(let i=0;i<14;i++){const a=i/14*6.2832+t*(on?.6:0),x=Math.cos(a)*.44,z=Math.sin(a)*.44;add(bx(x,1.2,z,.2,.045,.05,TR,{ry:-a+Math.PI/2}));add(bx(x,1.17,z,.16,.015,.035,CY,{e:on?1:0,ry:-a+Math.PI/2}))}
 /* powered: a column of light with rings climbing it; while you're jumping it thickens and runs fast */
 if(on){const n=k>0?10:5,sp_=k>0?2.6+k*4:.9;
  for(let i=0;i<n;i++){const a=i/n*6.2832+t*(k>0?6:1.6),r=.1+.08*Math.sin(t*3+i);add(bx(Math.cos(a)*r,.6,Math.sin(a)*r,.018+k*.03,1.0,.018+k*.03,i%2?CY:WH,{e:1,ry:-a}))}
  for(let j=0;j<3;j++){const y=.12+((t*sp_*.35+j/3)%1)*1.0,r=.3-.08*Math.sin((y-.1)*3);for(let i=0;i<10;i++){const a=i/10*6.2832;add(bx(Math.cos(a)*r,y,Math.sin(a)*r,.18*r/.3,.012,.02,CY,{e:1,ry:-a+Math.PI/2}))}}
  if(k>0)add(tb(0,.12,0,.32*k,.32*k,1.05,10,WH,{e:1}))}
 return F}
/* ---- the jump ---- */
function tpStart(){TP={t:0,x:ex.x,y:ex.y,a:P.a};EXARM=0;try{keys={};mdown=0}catch(e){}P.inv=99;
 try{snd(140,TP_D,'sawtooth',.05,700);snd(280,TP_D,'sine',.04,1400);for(const f of[523,659,784,1047])setTimeout(()=>snd(f,.5,'sine',.03,0),300+f*.4)}catch(e){}}
function tpGo(){TP=null;TPW=1;P.inv=1.5;try{snd(1800,.4,'sine',.05,-1500)}catch(e){}
 if(typeof CO=='function'&&CO()){P.inv=99;NXSENT=1;NXT=T;netSend({t:'nx',fl})}else nextFloor()}
function tpStep(dt){const e=TP;e.t+=dt;try{keys={};mdown=0}catch(er){}P.inv=99;EXARM=0;
 const k=Math.min(1,dt*8);P.x+=(e.x-P.x)*k;P.y+=(e.y-P.y)*k;P.jx=P.jy=0;
 if(Math.random()<dt*30)try{const a=Math.random()*6.2832,r=.15+Math.random()*.3;ptcPush({x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r,z:.1,vx:0,vy:0,vz:1.2+Math.random()*1.6,life:.7,l0:.7,t:S.spark,s:.12,g:0})}catch(er){}
 if(e.t>=TP_D)tpGo()}
/* the white the jump ends in, and arriving out of it */
function tpDraw(){const c=ctx.canvas;let a=0,cy=0;if(TP){const u=TP.t/TP_D;cy=Math.min(1,u*1.6)*.35;a=u<.62?0:Math.min(1,(u-.62)/.38)}else if(TPA>0)a=Math.min(1,TPA);
 if(a<=0&&cy<=0)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(cy>0){const g=ctx.createRadialGradient(c.width/2,c.height/2,c.height*.2,c.width/2,c.height/2,c.height*.85);g.addColorStop(0,'rgba(120,240,255,0)');g.addColorStop(1,'rgba(120,240,255,'+cy+')');ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height)}
 if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#f4feff';ctx.fillRect(0,0,c.width,c.height)}ctx.restore()}
addEventListener('load',()=>{
 /* the exit drawn as the teleporter */
 {const _d=drawPortal;drawPortal=function(s,dX,dY,plX,plY,inv,hH,Z){if(!tpX())return _d.apply(this,arguments);const dx=s.x-P.x,dy=s.y-P.y,ty=inv*(-plY*dx+plX*dy);if(ty<.15||ty>40)return;
  if(!TPM||T-TPM.t>1/30||TPM.on!==!!open||TP){TPM={t:T,on:!!open,m:tpMesh(!!open,TP?Math.min(1,TP.t/TP_D):0)}}
  drawMesh(TPM.m,s.x,s.y,SW?s.zb:FHc(s.x,s.y),SW?SW.SS:1,0,null,0,dX,dY,plX,plY,inv,hH,Z)}}
 {const _u=update;update=function(dt){if(state=='play'&&tpX()){
   if(TP){tpStep(Math.min(dt,.05));if(TP)return _u(dt)}
   else if(open&&EXARM&&P.hp>0&&!(P.deadT>0)&&!SHOPF&&Math.hypot(P.x-ex.x,P.y-ex.y)<.6*(SW?SW.SC:1)&&(!SW||Math.abs(P.z-(ex.z!==undefined?ex.z:P.z))<SW.HH))tpStart();
   if(open)try{ltPush(ex.x,ex.y,(SW?(ex.z||0):0)+.6,TP?6:3.6,[.45,.9,1],.05,TP?2.4:1.3)}catch(er){}}
  if(TPA>0&&state=='play')TPA-=dt/.9;return _u(dt)}}
 {const _r=render;render=function(...a){const r=_r.apply(this,a);try{tpDraw()}catch(er){}return r}}
 /* arriving: out of the white */
 {const _s=startFloor;startFloor=function(...a){TP=null;const w=TPW;TPW=0;if(w)TPA=1.25;else TPA=0;return _s.apply(this,a)}}
 {const _t=title;title=function(...a){TP=null;TPW=0;TPA=0;return _t.apply(this,a)}}
});
