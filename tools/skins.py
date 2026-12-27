# weapon skins to models, and the cosmetics table
import json,glob,math,os,numpy as np
src=open('conv.py').read().split('if __name__')[0];exec(src);O='/home/claude/q3/pk2/'
a=open('art.py').read();i=a.index('    def ears(P):');j=a.index("    names=[];G=json.load(open(D+'guns.json'))");exec('\n'.join(l[4:] for l in a[i:j].split('\n')))
def lit(n):
    l=(n[0]*-.35+n[1]*.8+n[2]*-.45)/math.sqrt(.35**2+.8**2+.45**2);return 1.2 if l>.86 else 1.0 if l>.36 else .64
os.makedirs(O+'models/s',exist_ok=True);sh='';n=0;C=json.load(open('exp3/cos.json'));WN=['Pistol','Scattergun','Rattler','Lance','Twin fang','Hand cannon','Fan gun','Needler','Marksman','Sniper','Flamethrower','Minigun','Grenade launcher','Reaper axe','Twin daggers','Quake hammer','Ninja sword','Chain flail','MP40']
SF=json.load(open('exp3/skf.json'))
for fn in sorted(glob.glob('exp3/skins_*.json')):
    for v in json.load(open(fn)):
        gp=v['g'];Fs=v['faces']
        if gp[0] is None or not Fs or Fs[0]['p'][0][0] is None:gp=[0,0,0];Fs=SF[str(v['id'])]
        out=[];sm={}
        for f in Fs:
            if f['a']==0 or len(f['p'])<3:continue
            k=1.15 if f['e'] else lit(f['n']);l=math.sqrt(sum(x*x for x in f['n'])) or 1;of=.0014*f['o']/l;pp=[[x-y+of*q for x,y,q in zip(p,gp,f['n'])] for p in f['p']];out.append(dict(p=pp,n=f['n'],c=[min(255,int(x*k)) for x in f['c']],e=f['e']))
            for p in pp:
                kk=tuple(round(x*400) for x in p);s_=sm.setdefault(kk,[0,0,0])
                for z in range(3):s_[z]+=f['n'][z]
        nm='models/s/s%d'%v['id'];faces(nm,out,None,48,sm);n+=1
        sh+=nm+'\n{\n\tcull none\n\t{\n\t\tmap '+nm+'.png\n\t\trgbGen entity\n\t}\n}\n'
open(O+'scripts/arberia_skins.shader','w').write(sh)
q=lambda s:'"'+s.replace('"','\\"')+'"'
K={'hat':0,'cape':1,'title':2,'weapon skin':3};o='// made by skins.py from the game\'s own list\ntypedef struct{const char*n,*d;int k,r,w,sp;float c[3];}cos_t;\nenum{COS_N=%d};\nstatic const cos_t COS[COS_N]={{"","",-1,0,-1,1,{1,1,1}},\n'%len(C)
for c in C[1:]:
    h=(c['c'] or '#ffffff').lstrip('#');h=h if len(h)==6 else ''.join(x*2 for x in h);rgb=[int(h[z:z+2],16)/255 for z in(0,2,4)]
    o+='{%s,%s,%d,%d,%d,%d,{%.2ff,%.2ff,%.2ff}},\n'%(q(c['n']),q(c['d']),K[c['k']],c['r'],WN.index(c['w']) if c['w'] else -1,c['sp'],*rgb)
open('src/arb_cos.h','w').write(o+'};\nstatic const char*const RARN[5]={"Common","Uncommon","Rare","Epic","Legendary"};static const float RARC[5][3]={{.71f,.73f,.78f},{.35f,.82f,.48f},{.29f,.66f,1},{.71f,.36f,1},{1,.76f,.29f}};\n');print(n)
