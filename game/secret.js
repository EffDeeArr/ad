/* ===== secret.js (0.9.398): secret rooms =====
   An ordinary dungeon floor (not a mineshaft, city, railway, frontier town, coliseum, hideout, the Pillar Hall or any special floor) gets one or two small
   sealed rooms cut into the solid rock, each with a chest. No door or corridor leads in: one wall cell is all that separates a room from an open corridor
   or room, and the only way in is to break through it (or anywhere else) with shots, swings or explosions. The rooms are not drawn on the minimap until
   you step inside; the chest's "A hidden chest is nearby" hint (within 6.5 cells for these, through walls) is what gives one away.
   The rooms are planned from the seed and the floor number with their own random numbers (nothing else on the floor changes), so every co-op player
   gets the same rooms, and each player opens the chest for themselves like any other chest.
   Only where walls can break (vx.js): single player and co-op, 3D walls on. */
let SECR=[];
function secGen(f){SECR=[];try{
 if(f.city||f.ctf||f.cq||f.hide||f.br||f.rail||f.west||f.wild||f.cust||f.mine||TH&&TH.mine)return;
 if(typeof REGF=='undefined'||!REGF||N!==REGN)return;if(typeof ARN!='undefined'&&ARN)return;
 if(typeof SPCF!='undefined'&&SPCF||typeof CASF!='undefined'&&CASF||typeof SHOPF!='undefined'&&SHOPF)return;
 if(typeof MAPT!='undefined'&&MAPT||typeof OW!='undefined'&&OW||typeof BN!='undefined'&&BN.on)return;
 if((typeof NET!='undefined'&&NET||typeof DM!='undefined'&&DM)&&!(typeof CO=='function'&&CO()))return;
 if(typeof ROOFH!='undefined'&&ROOFH>0||typeof VXOFF!='undefined'&&VXOFF)return;
 const r=mul((((seed|0)^0x51ec7e7)+fl*92821)>>>0),ri_=(a,b)=>a+Math.floor(r()*(b-a+1)),want=1+(r()<.5?1:0),n=N;
 /* open floor reachable from the start */
 /* (from the floor's start room, not this player's spot, so every co-op player plans the same) */const sx=typeof rooms!='undefined'&&rooms&&rooms[0]?rooms[0].cx+.5:P.x,sy=typeof rooms!='undefined'&&rooms&&rooms[0]?rooms[0].cy+.5:P.y;
 const reach=new Uint8Array(n*n),q=[];const s0=(sy|0)*n+(sx|0);if(!g[s0]&&!pit[s0]){reach[s0]=1;q.push(s0)}
 while(q.length){const i=q.pop(),x=i%n,y=(i/n)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<1||Y<1||X>=n-1||Y>=n-1)continue;const j=Y*n+X;if(reach[j]||g[j]||pit[j])continue;reach[j]=1;q.push(j)}}
 const solid=i=>g[i]&&!pit[i]&&!(typeof spcCell=='function'&&spcCell(i));
 /* 0.9.528: a room sits right behind one layer of wall: one whole side of it faces open, reachable floor through a single wall cell.
    Every fitting spot is collected first; the ones with the most single-layer wall win. */
 const cand=[];for(let t=0;t<900;t++){const w=ri_(3,4),h=ri_(3,4),x=ri_(2,n-3-w),y=ri_(2,n-3-h);
  let ok=true;for(let Y=y-1;Y<=y+h&&ok;Y++)for(let X=x-1;X<=x+w;X++)if(!solid(Y*n+X)){ok=false;break}if(!ok)continue;
  /* a thin spot: a wall cell of the room's frame (not a corner) with open, reachable floor right behind it */
  const thin=[],side=[0,0,0,0];for(let X=x;X<x+w;X++){if(reach[(y-2)*n+X]){thin.push([X,y-1]);side[0]++}if(reach[(y+h+1)*n+X]){thin.push([X,y+h]);side[1]++}}for(let Y=y;Y<y+h;Y++){if(reach[Y*n+x-2]){thin.push([x-1,Y]);side[2]++}if(reach[Y*n+x+w+1]){thin.push([x+w,Y]);side[3]++}}
  if(!(side[0]==w||side[1]==w||side[2]==h||side[3]==h))continue;
  if(Math.hypot(x+w/2-sx,y+h/2-sy)<6||typeof ex!='undefined'&&ex&&Math.hypot(x+w/2-ex.x,y+h/2-ex.y)<4)continue;
  cand.push({x,y,w,h,thin,k:thin.length+r()*.5})}
 cand.sort((a,b)=>b.k-a.k);
 for(const C of cand){if(SECR.length>=want)break;const{x,y,w,h,thin}=C;
  if(SECR.some(s=>Math.abs(s.x+s.w/2-x-w/2)<w/2+s.w/2+4&&Math.abs(s.y+s.h/2-y-h/2)<h/2+s.h/2+4))continue;
  /* the frame must still be solid (an earlier room may have taken it) */let ok=true;for(let Y=y-1;Y<=y+h&&ok;Y++)for(let X=x-1;X<=x+w;X++)if(!solid(Y*n+X)){ok=false;break}if(!ok)continue;
  for(let Y=y;Y<y+h;Y++)for(let X=x;X<x+w;X++){const i=Y*n+X;g[i]=0;blk[i]=0;FH[i]=0;try{ct[i]=0}catch(e){}}
  /* the chest against the wall farthest from the thin spot */
  const tp=thin[Math.floor(r()*thin.length)];let best=null,bd=-1;for(let Y=y;Y<y+h;Y++)for(let X=x;X<x+w;X++){if(X!=x&&X!=x+w-1&&Y!=y&&Y!=y+h-1)continue;const d=Math.hypot(X-tp[0],Y-tp[1]);if(d>bd){bd=d;best=[X,Y]}}
  blk[best[1]*n+best[0]]=1;CH.push({x:best[0]+.5,y:best[1]+.5,sec:1});
  SECR.push({x,y,w,h,seen:0,thin})}
}catch(e){console.error(e)}}
/* the minimap shows a secret room once you are inside it */
function secStep(){if(!SECR.length||typeof P=='undefined'||!P)return;for(const s of SECR){if(s.seen)continue;if(P.x>=s.x&&P.x<s.x+s.w&&P.y>=s.y&&P.y<s.y+s.h){s.seen=1;try{mg.fillStyle='#6d6688';mg.fillRect(s.x,s.y,s.w,s.h)}catch(e){}try{snd(880,.25,'sine',.06,440);setTimeout(()=>snd(1320,.3,'sine',.05,660),120)}catch(e){}}}}
addEventListener('load',()=>{const _u=update;update=function(dt){_u(dt);try{secStep()}catch(e){}};const _sf=startFloor;startFloor=function(...a){SECR=[];return _sf.apply(this,a)}});
