/* ===== promptoutline.js (0.9.474): the prompts under the crosshair ("A hidden chest is nearby", "Press F to ...") are drawn on a see-through sticker in the prompt's own colour,
   cut like the HUD's paper cards (hand-cut corners, ink outline, plum offset shadow, slight tilt, a corner of halftone dots), with cream lettering
   Quick feedback over the crosshair (HEADSHOT, CRITICAL HIT) and "Reloading" stay as lettering with a black outline. ===== */
(function(){const P2=CanvasRenderingContext2D.prototype,fill=P2.fillText;let busy=0;
 const tok=k=>(typeof UIK=='object'&&UIK&&UIK[k])||({ink:'#1a1424',paper:'#f7eed6',plum:'#5e4f86'})[k];
 const hsh=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h};
 /* a see-through red sticker cut like the HUD's paper cards: uneven hand-cut corners (big-small-big-small), the ink outline, the plum offset shadow,
    a slight tilt, a corner of halftone dots, cream lettering */
 /* the sticker takes the prompt's own colour (gold for a chest, pink for a cursed one, cyan for the time component...), deepened so the cream
    lettering stays readable on it; the halftone dots are a lighter shade of the same colour */
 function rgbOf(st){let m=/^#([0-9a-f]{6})$/i.exec(st);if(m){const n=parseInt(m[1],16);return[n>>16,(n>>8)&255,n&255]}m=/rgba?\(([^)]+)\)/.exec(st);if(m){const v=m[1].split(',').map(parseFloat);return[v[0],v[1],v[2]]}return[176,24,46]}
 function shade(rgb){const L=(.299*rgb[0]+.587*rgb[1]+.114*rgb[2])/255,k=Math.min(1,.42/Math.max(.05,L));const d0=rgb.map(v=>v*k),g_=(d0[0]+d0[1]+d0[2])/3,d=d0.map(v=>Math.max(0,Math.min(255,Math.round(g_+(v-g_)*1.35))));const li=rgb.map(v=>Math.round(v+(255-v)*.45));return{deep:`rgb(${d})`,light:`rgb(${li})`}}
 const PL=[];let PLT=-1e9,PLG=-1;
 function tag(c,t,x,y,mw){const SH=shade(rgbOf(String(c.fillStyle))),fs=parseFloat((c.font.match(/([\d.]+)px/)||[0,8])[1])||8,w=Math.min(mw||1e9,c.measureText(t).width),
  px=fs*.75,W=w+px*2,H=fs*1.7,bl=c.textBaseline,h=hsh(t),rot=((h%5)-2)*.008,k=fs/10;let cy=bl=='middle'?y:bl=='top'||bl=='hanging'?y+fs/2:y-fs*.36;const cy0=cy;
  /* two prompts drawn close together (the roulette table's bet line and chip line) would overlap: a later sticker in the same frame moves down clear of the ones already placed */
  {const now=performance.now(),gt=typeof T=='number'?T:0;if(now-PLT>4||gt!==PLG)PL.length=0;PLT=now;PLG=gt;/* the same text drawn again at nearly the same spot is the game's shadow pass for that line: one sticker is enough */for(const r of PL)if(r.s===t&&Math.abs(r.x-x)<6&&Math.abs(r.y0-cy)<6)return
  let moved=1,g=0;while(moved&&g++<8){moved=0;for(const r of PL){if(Math.abs(r.x-x)<(r.W+W)/2&&cy-H/2<r.b+fs*.25&&cy+H/2>r.t){cy=r.b+fs*.25+H/2;moved=1}}}PL.push({x,W,t:cy-H/2,b:cy+H/2,s:t,y0:cy0})}
  c.save();c.translate(x,cy);c.rotate(rot);const x0=-W/2,y0=-H/2,a=c.globalAlpha;
  /* the card corner radii from STYLE.md (--r-card: 10 3 12 3 / 3 11 3 10), scaled to the lettering */
  const tl=[10*k,3*k],tr=[3*k,11*k],br=[12*k,3*k],bl_=[3*k,10*k];
  const card=(ox,oy)=>{c.beginPath();c.moveTo(x0+ox+tl[0],y0+oy);c.lineTo(x0+ox+W-tr[0],y0+oy);c.ellipse(x0+ox+W-tr[0],y0+oy+tr[1],tr[0],tr[1],0,-Math.PI/2,0);
   c.lineTo(x0+ox+W,y0+oy+H-br[1]);c.ellipse(x0+ox+W-br[0],y0+oy+H-br[1],br[0],br[1],0,0,Math.PI/2);c.lineTo(x0+ox+bl_[0],y0+oy+H);c.ellipse(x0+ox+bl_[0],y0+oy+H-bl_[1],bl_[0],bl_[1],0,Math.PI/2,Math.PI);
   c.lineTo(x0+ox,y0+oy+tl[1]);c.ellipse(x0+ox+tl[0],y0+oy+tl[1],tl[0],tl[1],0,Math.PI,Math.PI*1.5);c.closePath()};
  c.globalAlpha=a*.55;card(fs*.3,fs*.36);c.fillStyle=tok('plum');c.fill();
  c.globalAlpha=a*.7;card(0,0);c.fillStyle=SH.deep;c.fill();
  /* halftone dots in the bottom-right corner, like the corners of the menu cards */
  c.save();card(0,0);c.clip();c.globalAlpha=a*.35;c.fillStyle=SH.light;const st=fs*.42;for(let yy=y0+H*.25;yy<y0+H;yy+=st)for(let xx=x0+W*.68;xx<x0+W;xx+=st){const f=Math.min(1,((xx-(x0+W*.68))/(W*.32))*.6+((yy-(y0+H*.25))/(H*.75))*.6);if(f<.15)continue;c.beginPath();c.arc(xx+((yy/st|0)%2)*st/2,yy,st*.2*f,0,6.3);c.fill()}c.restore();
  c.globalAlpha=a;card(0,0);c.lineJoin='round';c.lineWidth=Math.max(1,fs*.14);c.strokeStyle=tok('ink');c.stroke();
  c.fillStyle=tok('cream')||'#fff4e2';c.textAlign='center';c.textBaseline='middle';busy=1;fill.call(c,t,0,fs*.05,mw);busy=0;c.restore()}
 P2.fillText=function(t,x,y,mw){
  /* distances under the arrows ("12m") are plain lettering */try{if(!busy&&!window.__noTag&&!(typeof t=='string'&&/^\d+m$/.test(t))&&typeof ctx!='undefined'&&this===ctx&&this.textAlign=='center'&&typeof LW=='number'&&Math.abs(x-LW/2)<LW*.12&&Math.abs(y-LH/2)<LH*.3&&this.globalAlpha>.05&&typeof t=='string'&&t){
   if(y>LH/2+10&&!/^Reloading/.test(t)){tag(this,t,x,y,mw);return}
   busy=1;const fs=parseFloat((this.font.match(/([\d.]+)px/)||[0,8])[1])||8;this.save();this.lineJoin='round';this.miterLimit=2;this.strokeStyle='#000';this.lineWidth=Math.max(1.6,fs*.32);
   if(mw!==undefined)this.strokeText(t,x,y,mw);else this.strokeText(t,x,y);this.restore();busy=0}}catch(e){busy=0}
  return mw!==undefined?fill.call(this,t,x,y,mw):fill.call(this,t,x,y)}})();
