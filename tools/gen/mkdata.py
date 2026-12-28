# packs what the generator needs into q3/pk2/gen: the game's scripts, the picture sets and the rooms off the map
import json,glob,os,base64,struct,sys,re
import numpy as np
sys.path.insert(0,'/home/claude/q3');from tight import tighten
Q='/home/claude/q3/';O=Q+'pk2/gen/';os.makedirs(O,exist_ok=True)
src=open(Q+'conv3.py').read().split("if __name__=='__main__'")[0]
sys.argv=['x'];os.chdir(Q);exec(src);O=Q+'pk2/'
P=json.load(open('/home/claude/gen/parts.json'))
K={'t0':'Dungeon','t1':'Cavern','t2':'Lab','t3':'Crypt','t4':'Manor','t5':'Foundry','city':'City','noir':'Noir','circus':'Circus','mine':'Mineshaft','rail':'Railway','west':'Frontier Town'}
ST={};ids={};names=[]
def tid(h):
    if h not in ids:ids[h]=len(names);names.append(h)
    return ids[h]
noirs=set();plain=set();vxn=set();vxp=set()
def addset(key,th,m,v):
    noir=key.startswith('noir');(noirs if noir else plain).update(m.values());(noirs if noir else plain).update(q[0] for q in v.values());(vxn if noir else vxp).update(q[0] for q in v.values())
    ST.setdefault(key,[]).append({'m':{k:tid(h) for k,h in m.items()},'v':{k:[tid(q[0]),q[1]] for k,q in v.items()}})
for f in sorted(glob.glob('/home/claude/gen/styles_*.json')):
    k,e=os.path.basename(f)[7:-5].rsplit('_',1);th=K[k]
    for s in json.load(open(f)):
        if s['th']==th:addset((th if k[0]=='t' else k)+'|'+e,th,s['m'],s['v'])
IN={}
for f in sorted(glob.glob(D+'interior_*.json')):
    m=json.load(open(f));n=os.path.basename(f)[:-5];nf=len(A(m['fn'],np.float32))//3;plain.update(m['tex']);noirs.update(m['tex'])
    IN[n]={'tris':A(m['tris'],np.float32),'tf':A(m['tf'],np.int32),'fsh':A(m['fsh'],np.uint8),'fn':A(m['fn'],np.float32),'fmat':A(m['fmat'],np.uint16),'BP':A(m['BP'],np.float32),'B0':A(m['B0'],np.int32)[:m['nB']+1],'soup':A(m['soup'],np.float32),'tex':[tid(h) for h in m['tex']],'cb':[[round(float(v),3) for v in q] for q in tighten(m['cb'],A(m['soup'],np.float32).reshape(-1,16)[:,:9].reshape(-1,3,3))],'LT':[[l['x'],l['y'],l['z'],l['r'],*l['c'],l['k'],0] for l in m['LT'] if not l['sun']]}
import pickle
for f in glob.glob(D+'shaders_*.pk'):shaders.update(pickle.load(open(f,'rb')))
new=0
for h in plain:new+=not(os.path.exists(O+'textures/a/'+h+'.jpg') or os.path.exists(O+'textures/a/'+h+'.png'));texture(h,False)
for h in noirs:texture(h,True)
for h,nr in [(h,0) for h in vxp]+[(h,1) for h in vxn]:
    n_=('n_' if nr else '')+h;vn='vx/'+n_;shaders[vn]=vn+'\n{\n\tcull none\n\t{\n\t\tmap textures/a/'+n_+('.png' if os.path.exists(O+'textures/a/'+n_+'.png') else '.jpg')+'\n\t\trgbGen vertex\n\t}\n}\n'
open(O+'scripts/arberia_world.shader','w').write('\n'.join(shaders.values()));pickle.dump(shaders,open(D+'shaders_gen.pk','wb'))
tm=[]
for h in names:tm+=[round(float(x),4) for x in tmean('textures/a/'+('' if os.path.exists(O+'textures/a/'+h+'.jpg') or os.path.exists(O+'textures/a/'+h+'.png') else 'n_')+h)]
js='globalThis.TEXN='+json.dumps(names,separators=(',',':'))+';globalThis.TEXM=new Float32Array('+json.dumps(tm,separators=(',',':'))+');globalThis.STYLES='+json.dumps(ST,separators=(',',':'))+';\n'
# binary rooms
blob=b'';ix={}
for n,m in IN.items():
    e={}
    for k,a in m.items():
        if isinstance(a,np.ndarray):
            t={'f':'F','i':'I','u':'B' if a.itemsize==1 else 'H'}[a.dtype.kind];b=a.tobytes();blob+=b'\0'*(-len(blob)%4);e[k]=[t,len(blob),len(a)];blob+=b
        else:e[k]=a
    ix[n]=e
js+='(()=>{const X='+json.dumps(ix,separators=(',',':'))+',T={F:Float32Array,I:Int32Array,B:Uint8Array,H:Uint16Array};globalThis.INSIDE=n=>{const e=X[n],o={};for(const k in e){const q=e[k];o[k]=Array.isArray(q)&&typeof q[0]=="string"?new T[q[0]](INBIN,q[1],q[2]):q}return o}})();\n'
G='/home/claude/gen/'
rd=lambda f:open(G+f).read()
o=b''
def part(n,s):
    global o;s=s if isinstance(s,bytes) else s.encode();o+=struct.pack('<24sI',n.encode(),len(s))+s+b'\0'
part('env','globalThis.GLR_FORCE=1;globalThis.VXOFF=0;'+rd('env.js'))
for n,b in P:part(n[:23],b)
part('fire',"__fire();newRun('');\n"+rd('dumpq.js'));part('label',rd('label.js'));part('data',js);part('glue',rd('glue.js'));part('*rooms',blob)
open(O+'gen/floors.dat','wb').write(o);__import__('subprocess').run(['python3','/home/claude/q3/genfast.py',O+'gen/floors.dat',O+'gen/floors.dat'],check=True);print('sets',{k:len(v) for k,v in ST.items()},'pictures',len(names),'new',new,'size',len(o)>>10,'KB')
