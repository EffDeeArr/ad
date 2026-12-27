# vm3.json -> the held weapons' parts (models/v) and their moves (models/v/v.dat)
import json,math,os,struct,shutil,colorsys,numpy as np
from PIL import Image
src=open('conv.py').read().split('if __name__')[0];exec(src);O='/home/claude/q3/pk2/'
a=open('art.py').read();i=a.index('    def ears(P):');j=a.index("    # shapes made in the game out of coloured faces");exec('\n'.join(l[4:] for l in a[i:j].split('\n')))
i=a.index('    def noir(a):');j=a.index('    def bleed(a):');exec('\n'.join(l[4:] for l in a[i:j].split('\n')))
J=json.load(open('exp3/vm3.json'));shutil.rmtree(O+'models/v',ignore_errors=True);os.makedirs(O+'models/v')
def rot(p,rx,ry,rz):
    pass
def lit(n):
    l=(n[0]*-.35+n[1]*.8+n[2]*-.45)/math.sqrt(.35**2+.8**2+.45**2);return 1.2 if l>.86 else 1.0 if l>.36 else .64
def hsl(h,s,l):
    r,g,b=colorsys.hls_to_rgb(h/360,l/100,s/100);return np.array([r,g,b])*255
FAM=[(58,52),(70,68),(50,32)]
# which of the weapon's own colours a face is painted with, and how bright
def fam(f):
    c,d=np.array(f['c'],float),np.array(f['d'],float)
    if abs(c-d).max()<6:return 0,None
    best=(1e9,0,1)
    for k,(s,l) in enumerate(FAM):
        A,B=hsl(205,s,l),hsl(25,s,l);q=(c@A+d@B)/(A@A+B@B);e=np.abs(c-A*q).max()+np.abs(d-B*q).max()
        if e<best[0]:best=(e,k+1,q)
    return (best[1],best[2]) if best[0]<40 else (0,None)
sh=[];st=dict(parts=0,bad=0)
def build(nm,F):
    pal=[];pk={};P={}
    for f in F:
        if len(f['p'])<3:continue
        k,q=fam(f);n=f['n'];s=1.15 if f['e'] else lit(n);c=[min(255,int(255*min(1,q*s/1.2)))]*3 if k else [min(255,int(x*s)) for x in f['c']]
        ee=0 if k else f['e'];key=tuple(c)+(ee,)
        if key not in pk:
            if len(pal)<256:pk[key]=len(pal);pal.append(list(c)+[ee])
            else:pk[key]=min(range(256),key=lambda j:sum((pal[j][z]-key[z])**2 for z in range(3)))
        P.setdefault((f['g'],2 if f['hm'] else 1 if f['hid'] else 0,f['cs'],k),[]).append((f,pk[key]))
    out=[]
    # normals for the outline are shared by the whole moving group
    sm={}
    for f in F:
        for p in f['p']:
            s_=sm.setdefault((f['g'],)+tuple(round(x*400) for x in p),[0,0,0])
            for z in range(3):s_[z]+=f['n'][z]
    for j,key in enumerate(sorted(P)):
        V=[];ci=[];idx=[]
        for f,c in P[key]:
            n=f['n'];l=math.sqrt(sum(x*x for x in n)) or 1;of=.0014*f['bi']/l;b=len(V)
            for p in f['p']:
                w=np.array(sm[(f['g'],)+tuple(round(x*400) for x in p)],float);m=np.linalg.norm(w);w=w/m if m>1e-6 else np.array(n)/l
                V.append((p[0]+of*n[0],p[1]+of*n[1],p[2]+of*n[2],*w));ci.append(c)
            idx+=[b+q for q in ears(f['p'])]
        # an md3 surface holds 4096 corners: split long ones
        md3(f'{nm}_{j}.md3',nm,[np.array(V,np.float32)],ci,pal,idx,48);st['parts']+=1
        if os.path.exists(O+f'{nm}_{j}.png') and j:os.remove(O+f'{nm}_{j}.png')
        out.append((key,len(V)))
    return out
import inspect
CL={'idle':0,'fire':1,'fireE':2,'reload':3,'reload_e':4,'reloaddw':5,'insp':6};VS=J['vmsnd'];SHS=''
def add(nm):
    global SHS
    im=np.asarray(Image.open(O+nm+'.png').convert('RGBA')).copy();al=im[...,3:].copy();q=noir(im);q[...,3:]=al;Image.fromarray(q).save(O+nm+'_n.png')
    for z in('','_n'):SHS+=f'{nm}{z}\n{{\n\tcull none\n\tnopicmip\n\tnomipmaps\n\t{{\n\t\tmap {nm}{z}.png\n\t\trgbGen entity\n\t}}\n\t{{\n\t\tmap {nm}{z}.png\n\t\tblendFunc blend\n\t\trgbGen identity\n\t}}\n}}\n'
W=['Pistol','Scattergun','Rattler','Lance','Twin fang','Hand cannon','Fan gun','Needler','Marksman','Sniper','Flamethrower','Minigun','Grenade launcher','Reaper axe','Twin daggers','Quake hammer','Ninja sword','Chain flail','MP40','gs','pm','fist','shield']
E={e['k']:e for e in J['w']};out=struct.pack('<ii',0x33564D56,len(W));npool=0
def parts(P):
    r=struct.pack('<i',len(P))
    for (g,t,cs,k),n in P:r+=struct.pack('<4i',g,t,cs,k)
    return r
for i,k in enumerate(W):
    e=E[k];nm='models/v/w%d'%i;P=build(nm,e['F']);add(nm);out+=parts(P)
    b=e.get('base') or [[.2,-.2,.7,0,0,0,1]];b=[b[0],b[-1],e.get('baseDW',b[0])]
    for q in b:out+=struct.pack('<7f',*[0 if x is None else x for x in q])
    t=(e['tip'] or [[0,0,.5]]);out+=struct.pack('<6f',*(t[0]+t[-1]))
    h=e['hidG'];out+=struct.pack('<5i',len(h),*(list(h)+[0]*4)[:4])
    C=e.get('clips') or {};out+=struct.pack('<i',len(C))
    for n,c in C.items():
        cue=c.get('cues') or (J['fcue'].get(k,[]) if n=='fire' else []);dur=c['t'];G=c['G']
        if n=='fire':cue=[[x/dur,y] for x,y in cue]
        out+=struct.pack('<iifi',CL[n],len(c['d']),dur,len(G))+struct.pack('<%di'%len(G),*G)
        out+=struct.pack('<i',len(cue))+b''.join(struct.pack('<fi',x,VS.index(y)) for x,y in cue)
        for s in c['d']:
            f=list(s[0]);
            for q in s[1:]:f+=q
            npool+=len(f);out+=struct.pack('<%df'%len(f),*[0 if x is None else x for x in f])
ids=sorted(int(x) for x in J['sk']);out+=struct.pack('<i',len(ids))
for q in ids:
    s=J['sk'][str(q)];nm='models/v/s%d'%q;P=build(nm,s['F']);add(nm);out+=struct.pack('<ii',q,W.index(s['w']))+parts(P)
open(O+'models/v/v.dat','wb').write(out);open(O+'scripts/arberia_view.shader','w').write(SHS+'inkwm\n{\n\tdeformVertexes wave 1000 sin 0.3 0 0 0\n\t{\n\t\tmap $whiteimage\n\t\trgbGen const ( 0.06 0.045 0.1 )\n\t}\n}\n');print(st,'floats',npool,'bytes',len(out),VS)
