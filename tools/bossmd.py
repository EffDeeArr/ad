# the game's own boss bodies in every pose they strike, from bosses2.json (bx.js) -> md3
import json,math,re,struct,numpy as np
from PIL import Image
O='/home/claude/q3/pk2/';src=open('/home/claude/q3/conv.py').read();i=src.index('def md3(');exec(src[i:src.index('\ndef ',i+5)])
a=open('/home/claude/q3/art.py').read();i=a.index('    def ears(P):');j=a.index('    # shapes made in the game',i);exec('\n'.join(l[4:] for l in a[i:j].split('\n')));i=a.index('    def faces(n,F');j=a.index('    names=[]',i);t='\n'.join(l[4:] for l in a[i:j].split('\n'));t=t.replace("if smooth is None:V[j]+=[(*q,*nn) for q in p]","if 'm' in fr[i]:V[j]+=[(*q,*m_) for q,m_ in zip(fr[i]['p'],fr[i]['m'])]\n            elif smooth is None:V[j]+=[(*q,*nn) for q in p]");assert "'m' in" in t;exec(t)
src2=src
B=json.load(open('/home/claude/q3/exp3/bosses2.json'));sh=[];odd={}
def shd(n):sh.append(f"{n}\n{{\n\tcull none\n\tnopicmip\n\tnomipmaps\n\t{{\n\t\tmap {n}.png\n\t\trgbGen lightingDiffuse\n\t}}\n\t{{\n\t\tmap {n}.png\n\t\tblendFunc blend\n\t\trgbGen identity\n\t}}\n}}\n")
for k in('kn1','kn2','al1','al2','pa','mb','mb2'):
    fr=B[k];F0=fr[0];ok=lambda f:len(f)==len(F0) and all(len(p['p'])==len(q['p']) for p,q in zip(f,F0))
    use=[f if ok(f) else F0 for f in fr];n='models/p/'+k;faces(n,F0,use,1.25);shd(n);odd[k]=[]
    for v,f in enumerate(fr):
        if not ok(f):q=f"{n}_{v-3}";faces(q,f,None,1.25);shd(q);odd[k].append(v-3)
im=np.array(B['rock'],np.uint32).reshape(64,64).view(np.uint8).reshape(64,64,4);Image.fromarray(im).resize((256,256),0).save(O+'spr/rock.png')
sh.append("spr/rock\n{\n\tcull none\n\tnopicmip\n\t{\n\t\tclampmap spr/rock.png\n\t\talphaFunc GE128\n\t\tdepthWrite\n\t\trgbGen vertex\n\t}\n}\n")
open(O+'scripts/arberia_bosses.shader','w').write('\n'.join(sh));print(odd)
