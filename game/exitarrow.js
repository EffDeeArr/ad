/* ===== exitarrow.js (0.9.467): once the exit is open, an arrow in the exit's minimap colour (green) shows the way, like the ones for the last few monsters:
   at the edge of the view when the exit is off to the side or behind you, and over the exit itself (with the distance) when it is in front of you ===== */
let EXAR={t:0};
function exarOk(){return typeof open!='undefined'&&open&&!SHOPF&&state=='play'&&!(DM&&!CO())&&!(typeof KCV!='undefined'&&KCV)&&!INTRO&&!APC&&typeof ex=='object'&&ex&&isFinite(ex.x)}
function exarTri(x,y,rot,k,a,down){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);ctx.globalAlpha=a;const tri=down?[[0,7],[5.5,-3.5],[0,-1.2],[-5.5,-3.5]]:[[0,-7],[5.5,3.5],[0,1.2],[-5.5,3.5]];
 ctx.beginPath();tri.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=2.6;ctx.strokeStyle='#1a1424';ctx.stroke();ctx.fillStyle='#4dffa0';ctx.fill();ctx.restore()}
function exarText(t,x,y,a){window.__noTag=1;try{exarText0(t,x,y,a)}finally{window.__noTag=0}}
/* the distance under the exit arrow is plain lettering, never a prompt sticker */
function exarText0(t,x,y,a){ctx.globalAlpha=a;ctx.font='7px "DotGothic16",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=2.4;ctx.strokeStyle='#1a1424';ctx.strokeText(t,x,y);ctx.fillStyle='#dcffec';ctx.fillText(t,x,y)}
/* off to the side: at the edge of the view */
function exarEdge(){if(!exarOk()){EXAR.t=0;return}if(!EXAR.t)EXAR.t=T;const fa=Math.min(1,(T-EXAR.t)/.6),pu=.5+.5*Math.sin(T*4.2),half=(typeof FOVD=='number'?FOVD:73)*Math.PI/360;
 let df=Math.atan2(ex.y-P.y,ex.x-P.x)-P.a;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)<half*.8)return;
 const cx=LW/2,cy=LH/2,R0=Math.min(LW,LH)*.33,sa=df-Math.PI/2,x=cx+Math.cos(sa)*R0,y=cy+Math.sin(sa)*R0*.82,d=Math.hypot(ex.x-P.x,ex.y-P.y)/(typeof SW!='undefined'&&SW?SW.SC:1);
 ctx.save();exarTri(x,y,sa+Math.PI/2,1,fa*(.6+.25*pu),0);exarText(Math.round(d)+'m',cx+Math.cos(sa)*(R0-12),cy+Math.sin(sa)*(R0-12)*.82,fa*.8);ctx.restore();ctx.textAlign='left';ctx.textBaseline='top';ctx.globalAlpha=1}
/* in front: over the exit, even through walls */
function exarMark(proj){if(!exarOk()||!EXAR.t)return;const fa=Math.min(1,(T-EXAR.t)/.6),pu=.5+.5*Math.sin(T*4.2),half=(typeof FOVD=='number'?FOVD:73)*Math.PI/360;
 let df=Math.atan2(ex.y-P.y,ex.x-P.x)-P.a;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)>=half*.8)return;
 const sc=typeof SW!='undefined'&&SW?SW.SS:1,z=(ex.z!==undefined?ex.z:(typeof FHc=='function'?FHc(ex.x,ex.y):0))+1.25*sc,pr=proj(ex.x,ex.y,z);if(pr.ty<.15)return;
 const d=Math.hypot(ex.x-P.x,ex.y-P.y)/(typeof SW!='undefined'&&SW?SW.SC:1);if(d<1.2)return;const x=Math.max(10,Math.min(LW-10,pr.sx)),y=Math.max(16,Math.min(LH-24,pr.sy))-2-pu*2,k=Math.max(.6,Math.min(1,2.4/Math.max(1,d)+.55));
 ctx.save();exarTri(x,y,0,k,fa*(.65+.25*pu),1);exarText(Math.round(d)+'m',x,y-9*k,fa*.8);ctx.restore();ctx.textAlign='left';ctx.textBaseline='top';ctx.globalAlpha=1}
addEventListener('load',()=>{try{
 {const _h=lastHud;lastHud=function(mx,my,MSx,ox,oy,scroll,ph){const r=_h.apply(this,arguments);try{if(ph)exarEdge()}catch(er){}return r}}
 {const _m=lastMark;lastMark=function(proj){const r=_m.apply(this,arguments);try{exarMark(proj)}catch(er){}return r}}
}catch(er){console.error('exitarrow.js',er)}});
