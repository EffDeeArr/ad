// collects floor pictures and what they are for: styles_<kind>_<era>.json, new pictures into q3/exp3/tex
const fs=require('fs'),crypto=require('crypto');const D='/home/claude/q3/exp3/';const b64=s=>Buffer.from(s,'base64');
module.exports=async p=>{await p.addScriptTag({content:fs.readFileSync('label.js','utf8')});
const save=s=>{const buf=b64(s),h=crypto.createHash('md5').update(buf).digest('hex').slice(0,10);if(!fs.existsSync(D+'tex/'+h+'.png'))fs.writeFileSync(D+'tex/'+h+'.png',buf);return h};
const Q=process.env.KINDS.split(',');const CNT={t:[12,8,8],city:[14,8,8],mine:[8,5,5],rail:[5,4,4],west:[2,1,1],noir:[8,0,0],circus:[5,3,3]};const FL=[[4,7,9,12],[17,19,22,24],[26,27,28,29]];
for(const k of Q)for(let era=0;era<3;era++){const out=[],n=(CNT[k]||CNT.t)[era],f0=`styles_${k}_${era}.json`;if(!n||fs.existsSync(f0))continue;
 for(let v=0;v<n;v++)try{if(v%2==1&&/city|circus|noir/.test(k)){await p.evaluate(()=>{PMESH=null;TX=[];TU=[];NRMS=null;LABS=new Map();CELS=new Map()}).catch(()=>{})}const f=k=='circus'?[3,18,27][era]+v%2:k=='noir'?[2,3,4,6][v%4]:FL[era][v%4];
 const r=await p.evaluate(([k,f,v])=>{NOIRFORCE=0;CIRCFORCE=0;DBGT='';if(k=='noir')NOIRFORCE=f;if(k=='circus')CIRCFORCE=f;let c=0;for(let s=1;s<4000;s++){seed=s*104729+271;if((k=='noir'||k=='circus')||floorKind(f)==k&&!noirRoll(f)&&!circRoll(f)&&!arPlan(f,0))if(c++==v)break}fl=f;labReset();startFloor();vxDump();return{th:TH.n,seed,fl:f,m:matLabs(),v:vxLabs(),bad:seqOk(),c:VX?VX.mats.map(q=>q.c):[]}},[k,f,v]);
 const o={th:r.th,seed:r.seed,fl:r.fl,m:{},v:{}};for(let i=0;i<r.m.length;i++)if(!o.m[r.m[i]])o.m[r.m[i]]=save((await p.evaluate(i=>matPng(i),i))[1]);for(let i=0;i<r.v.length;i++)if(!o.v[r.v[i]])o.v[r.v[i]]=[save((await p.evaluate(i=>vxPng(i),i))[1]),r.c[i]];
 out.push(o);console.log(k,era,v,r.th,Object.keys(o.m).length,Object.keys(o.v).length,'bad',r.bad)}catch(e){console.log(k,era,v,'FAIL',e.message.slice(0,150))}
 fs.writeFileSync(f0,JSON.stringify(out))}};
