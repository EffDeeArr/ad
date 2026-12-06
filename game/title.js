/* ===== title.js (0.9.413): the title screen =====
   Behind the main menu the camera drifts slowly down the streets of a city floor at night, a little above head height, turning its gaze gently from side
   to side; every half a minute or so it fades to black and picks up on another long street. The floor is built from a fixed seed (always the same city)
   with nobody in it, and nothing in it moves or thinks: only the camera. It is drawn by the normal renderer, with the HUD and the gun wiped off.
   The menu eases in (the logo drops into place, the buttons slide up one after another) and a calm theme plays: slow pads, a soft plucked line and a deep
   bass from the floor-music engine (fmus.js), no drums.
   Off when the 3D renderer isn't in use, in the classic UI, or while the GPU warning is showing. */
/* 0.9.419: the page first draws the menu before this file's hooks run (they wait for the page to finish loading), so for a moment the old, plain menu
   showed before the city and the entrance. Until the title screen is set up, the menu is hidden on a dark background. */
/* (the hiding itself is in ui.js, which loads in the page's head) */
function tfReady(){try{document.documentElement.classList.add('tfready')}catch(e){}}
const TF={on:0,built:0,segs:[],si:0,u:0,fade:1,lt:0,a0:0,ph:0,fail:0};
const TF_SEED=424242;
function tfOk(){try{return !UICL&&!!(window.GLR&&GLR.ok&&GLR.want)&&!gpuBad()&&!NET&&!DM&&!BN.on}catch(e){return false}}
/* the showcase city, built like any floor but with nobody in it */
function tfBuild(){if(TF.built)return true;if(TF.fail>2)return false;const svR=typeof R!='undefined'?R:null;try{
 P={x:0,y:0,a:0,hp:100,mhp:100,dm:1,rf:1,sp:1,pw:{},cd:0,kick:0,hurt:0,last:0,hit:0,dash:0,chrono:0,chronoCd:0,nova:0,novaCd:0,dv:0,inv:0,bob:0,adr:0,ag:0,rl:1,mm:1,cdr:1,reload:0,sf:0,sh:0,zoom:0,pt:0,money:0};
 Wp=genW(WT[0]);W2=null;P.ammo=MG();try{RMOD=null}catch(e){}MAPT='';CFG.mode='classic';seed=TF_SEED;R=mul(seed);kills=0;fl=3;DBGT='city';TF.building=1;
 startFloor()}catch(e){console.error(e);TF.fail++;return false}finally{DBGT='';TF.building=0}
 try{E.length=0}catch(e){}try{if(typeof B!='undefined'&&B.length)B.length=0}catch(e){}try{INTRO=null}catch(e){}try{FMU.run=0}catch(e){}state='menu';
 /* long straight streets (road cells, not sidewalk) to drift down: runs of at least 14 open cells along a row or a column */
 const segs=[],n=N,road=i=>!g[i]&&!blk[i]&&!pit[i]&&(FH[i]||0)<.05;
 for(let y=2;y<n-2;y++){let s=-1;for(let x=1;x<n;x++){const ok=x<n-1&&road(y*n+x);if(ok&&s<0)s=x;if(!ok&&s>=0){if(x-s>=14)segs.push({x0:s+2.5,y0:y+.5,x1:x-2.5,y1:y+.5});s=-1}}}
 for(let x=2;x<n-2;x++){let s=-1;for(let y=1;y<n;y++){const ok=y<n-1&&road(y*n+x);if(ok&&s<0)s=y;if(!ok&&s>=0){if(y-s>=14)segs.push({x0:x+.5,y0:s+2.5,x1:x+.5,y1:y-2.5});s=-1}}}
 /* every other street the other way round, and a fixed shuffle */
 segs.forEach((q,k)=>{if(k%2){[q.x0,q.x1]=[q.x1,q.x0];[q.y0,q.y1]=[q.y1,q.y0]}});const rr=mul(77);for(let i=segs.length-1;i>0;i--){const j=(rr()*(i+1))|0;[segs[i],segs[j]]=[segs[j],segs[i]]}
 if(!segs.length){TF.fail++;return false}
 TF.segs=segs;TF.si=0;TF.u=0;TF.fade=1;TF.built=1;return true}
/* the run that the title screen stood in must not leak into a real one: a real run (or anything else) builds its own floor over it */
function tfDrop(){TF.built=0;TF.on=0}
function tfTitleUp(){return state=='menu'&&!!document.getElementById('go')&&ov.style.display!='none'}
function tfFrame(dt){const q=TF.segs[TF.si];if(!q)return;const L=Math.hypot(q.x1-q.x0,q.y1-q.y0),sp=.85;TF.u+=dt*sp/L;
 if(TF.u>=1){TF.si=(TF.si+1)%TF.segs.length;TF.u=0;TF.fade=1;return}
 /* fade in at the start of a street, out at its end */
 const tl=L/sp,tIn=TF.u*tl,tOut=(1-TF.u)*tl;TF.fade=Math.max(0,1-tIn/1.2,1-tOut/1.2);
 const u=TF.u,s=u*u*(3-2*u)*.15+u*.85;P.x=q.x0+(q.x1-q.x0)*s;P.y=q.y0+(q.y1-q.y0)*s;
 TF.ph+=dt;const base=Math.atan2(q.y1-q.y0,q.x1-q.x0);P.a=base+.42*Math.sin(TF.ph*.16+TF.si*1.7)+.08*Math.sin(TF.ph*.41);P.pt=-.045+.03*Math.sin(TF.ph*.23);
 P.z=0;P.cz=0;P.kick=0;P.bob=0;P.reload=0;P.zoom=0;P.hit=0;P.hurt=0;P.deadT=0;
 try{EZ=(SW?SW.EYE:.7)+.75+.12*Math.sin(TF.ph*.3)}catch(e){}
 T+=dt}
/* the fly-through overlay: a dark vignette over the picture, the fade to black between streets */
function tfDraw(){try{const c=ctx.canvas;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);if(TF.fade>0){ctx.globalAlpha=Math.min(1,TF.fade);ctx.fillStyle='#07050d';ctx.fillRect(0,0,c.width,c.height)}ctx.restore()}catch(e){}}
/* the calm theme: chords from the ordinary floor music, slow, no drums */
const TFM={nt:0,bar:0,on:0,g:null};
function tfMusic(on){try{if(!AC||AC.state!=='running'||!fmuBus())return;const now=AC.currentTime;
 if(!on){if(TFM.on){TFM.on=0;if(!FMU.on){FMU.g.gain.cancelScheduledValues(now);FMU.g.gain.setTargetAtTime(0,now,.5)}}return}
 if(FMU.on)return;if(!TFM.on){TFM.on=1;TFM.nt=now+.3;TFM.bar=0}FMU.g.gain.setTargetAtTime(.55*(AUD.u!==undefined?1:1),now,1.5);
 const M=FMU_P.reg,BAR=FMU_BAR*1.5;while(TFM.nt<now+.8){const t=TFM.nt,i=TFM.bar%4,ch=M.ch[i];const Mp=Object.assign({},M,{pad:.05,lp:900});
  fmuPad(t,ch,Mp);fmuPad(t+FMU_BAR*.5,ch,Mp);fmuBass(t,M.bs[i]-12,M);
  /* a soft plucked figure, a note every beat and a half, now and then skipping one */
  const up=ch.map(m=>m+12),pat=[0,2,1,3,2,1];for(let k=0;k<6;k++){if(TFM.bar%2&&k==5)continue;fmuPluck(t+k*BAR/6,up[pat[k]%up.length]+(TFM.bar%8>=4&&k==3?12:0),.028,TFM.bar%4==3&&k%3==0)}
  TFM.nt+=BAR;TFM.bar++}}catch(e){}}
/* the menu's entrance */
function tfCss(){if(document.getElementById('tfcss'))return;const st=document.createElement('style');st.id='tfcss';st.textContent=`
#ov.tfon{background:radial-gradient(ellipse 80% 70% at 50% 45%,rgba(10,7,20,.18),rgba(10,7,20,.62) 70%,rgba(6,4,12,.9))}
#ov.tfon .mmbg{display:none}
#ov.tfon::after{content:'';position:fixed;left:0;right:0;bottom:0;height:34vh;pointer-events:none;background:linear-gradient(transparent,rgba(8,5,16,.55));z-index:0}
#ov .mmh.tfin{animation:tfLogo .7s var(--ease-pop) both}
#ov .mmb.tfin>*{animation:tfBtn var(--t-slow) var(--ease-pop) both}
#ov .mmb.tfin>*:nth-child(1){animation-delay:.18s}#ov .mmb.tfin>*:nth-child(2){animation-delay:.25s}#ov .mmb.tfin>*:nth-child(3){animation-delay:.32s}#ov .mmb.tfin>*:nth-child(4){animation-delay:.39s}#ov .mmb.tfin>*:nth-child(5){animation-delay:.46s}#ov .mmb.tfin>*:nth-child(6){animation-delay:.53s}
#ver.tfin{animation:tfBtn .5s .6s both}
@keyframes tfLogo{from{opacity:0;transform:translateY(-6vmin) rotate(-8deg) scale(1.15)}to{opacity:1;transform:rotate(-3deg)}}
@keyframes tfBtn{from{opacity:0;transform:translateY(3.5vmin)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#ov .mmh.tfin,#ov .mmb.tfin>*,#ver.tfin{animation:none}}`;document.head.appendChild(st)}
function tfOnTitle(){try{if(tfOk()&&tfBuild()){TF.on=1;TF.fade=1;ov.classList.add('tfon')}
 /* the entrance starts after the city is built (building it holds everything up for a moment), and only then is the menu shown at all */
 if(!UICL){const h=ov.querySelector('.mmh'),b=ov.querySelector('.mmb'),v=document.getElementById('ver');for(const el of[h,b,v])if(el){el.classList.remove('tfin');void el.offsetWidth;el.classList.add('tfin')}}tfReady()
 /* the theme starts with the title (the desktop app lets sound play without a click first; a browser waits for the first click or key) */try{initAudio()}catch(e){}}catch(e){console.error(e)}}
addEventListener('pointerdown',()=>{try{initAudio()}catch(e){}},{once:true});addEventListener('keydown',()=>{try{initAudio()}catch(e){}},{once:true});
addEventListener('load',()=>{
 tfCss();
 {const _t=title;title=function(...a){const r=_t.apply(this,a);tfOnTitle();return r}}
 /* the first title screen went up before this file's hooks did */
 if(state=='menu'&&document.getElementById('go'))tfOnTitle();tfReady();
 /* anything that builds a floor for real ends the fly-through (and makes the next title screen build its city again) */
 {const _s=startFloor;startFloor=function(...a){if(!TF.building)tfDrop();return _s.apply(this,a)}}
 {const _l=loop;loop=function(t){try{const up=TF.on&&tfTitleUp();if(!up&&ov.classList.contains('tfon')&&state!='menu')ov.classList.remove('tfon');
  if(up){const dt=Math.min(.05,Math.max(0,(t-(TF.lt||t))/1000));TF.lt=t;tfFrame(dt);try{render()}catch(e){}tfDraw();tfMusic(1)}else{TF.lt=0;tfMusic(0);if(state=='menu'&&ov.classList.contains('tfon')&&!document.getElementById('go'))ov.classList.remove('tfon')}}catch(e){}return _l(t)}}
});
