const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:640,height:360}});await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(5000);
console.log(await p.evaluate(()=>{const o=[];newRun('');const J=(x,n=500)=>{try{return JSON.stringify(x,(k,v)=>ArrayBuffer.isView(v)?v.constructor.name+v.length:v).slice(0,n)}catch(e){return String(e)}};
for(const [k,s] of[['',777],['city',777],['west',99]]){seed=s;fl=3;DBGT=k;startFloor();DBGT='';o.push('LT '+k+' n='+LT.length+' '+J(LT.slice(0,3)));o.push('LAMPS '+J(LAMPS.slice(0,2)));o.push('sky '+J(SW.sky)+' PRPkeys '+Object.keys(PRP[0]||{})+' vals '+J({...PRP[0],t:0}));
 o.push('CH '+J(CH.slice(0,2))+' pit '+[...pit].filter(x=>x).length)}
o.push('KIND '+J(KIND));for(let f=1;f<=30;f+=1)o.push([f,fHp(f),fScl(f),F6HP(f)].join(' '));
for(const f of['fHp','fScl','spdHp','hfire','kindAI','LZM','zoneOf','propMesh','propM','prMesh','knFrames','vmBuild','pwPrice','shPrice','mkMesh','HEADM','gunMesh','wsAdd','propFaces','PMESH','PRM','propGeo'])o.push(f+' '+(()=>{try{const v=eval(f);return (typeof v)+' '+String(v).slice(0,700)}catch(e){return'-'}})());
const h=E.find(e=>e.hum);o.push('HUM '+J(h.fr.spec,600)+' G '+(()=>{HSC.L=2;const F=hmMeshOf(h.fr.spec,hmGeo(h.fr.spec,0,0));return F.length+' '+J(F[0])})());
{const M=vmBuild({k:'Pistol',hue:100,m:0});o.push('VM '+Object.keys(M)+' '+M.F.length+' '+J(M.F[0])+J(M.tip))}
return o.join('\n')}));await b.close()})();
