/* ===== inspect.js (0.9.477): inspect your weapon.
   Press the inspect key (Y by default, rebindable in Controls) and your character shows the weapon off: each weapon has its own flourish.
   It is only a look: firing, reloading, aiming, blocking, swinging or switching weapons stops it at once.
   index.html calls INSPH(GA,M,w) inside vmDraw; it returns extra hold offsets [x,y,z,yaw,pitch,roll] and may turn parts of the model (GA). ===== */
let INSP={on:0,t0:0,k:'',ft:-1,last:0,dbg:null};
/* a track is a list of key poses: [time, x, y, z, yaw, pitch, roll]; it starts and ends at the normal hold */
const IP=(...a)=>a;
/* the hold offsets: x (- is left), y (+ is up), z (- is closer); yaw (- swings the muzzle left, showing the weapon side-on);
   pitch (+ tips the muzzle down, - up); roll (+ cants it left, - right). A whole turn at the end lands back on the normal hold. */
const SIDE=(x,y,z,r)=>[x,y,z,-.95,0,r];
const ITR={
 'Pistol':{K:[IP(0,0,0,0,0,0,0),IP(.4,-.12,.05,-.04,-.95,0,.15),IP(1,-.12,.05,-.04,-.95,0,.15),IP(1.35,-.08,.07,-.05,-.3,-.75,-.3),IP(1.85,-.08,.07,-.05,-.3,-.75,-.3),IP(2.25,-.03,.04,-.02,0,0,0),IP(2.75,0,0,0,0,6.2832,0)]},
 'Scattergun':{K:[IP(0,0,0,0,0,0,0),IP(.5,-.1,.04,-.02,-.8,.05,.25),IP(1.2,-.1,.04,-.02,-.8,.05,.25),IP(1.6,-.03,.12,-.02,-.2,-.85,-.2),IP(2.2,-.03,.12,-.02,-.2,-.85,-.2),IP(2.5,0,-.03,0,0,.12,0),IP(2.8,0,0,0,0,0,0)]},
 'Rattler':{K:[IP(0,0,0,0,0,0,0),IP(.5,-.12,.06,-.05,-.9,.05,.1),IP(2,-.12,.06,-.05,-.9,.05,.1),IP(2.5,0,0,0,0,0,0)],g:(GA,u)=>{if(u>.4&&u<2.1){const v=(u-.4)/1.7;GA[3]={rx:0,ry:(P.drA||0)+Math.sin(Math.PI*v)*v*30,rz:0,tx:0,ty:0,tz:0,pv:[0,-.04,.14]}}}},
 'Lance':{K:[IP(0,0,0,0,0,0,0),IP(.5,-.1,.1,-.06,-.4,-.8,0),IP(1.2,-.1,.1,-.06,-.4,-.8,0),IP(1.6,-.12,.05,-.05,-.95,0,.2),IP(2.2,-.12,.05,-.05,-.95,0,.2),IP(2.6,0,0,0,0,0,0)],sh:[.5,1.2]},
 'Twin fang':{K:[IP(0,0,0,0,0,0,0),IP(.3,0,.04,-.05,0,.15,0),IP(2,0,.04,-.05,0,.15,0),IP(2.3,0,0,0,0,0,0)],g:(GA,u)=>{for(const s of[-1,1]){const d=s<0?0:.25,v=Math.max(0,Math.min(1,(u-.35-d)/1.2)),e=v*v*(3-2*v);if(v>0&&v<1){GA[s<0?1:2]={rx:e*12.566,ry:0,rz:0,tx:0,ty:Math.sin(Math.PI*v)*.03,tz:0,pv:[s*.15,.02,.05]}}}}},
 'Hand cannon':{K:[IP(0,0,0,0,0,0,0),IP(.4,-.12,.04,-.04,-.95,0,.2),IP(1,-.12,.04,-.04,-.95,0,.2),IP(1.4,-.06,.08,-.04,-.3,-.8,0),IP(1.9,-.06,.08,-.04,-.3,-.8,0),IP(2.25,-.02,.03,0,0,0,0),IP(2.9,0,0,0,0,12.566,0)]},
 'Fan gun':{K:[IP(0,0,0,0,0,0,0),IP(.4,-.08,.12,-.04,-.75,0,.2),IP(.8,-.08,.12,-.04,-.15,0,-.15),IP(1.2,-.08,.12,-.04,-.75,0,.2),IP(1.6,-.08,.12,-.04,-.15,0,-.15),IP(2.2,0,0,0,0,0,0)]},
 'Needler':{K:[IP(0,0,0,0,0,0,0),IP(.5,-.1,.08,-.06,-.9,-.25,.2),IP(1.5,-.1,.08,-.06,-.9,-.25,.2),IP(1.9,-.08,.08,-.06,-.3,-.7,-.2),IP(2.4,-.08,.08,-.06,-.3,-.7,-.2),IP(2.8,0,0,0,0,0,0)],sh:[.5,1.5]},
 'Marksman':{K:[IP(0,0,0,0,0,0,0),IP(.5,-.16,.08,-.05,-.12,0,0),IP(1.3,-.16,.08,-.05,-.12,0,0),IP(1.7,-.1,.03,-.04,-.95,.05,.4),IP(2.4,-.1,.03,-.04,-.95,.05,.4),IP(2.8,0,0,0,0,0,0)]},
 'Sniper':{K:[IP(0,0,0,0,0,0,0),IP(.5,-.08,.06,-.08,-.5,-.5,.2),IP(1.4,-.08,.06,-.08,-.5,-.5,.2),IP(1.8,-.1,.02,-.06,-1,.05,.5),IP(2.5,-.1,.02,-.06,-1,.05,.5),IP(2.9,0,0,0,0,0,0)]},
 'Flamethrower':{K:[IP(0,0,0,0,0,0,0),IP(.45,-.1,.05,-.05,-.8,.05,.25),IP(1.2,-.1,.05,-.05,-.8,.05,.25),IP(1.35,-.1,.02,-.05,-.8,.1,.25),IP(1.5,-.1,.05,-.05,-.8,.05,.25),IP(1.65,-.1,.02,-.05,-.8,.1,.25),IP(1.8,-.1,.05,-.05,-.8,.05,.25),IP(2.2,-.06,.1,-.05,-.3,-.6,-.1),IP(2.7,-.06,.1,-.05,-.3,-.6,-.1),IP(3.1,0,0,0,0,0,0)]},
 'Minigun':{K:[IP(0,0,0,0,0,0,0),IP(.6,-.06,.12,-.04,-.75,-.35,.25),IP(2,-.06,.12,-.04,-.75,-.35,.25),IP(2.5,0,0,0,0,0,0)],g:(GA,u)=>{if(u>.4&&u<2.3){const v=(u-.4)/1.9;GA[5]={rx:0,ry:0,rz:(P.mgA||0)+Math.sin(Math.PI*v)*v*28,tx:0,ty:0,tz:0,pv:[0,.04,0]}}}},
 'Grenade launcher':{K:[IP(0,0,0,0,0,0,0),IP(.45,-.1,.14,-.05,-.85,.05,.3),IP(2,-.1,.14,-.05,-.85,.05,.3),IP(2.4,0,0,0,0,0,0)],g:(GA,u)=>{if(u>.5&&u<1.9){const v=Math.min(1,(u-.5)/1.2),e=v*v*(3-2*v);GA[6]={rx:0,ry:0,rz:((P.fsN|0)-1)*1.0472+e*6.2832,tx:0,ty:0,tz:0,pv:[0,.02,0]}}}},
 'Reaper axe':{K:[IP(0,0,0,0,0,0,0),IP(.5,-.16,.2,-.05,-.6,-.2,.6),IP(1.3,-.16,.2,-.05,-.6,-.2,.6),IP(1.7,-.16,.2,-.05,-1.1,-.2,-.4),IP(2.4,-.16,.2,-.05,-1.1,-.2,-.4),IP(2.9,0,0,0,0,0,0)]},
 'Twin daggers':{K:[IP(0,0,0,0,0,0,0),IP(2.4,0,0,0,0,0,0)],g:(GA,u)=>{for(const s of[-1,1]){const d=s<0?0:.5,v=Math.max(0,Math.min(1,(u-.15-d)/1.5));if(v<=0||v>=1)continue;const sn=Math.sin(Math.PI*v),tw=Math.sin(v*Math.PI*2)*1.4;GA[s<0?1:2]={rx:.2*sn,ry:s*tw*.3,rz:-s*tw*.8,tx:-s*.05*sn,ty:.05*sn,tz:.08*sn,pv:[s*.17,-.05,0]}}}},
 'Quake hammer':{K:[IP(0,0,0,0,0,0,0),IP(.6,-.1,.25,-.06,-.3,-.35,.2),IP(1.1,-.1,.22,-.06,-.3,-.3,.2),IP(1.6,-.16,.08,-.04,-.95,.05,-.3),IP(2.3,-.16,.08,-.04,-.95,.05,-.3),IP(2.8,0,0,0,0,0,0)]},
 'Ninja sword':{K:[IP(0,0,0,0,0,0,0),IP(.4,-.08,.08,-.04,-.2,.25,1.1),IP(1.1,-.08,.08,-.04,-.2,.25,1.1),IP(1.4,0,.04,0,0,.1,0),IP(2.6,0,.04,0,0,.1,0),IP(2.9,0,0,0,0,0,0)],g:(GA,u,M)=>{if(u>1.4&&u<2.5){const v=(u-1.4)/1.1,e=v*v*(3-2*v),sn=Math.sin(Math.PI*v),o={rx:-.45*sn,ry:-6.2832*e,rz:0,tx:0,ty:.09*sn,tz:.1*sn,pv:[0,-.1,-.05]};GA[1]=o;if(M.F&&M.F.nin)GA[2]=Object.assign({},o,{pv:M.F.nin.k})}}},
 'Chain flail':{K:[IP(0,0,0,0,0,0,0),IP(.4,-.06,.12,-.06,-.3,-.4,0),IP(.8,-.02,.16,-.06,-.3,-.4,.6),IP(1.2,-.1,.16,-.06,-.3,-.4,-.6),IP(1.6,-.02,.16,-.06,-.3,-.4,.6),IP(2,-.1,.16,-.06,-.3,-.4,-.6),IP(2.5,0,0,0,0,0,0)]},
 'MP40':{K:[IP(0,0,0,0,0,0,0),IP(.4,-.12,.12,-.04,-.9,0,.3),IP(1.1,-.12,.12,-.04,-.9,0,.3),IP(1.5,-.08,.14,-.04,-.3,-.25,-.85),IP(2.1,-.08,.14,-.04,-.3,-.25,-.85),IP(2.6,0,0,0,0,0,0)]}
};
function inspTrack(k){return ITR[k]||ITR['Pistol']}
function inspDur(k){const K=inspTrack(k).K;return K[K.length-1][0]}
function inspPose(k,u){const tr=inspTrack(k),K=tr.K;let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],v=Math.max(0,Math.min(1,(u-a[0])/Math.max(1e-6,b[0]-a[0]))),e=v*v*(3-2*v),o=[];
 for(let j=1;j<7;j++)o.push(a[j]+(b[j]-a[j])*e);
 /* a whole turn at the end is the same pose as no turn: drop it once the track is over (the track ends there anyway) */
 if(tr.sh&&u>tr.sh[0]&&u<tr.sh[1]){const s=Math.sin(u*55)*.006;o[0]+=s;o[1]+=Math.cos(u*47)*.006}
 return o}
function inspStop(){INSP.on=0}
function inspStart(){if(state!='play'||typeof Wp=='undefined'||!Wp||P.deadT>0)return;INSP.on=1;INSP.t0=T;INSP.k=Wp.k}
/* anything that uses the weapon cuts the flourish short */
function inspBusy(){try{return mdown||P.reload>0||(P.ir||0)>.05||(typeof VBLK=='function'&&(VBLK()||0)>.02)||(P.msd>0&&P.mse<P.msd)||(P.fsT!==undefined&&T-P.fsT<.15)}catch(e){return false}}
function INSPH(GA,M,w){if(INSP.dbg){const d=INSP.dbg;const o=inspPose(d.k,d.u);const tr=inspTrack(d.k);if(tr.g)try{tr.g(GA,d.u,M)}catch(e){}return o}
 if(!INSP.on||!w||w!==Wp)return null;if(w.k!==INSP.k||state!='play'){INSP.on=0;return null}
 const u=T-INSP.t0;if(u>=inspDur(w.k)){INSP.on=0;return null}
 const tr=inspTrack(w.k);if(tr.g)try{tr.g(GA,u,M)}catch(e){}return inspPose(w.k,u)}
addEventListener('load',()=>{
 try{if(typeof KBA!='undefined'&&!KBA.find(a=>a[0]=='insp'))KBA.push(['insp','Inspect weapon','KeyY'])}catch(e){}
 try{const _u=update;update=function(dt){const r=_u.apply(this,arguments);try{const kc=KBC('insp'),dn=!!keys[kc];if(dn&&!INSP.last&&!INSP.on&&!PZ&&!CHATOPEN&&!inspBusy())inspStart();INSP.last=dn;if(INSP.on&&(inspBusy()||state!='play'||!Wp||Wp.k!==INSP.k))INSP.on=0}catch(e){}return r}}catch(e){}
});
