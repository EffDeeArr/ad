/* ===== powerbadge.js (0.9.475): the round badges for powers (the run summary's "Powers taken" and anywhere else pPic is used).
   The badge's colour says what kind of power it is, and in the middle is the power's shop model drawn flat, as a small inked picture:
     gold   = passive (always on)          teal   = stat boost (more HP, speed...)
     purple = active ability (on a key)    red    = rare (boss rewards, rare scratch-offs)
   A power with no shop model keeps its old little icon, or failing that its first letter. ===== */
const PBT={pass:{c:'#ffd84a',d:'#c8741a',n:'Passive'},stat:{c:'#7fd8c6',d:'#2f8a7a',n:'Stat'},act:{c:'#c8a2ff',d:'#6e46b0',n:'Active'},rare:{c:'#ff8a78',d:'#a0142c',n:'Rare'}};
function pbType(p){if(!p)return'pass';if(p.rare)return'rare';if(p.stat)return'stat';if(typeof ACT!='undefined'&&ACT.includes(p.id))return'act';return'pass'}
/* the shop model, flat: a three-quarter view from above, faces painted back to front in a light tone of their own colour, the whole shape inked round the edge */
function pbModel(x,id,S){let F=null;try{F=shIcon(id,[210,120,60],[110,60,30])}catch(e){}if(!F||!F.length)return false;
 const ya=.75,pa=.5,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pa),sp=Math.sin(pa),L=[.45,.8,.4];
 const pr=v=>{const x1=v[0]*cy-v[2]*sy,z1=v[0]*sy+v[2]*cy,y2=v[1]*cp-z1*sp,z2=v[1]*sp+z1*cp;return[x1,-y2,z2]};
 const nr=n=>{const x1=n[0]*cy-n[2]*sy,z1=n[0]*sy+n[2]*cy;return[x1,n[1]*cp-z1*sp,n[1]*sp+z1*cp]};
 const fs=[];let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;
 for(const f of F){if(!f||!f.p||f.p.length<3)continue;const q=f.p.map(pr);const n=f.n?nr(f.n):[0,0,1];if(n[2]<-.02)continue;/* facing away */
  let z=0;for(const v of q){z+=v[2];if(v[0]<mnx)mnx=v[0];if(v[0]>mxx)mxx=v[0];if(v[1]<mny)mny=v[1];if(v[1]>mxy)mxy=v[1]}fs.push({q,z:z/q.length,n,c:f.c||[200,200,200],e:f.e})}
 if(!fs.length)return false;fs.sort((a,b)=>a.z-b.z);
 const box=S*.6,sc=box/Math.max(mxx-mnx,mxy-mny,1e-3),ox=S/2-(mnx+mxx)/2*sc,oy=S/2-(mny+mxy)/2*sc+S*.01;
 const path=f=>{x.beginPath();f.q.forEach((v,i)=>i?x.lineTo(ox+v[0]*sc,oy+v[1]*sc):x.moveTo(ox+v[0]*sc,oy+v[1]*sc));x.closePath()};
 /* the ink outline: every face stroked thick in ink first, so only the outer edge survives once the faces are painted over it */
 x.lineJoin='round';x.lineWidth=S*.05;x.strokeStyle='#1a1424';x.fillStyle='#1a1424';for(const f of fs){path(f);x.stroke();x.fill()}
 for(const f of fs){const lt=f.e?1.1:.62+.38*Math.max(0,(f.n[0]*L[0]+f.n[1]*L[1]+f.n[2]*L[2])),cr=[255,244,226],m=.42;
  const col=f.c.map((v,i)=>Math.round(Math.min(255,(cr[i]*(1-m)+v*m)*lt)));path(f);x.fillStyle=`rgb(${col})`;x.fill();x.lineWidth=.6;x.strokeStyle=`rgb(${col})`;x.stroke()}
 return true}
function pbPic(id){const key='p2|'+id;if(PKPIC[key]!==undefined)return PKPIC[key];let url='';try{const S=96,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
 const p=(typeof POW!='undefined'?POW.find(q=>q.id==id):null),T=PBT[pbType(p)];
 const bdg=new Path2D();for(let k=0;k<=24;k++){const t=k/24*6.2832,r=S*.42+Math.sin(k*2.7+id.length)*S*.012;bdg.lineTo(S/2+Math.cos(t)*r,S/2+Math.sin(t)*r)}bdg.closePath();
 x.fillStyle=T.c;x.fill(bdg);x.save();x.clip(bdg);x.fillStyle=T.d+'55';x.beginPath();x.moveTo(0,S*.78);x.lineTo(S,S*.42);x.lineTo(S,S);x.lineTo(0,S);x.fill();x.restore();
 x.lineWidth=3.5;x.strokeStyle='#1a1424';x.stroke(bdg);x.beginPath();x.arc(S/2,S/2,S*.34,0,6.2832);x.lineWidth=1.5;x.setLineDash([3,4]);x.stroke();x.setLineDash([]);
 let drawn=false;try{drawn=pbModel(x,id,S)}catch(e){drawn=false}
 if(!drawn){/* the old little icon, if the power has one */const ic=i=>{const q=document.createElement('canvas');q.width=q.height=S;const y=q.getContext('2d');const old=ctx;ctx=y;try{y.translate(S/2,S/2);y.scale(5.2,5.2);pwIcon(i,-4.5,-4.5)}finally{ctx=old}return q};
  if(PKPIC.__fb===undefined)PKPIC.__fb=ic('__no_such_power__').toDataURL();const q=ic(id);
  if(q.toDataURL()!==PKPIC.__fb)x.drawImage(q,0,0);else{x.fillStyle='#1a1424';x.font='bold 40px "DotGothic16",monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(((p&&p.n)||id||'?')[0].toUpperCase(),S/2,S/2+2)}}
 url=c.toDataURL()}catch(e){url=''}return PKPIC[key]=url}
/* the key under "Powers taken" */
function pbLegend(){return'<div class="pbl">'+['pass','stat','act','rare'].map(k=>`<span><b style="background:${PBT[k].c}"></b>${PBT[k].n}</span>`).join('')+'</div>'}
/* 0.9.501: the badges are for the run summary and the run ledger only; everywhere else (picking powers, the shop...) the old stamp
   is back, and only active abilities get one */
let PBSUM=0;
addEventListener('load',()=>{try{const _o=pPic;pPic=function(id){if(PBSUM)return pbPic(id);if(typeof ACT!='undefined'&&!ACT.includes(id))return'';return _o(id)};
  if(typeof rsHtml=='function'){const _r=rsHtml;rsHtml=function(){PBSUM=1;try{return _r.apply(this,arguments)}finally{PBSUM=0}}}
  if(typeof ledPage=='function'){const _l=ledPage;ledPage=function(){PBSUM=1;try{return _l.apply(this,arguments)}finally{PBSUM=0}}}
 }catch(e){}try{const st=document.createElement('style');st.textContent='.pbl{display:flex;gap:14px;flex-wrap:wrap;margin:-4px 0 8px;font-size:11px;opacity:.85}.pbl span{display:inline-flex;align-items:center;gap:5px}.pbl b{display:inline-block;width:11px;height:11px;border:2px solid #1a1424;border-radius:50%}';document.head.appendChild(st)}catch(e){}});
