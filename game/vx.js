/* ===== vx.js (0.9.382): destructible walls for the main mode =====
   On an ordinary floor every inner wall cell becomes 4 x 4 columns of voxels a quarter of a cell across, stacked a little under a quarter of a cell high up to
   the wall top. The walls are then drawn from those voxels (one mesh per 8 x 8 cells, rebuilt only where something changed) instead of the 3D world's own wall
   faces, bodies collide with them (bwHit), bullets and sight lines stop on them (bwCast), and everything you shoot, swing or blow up bites a piece out:
   a pistol round chips a voxel, a heavy round or a big swing a fist-sized bite, an explosion a crater. Anything no longer joined to the floor or to a wall
   that still stands falls and breaks up. A wall cell with a hole you could walk through counts as open, so enemies path through it.
   The outer walls, city shop fronts and the railway / frontier-town floors stay as they were. Single player and co-op (coopvx.js sends every bite to everyone). */
let VX=null,VXGL={list:[],n:0},VXDB=[];const VXHN=[0,0,1];
const VXCS=8;/* cells per mesh chunk */
function vxEligible(){try{const co=typeof CO=='function'&&CO();/* 0.9.394: co-op too (coopvx.js sends every bite to everyone) */if(typeof NET!='undefined'&&NET&&!co)return false;if(typeof DM!='undefined'&&DM&&!co)return false;if(typeof OW!='undefined'&&OW)return false;if(typeof OWBIG!='undefined'&&OWBIG)return false;
 if(typeof BRV!='undefined'&&BRV)return false;if(!GR||GR.rail||GR.west||GR.shop||GR.br)return false;if(typeof SHOPF!='undefined'&&SHOPF)return false;if(typeof ROOFH!='undefined'&&ROOFH>0)return false;
 if(typeof CASF!='undefined'&&CASF||typeof SPCF!='undefined'&&SPCF)return false;if(!(WHT>.5)||!TX||!TX.length)return false;if(typeof VXOFF!='undefined'&&VXOFF)return false;return true}catch(e){return false}}
/* ---- set-up: which cells are voxels, and filling them ---- */
function vxInit(){const n=N,W=n*4,top=WHT,NZ=Math.max(3,Math.round(top/.25)),VZ=top/NZ,SPL=GR&&GR.city&&top>=2?1.5:1;
 const ctp=new Uint8Array(n*n),cnt=new Uint16Array(n*n),d=new Uint8Array(W*W*NZ),mats=[],mi=new Map();
 const matOf=t=>{let k=mi.get(t);if(k===undefined){let px=null;try{px=g3dTex(t)}catch(e){}if(!px)return 0;if(typeof ANIME!='undefined'&&ANIME&&ANIME.on&&px.length==65536){let c=CELM.get(px);if(!c){c=ANIME.cel(px);CELM.set(px,c)}px=c}
   let r=0,gg=0,b=0,c=0;for(let i=0;i<px.length;i+=97){const v=px[i];r+=v&255;gg+=(v>>8)&255;b+=(v>>16)&255;c++}k=mats.length;mats.push({px,c:[r/c|0,gg/c|0,b/c|0]});mi.set(t,k)}return k};
 const spc=i=>typeof spcCell=='function'&&spcCell(i);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(!g[i])continue;let D=x>0&&y>0&&x<n-1&&y<n-1&&Math.abs(FH[i]||0)<.01&&!spc(i);
  if(D)for(let dy=-1;dy<=1&&D;dy++)for(let dx=-1;dx<=1;dx++){const j=(y+dy)*n+x+dx;if(spc(j)){D=false;break}}
  ctp[i]=D?2:1}
 for(let i=0;i<n*n;i++){if(ctp[i]!=2)continue;const x=i%n,y=(i/n)|0,t0=TX[g[i]-1],t1=TU?TU[g[i]-1]||t0:t0,m0=matOf(t0)+1,m1=matOf(t1)+1;
  for(let Z=0;Z<NZ;Z++){const m=(Z+.5)*VZ<SPL?m0:m1;for(let b=0;b<4;b++)for(let a=0;a<4;a++)d[(Z*W+y*4+b)*W+x*4+a]=m}cnt[i]=16*NZ}
 const ceil=!!((typeof CEILON!='undefined'&&CEILON)&&typeof CEIL!='undefined'&&CEIL&&top>1&&top<2);
 VX={n,W,NZ,VZ,top,ceil,SPL,ctp,cnt,d,mats,ch:new Map(),dirty:new Set(),key:typeof LTK!='undefined'?LTK:null,g0:null};
 VXDB=[];vxGLClear()}
const vxI=(X,Y,Z)=>(Z*VX.W+Y)*VX.W+X;
/* solid for drawing/joining purposes: the ground below, static walls, the voxels */
function vxSolid(X,Y,Z){const V=VX;if(Z<0)return 1;if(Z>=V.NZ)return V.ceil?1:0;if(X<0||Y<0||X>=V.W||Y>=V.W)return 1;const t=V.ctp[(Y>>2)*V.n+(X>>2)];return t==1?1:t==0?0:V.d[(Z*V.W+Y)*V.W+X]?1:0}
const vxD=(X,Y,Z)=>{const V=VX;if(Z<0||Z>=V.NZ||X<0||Y<0||X>=V.W||Y>=V.W)return 0;if(V.ctp[(Y>>2)*V.n+(X>>2)]!=2)return 0;return V.d[(Z*V.W+Y)*V.W+X]};
/* ---- the 3D world is built without these walls (they are open floor to it, so it lays floor and ceiling under and over them) ---- */
{const _gb=g3dBuild;g3dBuild=function(){VX=null;vxGLClear();VXDB=[];if(!vxEligible())return _gb();let saved=null;try{vxInit();saved=[];for(let i=0;i<VX.n*VX.n;i++)if(VX.ctp[i]==2){saved.push(i,g[i]);g[i]=0}}catch(e){console.error(e);VX=null;return _gb()}
 let r;try{r=_gb()}finally{for(let k=0;k<saved.length;k+=2)g[saved[k]]=saved[k+1]}
 try{const V=VX;for(let cy=0;cy*VXCS<V.n;cy++)for(let cx=0;cx*VXCS<V.n;cx++){let any=0;for(let y=cy*VXCS;y<Math.min(V.n,(cy+1)*VXCS)&&!any;y++)for(let x=cx*VXCS;x<Math.min(V.n,(cx+1)*VXCS);x++)if(V.ctp[y*V.n+x]==2){any=1;break}if(any)V.dirty.add(cy*1000+cx)}}catch(e){}
 return r}}
/* ---- meshes ---- */
function vxGLClear(){try{for(const b of VXGL.list)window.__vxDel&&__vxDel(b.buf)}catch(e){}VXGL={list:[],n:0};if(VX)VX.ch=new Map()}
/* 0.9.405: the wall faces now wear their textures the way the solid walls did (g3d.js): on city floors the shop-front storey (door, window, sign)
   is stretched over the bottom 1.5 units and the storeys above start over it, and the faces looking +x and -y run the texture the other way so it
   reads left to right from the street (before, signs on those sides came out mirrored and a second row of doors showed above the signs) */
function vxChunkMesh(cx,cy){const V=VX,W=V.W,NZ=V.NZ,VZ=V.VZ,SPL=V.SPL||1,band=v=>(v+.5)*VZ<SPL?0:1,tv=(b,z)=>b?1-z:(SPL-z)/SPL,X0=cx*VXCS*4,Y0=cy*VXCS*4,X1=Math.min(W,X0+VXCS*4),Y1=Math.min(W,Y0+VXCS*4),by=new Map();
 const put=(m,inner,P4,nx,ny,nz,sh,U)=>{const mt=V.mats[m-1];if(!mt)return;let a=by.get(mt.px);if(!a)by.set(mt.px,a=[]);const s0=Math.max(1,Math.min(255,Math.round(sh*(inner?.66:1)*255))),nd=nx*P4[0][0]+ny*P4[0][1]+nz*P4[0][2];
  for(const k of[0,1,2,0,2,3]){const p=P4[k],u=U[k];a.push(p[0],p[1],p[2],u[0],u[1],s0/256,24*256/s0,0,nx,ny,nz,nd)}};
 /* exterior (the wall's own face) or a face inside a hole */
 const openCell=(X,Y)=>X<0||Y<0||X>=W||Y>=W?0:V.ctp[(Y>>2)*V.n+(X>>2)]==0;
 const mask=new Int32Array(Math.max(X1-X0,Y1-Y0)*Math.max(NZ,Y1-Y0,X1-X0));
 const greedy=(wu,wv,key,emit)=>{for(let v=0;v<wv;v++)for(let u=0;u<wu;u++)mask[v*wu+u]=key(u,v);
  for(let v=0;v<wv;v++)for(let u=0;u<wu;){const k=mask[v*wu+u];if(!k){u++;continue}let w=1;while(u+w<wu&&mask[v*wu+u+w]==k)w++;let h=1;out:while(v+h<wv){for(let q=0;q<w;q++)if(mask[(v+h)*wu+u+q]!=k)break out;h++}
   for(let hh=0;hh<h;hh++)for(let q=0;q<w;q++)mask[(v+hh)*wu+u+q]=0;emit(u,v,w,h,k);u+=w}};
 /* x faces */for(const s of[1,-1])for(let X=X0;X<X1;X++){greedy(Y1-Y0,NZ,(u,v)=>{const Y=Y0+u,m=vxD(X,Y,v);if(!m||vxSolid(X+s,Y,v))return 0;return(m*2+(openCell(X+s,Y)?0:1))*2+band(v)},(u,v,w,h,k)=>{const xp=(s>0?X+1:X)/4,ya=(Y0+u)/4,yb=(Y0+u+w)/4,za=v*VZ,zb=(v+h)*VZ,b=k&1,kk=k>>1,f=s>0?-1:1;
   put(kk>>1,kk&1,[[xp,ya,za],[xp,yb,za],[xp,yb,zb],[xp,ya,zb]],s,0,0,1,[[f*ya,tv(b,za)],[f*yb,tv(b,za)],[f*yb,tv(b,zb)],[f*ya,tv(b,zb)]])})}
 /* y faces */for(const s of[1,-1])for(let Y=Y0;Y<Y1;Y++){greedy(X1-X0,NZ,(u,v)=>{const X=X0+u,m=vxD(X,Y,v);if(!m||vxSolid(X,Y+s,v))return 0;return(m*2+(openCell(X,Y+s)?0:1))*2+band(v)},(u,v,w,h,k)=>{const yp=(s>0?Y+1:Y)/4,xa=(X0+u)/4,xb=(X0+u+w)/4,za=v*VZ,zb=(v+h)*VZ,b=k&1,kk=k>>1,f=s<0?-1:1;
   put(kk>>1,kk&1,[[xa,yp,za],[xb,yp,za],[xb,yp,zb],[xa,yp,zb]],0,s,0,.72,[[f*xa,tv(b,za)],[f*xb,tv(b,za)],[f*xb,tv(b,zb)],[f*xa,tv(b,zb)]])})}
 /* tops and undersides */for(const s of[1,-1])for(let Z=0;Z<NZ;Z++){greedy(X1-X0,Y1-Y0,(u,v)=>{const m=vxD(X0+u,Y0+v,Z);if(!m||vxSolid(X0+u,Y0+v,Z+s))return 0;return m*2+(Z+s>=NZ?0:1)},(u,v,w,h,k)=>{const zp=(s>0?Z+1:Z)*VZ,xa=(X0+u)/4,xb=(X0+u+w)/4,ya=(Y0+v)/4,yb=(Y0+v+h)/4;
   put(k>>1,k&1,[[xa,ya,zp],[xb,ya,zp],[xb,yb,zp],[xa,yb,zp]],0,0,s,s>0?1:.5,[[xa,ya],[xb,ya],[xb,yb],[xa,yb]])})}
 return by}
function vxUpload(){const V=VX;if(!V||!V.dirty.size||!window.__vxBuf)return;let k=0;
 for(const key of V.dirty){if(k++>=6)break;V.dirty.delete(key);const cx=key%1000,cy=(key/1000)|0,old=V.ch.get(key);if(old)for(const b of old)__vxDel(b.buf);const by=vxChunkMesh(cx,cy),bs=[];
  for(const[px,a]of by){if(!a.length)continue;const arr=new Float32Array(a);bs.push({tex:px,n:arr.length/12,buf:__vxBuf(arr)})}V.ch.set(key,bs)}
 const L=[];for(const bs of V.ch.values())for(const b of bs)L.push(b);VXGL={list:L,n:L.length}}
/* ---- collision: a body (feet at z, half-width r, height h) ---- */
function vxHit(x,y,z,r,h){const V=VX;if(!V)return false;const VZ=V.VZ;let Z0=Math.floor(z/VZ),Z1=Math.floor((z+h)/VZ-1e-7);if(Z1<0||Z0>=V.NZ)return false;if(Z0<0)Z0=0;if(Z1>=V.NZ)Z1=V.NZ-1;
 const X0=Math.max(0,Math.floor((x-r)*4)),X1=Math.min(V.W-1,Math.floor((x+r)*4-1e-7)),Y0=Math.max(0,Math.floor((y-r)*4)),Y1=Math.min(V.W-1,Math.floor((y+r)*4-1e-7));
 for(let cy=Y0>>2;cy<=Y1>>2;cy++)for(let cx=X0>>2;cx<=X1>>2;cx++){const c=cy*V.n+cx;if(V.ctp[c]!=2||!V.cnt[c])continue;
  const a0=Math.max(X0,cx*4),a1=Math.min(X1,cx*4+3),b0=Math.max(Y0,cy*4),b1=Math.min(Y1,cy*4+3);
  for(let Z=Z0;Z<=Z1;Z++)for(let Y=b0;Y<=b1;Y++){const o=(Z*V.W+Y)*V.W;for(let X=a0;X<=a1;X++)if(V.d[o+X])return true}}return false}
/* ---- rays (bullets, sight, the ground under a body): returns the ray parameter of the first voxel hit, or -1 ---- */
function vxRay(ox,oy,oz,dx,dy,dz,tmax){const V=VX;if(!V)return -1;const ZT=V.NZ*V.VZ,n=V.n;let t0=0,t1=tmax;
 const clip=(o,dd,lo,hi)=>{if(Math.abs(dd)<1e-12){if(o<lo||o>hi){t0=1;t1=0}return}let a=(lo-o)/dd,b=(hi-o)/dd;if(a>b){const q=a;a=b;b=q}if(a>t0)t0=a;if(b<t1)t1=b};
 clip(oz,dz,0,ZT);clip(ox,dx,0,n);clip(oy,dy,0,n);if(!(t0<t1))return -1;
 const ex=1e-7;let px=ox+dx*(t0+ex),py=oy+dy*(t0+ex);let cx=Math.min(n-1,Math.max(0,px|0)),cy=Math.min(n-1,Math.max(0,py|0));
 const sx=dx>0?1:-1,sy=dy>0?1:-1,adx=Math.abs(dx),ady=Math.abs(dy);let tMx=adx>1e-12?((dx>0?cx+1-ox:ox-cx)/adx):1e30,tMy=ady>1e-12?((dy>0?cy+1-oy:oy-cy)/ady):1e30;const tDx=adx>1e-12?1/adx:1e30,tDy=ady>1e-12?1/ady:1e30;
 let tin=t0,ax=-1;/* the axis crossed to enter the current cell: -1 the start (or the top/bottom of the wall slab) */
 for(let it=0;it<4096;it++){const tout=Math.min(tMx,tMy,t1),c=cy*n+cx;
  if(V.ctp[c]==2&&V.cnt[c]){const t=vxCell(cx,cy,ox,oy,oz,dx,dy,dz,tin,tout,ax,sx,sy);if(t>=0)return t}
  if(tout>=t1)break;if(tMx<tMy){tin=tMx;tMx+=tDx;cx+=sx;ax=0}else{tin=tMy;tMy+=tDy;cy+=sy;ax=1}if(cx<0||cy<0||cx>=n||cy>=n)break}return -1}
function vxCell(cx,cy,ox,oy,oz,dx,dy,dz,ta,tb,ax,sx,sy){const V=VX,VZ=V.VZ,W=V.W,e=1e-7,t=ta+e;
 let X=Math.floor((ox+dx*t)*4),Y=Math.floor((oy+dy*t)*4),Z=Math.floor((oz+dz*t)/VZ);X=Math.min(cx*4+3,Math.max(cx*4,X));Y=Math.min(cy*4+3,Math.max(cy*4,Y));Z=Math.min(V.NZ-1,Math.max(0,Z));
 const sz=dz>0?1:-1,DX=dx*4,DY=dy*4,DZ=dz/VZ,aX=Math.abs(DX),aY=Math.abs(DY),aZ=Math.abs(DZ);
 let tMx=aX>1e-12?((DX>0?X+1-ox*4:ox*4-X)/aX):1e30,tMy=aY>1e-12?((DY>0?Y+1-oy*4:oy*4-Y)/aY):1e30,tMz=aZ>1e-12?((DZ>0?Z+1-oz/VZ:oz/VZ-Z)/aZ):1e30;const tdx=aX>1e-12?1/aX:1e30,tdy=aY>1e-12?1/aY:1e30,tdz=aZ>1e-12?1/aZ:1e30;
 let tc=ta,na=ax<0?(Math.abs(oz+dz*ta)<1e-4||Math.abs(oz+dz*ta-V.NZ*VZ)<1e-4?2:-1):ax;
 for(let k=0;k<64;k++){if(V.d[(Z*W+Y)*W+X]){if(na==0){VXHN[0]=-sx;VXHN[1]=0;VXHN[2]=0}else if(na==1){VXHN[0]=0;VXHN[1]=-sy;VXHN[2]=0}else if(na==2){VXHN[0]=0;VXHN[1]=0;VXHN[2]=-sz}else{const l=Math.hypot(dx,dy,dz)||1;VXHN[0]=-dx/l;VXHN[1]=-dy/l;VXHN[2]=-dz/l}return Math.max(0,tc)}
  if(tMx<=tMy&&tMx<=tMz){tc=tMx;if(tc>tb)return -1;X+=sx;tMx+=tdx;na=0;if(X<cx*4||X>cx*4+3)return -1}else if(tMy<=tMz){tc=tMy;if(tc>tb)return -1;Y+=sy;tMy+=tdy;na=1;if(Y<cy*4||Y>cy*4+3)return -1}else{tc=tMz;if(tc>tb)return -1;Z+=sz;tMz+=tdz;na=2;if(Z<0||Z>=V.NZ)return -1}}return -1}
/* ---- breaking ---- */
/* 0.9.528: walls with something mounted on them (a puzzle lever, the lab's hacking terminal) don't break */
function vxKeep(){const k=[];try{const n=N;if(typeof KZ!='undefined'&&KZ&&KZ.type=='levers'&&KZ.it)for(const o of KZ.it)if(o.wx!==undefined)k.push(((o.y|0)+o.wy)*n+(o.x|0)+o.wx);
 if(typeof HKP!='undefined'&&HKP){const dx=Math.round(-Math.sin(HKP.yaw||0)),dy=Math.round(-Math.cos(HKP.yaw||0));k.push(((HKP.y+dy*.12)|0)*n+((HKP.x+dx*.12)|0)+dy*n+dx)}}catch(e){}return k}
function vxCarve(x,y,z,r,pow){const V=VX;if(!V)return 0;const VZ=V.VZ,W=V.W,rz=r/VZ*.25,KP=vxKeep();
 const X0=Math.max(0,Math.floor((x-r)*4)),X1=Math.min(W-1,Math.floor((x+r)*4)),Y0=Math.max(0,Math.floor((y-r)*4)),Y1=Math.min(W-1,Math.floor((y+r)*4)),Z0=Math.max(0,Math.floor((z-r)/VZ)),Z1=Math.min(V.NZ-1,Math.floor((z+r)/VZ));
 const gone=[];for(let Z=Z0;Z<=Z1;Z++)for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const c=(Y>>2)*V.n+(X>>2);if(V.ctp[c]!=2||KP.length&&KP.includes(c))continue;const o=(Z*W+Y)*W+X,m=V.d[o];if(!m)continue;
  const ddx=(X+.5)/4-x,ddy=(Y+.5)/4-y,ddz=(Z+.5)*VZ-z;if(ddx*ddx+ddy*ddy+ddz*ddz>r*r+.004)continue;V.d[o]=0;V.cnt[c]--;gone.push(X,Y,Z,m)}
 if(!gone.length)return 0;try{for(let k=DEC.length-1;k>=0;k--){const q=DEC[k];if(q.z!==undefined&&(q.x-x)**2+(q.y-y)**2+((q.z||0)-z)**2<(r+.12)**2)DEC.splice(k,1)}}catch(e){}vxDirty(X0,Y0,X1,Y1);vxBits(gone,pow||1,x,y,z);vxAfter(Math.floor(x),Math.floor(y),Math.ceil(r)+3);return gone.length/4}
function vxDirty(X0,Y0,X1,Y1){const V=VX,c0x=Math.max(0,((X0>>2)-1)/VXCS|0),c1x=((X1>>2)+1)/VXCS|0,c0y=Math.max(0,((Y0>>2)-1)/VXCS|0),c1y=((Y1>>2)+1)/VXCS|0;for(let cy=c0y;cy<=c1y;cy++)for(let cx=c0x;cx<=c1x;cx++)if(cx*VXCS<V.n&&cy*VXCS<V.n)V.dirty.add(cy*1000+cx)}
/* after a bite: what is left hanging falls; cells you can now walk through open up; the light grid and the bullet holes catch up */
function vxAfter(cx,cy,R){const V=VX,n=V.n,W=V.W,NZ=V.NZ,a0=Math.max(0,cx-R),a1=Math.min(n-1,cx+R),b0=Math.max(0,cy-R),b1=Math.min(n-1,cy+R),X0=a0*4,X1=a1*4+3,Y0=b0*4,Y1=b1*4+3,RW=X1-X0+1,RH=Y1-Y0+1;
 const seen=new Uint8Array(RW*RH*NZ),q=[],li=(X,Y,Z)=>(Z*RH+(Y-Y0))*RW+(X-X0),push=(X,Y,Z)=>{const k=li(X,Y,Z);if(seen[k])return;seen[k]=1;q.push(X,Y,Z)};
 for(let Z=0;Z<NZ;Z++)for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){if(!vxD(X,Y,Z))continue;
  /* held up: on the floor, against a wall that does not break, or by something outside the area looked at (assumed to stand) */
  let held=Z==0;if(!held)for(const[ddx,ddy]of[[1,0],[-1,0],[0,1],[0,-1]]){const XX=X+ddx,YY=Y+ddy;if(XX<0||YY<0||XX>=W||YY>=W)continue;const t=V.ctp[(YY>>2)*n+(XX>>2)];
   if(t==1||(XX<X0||XX>X1||YY<Y0||YY>Y1)&&vxD(XX,YY,Z)){held=true;break}}if(held)push(X,Y,Z)}
 for(let h=0;h<q.length;h+=3){const X=q[h],Y=q[h+1],Z=q[h+2];for(const[ddx,ddy,ddz]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const XX=X+ddx,YY=Y+ddy,ZZ=Z+ddz;if(XX<X0||XX>X1||YY<Y0||YY>Y1||ZZ<0||ZZ>=NZ)continue;if(vxD(XX,YY,ZZ))push(XX,YY,ZZ)}}
 const fall=[];for(let Z=0;Z<NZ;Z++)for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const m=vxD(X,Y,Z);if(!m||seen[li(X,Y,Z)])continue;V.d[vxI(X,Y,Z)]=0;V.cnt[(Y>>2)*n+(X>>2)]--;fall.push(X,Y,Z,m)}
 if(fall.length){vxDirty(X0,Y0,X1,Y1);vxCollapse(fall)}
 /* open up cells a body now fits through (enough columns clear from the floor to head height) */
 const LZ=Math.min(NZ,Math.ceil(1.25/V.VZ));let opened=0;
 for(let y=b0;y<=b1;y++)for(let x=a0;x<=a1;x++){const c=y*n+x;if(V.ctp[c]!=2||!g[c])continue;let clr=0;for(let b=0;b<4;b++)for(let a=0;a<4;a++){let ok=1;for(let Z=0;Z<LZ;Z++)if(V.d[vxI(x*4+a,y*4+b,Z)]){ok=0;break}clr+=ok}
  if(clr>=7){g[c]=0;opened++;try{mg.fillStyle='#2a2430';mg.fillRect(x,y,1,1)}catch(e){}}}
 if(opened&&typeof PF!='undefined'&&PF)PF.t=-9;
 /* the light grid: redo its cells around here */
 try{const B=typeof LTV!='undefined'&&LTV;if(B&&B.data&&B===LTB){const cs=B.cs,i0=Math.max(0,Math.floor((a0-B.ox)/cs)),i1=Math.min(B.nx-1,Math.ceil((a1+1-B.ox)/cs)),j0=Math.max(0,Math.floor((b0-B.oy)/cs)),j1=Math.min(B.ny-1,Math.ceil((b1+1-B.oy)/cs));
  for(let iz=0;iz<B.nz;iz++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=(iz*B.ny+j)*B.nx+i;if(!B.data[k])continue;const px=B.ox+(i+.5)*cs,py=B.oy+(j+.5)*cs,pz=B.oz+(iz+.5)*cs,c=(py|0)*n+(px|0);if(V.ctp[c]==2&&!bwHit(px,py,pz,.03,.03))B.data[k]=0}
  B.ver=++LTVER}}catch(e){}}
/* ---- debris: chips flying off a bite, chunks dropping when part of a wall comes down ---- */
const VXMC=new Map();
function vxCube(c){const k=c.join(',');let m=VXMC.get(k);if(!m){m=vxBox_(c);VXMC.set(k,m)}return m}
function vxBox_(c){return vmBox(0,0,0,1,1,1,c)}
function vxBits(gone,pow,x,y,z){const V=VX,n=gone.length/4,nb=Math.min(n,4+Math.round(pow*3));
 for(let k=0;k<nb;k++){const j=Math.floor(Math.random()*n)*4,X=gone[j],Y=gone[j+1],Z=gone[j+2],mt=V.mats[gone[j+3]-1],c=mt?mt.c:[140,130,120],px=(X+.5)/4,py=(Y+.5)/4,pz=(Z+.5)*V.VZ,dx=px-P.x,dy=py-P.y,dl=Math.hypot(dx,dy)||1,sp=1.2+Math.random()*2.2*Math.min(2,pow);
  VXDB.push({x:px,y:py,z:pz,vx:-dx/dl*sp*.6+(Math.random()-.5)*2,vy:-dy/dl*sp*.6+(Math.random()-.5)*2,vz:1+Math.random()*2.5,s:.05+Math.random()*.07,c:vxShade(c,.7+Math.random()*.35),life:1.2+Math.random()*1.4,yaw:Math.random()*6})}
 if(VXDB.length>220)VXDB.splice(0,VXDB.length-220);
 try{ptcPush({x,y,z:z,vx:0,vy:0,vz:.3,life:.5,l0:.5,t:S.dust||S.spark,s:Math.min(1.4,.25+n*.03),g:-.2},null)}catch(e){}}
function vxCollapse(fall){const V=VX,n=fall.length/4;/* one falling block per few voxels, each the size of what it stands for */
 const step=Math.max(1,Math.round(n/90));for(let k=0;k<n;k+=step){const j=k*4,X=fall[j],Y=fall[j+1],Z=fall[j+2],mt=V.mats[fall[j+3]-1],c=mt?mt.c:[140,130,120];
  VXDB.push({x:(X+.5)/4,y:(Y+.5)/4,z:(Z+.5)*V.VZ,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,vz:-.2,s:Math.min(.24,.12+.03*step),c:vxShade(c,.8+Math.random()*.3),life:2.2+Math.random()*1.4,yaw:Math.random()*6,big:1})}
 if(VXDB.length>260)VXDB.splice(0,VXDB.length-260);
 const j=Math.floor(n/2)*4,x=(fall[j]+.5)/4,y=(fall[j+1]+.5)/4;try{snd(60,.7,'sawtooth',.12,-25);snd(110,.4,'square',.08,-60)}catch(e){}
 try{for(let k=0;k<Math.min(6,1+n/40);k++)ptcPush({x:x+(Math.random()-.5)*1.2,y:y+(Math.random()-.5)*1.2,z:.3,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4,vz:.2,life:1.1,l0:1.1,t:S.dust||S.spark,s:1.2,g:-.1},null)}catch(e){}
 if(typeof shake=='function')try{shake(Math.min(.5,.1+n*.003))}catch(e){}}
const vxShade=(c,k)=>[Math.min(255,c[0]*k)|0,Math.min(255,c[1]*k)|0,Math.min(255,c[2]*k)|0];
function vxStep(dt){if(!VX)return;if(!VXDB.length)return;const out=[];for(const b of VXDB){b.life-=dt;if(b.life<=0)continue;b.vz-=9*dt;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,nz=b.z+b.vz*dt;
  /* chips bounce off what still stands and settle on the floor */
  if(vxHit(nx,ny,nz,.02,.02)||(typeof bwHit=='function'&&SW&&bwHit(nx,ny,nz,.02,.02))){if(b.vz<0&&!(vxHit(b.x,b.y,nz,.02,.02)||bwHit(b.x,b.y,nz,.02,.02))){b.x=nx;b.y=ny}b.vx*=-.25;b.vy*=-.25;if(b.vz<0){b.vz*=-.22;if(Math.abs(b.vz)<.4){b.vz=0;b.vx*=.5;b.vy*=.5}}}else{b.x=nx;b.y=ny;b.z=nz}
  const fz=FHc(b.x,b.y);if(b.z<fz){b.z=fz;if(b.big&&b.vz<-3){b.big=0}b.vz=Math.abs(b.vz)>.6?-b.vz*.2:0;b.vx*=.6;b.vy*=.6}out.push(b)}VXDB=out}
function vxList(L){if(!VX||!VXDB.length)return;for(const b of VXDB){const k=b.life<.5?b.s*b.life*2:b.s;L.push({q:12,cr:{x:b.x,y:b.y,z:b.z-k/2,s:k,yaw:b.yaw,mesh:vxCube(b.c),life:99,flash:0},x:b.x,y:b.y})}}
/* ---- what bites how much ---- */
function vxShot(a,wd,melee,hz){if(!VX||!SW)return;const c=Math.cos(a),s=Math.sin(a),d=wd+.04,x=P.x+c*d,y=P.y+s*d,z=hz!==undefined?hz:EZ,w=typeof Wp!='undefined'&&Wp?Wp:null,dm=w?(w.dmg||10)*(P.dm||1):10;
 /* the point just inside the surface that was hit */let X=x,Y=y,Z=z;for(let k=0;k<4&&!vxD(Math.floor(X*4),Math.floor(Y*4),Math.floor(Z/VX.VZ));k++){X+=c*.06;Y+=s*.06}
 /* 0.9.402: weak, fast guns (the Needler: about 5 damage, 20 shots a second) used to bite a full-size hole with every shot and tore walls down
    far faster than anything else. A shot under 14 damage now saves its damage up instead, and the wall is bitten once enough has built up, so how
    fast a gun chews through a wall follows the damage it deals, not how many bullets it fires */
 let de=dm;if(!melee&&dm<14&&!window.VXNOCR){VXCR+=dm;if(VXCR<14)return;de=VXCR;VXCR=0}
 const r=melee?Math.min(.62,.22+de*.004):Math.min(.5,.12+de*.0035);vxCarve(X,Y,Z,r,melee?2:de>45?1.6:1)}
let VXCR=0,VXSPL=0,VXSC=0;
function vxBlast(x,y,r,z){if(!VX||!SW)return;const zz=z===undefined?.55:z;/* 0.9.402: the little bursts of a gun's Explosive effect or Splash Rounds come with every bullet, so a fast gun (an Explosive Needler: 20 a second)
    blew a metre-wide crater 20 times a second. Those bursts now bite like the bullet itself, by the damage it deals (saved up for weak, fast guns) */
 if(VXSPL>0&&!window.VXNOCR){VXSC+=VXSPL;if(VXSC<14)return;const de=VXSC;VXSC=0;vxCarve(x,y,Math.max(.2,zz),Math.min(.6,.12+de*.007),1.5);return}
vxCarve(x,y,Math.max(.2,zz),Math.min(1.7,.35+r*.85),3)}
addEventListener('load',()=>{{const _u=update;update=function(dt){_u(dt);try{if(VX&&SW)vxStep(dt)}catch(er){console.error(er)}}}});
/* a gun's splash: its bite follows the shot's damage */
addEventListener('load',()=>{
 {const _e=envSplash;envSplash=function(a,wd,w,base,sl){const sv=VXSPL;VXSPL=base>0?base:0;try{return _e(a,wd,w,base,sl)}finally{VXSPL=sv}}}
 {const _h=hit;hit=function(e,a,w){const sv=VXSPL;VXSPL=w&&!w.m&&a>0?a:sv;try{return _h(e,a,w)}finally{VXSPL=sv}}}});
/* 0.9.414: a floor that isn't built from the grid (the castle, the station, the cathedral, custom maps) never calls g3dBuild, so the last floor's breakable
   walls stayed behind: drawn in the new map and solid in it. Every floor now starts without them; g3dBuild makes new ones for a grid floor. */
addEventListener('load',()=>{const _sf=startFloor;startFloor=function(...a){try{VX=null;vxGLClear();VXDB=[]}catch(e){}return _sf.apply(this,a)}});
