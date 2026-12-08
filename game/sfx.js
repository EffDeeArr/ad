/* ===== sfx.js (0.9.413): gunshots and the mix =====
   0.9.419: the player's gunshots are back to the old sound; gunSnd below is no longer called (the mix, the reverb and the ducking stay).
   Gunshots: each gun's shot is built from layers instead of one buzzing tone:
   - the body: a burst of noise through a low filter (how dark and how long depends on the gun) with a falling thump under it;
   - the crack: a split second of bright noise (rifles and the big guns crack hardest);
   - the mechanism: the clicks that follow (a pistol's slide, the Scattergun's pump, the Marksman's action);
   - the tail: the body sent into a reverb shaped like where you are: a tight stone room on dungeon floors, a long dark echo outdoors (city, town,
     coliseum, open world), a long hollow one in the mines.
   The mix: everything passes through a limiter at the end so nothing clips however much is going on. The music ducks for a moment under a gunshot
   (a little), an explosion (more) and you getting hurt, so the important sounds cut through. */
const GSP={/* lp: body filter, d: body length, nv: body loudness, th: [thump from, to, length, loudness], cr: crack, mech: [[delay, freq, length, type, loudness]], rv: reverb send */
 Pistol:{lp:3200,d:.13,nv:.32,th:[190,60,.09,.32],cr:.06,mech:[[.05,1900,.018,'square',.016]],rv:.5},
 Scattergun:{lp:1500,d:.3,nv:.55,th:[120,42,.17,.55],cr:.035,mech:[[.3,330,.05,'square',.035],[.4,250,.06,'square',.03]],rv:.75},
 Rattler:{lp:2800,d:.08,nv:.24,th:[170,70,.06,.24],cr:.05,rv:.35},
 MP40:{lp:2400,d:.09,nv:.26,th:[150,62,.06,.26],cr:.05,rv:.35},
 'Twin fang':{lp:3600,d:.1,nv:.24,th:[200,70,.07,.22],cr:.05,rv:.4},
 'Hand cannon':{lp:1700,d:.34,nv:.58,th:[105,38,.2,.62],cr:.11,mech:[[.09,900,.02,'square',.012]],rv:.85},
 'Fan gun':{lp:2200,d:.2,nv:.42,th:[150,50,.11,.4],cr:.04,rv:.55},
 Needler:{lp:5200,d:.045,nv:.1,th:[700,300,.03,.07],cr:0,pew:1,rv:.2},
 Marksman:{lp:2600,d:.22,nv:.44,th:[140,48,.13,.45],cr:.12,mech:[[.12,1500,.02,'square',.014],[.18,700,.03,'square',.016]],rv:.7},
 Sniper:{lp:2000,d:.42,nv:.62,th:[98,34,.24,.7],cr:.2,rv:1},
 Minigun:{lp:2600,d:.06,nv:.18,th:[180,80,.05,.18],cr:.03,rv:.25},
 Lance:{lp:3000,d:.16,nv:.25,th:[160,50,.12,.35],cr:.05,zap:1,rv:.7}};
const SFX={cx:null,nz:null,rv:null,rvw:null,lim:null,dk:null,env:'',sh:0};
function sfxInit(){try{if(!AC)return false;if(SFX.cx===AC)return true;const A=AC;
 /* the limiter at the very end of the chain */
 const real=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'destination').get.call(A);
 if(AUD.M){const lim=A.createDynamicsCompressor();lim.threshold.value=-5;lim.knee.value=3;lim.ratio.value=16;lim.attack.value=.002;lim.release.value=.14;try{AUD.M.disconnect()}catch(e){}AUD.M.connect(lim);lim.connect(real);SFX.lim=lim;
  /* the music's duck: a gain between the music bus and the master */
  if(AUD.U){const dk=A.createGain();dk.gain.value=1;try{AUD.U.disconnect()}catch(e){}AUD.U.connect(dk);dk.connect(AUD.M);SFX.dk=dk}}
 const nb=A.createBuffer(1,A.sampleRate*.6|0,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;SFX.nz=nb;
 const rv=A.createConvolver(),rw=A.createGain();rw.gain.value=.3;rv.connect(rw);rw.connect(A.destination);SFX.rv=rv;SFX.rvw=rw;SFX.cx=A;SFX.env='';sfxEnv();return true}catch(e){console.error(e);return false}}
/* the room the reverb sounds like */
function sfxIR(len,decay,damp,er){const A=AC,L=A.sampleRate*len|0,b=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<L;i++){const t=i/A.sampleRate,n=Math.random()*2-1;y=y+(n-y)*damp;d[i]=y*Math.pow(1-i/L,decay)}
  /* a few early reflections off near walls */for(const[ms,a]of er){const k=(A.sampleRate*ms/1000)|0;if(k<L)d[k]+=a*(c?.9:1)*(Math.random()<.5?-1:1)}}return b}
function sfxEnvKind(){try{if(typeof OW!='undefined'&&OW||GR&&(GR.city||GR.west||GR.cq||GR.br||GR.wild||GR.rail))return'out';if(TH&&TH.mine)return'mine'}catch(e){}return'in'}
function sfxEnv(){if(!SFX.rv)return;const k=sfxEnvKind();if(k===SFX.env)return;SFX.env=k;try{
 if(k=='out'){SFX.rv.buffer=sfxIR(1.9,3.2,.18,[[60,.5],[140,.35],[260,.25]]);SFX.rvw.gain.value=.22}
 else if(k=='mine'){SFX.rv.buffer=sfxIR(1.6,2.4,.35,[[18,.6],[37,.45],[61,.35]]);SFX.rvw.gain.value=.38}
 else{SFX.rv.buffer=sfxIR(.85,2.6,.5,[[9,.6],[17,.5],[29,.4],[41,.3]]);SFX.rvw.gain.value=.3}}catch(e){}}
function sfxDuck(depth,hold){try{if(!SFX.dk)return;const n=AC.currentTime,gn=SFX.dk.gain,cur=Math.min(gn.value,1-depth);gn.cancelScheduledValues(n);gn.setValueAtTime(gn.value,n);gn.linearRampToValueAtTime(cur,n+.015);gn.setTargetAtTime(1,n+.015+hold,.22)}catch(e){}}
/* one gunshot, from its layers */
function gunSnd(w,np,tw){if(BN&&BN.on)return;if(!AC||AC.state!=='running')initAudio();if(!AC||!sfxInit())return;const A=AC,n=A.currentTime,p=GSP[w.k]||GSP.Pistol,pr=.94+Math.random()*.12,out=A.destination;
 const vol=tw?.8:1,nz=SFX.nz;
 /* the body */
 {const s=A.createBufferSource();s.buffer=nz;s.playbackRate.value=pr;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(p.lp*1.6,n);lp.frequency.exponentialRampToValueAtTime(Math.max(200,p.lp*.35),n+p.d);lp.Q.value=.6;
  const g=A.createGain();g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(p.nv*vol,n+.002);g.gain.exponentialRampToValueAtTime(.001,n+p.d);s.connect(lp);lp.connect(g);g.connect(out);
  const sg=A.createGain();sg.gain.value=p.rv;g.connect(sg);sg.connect(SFX.rv);s.start(n,Math.random()*.3);s.stop(n+p.d+.05)}
 /* the thump */
 {const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.setValueAtTime(p.th[0]*pr,n);o.frequency.exponentialRampToValueAtTime(p.th[1],n+p.th[2]);g.gain.setValueAtTime(p.th[3]*vol,n);g.gain.exponentialRampToValueAtTime(.001,n+p.th[2]);o.connect(g);g.connect(out);o.start(n);o.stop(n+p.th[2]+.02)}
 /* the crack */
 if(p.cr>0){const s=A.createBufferSource();s.buffer=nz;const hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=3200;const g=A.createGain();g.gain.setValueAtTime(p.cr*vol*1.6,n);g.gain.exponentialRampToValueAtTime(.001,n+.035);s.connect(hp);hp.connect(g);g.connect(out);s.start(n,Math.random()*.4);s.stop(n+.05)}
 /* the energy guns: a falling zap and a bright pew */
 if(p.zap){const o=A.createOscillator(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(1600,n);o.frequency.exponentialRampToValueAtTime(140,n+.25);g.gain.setValueAtTime(.06,n);g.gain.exponentialRampToValueAtTime(.001,n+.26);const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;o.connect(lp);lp.connect(g);g.connect(out);o.start(n);o.stop(n+.28)}
 if(p.pew){const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.setValueAtTime(2300*pr,n);o.frequency.exponentialRampToValueAtTime(1300,n+.05);g.gain.setValueAtTime(.035,n);g.gain.exponentialRampToValueAtTime(.001,n+.06);o.connect(g);g.connect(out);o.start(n);o.stop(n+.07)}
 /* the mechanism */
 if(p.mech)for(const[dl,f,du,ty,v]of p.mech){const o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,n+dl);o.frequency.exponentialRampToValueAtTime(f*.55,n+dl+du);g.gain.setValueAtTime(0,n);g.gain.setValueAtTime(v,n+dl);g.gain.exponentialRampToValueAtTime(.001,n+dl+du);o.connect(g);g.connect(out);o.start(n+dl);o.stop(n+dl+du+.02)}
 sfxDuck(Math.min(.3,p.nv*.35),Math.min(.25,p.d))}
addEventListener('load',()=>{
 {const _i=initAudio;initAudio=function(){_i();try{if(AC)sfxInit()}catch(e){}}}
 {const _s=startFloor;startFloor=function(...a){const r=_s.apply(this,a);try{if(AC&&SFX.cx===AC)sfxEnv()}catch(e){}return r}}
 {const _b=boom;boom=function(x,y,r,z){const res=_b(x,y,r,z);try{if(P&&Math.hypot(x-P.x,y-P.y)<12)sfxDuck(.45,.35)}catch(e){}return res}}
 {const _u=update;update=function(dt){const h0=P&&P.hurt;_u(dt);try{if(P&&P.hurt>(h0||0)+.05)sfxDuck(.35,.3)}catch(e){}}}
 try{if(AC)sfxInit()}catch(e){}
});
