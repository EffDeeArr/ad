/* ===== gsfx.js (0.9.423): recorded gunshots =====
   Each gun fires a real recorded shot instead of the old synth blip (the samples are in gsfx_data.js, loaded once sound starts):
   Pistol a Walther PPQ, Twin fang a Bersa .380, Hand cannon a .38 revolver, Scattergun a Nova pump shotgun, Fan gun a Model 12 shotgun,
   Rattler a Carl Gustav M45 SMG, MP40 a PPSh, Minigun an AK-47 (cut short), Marksman an AR-15, Sniper a Mosin-Nagant, Needler and Lance sci-fi shots.
   Every shot is pitched a hair up or down at random so fast fire doesn't sound like one sample looping. The automatic guns keep only a few
   shots ringing at once (the oldest is cut short) so they stay tight instead of smearing. Other players' shots in multiplayer use the same
   sounds, quieter and panned with distance. Until the samples are ready (or if anything fails) the old blip plays. */
const GS={buf:{},ld:0,ok:0,v:{}};
/* 0.9.433: every gunshot 25% quieter (heard so often, they were rough on the ears) */
const GS_VOL=.375;
/* gun -> [sample, loudness, pitch spread, most at once] */
/* 0.9.424: the samples are crunchier and fuller now (16-bit console style), so a little quieter.
   0.9.425: the last number is the base speed: the two lasers a bit slower (deeper). (0.9.426: the gunpowder guns back at normal speed) */
const GSK={Pistol:['pistol',0.307,.05,4,1],'Twin fang':['twin',0.293,.06,4,1],'Hand cannon':['hcannon',0.273,.04,3,1],Scattergun:['scatter',0.353,.04,3,1],'Fan gun':['fan',0.36,.05,3,1],
 Rattler:['rattler',0.247,.06,3,1],Minigun:['minigun',0.27,.07,3,1],Marksman:['marksman',0.308,.04,3,1],Sniper:['sniper',0.317,.03,2,1],Needler:['needler',0.214,.08,3,.88],MP40:['mp40',0.256,.05,3,1],Lance:['lance',0.506,.03,2,.88]};
function gsLoad(){if(GS.ld)return;GS.ld=1;try{const s=document.createElement('script');s.src='gsfx_data.js';s.onload=()=>{GS.ld=2;gsDecode()};s.onerror=()=>{GS.ld=0};document.head.appendChild(s)}catch(e){GS.ld=0}}
function gsDecode(){try{if(!window.GSFX_DATA||!AC||GS.ok||GS.dec)return;GS.dec=1;let n=0;const ks=Object.keys(GSFX_DATA);
 for(const k of ks){const b=atob(GSFX_DATA[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  AC.decodeAudioData(u.buffer,buf=>{GS.buf[k]=buf;if(++n==ks.length)GS.ok=1},()=>{if(++n==ks.length)GS.ok=1})}}catch(e){}}
/* 0.9.434: every shot goes through one gentle low-pass that rounds off the harshest crunch at the top (the body and the punch stay) */
function gsLP(A){if(GS.lp&&GS.lpc===A)return GS.lp;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=4200;f.Q.value=.5;const h=A.createBiquadFilter();h.type='highshelf';h.frequency.value=2500;h.gain.value=-4;f.connect(h);h.connect(A.destination);GS.lp=f;GS.lpc=A;return f}
/* play one shot: vol scales it, pan -1..1 */
function gsShot(k,vol,pan){const d=GSK[k];if(!d||!AC||AC.state!=='running')return false;/* 0.9.435: three takes per gun, picked at random so fast fire doesn't repeat */const vs=[d[0],d[0]+'_2',d[0]+'_3'].filter(q=>GS.buf[q]),buf=GS.buf[vs[Math.random()*vs.length|0]];if(!buf)return false;try{
 const A=AC,n=A.currentTime,s=A.createBufferSource(),g=A.createGain();s.buffer=buf;s.playbackRate.value=(d[4]||1)*(1+(Math.random()*2-1)*d[2]);g.gain.value=d[1]*vol*GS_VOL;s.connect(g);
 let out=g;if(pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=pan;g.connect(p);out=p}out.connect(gsLP(A));
 /* a little of the room (sfx.js's reverb) */if(typeof SFX!='undefined'&&SFX.rv&&SFX.cx===A){const sg=A.createGain();sg.gain.value=.22;out.connect(sg);sg.connect(SFX.rv)}
 s.start(n);const L=GS.v[k]||(GS.v[k]=[]);L.push({s,g,t:n});while(L.length>d[3]){const o=L.shift();try{o.g.gain.setTargetAtTime(0,n,.012);o.s.stop(n+.08)}catch(e){}}
 s.onended=()=>{const i=L.findIndex(o=>o.s===s);if(i>=0)L.splice(i,1)};return true}catch(e){return false}}
/* your own shot (fire() in index.html); false = play the old sound */
function gsPlay(w,tw){if(typeof BN!='undefined'&&BN.on)return true;if(!AC||AC.state!=='running')try{initAudio()}catch(e){}if(!GS.ok){gsLoad();if(GS.ld==2)gsDecode();return false}
 const ok=gsShot(w.k,tw?.85:1,0);if(ok)try{if(typeof sfxDuck=='function')sfxDuck(.12,.12)}catch(e){}return ok}
/* someone else's shot (multiplayer) */
function gsRemote(o){try{if(!GS.ok||!P)return false;const rp=RP.find(q=>q.id==o.id);if(!rp||!GSK[rp.gun])return false;const dx=o.x-P.x,dy=o.y-P.y,dd=Math.hypot(dx,dy),r=5;let v=.75*Math.max(0,1-dd/(r*8))/(1+(dd/r)*(dd/r)*.5);if(v<.01)return true;
 const pan=dd>.5?Math.max(-.9,Math.min(.9,(-dx*Math.sin(P.a)+dy*Math.cos(P.a))/dd*Math.min(1,dd/3))):0;return gsShot(rp.gun,v,pan)}catch(e){return false}}
addEventListener('load',()=>{{const _i=initAudio;initAudio=function(){_i();try{if(AC){gsLoad();if(GS.ld==2)gsDecode()}}catch(e){}}}try{if(AC){gsLoad()}}catch(e){}});
