/* ===== gunsmith.js (0.9.526): Create a Gun =====
   On some runs (solo and co-op) the third weapon card is "Create a Gun". You pick a frame (any gun; it sets the model, pellets and how it
   fires, at its average stats), then spend 8 points: damage, fire rate, magazine, reload, accuracy and range each go from -3 to +3
   (each step up costs more than the last; going below average gives points back), plus special effects and a scope. Drawbacks give
   points back. You also pick its colour and name it. */
(function(){
const BUDGET=8,CHANCE=.15;let GS_LAST=false;
const STATS=[{k:'dmg',n:'Damage'},{k:'rate',n:'Fire rate'},{k:'mag',n:'Magazine'},{k:'rt',n:'Reload'},{k:'acc',n:'Accuracy'},{k:'rng',n:'Range'}];
const EFX=[{k:'burn',n:'Burn',d:'Sets enemies on fire',c:3},{k:'freeze',n:'Freeze',d:'Chills enemies',c:3},{k:'blast',n:'Blast',d:'Explosive hits',c:3},{k:'leech',n:'Leech',d:'Heals you 8% of damage',c:3}];
const EXTRA=[{k:'pierce',n:'Pierce',d:'Shots go through one enemy',c:2},{k:'ads',n:'Scope',d:'Right-click to aim down the sights',c:2},
 {k:'hs',n:'Sharpshooter',d:'Headshots do 40% more damage',c:2},{k:'luck',n:'Lucky',d:'+10% chance to crit',c:2},{k:'brut',n:'Brutal',d:'Crits do x4 damage instead of x3',c:2},
 {k:'boss',n:'Boss hunter',d:'30% more damage to bosses',c:2},{k:'last',n:'Last word',d:'The last round in the magazine does x3 damage',c:1},
 {k:'feed',n:'Scavenger',d:'Kills put 2 rounds back in the magazine',c:2},{k:'light',n:'Light',d:'You move 8% faster holding it',c:2}];
const BAD=[{k:'heavy',n:'Heavy',d:'You move 12% slower holding it',c:-2},{k:'pain',n:'Painful reload',d:'Each reload costs 4 HP',c:-2},{k:'jam',n:'Jams',d:'1 shot in 14 fails',c:-2},
 {k:'nohs',n:'Body shots',d:'Headshots do no extra damage',c:-2},{k:'nocr',n:'Dull',d:'It can never crit',c:-1},{k:'bshy',n:'Boss-shy',d:'30% less damage to bosses',c:-2},
 {k:'kick',n:'Kick',d:'Twice the recoil',c:-1},{k:'glass',n:'Glass',d:'You take 15% more damage holding it',c:-2}];
/* options that cancel each other out */
const EXCL={hs:['nohs'],nohs:['hs'],luck:['nocr'],brut:['nocr'],nocr:['luck','brut'],boss:['bshy'],bshy:['boss'],light:['heavy'],heavy:['light']};
/* ---- the look: build it from parts ---- */
const COLS=[['Gunmetal',[58,62,76]],['Steel',[150,156,172]],['Black',[32,32,40]],['Wood',[134,86,46]],['Dark wood',[84,50,28]],['Brass',[205,168,58]],['Bone',[226,214,186]],
 ['Red',[214,52,58]],['Orange',[236,140,40]],['Yellow',[236,200,60]],['Green',[70,170,90]],['Blue',[60,120,214]],['Purple',[140,80,200]],['Pink',[236,110,180]],['White',[236,234,226]],['Olive',[96,104,58]]];
const PARTS=[{k:'rec',n:'Body',o:['Boxy','Slim','Round','Tall']},{k:'brl',n:'Barrel',o:['Standard','Long','Heavy','Double','Rotary','Stubby']},
 {k:'muz',n:'Muzzle',o:['None','Brake','Silencer','Flared','Bayonet']},{k:'mag',n:'Magazine',o:['Box','Curved','Drum','Tube','Side','None']},
 {k:'stk',n:'Stock',o:['None','Solid','Skeleton','Curved','Brace']},{k:'sgt',n:'Sight',o:['Iron','Red dot','Scope','Handle','None']},{k:'grp',n:'Grip',o:['Angled','Straight','Raked','Chunky']}];
const CSLOT=[{k:'cB',n:'Body colour'},{k:'cF',n:'Grip and stock'},{k:'cA',n:'Trim'}];
const dzStr=D=>[...PARTS.map(p=>D[p.k]|0),...CSLOT.map(c=>D[c.k]|0)].join(',');
function gsMesh(dz,withLeft){const v=String(dz).split(',').map(Number),[rec,brl,muz,mag,stk,sgt,grp]=v,B=COLS[v[7]]?COLS[v[7]][1]:COLS[0][1],FU=COLS[v[8]]?COLS[v[8]][1]:COLS[3][1],A=COLS[v[9]]?COLS[v[9]][1]:COLS[5][1];
 const F=[],push=(...a)=>{for(const x of a)F.push(...x)},MT=[112,116,134],DK=[40,42,54],GL=[200,206,218];
 const sh=(c,k)=>c.map(x=>Math.max(0,Math.min(255,Math.round(x*k))));
 /* body: front end at z .34, top at y ~.1 */
 let top=.1,by=.05;
 if(rec==0)push(vmBox(0,.045,.12,.075,.1,.46,B),vmBox(0,.097,.12,.077,.008,.4,A),vmBox(.039,.05,.16,.002,.03,.14,sh(B,.7)));
 else if(rec==1){push(vmBox(0,.055,.1,.05,.07,.48,B),vmBox(0,.092,.1,.052,.008,.4,A),vmBox(0,.02,.2,.045,.02,.2,sh(B,.8)));top=.095}
 else if(rec==2){push(vmCyl(0,.05,-.12,.047,.46,B,{n:10}),vmCyl(0,.05,.04,.05,.03,A,{n:10}),vmCyl(0,.05,.26,.05,.03,A,{n:10}),vmCyl(0,.05,.34,.047,.01,sh(B,.7),{n:10}));top=.097}
 else{push(vmBox(0,.035,.08,.072,.14,.54,B),vmBox(0,.107,.08,.074,.01,.46,A),vmBox(.037,.03,.12,.002,.05,.2,sh(B,.7)));top=.105}
 /* barrel */
 const z0=.33;let len=.3,tipY=by;
 if(brl==0)push(vmCyl(0,by,z0,.022,len,MT,{n:8}));
 else if(brl==1){len=.52;push(vmCyl(0,by,z0,.019,len,MT,{n:8}),vmBox(0,by+.024,z0+len-.03,.008,.02,.008,DK))}
 else if(brl==2){len=.32;push(vmCyl(0,by,z0,.034,len,sh(MT,.8),{n:10}),...[0,1,2,3].map(i=>vmCyl(0,by,z0+.04+i*.07,.038,.02,DK,{n:10})))}
 else if(brl==3){len=.34;push(vmCyl(-.022,by,z0,.02,len,MT,{n:8}),vmCyl(.022,by,z0,.02,len,MT,{n:8}),vmBox(0,by,z0+.05,.07,.025,.03,DK))}
 else if(brl==4){len=.36;for(let i=0;i<6;i++){const a=i/6*6.2832;push(vmCyl(Math.cos(a)*.03,by+Math.sin(a)*.03,z0,.011,len,MT,{n:6}))}push(vmCyl(0,by,z0+.02,.045,.02,DK,{n:10}),vmCyl(0,by,z0+len-.03,.045,.02,DK,{n:10}),vmCyl(0,by,z0,.01,len,DK,{n:6}))}
 else{len=.13;push(vmCyl(0,by,z0,.027,len,MT,{n:8}))}
 let tip=z0+len;
 /* muzzle */
 if(muz==1){push(vmBox(0,by,tip+.035,.05,.042,.07,DK),vmBox(.026,by,tip+.025,.002,.03,.012,[12,12,16]),vmBox(.026,by,tip+.05,.002,.03,.012,[12,12,16]),vmBox(-.026,by,tip+.025,.002,.03,.012,[12,12,16]),vmBox(-.026,by,tip+.05,.002,.03,.012,[12,12,16]));tip+=.07}
 else if(muz==2){push(vmCyl(0,by,tip-.01,.036,.19,DK,{n:10}),vmCyl(0,by,tip+.06,.038,.015,A,{n:10}));tip+=.18}
 else if(muz==3){push(vmCyl(0,by,tip,.024,.08,MT,{n:10,r2:.046}));tip+=.08}
 else if(muz==4)push(vmBox(0,by-.035,tip-.04,.02,.03,.05,DK),vmBox(0,by-.04,tip+.07,.005,.022,.18,GL),vmBox(0,by-.04,tip+.165,.005,.012,.02,GL));
 /* magazine */
 if(mag==0)push(vmBox(0,-.045,.19,.042,.13,.065,DK),vmBox(0,-.11,.19,.046,.012,.07,A));
 else if(mag==1){let y=[-.005,.02,.003,-.035][rec]+.012,z=.19;for(let i=0;i<3;i++){const a=.12+.2*i,L=.052,cy=y-Math.cos(a)*L/2,cz=z+Math.sin(a)*L/2;push(vmBox(0,cy,cz,.04,L+.014,.064,DK,{rx:-a}));y-=Math.cos(a)*L;z+=Math.sin(a)*L}push(vmBox(0,y,z,.044,.012,.068,A,{rx:-.52}))}
 else if(mag==2)push(vmCyl(-.045,-.06,.19,.075,.09,DK,{ax:'x',n:12}),vmCyl(.046,-.06,.19,.03,.006,A,{ax:'x',n:10}));
 else if(mag==3)push(vmCyl(0,by-.045,.1,.02,Math.min(len+.2,.5),DK,{n:8}),vmCyl(0,by-.045,.1+Math.min(len+.2,.5),.022,.012,A,{n:8}));
 else if(mag==4)push(vmBox(.075,.055,.16,.08,.04,.065,DK),vmBox(.118,.055,.16,.008,.044,.07,A));
 /* stock (furniture colour) */
 if(stk==1)push(vmBox(0,.025,-.3,.062,.11,.36,FU),vmBox(0,.005,-.49,.066,.15,.03,DK),vmBox(0,.075,-.24,.064,.01,.2,sh(FU,.8)));
 else if(stk==2)push(vmBox(0,.075,-.27,.02,.02,.32,FU),vmBox(0,-.01,-.27,.02,.02,.32,FU,{rx:-.2,pv:[0,-.01,-.11]}),vmBox(0,.01,-.44,.04,.15,.03,FU),vmBox(0,.01,-.46,.044,.16,.012,DK));
 else if(stk==3)push(vmBox(0,.02,-.22,.06,.09,.26,FU,{rx:.22,pv:[0,.04,-.11]}),vmBox(0,-.04,-.4,.062,.13,.14,FU),vmBox(0,-.04,-.475,.066,.14,.02,DK));
 else if(stk==4)push(vmBox(0,.05,-.26,.022,.022,.3,MT),vmBox(0,.04,-.42,.03,.09,.025,DK));
 /* sight */
 if(sgt==0)push(vmBox(0,top+.018,.32,.012,.03,.012,DK),vmBox(0,top+.022,.33,.004,.012,.004,[255,255,255]),vmBox(0,top+.015,-.05,.03,.024,.012,DK));
 else if(sgt==1)push(vmBox(0,top+.008,.12,.03,.012,.07,DK),vmBox(0,top+.035,.12,.04,.045,.06,DK),vmBox(0,top+.037,.151,.028,.03,.004,[255,70,70],{e:1}),vmBox(0,top+.06,.12,.042,.006,.062,A));
 else if(sgt==2)push(vmBox(0,top+.01,.02,.02,.025,.02,DK),vmBox(0,top+.01,.2,.02,.025,.02,DK),vmCyl(0,top+.045,-.06,.024,.32,DK,{n:10}),vmCyl(0,top+.045,-.09,.032,.06,DK,{n:10}),vmCyl(0,top+.045,.2,.036,.07,DK,{n:10}),vmCyl(0,top+.045,.268,.03,.004,[120,200,255],{n:10,e:1}),vmCyl(0,top+.045,.06,.026,.02,A,{n:10}));
 else if(sgt==3)push(vmBox(0,top+.045,.12,.03,.016,.28,B),vmBox(0,top+.02,.0,.028,.04,.03,B),vmBox(0,top+.02,.24,.028,.04,.03,B),vmBox(0,top+.065,.25,.01,.02,.01,DK));
 /* grip (furniture colour), trigger and guard */
 const bot=[-.005,.02,.003,-.035][rec]||0,dy=Math.max(0,bot+.005);/* grip and guard tuck up under the body */
 if(grp==0)push(vmBox(0,-.055+dy,-.04,.068,.15,.08,FU,{rx:-.25}));
 else if(grp==1)push(vmBox(0,-.06+dy,-.03,.064,.15,.075,FU));
 else if(grp==2)push(vmBox(0,-.05+dy,-.06,.066,.15,.075,FU,{rx:-.5}));
 else push(vmBox(0,-.055+dy,-.04,.084,.16,.1,FU,{rx:-.2}),vmBox(0,-.055+dy,-.04,.088,.13,.02,sh(FU,.75),{rx:-.2}));
 const gb=-.065+dy;push(vmBox(0,gb,.05,.04,.01,.11,DK),vmBox(0,(gb+bot)/2,.103,.04,bot-gb,.01,DK),vmBox(0,(gb+bot)/2+.006,.045,.008,(bot-gb)*.75,.01,DK));
 /* the hand on the grip (like the other guns) */
 return{F,tip:[[0,tipY,tip]],hands:[[0,-.075+dy,-.04]],left:withLeft?[0,by-.07,Math.min(.5,z0+.12)]:null}}
window.gsMesh=gsMesh;
const TINTS=[[214,52,58],[236,140,40],[236,200,60],[70,170,90],[60,120,214],[140,80,200],[236,110,180],[40,40,52],[230,228,220],[200,160,60]];
const stepCost=L=>L>0?L*(L+1)/2:L;/* +1:1 +2:3 +3:6, -1:-1 ... */
const frames=()=>WT.filter(b=>!b.m&&WM[b.t]);
const mid=a=>Array.isArray(a)?(a[0]+a[1])/2:a;
function build(S){const b=WT.find(q=>q.t==S.frame)||WT[0];const sv=R;R=()=>.5;let w;try{w=genW(b)}finally{R=sv}
 const L=S.lv;w.dmg=Math.max(1,Math.round(mid(b.dmg)*(1+.15*L.dmg)));w.rate=mid(b.rate)*(1+.15*L.rate);w.pel=Math.round(mid(b.pel));
 w.mag=Math.max(1,Math.round(WM[b.t][0]*(b.t=='Sniper'?1.5:1)*(1+.3*L.mag)));w.rt=WM[b.t][1]*(1-.13*L.rt);
 w.spr=b.spr*(L.acc>0?1-.22*L.acc:1+.3*-L.acc);w.rk=1+.22*L.rng;
 w.perk=S.efx||null;w.pi=S.pierce?1:(b.pi||0);w.ads=S.ads?1:0;w.dHeavy=S.heavy?1:0;w.dPain=S.pain?1:0;w.dJam=S.jam?1:0;
 w.cc=(w.cc||0)+(S.luck?.1:0);w.ccX=S.brut?4:0;w.noCr=S.nocr?1:0;w.hsX=S.hs?1.4:S.nohs?1/2.5:1;w.bossX=S.boss?1.3:S.bshy?.7:1;
 w.dLast=S.last?1:0;w.dFeed=S.feed?1:0;w.dLight=S.light?1:0;w.dKick=S.kick?1:0;w.dGlass=S.glass?1:0;w.dz=S.look?dzStr(S.dz):undefined;
 w.hue=S.hue|0;w.cg=1;w.cgSk=S.look?0:S.sk|0;w.tint=S.look||S.sk||S.tint<0?undefined:TINTS[S.tint];w.name=(S.name||'').trim().slice(0,22)||('Custom '+b.t);Object.defineProperty(w,'__S',{value:S,enumerable:false});return w}
function spent(S){let p=0;for(const s of STATS)p+=stepCost(S.lv[s.k]);if(S.efx)p+=EFX.find(e=>e.k==S.efx).c;for(const e of EXTRA)if(S[e.k])p+=e.c;for(const d of BAD)if(S[d.k])p+=d.c;return p}
const owned=fr=>{try{const o=[];for(let i=1;i<COS.length;i++)if(COS[i].k==WSK_K&&COS[i].w==fr&&LOOT.o.includes(i))o.push(i);return o}catch(e){return[]}};
const SKP={};const skPic=id=>SKP[id]||(SKP[id]=(()=>{try{return wsIcon(id,220).toDataURL()}catch(e){return''}})());
/* the stat line, with the range distances as this gun has them */
function desc(w){let d=wdesc(w).replace(/falls off from ([\d.]+) tiles to nothing at ([\d.]+)/,(m,a,b)=>'falls off from '+(a*(w.rk||1)).toFixed(1)+' tiles to nothing at '+(b*(w.rk||1)).toFixed(1));
 const S=w.__S||{};for(const e of[...EXTRA,...BAD])if(S[e.k]&&e.k!='pierce')d+='. '+e.d;return d+'.'}
window.gsDesc=desc;
const valTxt=(k,w)=>k=='dmg'?w.dmg+(w.pel>1?'x'+w.pel:'')+' dmg':k=='rate'?w.rate.toFixed(1)+'/s':k=='mag'?w.mag+' rounds':k=='rt'?w.rt.toFixed(1)+'s':k=='acc'?(w.spr<.01?'pinpoint':Math.round(100-w.spr*180)+'%'):'x'+w.rk.toFixed(2);
function style(){if(document.getElementById('gsst'))return;const st=document.createElement('style');st.id='gsst';st.textContent=`
#gsm{display:flex;gap:2.4vmin;max-width:min(96vw,1180px);width:100%;align-items:flex-start;flex-wrap:wrap;justify-content:center}
#gsm .gp{background:#efe5cf;border:3px solid #1a1024;box-shadow:6px 7px 0 #6b58a0;padding:1.6vmin 2vmin;color:#1a1024;text-align:left}
#gsm .gl{flex:1 1 520px;min-width:0}#gsm .gr{flex:0 1 330px;min-width:260px;position:sticky;top:0}
#gsm h3{margin:.8vmin 0 .6vmin;font-size:min(2.2vmin,15px);letter-spacing:.06em;text-transform:uppercase;color:#4a3d6e}
#gsm .fr{display:flex;flex-wrap:wrap;gap:.7vmin}#gsm .fr button,#gsm .op{min-width:0;padding:.6vmin 1.2vmin;font-size:min(2vmin,14px);text-align:center;background:#f8f1df;color:#1a1024;border:2px solid #1a1024;box-shadow:2px 2px 0 #6b58a0;cursor:pointer}
#gsm .fr button.on,#gsm .op.on{background:#ffd24a}#gsm .fr button.sw{width:2.4em;height:2em;padding:0}#gsm .fr button.sw.on{outline:3px solid #ffd24a;outline-offset:1px}#gsm .op.bad.on{background:#ff9a8a}#gsm .dr{display:grid;grid-template-columns:8.5em 1fr;align-items:center;gap:.6vmin;margin:.5vmin 0;font-size:min(2vmin,14px)}#gsm .dr .fr button.sw{width:1.9em;height:1.6em}
#gsm .op{display:inline-flex;flex-direction:column;align-items:flex-start;margin:.35vmin;max-width:15em}#gsm .op small{font-size:.78em;opacity:.8;text-align:left}
#gsm .sr{display:grid;grid-template-columns:7.5em 2.2em 1fr 2.2em 6.5em;align-items:center;gap:.6vmin;margin:.4vmin 0;font-size:min(2vmin,14px)}
#gsm .sr button{min-width:0;padding:.2vmin 0;font-size:1.1em;text-align:center;background:#f8f1df;color:#1a1024;border:2px solid #1a1024;cursor:pointer}
#gsm .pips{display:flex;gap:3px}#gsm .pips i{flex:1;height:1.4vmin;min-height:9px;border:2px solid #1a1024;background:#f8f1df}
#gsm .pips i.m{background:#e86a8a}#gsm .pips i.p{background:#4fb07a}#gsm .pips i.z{background:#cfc3a8}
#gsm .pts{font-size:min(3vmin,22px);font-weight:bold;margin-bottom:.8vmin}#gsm .pts.neg{color:#c0303a}
#gsm img.gpic{width:100%;height:auto;image-rendering:auto;background:#d8ccb4;border:2px solid #1a1024;margin:.6vmin 0}
#gsm .gd{font-size:min(1.9vmin,13px);line-height:1.35}#gsm input[type=text]{width:100%;box-sizing:border-box;font:inherit;padding:.6vmin;border:2px solid #1a1024;background:#fffaf0;color:#1a1024}
#gsm input[type=range]{width:100%}#gsm .go{width:100%;margin-top:1.2vmin;text-align:center}#gsm .go:disabled{opacity:.45}`;document.head.appendChild(st)}
/* the screen */
function maker(done){state='pick';try{document.exitPointerLock()}catch(e){}style();
 const fl0=frames();const S={look:0,dz:{rec:0,brl:0,muz:0,mag:0,stk:1,sgt:0,grp:0,cB:0,cF:3,cA:5},sk:0,tint:-1,frame:fl0[0].t,lv:{dmg:0,rate:0,mag:0,rt:0,acc:0,rng:0},efx:null,hue:(Math.random()*360)|0,name:''};
 ov.style.display='flex';
 let draw=()=>{const w=build(S),left=BUDGET-spent(S);
  ov.innerHTML=`<h1 class="pkh">Create a Gun</h1><p class="pkp">Spend ${BUDGET} points. Raising a stat costs more each step; lowering it or taking a drawback gives points back.</p><div id="gsm">
  <div class="gp gl"><h3>Frame</h3><div class="fr">${fl0.map(b=>`<button data-f="${b.t}" class="${b.t==S.frame?'on':''}">${b.t}</button>`).join('')}</div>
  <h3>Stats</h3>${STATS.map(s=>{const L=S.lv[s.k];let p='';for(let i=-3;i<=3;i++)p+=i==0?'<i class="z"></i>':`<i class="${i<0&&L<=i?'m':i>0&&L>=i?'p':''}"></i>`;return`<div class="sr"><span>${s.n}</span><button data-s="${s.k}" data-d="-1">-</button><div class="pips">${p}</div><button data-s="${s.k}" data-d="1">+</button><span>${valTxt(s.k,w)}</span></div>`}).join('')}
  <h3>Special effect <small>(pick one)</small></h3>${EFX.map(e=>`<button class="op ${S.efx==e.k?'on':''}" data-e="${e.k}"><b>${e.n} (${e.c})</b><small>${e.d}</small></button>`).join('')}
  <h3>Extras</h3>${EXTRA.map(e=>`<button class="op ${S[e.k]?'on':''}" data-x="${e.k}"><b>${e.n} (${e.c})</b><small>${e.d}</small></button>`).join('')}
  <h3>Drawbacks</h3>${BAD.map(e=>`<button class="op bad ${S[e.k]?'on':''}" data-x="${e.k}"><b>${e.n} (+${-e.c})</b><small>${e.d}</small></button>`).join('')}
  <h3>Look <small>(free)</small></h3><div class="fr"><button data-l="0" class="${S.look?'':'on'}">The ${S.frame}</button><button data-l="1" class="${S.look?'on':''}">Design it</button></div>
  ${S.look?`<div class="dz">${PARTS.map(p=>`<div class="dr"><span>${p.n}</span><div class="fr">${p.o.map((o,i)=>`<button data-p="${p.k}" data-i="${i}" class="${(S.dz[p.k]|0)==i?'on':''}">${o}</button>`).join('')}</div></div>`).join('')}
   ${CSLOT.map(c=>`<div class="dr"><span>${c.n}</span><div class="fr">${COLS.map((q,i)=>`<button data-c="${c.k}" data-i="${i}" class="sw ${(S.dz[c.k]|0)==i?'on':''}" style="background:rgb(${q[1]})" title="${q[0]}" aria-label="${q[0]}"></button>`).join('')}</div></div>`).join('')}</div>`:''}</div>
  <div class="gp gr"><div class="pts ${left<0?'neg':''}">Points left: ${left}</div><img class="gpic" alt="" src="${S.sk&&skPic(S.sk)?skPic(S.sk):wPic(w)}">
  <h3>Name</h3><input type="text" id="gsn" maxlength="22" placeholder="Custom ${S.frame}" value="${(S.name||'').replace(/"/g,'&quot;')}">
  ${S.look||S.sk?'':`<h3>Paint</h3><div class="fr"><button data-t="-1" class="${S.tint<0?'on':''}">Factory</button>${TINTS.map((c,i)=>`<button data-t="${i}" class="sw ${S.tint==i?'on':''}" style="background:rgb(${c})" aria-label="Colour ${i+1}"></button>`).join('')}</div>`}${!S.look&&owned(S.frame).length?`<h3>Skin</h3><div class="fr"><button data-k="0" class="${S.sk?'':'on'}">None</button>${owned(S.frame).map(id=>`<button data-k="${id}" class="${S.sk==id?'on':''}">${COS[id].n.replace(' '+S.frame,'')}</button>`).join('')}</div>`:''}
  <h3>What it does</h3><div class="gd">${desc(w)}</div>
  <button class="go" id="gsgo" ${left<0?'disabled':''}>${left<0?'Too many points':'Build it'}</button></div></div>`;
  ov.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{S.frame=b.dataset.f;S.sk=0;draw()});ov.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S.sk=+b.dataset.k;draw()});ov.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.tint=+b.dataset.t;draw()});ov.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{S.look=+b.dataset.l;draw()});ov.querySelectorAll('[data-p],[data-c]').forEach(b=>b.onclick=()=>{S.dz[b.dataset.p||b.dataset.c]=+b.dataset.i;draw()});
  ov.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k=b.dataset.s;S.lv[k]=Math.max(-3,Math.min(3,S.lv[k]+(+b.dataset.d)));draw()});
  ov.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{S.efx=S.efx==b.dataset.e?null:b.dataset.e;draw()});
  ov.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const k=b.dataset.x;S[k]=!S[k];if(S[k])for(const o of EXCL[k]||[])S[o]=false;draw()});
  const nm=ov.querySelector('#gsn');nm.oninput=()=>{S.name=nm.value};nm.onkeydown=e=>e.stopPropagation();
  const hu=ov.querySelector('#gsh');if(hu)hu.onchange=()=>{S.hue=+hu.value;draw()};
  ov.querySelector('#gsgo').onclick=()=>{if(BUDGET-spent(S)<0)return;try{snd(660,.15,'triangle',.08,240)}catch(e){}ov.style.display='none';try{lockPtr()}catch(e){}done(build(S))}};
 const _d=draw;draw=()=>{const sy=ov.scrollTop;_d();ov.scrollTop=sy};
 draw()}
window.gsMaker=maker;
/* a custom gun's paint: every coloured part (body, grip, wood, accents) is repainted in the chosen colour at its own lightness; bare metal stays */
addEventListener('load',()=>{const _b=vmBuild;vmBuild=function(w){if(w&&w.dz&&!w.m){try{const base=_b.call(this,{k:w.k,hue:0,m:0}),G=gsMesh(w.dz,!!base.left),F=G.F;
   try{const rx=VM_RLX[w.k];if(rx&&rx.mag)F.push(...vmHandL(null))}catch(e){}
   vmCull(F);shDeZ(F);return{F,tip:G.tip,kind:base.kind||'gun',hands:G.hands,left:G.left,ov:vmOverlay(F),hidG:null}}catch(e){console.error(e)}}
  const M=_b.apply(this,arguments);if(!w||!w.tint)return M;const T=w.tint,lt=.3*T[0]+.59*T[1]+.11*T[2]||1;
 for(const f of M.F){const c=f.c;if(!Array.isArray(c))continue;const mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]),sat=mx?(mx-mn)/mx:0,l=.3*c[0]+.59*c[1]+.11*c[2];
  if(sat<.16||l<26||f.em||f.e)continue;const k=Math.min(1.6,l/lt);f.c=[0,1,2].map(i=>Math.min(255,Math.round(c[i]*.22+T[i]*k*.78)))}return M}});
/* offer it on the weapon roll */
addEventListener('load',()=>{
 {const _rw=runWeapons;runWeapons=function(){const ws=_rw.apply(this,arguments);try{if(ws&&ws.length>=3&&!(typeof DM!='undefined'&&DM&&!(typeof CO=='function'&&CO()))&&(window.GS_FORCE||R()<CHANCE)){const ph=Object.assign({},ws[2]);ph.cgOffer=1;ws[2]=ph}}catch(e){}return ws}}
 {const _ch=choose;choose=function(title,sub,opts,cb,skip){const i=opts?opts.findIndex(o=>o&&o.w&&o.w.cgOffer):-1;if(i<0)return _ch.call(this,title,sub,opts,cb,skip);
   const ph=opts[i].w;const o2=opts.slice();o2[i]={n:'Create a Gun',t:'Build your own',d:'Pick a frame and spend '+BUDGET+' points on its stats, effects and perks. Take drawbacks for more points, and design how it looks.'};
   return _ch.call(this,title,sub,o2,j=>{if(j!==i)return cb(j);maker(w=>{for(const k of Object.keys(ph))delete ph[k];Object.assign(ph,w);cb(j)})},skip)}}
 /* range: a custom gun's falloff distances scale with its range stat */
 {const _f=fall;fall=function(w,t){return _f(w,w&&w.cg&&w.rk?t/w.rk:t)}}
 /* drawbacks */
 {const _u=update;update=function(dt){const w=typeof Wp!='undefined'?Wp:null,hv=w&&w.cg&&(w.dHeavy||w.dLight)&&P&&typeof P.sp=='number',mk=hv?(w.dHeavy?.88:1.08):1;if(hv)P.sp*=mk;const r0=P?P.reload||0:0;
   try{_u(dt)}finally{if(hv&&P)P.sp=P.sp/mk}
   try{if(w&&w.cg&&w.dPain&&P&&r0<=0&&(P.reload||0)>0&&!(P.deadT>0)){P.hp=Math.max(1,P.hp-4);P.hurt=Math.max(P.hurt||0,.25)}}catch(e){}}}
 {const _h=hit;hit=function(e,a,w){try{if(w&&w.cg&&e){if(LZN==3&&w.hsX&&w.hsX!==1)a*=w.hsX;if(e.boss&&w.bossX)a*=w.bossX;if(GS_LAST)a*=3}}catch(er){}return _h.call(this,e,a,w)}}
 {const _k=kill;kill=function(e){const r=_k.apply(this,arguments);try{if(e&&e.lw&&e.lw===Wp&&Wp.cg&&Wp.dFeed&&!Wp.m)P.ammo=Math.min(MG(),(P.ammo|0)+2)}catch(er){}return r}}
 {const _r=recoil;recoil=function(w){const r=_r.apply(this,arguments);if(w&&w.cg&&w.dKick)_r.apply(this,arguments);return r}}
 {const _fi=fire;fire=function(){const w=Wp;if(w&&w.cg&&w.dJam&&state=='play'&&!(P.cd>0)&&P.ammo>0&&!(P.reload>0)&&Math.random()<1/14){P.cd=Math.max(.25,1/((w.rate||2)*(P.rf||1)));try{snd(120,.05,'square',.05,-40)}catch(e){}return}GS_LAST=!!(w&&w.cg&&w.dLast&&P.ammo==1&&!(P.reload>0));try{return _fi.apply(this,arguments)}finally{GS_LAST=false}}}
});
})();
