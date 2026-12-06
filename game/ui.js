/* ===== ui.js (0.9.413): the shared look =====
   One place for the interface's colours, type, corners, shadows and timing (see STYLE.md). Two halves:
   - UI_CSS, a style sheet put in the page before anything else: the design tokens as CSS variables (every menu's CSS uses var(--ink) etc. instead of
     its own copy of the colour) and the shared components newer screens are built from (.ui-entry, .ui-tag, .ui-row, .ui-hot ...);
   - UIK, the same tokens for drawing on the canvas (the HUD, hit markers, glints), read back from the CSS so the two can never drift apart.
   (A style sheet file can't be used: the page's content security policy only allows inline styles.) */
const UI_CSS=`
:root{
 /* colour */
 --ink:#1a1424;--ink-sh:#1a1424d0;--ink-55:#1a142455;
 --paper:#f7eed6;--paper-2:#e9e0cc;--cream:#fff4e2;
 --plum:#5e4f86;--plum-ink:#5b4f78;--night:#191727;--night-2:#3a3150;
 --gold:#ffc24a;--gold-deep:#d9ac34;--gold-hi:#ffe27a;--red:#a0142c;--red-hi:#ff3030;--ok:#2f7a3a;
 /* ARAM tiers: Silver, Gold, Prismatic (edge colour, then the darker text colour) */
 --tier-1:#c8d0de;--tier-2:#f2c14e;--tier-3:#d69cff;--tier-1-ink:#5a6272;--tier-2-ink:#8a6210;--tier-3-ink:#6e2fa0;--danger:#c4473a;--danger-ink:#9a2a2a;
 --aram-1:#2a1640;--aram-2:#4b2474;--aram-ink:#f3e6ff;--aram-glow:#d69cff;
 /* type */
 --font:"DotGothic16",ui-monospace,monospace;
 /* corners: hand-cut paper */
 --r-card:10px 3px 12px 3px/3px 11px 3px 10px;--r-card-sm:9px 3px 10px 2px/3px 9px 2px 10px;
 --r-btn:255px 14px 225px 14px/14px 225px 14px 255px;--r-btn-sm:255px 10px 225px 10px/10px 225px 10px 255px;--r-tag:3px;
 /* shadows: flat offset, never blurred (glows are the only soft ones) */
 --sh-card:6px 7px 0 var(--plum);--sh-panel:9px 11px 0 var(--plum);--sh-btn:3px 4px 0 var(--plum);--sh-btn-press:2px 3px 0 var(--plum);
 --sh-ink:3px 3px 0 var(--ink);--sh-ink-md:4px 4px 0 var(--ink-sh);--sh-ink-lg:7px 7px 0 var(--ink-sh);
 /* motion */
 --t-fast:.12s;--t-med:.25s;--t-slow:.45s;--ease-pop:cubic-bezier(.2,1.2,.4,1);--ease-out:cubic-bezier(.2,.8,.3,1);
 /* spacing */
 --gap-s:1vmin;--gap-m:2vmin;--gap-l:3vmin}
/* ---- shared components ---- */
.ui-entry{border-left:5px solid var(--entry,var(--plum));padding-left:1.2vmin;margin:.6vmin 0}
.ui-entry.bad{--entry:var(--danger)}
.ui-tag{display:inline-block;font-size:78%;letter-spacing:.06em;color:var(--tag,var(--plum-ink));font-weight:700}
.ui-tag.bad{--tag:var(--danger-ink)}
.ui-row{display:flex;gap:var(--gap-m);justify-content:center;align-items:center;flex-wrap:wrap}
.ui-span{grid-column:1/-1}
.ui-hot{background:linear-gradient(120deg,var(--aram-1),var(--aram-2) 55%,var(--aram-1));color:var(--aram-ink);border:3px solid var(--gold);border-radius:var(--r-tag)}
.ui-glow{animation:uiGlow 2.2s ease-in-out infinite}
@keyframes uiGlow{0%,100%{box-shadow:0 0 10px 2px var(--aram-glow),0 0 26px 6px #f2c14e66}50%{box-shadow:0 0 18px 5px var(--gold),0 0 40px 12px #d69cff77}}
@keyframes uiIn{from{opacity:0;transform:translateY(2.5vmin)}to{opacity:1;transform:none}}
.ui-in{animation:uiIn var(--t-slow) var(--ease-pop) both}
@media (prefers-reduced-motion:reduce){.ui-in,.ui-glow{animation:none}}
/* until the title screen is set up (title.js), the menu stays hidden on a dark background, so the plain menu never flashes up first */
html:not(.tfready) #ov{background:#07050d!important}html:not(.tfready) #ov>*{visibility:hidden!important}`;
setTimeout(()=>{try{document.documentElement.classList.add('tfready')}catch(e){}},8000);
(function(){try{const st=document.createElement('style');st.id='uitokens';st.textContent=UI_CSS;(document.head||document.documentElement).appendChild(st)}catch(e){}})();
/* the tokens for canvas drawing */
const UIK={};
function uiTok(){try{const cs=getComputedStyle(document.documentElement);for(const k of['ink','paper','paper-2','cream','plum','plum-ink','night','gold','gold-deep','gold-hi','red','red-hi','ok','tier-1','tier-2','tier-3','danger','aram-glow'])UIK[k.replace(/-(\w)/g,(m,c)=>c.toUpperCase())]=cs.getPropertyValue('--'+k).trim()||UIK[k]}catch(e){}
 if(!UIK.ink)Object.assign(UIK,{ink:'#1a1424',paper:'#f7eed6',gold:'#ffc24a',goldHi:'#ffe27a',redHi:'#ff3030',cream:'#fff4e2'})}
uiTok();addEventListener('load',uiTok);
