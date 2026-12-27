# the Peacemaker's model
import json,math,os,numpy as np
src=open('conv.py').read().split('if __name__')[0];exec(src);O='/home/claude/q3/pk2/'
a=open('art.py').read();i=a.index('    def ears(P):');j=a.index("    names=[];G=json.load(open(D+'guns.json'))");exec('\n'.join(l[4:] for l in a[i:j].split('\n')))
def lit(n):
    l=(n[0]*-.35+n[1]*.8+n[2]*-.45)/math.sqrt(.35**2+.8**2+.45**2);return 1.2 if l>.86 else 1.0 if l>.36 else .64
G=json.load(open('exp3/pm_gun.json'));out=[];sm={}
for F in G:
    for f in F:
        n=f['n']
        if not n:
            p=np.array(f['p'],float);q=np.cross(p[1]-p[0],p[2]-p[0]);n=(q/max(np.linalg.norm(q),1e-9)).tolist()
        k=1.15 if f['e'] else lit(n);out.append(dict(p=f['p'],n=n,c=[min(255,int(x*k)) for x in f['c']],e=f['e']))
        for p in f['p']:
            s_=sm.setdefault(tuple(round(x*400) for x in p),[0,0,0])
            for z in range(3):s_[z]+=n[z]
faces('models/s/pm',out,None,48,sm)
p=O+'scripts/arberia_props_extra.shader';s=open(p).read()
if 'models/s/pm' not in s:open(p,'a').write('models/s/pm\n{\n\tcull none\n\t{\n\t\tmap models/s/pm.png\n\t\trgbGen entity\n\t}\n}\n')
