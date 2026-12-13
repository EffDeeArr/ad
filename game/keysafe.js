/* ===== keysafe.js (0.9.476): the key-door key always lands somewhere you can walk to =====
   keys.js picks the key's spot before the rest of the floor is finished (props, raised floors and so on come after). Once the whole floor is built,
   this walks the floor from where the player starts (no walls, no pits except over bridges, no props in the way, no step up higher than a stair,
   with the coloured doors shut) and if the key isn't on a spot it reached, or it sits in a secret room or on a ledge across a pit, it is moved to a
   reachable spot far from the start. Seeded like keys.js, so every co-op player moves it to the same place. ===== */
function ksReach(){const n=N,D=new Int32Array(n*n).fill(-1),q=[],s0=(P.y|0)*n+(P.x|0);if(s0<0||s0>=n*n)return null;D[s0]=0;q.push(s0);
 const shut=new Set((KD&&KD.doors||[]).map(d=>d.i)),fh=i=>FH&&FH[i]||0;
 for(let h=0;h<q.length;h++){const i=q[h],x=i%n,y=(i/n)|0;for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+ax,Y=y+ay;if(X<1||Y<1||X>=n-1||Y>=n-1)continue;const j=Y*n+X;
  if(D[j]>=0||g[j]||shut.has(j))continue;if(pit[j]&&!brg[j])continue;if(typeof blk!='undefined'&&blk[j])continue;if(fh(j)-fh(i)>.45)continue;D[j]=D[i]+1;q.push(j)}}
 return{D,q}}
function ksFix(){if(typeof KD=='undefined'||!KD||!KD.key||KD.got)return;const n=N,R=ksReach();if(!R)return;const{D,q}=R;
 const inSec=(x,y)=>(typeof SECR!='undefined'?SECR:[]).some(s=>x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h);
 const ok=i=>{const x=i%n,y=(i/n)|0;return D[i]>=0&&!pit[i]&&!(typeof fz!='undefined'&&fz[i])&&!inSec(x,y)&&!(typeof blk!='undefined'&&blk[i])&&!CH.some(c=>((c.y|0)*n+(c.x|0))==i)};
 const ki=(KD.key.y|0)*n+(KD.key.x|0);if(ok(ki))return;
 let mx=0;for(const i of q)mx=Math.max(mx,D[i]);
 const cand=q.filter(i=>{if(!ok(i)||D[i]<mx*.5)return false;const x=i%n,y=(i/n)|0;let w=0;for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]])if(g[(y+ay)*n+x+ax])w++;return w==0});
 const pool=cand.length?cand:q.filter(ok);if(!pool.length)return;const r=mul(((seed|0)^0x6b1d5e)+(fl|0)*7393),k=pool[Math.floor(r()*pool.length)];
 KD.key.x=k%n+.5;KD.key.y=((k/n)|0)+.5;try{KD.mesh={}}catch(e){}}
addEventListener('load',()=>{try{const _s=startFloor;startFloor=function(){const r=_s.apply(this,arguments);try{ksFix()}catch(e){console.error('keysafe',e)}return r}}catch(e){console.error('keysafe.js',e)}});
/* 0.9.490: on a key floor the key is the way out: once you hold it the portal opens, even with monsters still alive (same as clearing the floor opens it) */
addEventListener('load',()=>{try{const _u=update;update=function(dt){const r=_u(dt);try{
 if(typeof KD!='undefined'&&KD&&KD.got&&!open&&state=='play'&&!SHOPF&&(!DM||HOSTCO())&&ex){open=true;try{exAway()}catch(e){}try{snd(400,.5,'sine',.08,600)}catch(e){}if(HOSTCO())try{netSend({t:'po',fl,o:1})}catch(e){}try{kdSay('THE PORTAL IS OPEN',2.6)}catch(e){}}
}catch(e){}return r}}catch(e){}});
