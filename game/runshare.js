/* ===== runshare.js (0.9.509): "Copy run as image" on the run summary card. It draws the run as a picture in the game's own look
   (night background with a dot screen, the logo, the paper card with its ink outline and plum shadow, the stat tiles, the power badges and
   the weapons) and puts it on the clipboard. If the clipboard won't take it, the picture is saved as a file instead. ===== */
const RSH={snaps:[]};
function rsSnap(o){const S=RUNST||{t:0,dmg:0,best:0,bestW:'',pw:[],wp:[]};return{o:Object.assign({},o||{}),fl:(o&&o.floor!=null)?o.floor:fl,kills:(o&&o.kills!=null)?o.kills:kills,dmg:(o&&o.dmg!=null)?o.dmg:S.dmg,
 best:S.best,bestW:String(S.bestW||'').replace(/\s*\[[^\]]*\]/g,''),sh:P.sh|0,sf:P.sf|0,t:S.t,pw:(S.pw||[]).map(p=>Object.assign({},p)),wp:(S.wp||[]).map(w=>Object.assign({},w)),when:new Date()}}
function rsImg(src){return new Promise(r=>{if(!src){r(null);return}const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
/* the paper card's hand-cut corners (big-small-big-small, like STYLE.md's --r-card) */
function rsCard(c,x,y,w,h,k){const tl=[10*k,3*k],tr=[3*k,11*k],br=[12*k,3*k],bl=[3*k,10*k];c.beginPath();c.moveTo(x+tl[0],y);c.lineTo(x+w-tr[0],y);c.ellipse(x+w-tr[0],y+tr[1],tr[0],tr[1],0,-Math.PI/2,0);
 c.lineTo(x+w,y+h-br[1]);c.ellipse(x+w-br[0],y+h-br[1],br[0],br[1],0,0,Math.PI/2);c.lineTo(x+bl[0],y+h);c.ellipse(x+bl[0],y+h-bl[1],bl[0],bl[1],0,Math.PI/2,Math.PI);c.lineTo(x,y+tl[1]);c.ellipse(x+tl[0],y+tl[1],tl[0],tl[1],0,Math.PI,Math.PI*1.5);c.closePath()}
async function rsDraw(s){const F='"DotGothic16",monospace';try{await document.fonts.load('20px "DotGothic16"')}catch(e){}
 const INK='#1a1424',PAPER='#efe5cf',PLUM='#5e4f86',NIGHT='#191727',GOLD='#ffc24a',CREAM='#fffaf0';
 const W=1200,pad=48,cardX=pad,cardW=W-pad*2,cols=8,bw=(cardW-80)/cols,pwRows=Math.max(1,Math.ceil(s.pw.length/cols)),wpRows=Math.max(1,Math.ceil(s.wp.length/4));
 const H=170+28+150+62+(s.pw.length?pwRows*150:60)+8+62+(s.wp.length?wpRows*190-14:60)+64;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 /* night, a dot screen and a few speed lines */
 c.fillStyle=NIGHT;c.fillRect(0,0,W,H);c.fillStyle='#2a2440';for(let y=0;y<H;y+=14)for(let x=(y/14%2)*7;x<W;x+=14){c.beginPath();c.arc(x,y,1.6,0,6.3);c.fill()}
 c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=3;for(let i=0;i<14;i++){const y=(i*97)%H;c.beginPath();c.moveTo(W*.55+(i*53)%300,y);c.lineTo(W,y-40);c.stroke()}
 /* the logo, and the date and version on a gold tag */
 const logo=await rsImg(typeof LOGO_PNG!='undefined'?LOGO_PNG:'');if(logo){const lw=440,lh=lw*logo.height/logo.width;c.drawImage(logo,pad-6,26,lw,lh)}
 c.save();c.translate(W-pad-250,60);c.rotate(.02);c.fillStyle=PLUM;rsCard(c,6,7,250,74,1);c.fill();c.fillStyle=GOLD;rsCard(c,0,0,250,74,1);c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();
 c.fillStyle=INK;c.font='28px '+F;c.textAlign='center';c.fillText(s.o.won?'RUN COMPLETE':'RUN SUMMARY',125,34);c.font='16px '+F;
 c.fillText(s.when.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})+'  ·  v'+(typeof GAME_VER!='undefined'?GAME_VER:''),125,60);c.restore();
 /* the paper card */
 const cy=170,ch=H-cy-40;c.fillStyle=PLUM;rsCard(c,cardX+9,cy+10,cardW,ch,1.6);c.fill();c.fillStyle=PAPER;rsCard(c,cardX,cy,cardW,ch,1.6);c.fill();
 c.save();rsCard(c,cardX,cy,cardW,ch,1.6);c.clip();c.fillStyle='rgba(107,88,160,.12)';c.beginPath();c.moveTo(cardX+cardW*.62,cy+ch);c.lineTo(cardX+cardW,cy+ch*.45);c.lineTo(cardX+cardW,cy+ch);c.fill();c.restore();
 c.lineWidth=4;c.strokeStyle=INK;rsCard(c,cardX,cy,cardW,ch,1.6);c.stroke();
 /* the six stat tiles */
 const acc=s.sf?Math.round(s.sh/s.sf*100)+'%':'-',tiles=[[s.fl,'Floor reached',''],[rsNum(s.kills),'Kills',''],[rsNum(s.dmg),'Damage dealt',''],[rsNum(s.best),'Best hit',s.bestW],[acc,'Accuracy',s.sf?s.sh+' / '+s.sf+' shots':''],[rsTime(s.t),'Time','']];
 const tw=(cardW-40-5*16)/6,ty=cy+28,rot=[-1.2,.8,-.5,1.1,-.9,.6];
 /* the labels share one size: the biggest (up to 19px) at which every one of them fits on one line in its tile */
 let LF=19;for(;LF>12;LF--){c.font=LF+'px '+F;if(tiles.every(t=>c.measureText(t[1].toUpperCase()).width<=tw-26))break}
 let EF=16;for(;EF>12;EF--){c.font=EF+'px '+F;if(tiles.every(t=>!t[2]||t[1]=='Best hit'||c.measureText(t[2]).width<=tw-26))break}
 tiles.forEach((t,i)=>{const x=cardX+20+i*(tw+16);c.save();c.translate(x+tw/2,ty+56);c.rotate(rot[i]*Math.PI/180);c.fillStyle=INK;rsCard(c,-tw/2+4,-56+5,tw,112,1);c.fill();c.fillStyle=CREAM;rsCard(c,-tw/2,-56,tw,112,1);c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();
  c.textAlign='left';c.fillStyle=INK;c.font='44px '+F;c.fillText(String(t[0]),-tw/2+14,-8);c.fillStyle='#4a4462';c.font=LF+'px '+F;c.fillText(t[1].toUpperCase(),-tw/2+14,18);
  if(t[2]){c.fillStyle=INK;c.font=EF+'px '+F;let e=t[2];while(c.measureText(e).width>tw-24&&e.length>3)e=e.slice(0,-2);if(e!==t[2])e=e.slice(0,-1)+'…';c.fillText(e,-tw/2+14,42)}c.restore()});
 /* section headers like the summary's gold tags */
 const head=(txt,y)=>{c.save();c.translate(cardX+20,y);c.rotate(-.015);c.font='22px '+F;const w=c.measureText(txt).width+34;c.fillStyle=INK;rsCard(c,4,5,w,40,.9);c.fill();c.fillStyle=GOLD;rsCard(c,0,0,w,40,.9);c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();c.fillStyle=INK;c.textAlign='left';c.fillText(txt,17,28);c.restore()};
 let y=ty+150;head('Powers taken',y);y+=62;
 if(!s.pw.length){c.fillStyle='#4a4462';c.font='18px '+F;c.fillText('None',cardX+30,y+30);y+=60}
 else{const pics=await Promise.all(s.pw.map(p=>{let u='';try{u=typeof pbPic=='function'?pbPic(p.id):pPic(p.id)}catch(e){}return rsImg(u)}));
  s.pw.forEach((p,i)=>{const col=i%cols,row=(i/cols)|0,x=cardX+40+col*bw+bw/2,yy=y+row*150;const im=pics[i];if(im){const sz=84;c.drawImage(im,x-sz/2,yy,sz,sz*im.height/im.width)}
   else{c.fillStyle=GOLD;c.beginPath();c.arc(x,yy+42,40,0,6.3);c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke();c.fillStyle=INK;c.font='34px '+F;c.textAlign='center';c.fillText((p.n||'?')[0],x,yy+54)}
   c.textAlign='center';c.fillStyle=p.r?'#a0142c':'#3a3150';c.font='14px '+F;let n=p.n||'';while(c.measureText(n).width>bw-6&&n.length>3)n=n.slice(0,-1);if(n!==p.n)n=n.slice(0,-1)+'…';c.fillText(n,x,yy+104);c.fillStyle='#b4690e';c.font='13px '+F;c.fillText('Floor '+p.f,x,yy+122)});
  y+=pwRows*150}
 y+=8;head('Weapons used',y);y+=62;
 if(!s.wp.length){c.fillStyle='#4a4462';c.font='18px '+F;c.textAlign='left';c.fillText('None',cardX+30,y+30)}
 else{const pics=await Promise.all(s.wp.map(w=>{let u='';try{u=wPic({k:w.k,hue:w.hue})}catch(e){}return rsImg(u)}));const ww=(cardW-60)/4;
  s.wp.forEach((w,i)=>{const col=i%4,row=(i/4)|0,x=cardX+30+col*ww+ww/2,yy=y+row*190;const im=pics[i];if(im){const sw=Math.min(ww-30,200),sh=sw*im.height/im.width;c.drawImage(im,x-sw/2,yy+Math.max(0,(110-sh)/2),sw,Math.min(sh,120))}
   c.textAlign='center';c.fillStyle='#3a3150';c.font='15px '+F;let n=w.n||'';while(c.measureText(n).width>ww-10&&n.length>3)n=n.slice(0,-1);if(n!==w.n)n=n.slice(0,-1)+'…';c.fillText(n,x,yy+140);c.fillStyle='#b4690e';c.font='13px '+F;c.fillText('from floor '+w.f,x,yy+160)})}
 return cv}
async function rsShare(btn,id){const s=RSH.snaps[id];if(!s)return;const lab=btn.textContent;btn.disabled=true;btn.textContent='Drawing…';
 try{const cv=await rsDraw(s);const blob=await new Promise(r=>cv.toBlob(r,'image/png'));let ok=false;
  /* the desktop app copies through the system clipboard; a browser uses its own clipboard */
  try{if(window.native&&typeof native.copyImage=='function')ok=!!(await native.copyImage(cv.toDataURL('image/png')))}catch(e){}
  if(!ok)try{if(navigator.clipboard&&window.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);ok=true}}catch(e){}
  if(ok){btn.textContent='Copied!'}else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='arberia-run-'+Date.now()+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);btn.textContent='Saved as a file'}}
 catch(e){console.error(e);btn.textContent='Could not copy'}
 setTimeout(()=>{btn.disabled=false;btn.textContent=lab},2200)}
addEventListener('load',()=>{
 /* the button sits at the bottom right of the summary card */
 try{const st=document.createElement('style');st.textContent='.rsum{position:relative}.rsum button.rsh{display:block;margin:1.2vmin 0 0 auto;font:inherit;font-size:min(2.6vmin,18px);padding:1vmin 2.2vmin;text-align:center!important;min-width:0!important;letter-spacing:.03em;background:var(--gold,#ffc24a)!important;color:var(--ink,#1a1424)!important;border:2px solid var(--ink,#1a1424);border-radius:var(--r-card,10px 3px 12px 3px / 3px 11px 3px 10px);box-shadow:3px 4px 0 var(--ink,#1a1424);cursor:pointer;transform:rotate(-.8deg)}.rsum button.rsh:hover{filter:brightness(1.06)}.rsum button.rsh:active{transform:translate(2px,2px) rotate(-.8deg);box-shadow:1px 2px 0 var(--ink,#1a1424)}.rsum button.rsh:disabled{opacity:.75;cursor:default}';document.head.appendChild(st)}catch(e){}
 if(typeof rsHtml=='function'){const _r=rsHtml;rsHtml=function(o){const h=_r.apply(this,arguments);try{const id=RSH.snaps.length;RSH.snaps.push(rsSnap(o));if(RSH.snaps.length>40)RSH.snaps[id-40]=null;
  const b=`<button class="rsh" onclick="rsShare(this,${id})">Copy Run as Image</button>`;const k=h.lastIndexOf('</div>');return k>=0?h.slice(0,k)+b+h.slice(k):h+b}catch(e){return h}}}
});
