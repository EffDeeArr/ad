# the circus performers in parts, the clown car and the turning part of the carousel, from circ.json -> md3
import json,re,struct,numpy as np
from PIL import Image
O='/home/claude/q3/pk2/';src=open('/home/claude/q3/bossmd.py').read();src=src[:src.index('B=json.load')];exec(src)
D=json.load(open('/home/claude/q3/exp3/circ.json'));sh=[];hdr=[]
def shd(n):sh.append(f"{n}\n{{\n\tcull none\n\tnopicmip\n\tnomipmaps\n\t{{\n\t\tmap {n}.png\n\t\trgbGen lightingDiffuse\n\t}}\n\t{{\n\t\tmap {n}.png\n\t\tblendFunc blend\n\t\trgbGen identity\n\t}}\n}}\n")
def smooth(F):
    acc={};key=lambda q:tuple(round(x*900) for x in q)
    for f in F:
        p=np.array(f['p'],float);w=np.linalg.norm(np.cross(p[1]-p[0],p[2]-p[0]))+1e-6;n=np.array(f['n'],float);n/=max(np.linalg.norm(n),1e-6)
        for q in f['p']:acc.setdefault(key(q),np.zeros(3));acc[key(q)]+=n*w
    out=[]
    for f in F:
        fn=np.array(f['n'],float);fn/=max(np.linalg.norm(fn),1e-6);out.append({**f,'n':fn.tolist(),'m':[(lambda v:(v/np.linalg.norm(v) if np.linalg.norm(v)>1e-5 else fn).tolist())(acc[key(q)]) for q in f['p']]})
    return out
mv=lambda F,o:[{**f,'p':[[q[0]+o[0],q[1]+o[1],q[2]+o[2]] for q in f['p']]} for f in F]
def out(n,F,frames=None):
    n='models/p/ci_'+n;F=smooth(F);fr=[smooth(f) for f in frames] if frames else [F];faces(n,F,fr,64);shd(n);print(n,len(F))
def hand(t,g):
    pv=D['piv'][t][g];lo=min((q for f in D['m'][t][g] for q in f['p']),key=lambda q:q[1]);return[pv[0]+(lo[0]-pv[0])*.92,lo[1]+.03,lo[2]]
T=['jug','knife','fire','strong','acro','stilt','clown','ring']
for t in T:
    m=D['m'][t];pv=D['piv'][t];out(t+'_core',m['core'])
    for g in('armL','armR','legL','legR'):
        F=m[g];p=pv[g];neg=[-x for x in p];h=hand(t,g) if g[0]=='a' else None
        if t=='fire' and g=='armL':
            fr=[];out(t+'_armLd',mv(F,neg))
            for s in(.8,1.05,1.3):fr.append(mv(F+[{**f,'p':[[q[0]*s+h[0],q[1]*s*1.2+h[1]+.18,q[2]*s+h[2]+.075] for q in f['p']]} for f in m['flame']],neg))
            out(t+'_'+g,fr[0],fr);continue
        if t=='ring' and g=='armR':
            for k,w in(('c','whipc'),('s','whips')):out(t+'_'+g+k,mv(F+mv(m[w],[h[0],h[1]-.09,h[2]+.02]),neg))
            continue
        out(t+'_'+g,mv(F,neg))
    H=hand(t,'armL');hdr.append('{'+','.join(f'{x*64:.2f}f' for g in('armL','armR','legL','legR') for x in pv[g][:2])+f',{(H[1]-pv["armL"][1])*64:.2f}f,{(H[2]-pv["armL"][2])*64:.2f}f}}')
out('pin',D['m']['jug']['pin']);out('bar',D['m']['strong']['bar']);out('car',D['m']['car']['core'])
for k in D['car']:out('cr_'+k,D['car'][k])
# fallen stilt walker: the body comes down and the long legs are squashed to a person's
L=[[{**f,'p':[[q[0]-D['piv']['stilt'][g][0],(q[1]-D['piv']['stilt'][g][1])*(.5/D['piv']['stilt'][g][1]),q[2]] for q in f['p']]} for f in D['m']['stilt'][g]] for g in('legL','legR')]
out('stilt_shL',L[0]);out('stilt_shR',L[1])
open(O+'scripts/arberia_circ.shader','w').write('\n'.join(sh))
open('/home/claude/q3/src/arb_circ.h','w').write('// made by circmd.py: where each performer\'s limbs hang (arm L, arm R, leg L, leg R: side, up), and the left hand below its shoulder\nstatic const float CIPV[8][10]={'+',\n'.join(hdr)+'};\n')
# per map: the big top's centre and the carousel (from the original's own floors)
open('/home/claude/q3/src/arb_circ.h','a').write('static const struct{const char*m;float b[2],c[2];}CIMAP[3]={{"a_circus_0",{29.5f,9.5f},{18.5f,18}},{"a_circus_1",{9.5f,29.5f},{20.5f,18}},{"a_circus_40",{29.5f,10.5f},{19.5f,17}}};\n')
