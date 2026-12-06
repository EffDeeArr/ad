/* ===== 0.9.381 run modifiers: right-click "Roll a run" or "Co-op" on the main menu to pick some. Each one gives you something and costs you something. =====
   Co-op: the host's picks travel with the lobby settings (CFG.mods) and apply to everyone. */
const RMODS=[
 {k:'arsenal',n:'Arsenal',g:'Pick any weapon in the game to start.',c:'Enemies have 50% more health.'},
 {k:'bounty',n:'Bounty',g:'You earn double money.',c:'Enemies hit twice as hard.'},
 {k:'thin',n:'Thin crowds',g:'Half as many enemies per floor.',c:'You earn no money and can\'t buy anything from shops.'},
 {k:'twin',n:'Twin powers',g:'Two power picks after every floor.',c:'Enemies have double health.'},
 {k:'free',n:'Free shops',g:'Everything in every shop is free.',c:'Enemies move three times as fast.'}];
let RMOD=null,RMPEND=null,RMP=null,RMLAST=0,RMLASTRUN=null;
const rmOn=k=>!!(RMOD&&RMOD[k]),RMC=x=>rmOn('free')&&!rmOn('thin')?0:x;
function rmClean(m){if(!m||typeof m!='object')return null;const o={};let n=0;for(const d of RMODS)if(m[d.k]){o[d.k]=1;n++}return n?o:null}
function rmList(m){return RMODS.filter(d=>m&&m[d.k]).map(d=>d.n).join(', ')}
/* enemies: touched once, the first time they think */
function rmEnemy(e){e.rmd=1;if(e.owc||e.pac||e.ally)return;let hp=1;if(rmOn('arsenal'))hp*=1.5;if(rmOn('twin'))hp*=2;if(hp!=1){e.hp*=hp;e.mhp=(e.mhp||e.hp/hp)*hp}if(rmOn('bounty')&&e.dmg)e.dmg*=2;if(rmOn('free')&&e.spd)e.spd*=3}
/* money: anything you earn is doubled (Bounty) or taken back (Thin crowds); spending and the co-op money sync are left alone */
function rmTick(){if(!RMOD||!P)return;if(P!==RMP){RMP=P;if(rmOn('thin'))P.money=0;RMLAST=P.money|0;return}const m=P.money|0,d=m-RMLAST;if(d>0){if(rmOn('thin'))P.money=RMLAST;else if(rmOn('bounty'))P.money=Math.min(MAXM(),m+d)}RMLAST=P.money|0}
function rmSync(){RMLAST=P?P.money|0:0}
/* half the floor's enemies: every other one that is not a boss (the same ones on every co-op machine) */
function rmThin(){if(!rmOn('thin'))return;let k=0;E=E.filter(e=>{if(e.boss||e.pac||e.owc||e.ally||e.dead)return true;return(k++)%2==0})}
/* the menu */
/* 0.9.402: a modifier marked hot (ARAM) comes first, a little bigger, with a slow glow */
function rmHotCss(){if(document.getElementById('rmhotcss'))return;const st=document.createElement('style');st.id='rmhotcss';st.textContent='@keyframes rmglow{0%,100%{box-shadow:0 0 10px 2px var(--aram-glow),0 0 26px 6px #f2c14e66}50%{box-shadow:0 0 18px 5px var(--tier-2),0 0 40px 12px #d69cff77}}#rmhotrow{display:flex;justify-content:center;margin:.6vmin 0 2.4vmin}#rmhotrow button.rmhot{width:min(92vw,128vmin);max-width:none;display:flex;flex-direction:column;align-items:center;gap:.6vmin;padding:1.2vmin 3vmin 1.4vmin;background:linear-gradient(120deg,var(--aram-1),var(--aram-2) 55%,var(--aram-1));color:var(--aram-ink);border:3px solid var(--tier-2);border-radius:6px;transform:rotate(-.6deg);animation:rmglow 2.2s ease-in-out infinite;position:relative;text-align:center}#rmhotrow button.rmhot b{font-size:170%;letter-spacing:.3em;background:none;color:var(--gold-hi);text-shadow:2px 2px 0 #1a0a28,0 0 12px var(--aram-glow);box-shadow:none;border:0;padding:0}#rmhotrow button.rmhot span{color:#e8d8ff;font-size:105%}#rmhotrow button.rmhot .rmmode{font-style:normal;font-size:70%;letter-spacing:.25em;color:#1a0a28;background:var(--aram-glow);padding:.2vmin 1.2vmin;border-radius:3px}#rmhotrow button.rmhot.rare{border-color:#7dffb0;background:linear-gradient(120deg,#163a2a,#24744b 55%,#163a2a)}#rmhotrow button.rmhot.rare .rmmode{background:#7dffb0}#rmhotrow button.rmhot:hover,#rmhotrow button.rmhot:focus-visible{filter:brightness(1.15);background:linear-gradient(120deg,#331a4e,#5a2b8a 55%,#331a4e)!important;color:var(--aram-ink)!important;border-color:var(--gold-hi)!important;transform:rotate(0) translateY(-.4vmin)}#rmhotrow button.rmhot.rare:hover,#rmhotrow button.rmhot.rare:focus-visible{background:linear-gradient(120deg,#1b4532,#2b8a58 55%,#1b4532)!important;border-color:#a8ffcc!important}#rmhotrow~#cards{flex-wrap:nowrap;gap:1.2vmin;max-width:min(96vw,150vmin)}#rmhotrow~#cards button{flex:1 1 0;min-width:0;width:auto;max-width:30vmin;font-size:86%;padding-left:1.2vmin;padding-right:1.2vmin}';document.head.appendChild(st)}
function rmMenu(coop){rmHotCss();const sel=Object.assign({},RMPEND||{});state='menu';ov.style.display='flex';
 const draw=()=>{ov.innerHTML=`<h1 class="pkh">Run modifiers</h1><p class="pkp">${coop?'Co-op: everyone in your lobby plays with these.':'Pick any, or none.'} Each one gives and takes.</p><div id="rmhotrow"></div><div id="cards" class="pk"></div><div style="display:flex;gap:2vmin;margin-top:1vmin"><button id="rmgo" class="go">${coop?'Open co-op lobby':'Roll a run'}</button><button id="rmbk">Back</button></div>`;
  const c=ov.querySelector('#cards');for(const d of RMODS){const b=document.createElement('button');const on=!!sel[d.k];if(on)b.classList.add('rare');
   b.innerHTML=d.hot?`<em class="rmmode">${on?'&#10003; ON':'A MODE OF ITS OWN'}</em><b>${d.n}</b><span>${d.s||d.g}</span>`:`<b>${on?'&#10003; ':''}${d.n}</b><span><span style="color:#2f7a3a">+ ${d.g}</span><br><span style="color:#9a2a2a">- ${d.c}</span></span>`;if(d.hot)b.classList.add('rmhot');b.onclick=()=>{if(sel[d.k])delete sel[d.k];else sel[d.k]=1;snd(on?420:700,.06,'triangle',.05,on?-80:200);draw()};(d.hot?ov.querySelector('#rmhotrow'):c).appendChild(b)}
  ov.querySelector('#rmbk').onclick=()=>{title()};
  ov.querySelector('#rmgo').onclick=()=>{RMPEND=rmClean(sel);if(coop){CFG.mods=RMPEND;try{RMWANT=RMPEND}catch(e){}coopMenu()}else newRun('')}};draw()}
addEventListener('load',()=>{
 {const _t=title;title=function(...a){RMOD=null;const r=_t(...a);rmBind();return r}}
});
function rmBind(){try{const go=document.getElementById('go'),co=document.getElementById('coop');
   if(go){go.onclick=()=>{RMPEND=null;newRun('')};go.oncontextmenu=e=>{e.preventDefault();rmMenu(0)};go.title='Right-click: run modifiers'}
   if(co){const oc=co.onclick;co.onclick=()=>{RMPEND=null;CFG.mods=null;try{RMWANT=null}catch(e){}oc&&oc()};co.oncontextmenu=e=>{e.preventDefault();rmMenu(1)};co.title='Right-click: run modifiers'}}catch(er){}}
addEventListener('load',()=>{
 {const _n=newRun;newRun=function(mt){/* 0.9.404: the death screen's New run button (it passes the click, not a map name) starts the next run with the same modifiers */let m=RMPEND;if(m==null&&mt&&typeof mt=='object'&&typeof Event!='undefined'&&mt instanceof Event)m=RMLASTRUN;RMPEND=null;CFG.mods=null;RMOD=m;RMLASTRUN=m;RMP=null;return _n(mt)}}
 {const _u=update;update=function(dt){_u(dt);try{rmTick()}catch(er){}}}
 {const _s=startFloor;startFloor=function(...a){const r=_s(...a);try{if(!(typeof OW!='undefined'&&OW))rmThin()}catch(er){}return r}}
 {const _o=owStart;owStart=function(...a){RMOD=null;RMPEND=null;return _o(...a)}}
 rmBind()});
