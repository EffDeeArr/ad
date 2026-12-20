/* Sculpted people. The human builder (hmGeo in index.html) used to make bodies from six-sided tubes and boxes;
   with this file loaded it builds the same poses from sculpted parts instead: a real head (skull, jaw, nose, ears,
   hair, a painted-on face), a torso with shoulders, chest, belt and pockets, mitten hands and boots, and smooth
   ten-sided limbs between the same joints. Hats, capes, weapons and the rest still come from hmGeo.
   Parts live in humparts.js (made offline from blended rounded shapes, like the circus performers). */
const HSC={on:typeof HUMPART!='undefined',c:{}};
try{if(localStorage.getItem('ld_hsc')==='0')HSC.on=false}catch(e){}
function hsDec(b,T){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)}
/* a part as triangles {p,n,s}: p in figure units, n the sculpted surface's direction, s the colour slot */
function hsGet(name){if(HSC.c[name])return HSC.c[name];const L=HUMPART[name];if(!L)return HSC.c[name]=null;const out=[];
 for(const G of L){const v=hsDec(G.v,Int16Array),f=hsDec(G.f,Uint16Array),s=hsDec(G.s,Uint8Array),n=hsDec(G.n,Int8Array),q=1/50;
  for(let i=0;i<s.length;i++){const a=f[i*3],b=f[i*3+1],c=f[i*3+2];const nx=n[i*3],ny=n[i*3+1],nz=n[i*3+2],l=Math.hypot(nx,ny,nz)||1;
   out.push({p:[[v[a*3]*q,v[a*3+1]*q,v[a*3+2]*q],[v[b*3]*q,v[b*3+1]*q,v[b*3+2]*q],[v[c*3]*q,v[c*3+1]*q,v[c*3+2]*q]],n:[nx/l,ny/l,nz/l],s:s[i]})}}
 return HSC.c[name]=out}
/* push faces into hmGeo's list. X maps a point, N maps a direction; cols is slot -> colour */
function hsPut(ctx,faces,X,N,cols,fl){const F=ctx.F;for(const t of faces){const v=t.p.map(X),n=N(t.n),c=cols[t.s];if(!c)continue;
 const f={v,n,x:(v[0][0]+v[1][0]+v[2][0])/3,y:(v[0][1]+v[1][1]+v[2][1])/3,z:(v[0][2]+v[1][2]+v[2][2])/3,tx:null,ol:0,fr:n[2]>.35,ac:ctx.acc,pt:ctx.pt,c};
 if(t.s>=11){f.nx=1}if(fl)Object.assign(f,fl);F.push(f)}}
const hsAdd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],hsSub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],hsMul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
 hsCr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],hsNm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
/* a smooth tube through points P with radii Rd ([rx,rz] per point): the path is rounded (midpoints eased in) and every face
   is lit as the round surface it sits on, so limbs read as one smooth shape */
function hsTube(ctx,P,Rd,col,n){n=n||10;
 const Q=[],RQ=[];for(let i=0;i<P.length;i++){Q.push(P[i]);RQ.push(Rd[i]);if(i<P.length-1){const a=P[i],b=P[i+1],p0=P[i-1]||a,p3=P[i+2]||b;
  Q.push([.5625*(a[0]+b[0])-.0625*(p0[0]+p3[0]),.5625*(a[1]+b[1])-.0625*(p0[1]+p3[1]),.5625*(a[2]+b[2])-.0625*(p0[2]+p3[2])]);
  const r0=Rd[i],r1=Rd[i+1];RQ.push([(r0[0]+r1[0])/2*1.03,(r0[1]+r1[1])/2*1.03])}}
 const ax=hsNm(hsSub(Q[Q.length-1],Q[0])),rf=Math.abs(ax[0])>.9?[0,0,1]:[1,0,0],d=rf[0]*ax[0]+rf[1]*ax[1]+rf[2]*ax[2],e1=hsNm(hsSub(rf,hsMul(ax,d))),e2=hsCr(ax,e1);
 const R=[],NR=[];for(let i=0;i<Q.length;i++){const c=Q[i],r=RQ[i],ring=[],nr=[];for(let k=0;k<n;k++){const t=k/n*6.2832,cu=Math.cos(t),su=Math.sin(t);
  ring.push([c[0]+e1[0]*cu*r[0]+e2[0]*su*r[1],c[1]+e1[1]*cu*r[0]+e2[1]*su*r[1],c[2]+e1[2]*cu*r[0]+e2[2]*su*r[1]]);
  nr.push(hsNm([e1[0]*cu*r[1]+e2[0]*su*r[0],e1[1]*cu*r[1]+e2[1]*su*r[0],e1[2]*cu*r[1]+e2[2]*su*r[0]]))}R.push(ring);NR.push(nr)}
 for(let i=0;i<Q.length-1;i++)for(let k=0;k<n;k++){const k2=(k+1)%n,v=[R[i][k],R[i][k2],R[i+1][k2],R[i+1][k]],nn=hsNm(hsAdd(hsAdd(NR[i][k],NR[i][k2]),hsAdd(NR[i+1][k2],NR[i+1][k])));
  ctx.F.push({v,n:nn,x:(v[0][0]+v[2][0])/2,y:(v[0][1]+v[2][1])/2,z:(v[0][2]+v[2][2])/2,tx:null,ol:0,fr:nn[2]>.35,ac:ctx.acc,pt:ctx.pt,c:col})}}
/* a smooth ball (joints: knees, elbows, shoulders) */
function hsBall(ctx,c,rx,ry,rz,col,n,m){n=n||10;m=m||6;const R=[];for(let j=0;j<=m;j++){const ph=Math.PI*j/m,s=Math.sin(ph),cy=Math.cos(ph),row=[];for(let k=0;k<n;k++){const t=k/n*6.2832;row.push([Math.cos(t)*s,-cy,Math.sin(t)*s])}R.push(row)}
 for(let j=0;j<m;j++)for(let k=0;k<n;k++){const k2=(k+1)%n,U=[R[j][k],R[j][k2],R[j+1][k2],R[j+1][k]],v=U.map(u=>[c[0]+u[0]*rx,c[1]+u[1]*ry,c[2]+u[2]*rz]),nn=hsNm(U.reduce((a,u)=>[a[0]+u[0]/rx,a[1]+u[1]/ry,a[2]+u[2]/rz],[0,0,0]));
  ctx.F.push({v,n:nn,x:(v[0][0]+v[2][0])/2,y:(v[0][1]+v[2][1])/2,z:(v[0][2]+v[2][2])/2,tx:null,ol:0,fr:nn[2]>.35,ac:ctx.acc,pt:ctx.pt,c:col})}}
/* colours for every slot of this person */
function hsCols(sp,o){const dm=(c,k)=>[c[0]*k|0,c[1]*k|0,c[2]*k|0],sk=sp.sk,cl=sp.cl,dk=sp.dk,HAIR=sp.hair||[42,26,16],hv=sp.hv,an=!!sp.an,ir=o.ir;
 const C=[];C[0]=sk;C[1]=dm(sk,.86);C[2]=cl;C[3]=dm(cl,.66);C[4]=sp.pn;C[5]=[38,30,30];C[6]=[14,12,16];C[7]=[42,43,54];C[8]=[206,190,120];C[9]=hv==2?HAIR:dk;C[10]=an?[176,70,80]:dm(sk,.62);
 C[11]=an?[250,250,255]:[238,238,242];C[12]=ir;C[13]=dm(ir,.55);C[14]=[18,14,30];C[15]=[255,255,255];C[16]=[30,22,40];C[17]=an?dm(HAIR,.7):(hv==2?HAIR:dk);C[18]=[255,150,160];return C}
/* the pieces hmGeo asks for */
/* head and torso only ever move up and down with the pose, so each person keeps them built per height and reuses them */
function hsStatic(ctx,sp,key,name,B,ir){const T=hsGet(name+(ctx.lo?'~':''))||hsGet(name);if(!T)return false;const C=sp.__hsc||(sp.__hsc={}),k=key+(ctx.lo?'~':'')+B;
 let L=C[k];if(!L){const tmp={F:[],acc:ctx.acc,pt:ctx.pt};hsPut(tmp,T,p=>[p[0],p[1]+B,p[2]],n=>n,hsCols(sp,{ir}));L=C[k]=tmp.F}
 const acc=ctx.acc,pt=ctx.pt;for(const f of L){if(f.ac!==acc||f.pt!==pt){ctx.F.push(Object.assign({},f,{ac:acc,pt}))}else ctx.F.push(f)}return true}
function hsHead(ctx,sp,B,ir){const an=sp.an?1:0,hv=Math.max(0,Math.min(2,sp.hv|0));return hsStatic(ctx,sp,'h'+ir.join(','),'head'+an+hv,B,ir)}
function hsTorso(ctx,sp,B){return hsStatic(ctx,sp,'t','torso',B,[0,0,0])}
/* boot: ankle at an, toe toward +z; tilted by the step */
function hsBoot(ctx,sp,an,tilt){const T=hsGet('boot'+(ctx.lo?'~':''))||hsGet('boot');if(!T)return false;const c=Math.cos(tilt),s=Math.sin(tilt);
 hsPut(ctx,T,p=>[an[0]+p[0],an[1]+p[1]*c-p[2]*s,an[2]+p[1]*s+p[2]*c],n=>[n[0],n[1]*c-n[2]*s,n[1]*s+n[2]*c],hsCols(sp,{ir:[0,0,0]}));return true}
/* hand: wrist at W, fingers along f, the back of the hand facing out (side +1 right hand, -1 left) */
function hsHand(ctx,sp,W,f,side){const T=hsGet('hand'+(ctx.lo?'~':''))||hsGet('hand');if(!T)return false;
 const y=hsNm(f),up=Math.abs(y[1])>.9?[0,0,1]:[0,1,0];let x=hsNm(hsCr(up,y));if((x[0]>0?1:-1)!=side)x=hsMul(x,-1);const z=hsCr(x,y),k=.85;
 const X=p=>[W[0]+(x[0]*p[0]*side+y[0]*p[1]+z[0]*p[2]*side)*k,W[1]+(x[1]*p[0]*side+y[1]*p[1]+z[1]*p[2]*side)*k,W[2]+(x[2]*p[0]*side+y[2]*p[1]+z[2]*p[2]*side)*k];
 hsPut(ctx,T,X,n=>hsNm([x[0]*n[0]*side+y[0]*n[1]+z[0]*n[2]*side,x[1]*n[0]*side+y[1]*n[1]+z[1]*n[2]*side,x[2]*n[0]*side+y[2]*n[1]+z[2]*n[2]*side]),hsCols(sp,{ir:[0,0,0]}));return true}
/* detail by distance: the full sculpt up close, a lighter sculpt in the middle distance, and the old low-poly figure far off
   (it is only a few pixels there). Each level keeps its own built poses. */
HSC.L=0;HSC.NEAR=4;HSC.MID=10;
function hsInstall(){if(HSC.inst||typeof drawHum!='function')return;HSC.inst=1;
/* the levels live inside the same caches the game already clears (sp.gm, sp.m3), so a rebuilt person drops all of them */
/* 0.9.525: a frame builds at most one new sculpted pose; anyone else needing a pose that is not built yet is drawn this frame from the lighter
   level that is (or the old figure), so walking crowds and new angles no longer stall the frame */
HSC.bud=0;HSC.bt=-1;
const hsHas=(sp,k,l)=>{if(sp.m3&&sp.m3[k+l*100000])return true;const G=sp.gm;if(!G)return false;const A=l==0?G:G['l'+l];return!!(A&&A[k])};
/* 0.9.530: the full sculpts are big (about 2.5 MB each with their GPU copy), and every pose seen from every angle used to be kept for good: a long
   fight grew the heap past 150 MB, and the browser's memory sweeps over it were the regular stutters. Now only the HSC.CAP most recently used full
   sculpts are kept (an older one is built again when it is needed, a frame at a time, the lighter body standing in meanwhile), and the raw sculpt
   geometry is let go as soon as its mesh is made. */
HSC.CAP=32;HSC.lru=new Map();HSC.clk=0;
/* weights: a full sculpt counts 1, a lighter one (mesh and geometry kept) .5 */const hsW=k=>k>=200000?0:k>=100000?.5:1;
function hsTouch(sp,key,F){const lk=sp;let m=HSC.lru.get(lk);if(!m)HSC.lru.set(lk,m=new Map());m.delete(key);m.set(key,++HSC.clk);
 let n=0;for(const v of HSC.lru.values())for(const k2 of v.keys())n+=hsW(k2);while(n>HSC.CAP){let ow=null,ok=null,ot=Infinity;for(const[s2,mm]of HSC.lru)for(const[k2,t2]of mm){if(t2<ot&&!(s2===sp&&k2===key)){ot=t2;ow=s2;ok=k2}break}
  if(!ow)break;const mm=HSC.lru.get(ow);mm.delete(ok);if(!mm.size)HSC.lru.delete(ow);n-=hsW(ok);const old=ow.m3&&ow.m3[ok];if(old){delete ow.m3[ok];try{if(typeof phDrop=='function')phDrop(old)}catch(e){}}
  if(ok>=100000&&ow.gm&&ow.gm.l1)ow.gm.l1[ok-100000]=undefined}}
function hsEff(sp,ph,v){const L=HSC.on?HSC.L:2;if(L>=2)return 2;const k=ph+4*v;if(hsHas(sp,k,L))return L;
 const t=typeof T=='number'?T:0;if(HSC.bt!==t){HSC.bt=t;HSC.bud=0}if(HSC.bud<1){HSC.bud++;return L}return L==0&&hsHas(sp,k,1)?1:2}
function hsG(sp,ph,v,L){const k=ph+4*v,G=sp.gm||(sp.gm=[]),A=L==0?G:(G['l'+L]||(G['l'+L]=[]));if(A[k])return A[k];const o=HSC.on,l0=HSC.L;HSC.L=L;if(L==2)HSC.on=false;try{return A[k]=hmGeo(sp,ph,v)}finally{HSC.on=o;HSC.L=l0}}
hmG0=function(sp,ph,v){return hsG(sp,ph,v,hsEff(sp,ph,v))};
hmM3=function(sp,ph,v){const L=hsEff(sp,ph,v),m=sp.m3||(sp.m3={}),k=ph+4*v+L*100000;let F=m[k];if(!F){F=m[k]=hmMeshOf(sp,hsG(sp,ph,v,L));if(L==0&&sp.gm)sp.gm[ph+4*v]=undefined}if(L<2)hsTouch(sp,k,F);return F};
{const _d=drawHum;drawHum=function(s,...a){const e=s&&s.h;if(!e||s.rg)return _d.call(this,s,...a);const d=Math.hypot(e.x-P.x,e.y-P.y);HSC.L=d<HSC.NEAR?0:d<HSC.MID?1:2;if(HSC.L==0&&e.hrx&&T-e.hrx.t<.62)HSC.L=1;/* 0.9.530: the passing poses (16 swing frames, reload frames, emotes) are on screen a moment each: the lighter body; the full sculpt is for standing and walking */if(HSC.L==0){const v_=typeof humV=='function'?humV(e)%100:0;if(v_!==0&&v_!==24)HSC.L=1}/* a person flinching from a hit is rebuilt every few frames: the lighter body for that half second */try{return _d.call(this,s,...a)}finally{HSC.L=0}}}
}
HSC.L=0;HSC.NEAR=4;HSC.MID=10;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hsInstall);else hsInstall();
