// impact marks, casings, glints; the emote hand
const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(4000);
const M=await p.evaluate(()=>{newRun('');const png=a=>{const n=Math.round(Math.sqrt(a.length)),c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength)),n,n),0,0);return c.toDataURL().slice(22)};
 const S_={},X=feTex();for(const k in X)S_['f_'+k]=png(X[k]);if(!S.brass)try{state='play';ejectBrass(1)}catch(e){}if(S.brass)S_.f_brass=png(S.brass);halTexInit();for(const k of['hPump','hGhost','hTomb','hBat','hCand','hSkull','hSpid']){let a=S[k];try{a=ANIME.char(a)}catch(e){}S_['f_'+k]=png(a)}
 const cl=F=>F.filter(f=>f&&f.p&&f.p.length>2).map(f=>({p:f.p.map(v=>v.map(x=>+x.toFixed(4))),n:f.n||null,c:f.c.map(x=>Math.max(0,Math.min(255,Math.round(x)))),e:0}));const o={_scale:{}};
 let src=emDraw.toString();const a=src.indexOf('const box='),e=src.indexOf('const L=[-.35');const mk=new Function('id','T','LW','LH','const u=1,sk=[196,146,112],dk=[150,108,84],SL=[70,96,92],F=[];'+src.slice(a,e)+'return[...arm,...cuff,...hand]');
 for(let id=1;id<=5;id++){const L=[];const n=id>3?8:1,w=id==4?9:10;for(let k=0;k<n;k++)L.push(cl(mk(id,k/8*6.2832/w,480,270)));o['emh'+id]=L}
 return{S:S_,o}});
fs.mkdirSync('exp3/mon',{recursive:true});for(const k in M.S)fs.writeFileSync('exp3/mon/'+k+'.png',Buffer.from(M.S[k],'base64'));fs.writeFileSync('exp3/meshes_z8.json',JSON.stringify(M.o));for(const k in M.o)if(k[0]!='_')console.log(k,M.o[k].length,M.o[k][0].length);await b.close()})()
