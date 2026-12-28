# mkpaks.py <pk2> <out>: the paks, the same bytes for the same content, each named after what is in it, and paks.txt with their names.
# An update only fetches paks whose content changed, and never has to replace one that is open. Keep it that way: updates of 1.0.0-1.0.2 fail otherwise.
import os,sys,zipfile,hashlib
from multiprocessing import Pool
S,O=sys.argv[1:3];G=[('maps',),('textures','env'),('models',),('sound','music','video')]
def make(a):
    i,L=a;t=O+'/tmp%d'%i
    with zipfile.ZipFile(t,'w') as z:
        for n in L:
            q=zipfile.ZipInfo(n,(2026,1,1,0,0,0));q.external_attr=0o644<<16;q.create_system=3
            z.writestr(q,open(S+'/'+n,'rb').read(),zipfile.ZIP_STORED if n.endswith(('.ogg','.roq','.png','.jpg')) else zipfile.ZIP_DEFLATED,6)
    n='pak%d-%s.pk3'%(i,hashlib.sha256(open(t,'rb').read()).hexdigest()[:8]);os.replace(t,O+'/'+n);return n
P=[[] for _ in range(5)]
for d,ds,fs in os.walk(S):
    for f in fs:
        n=os.path.relpath(os.path.join(d,f),S).replace(os.sep,'/');h=n.split('/')[0]
        P[next((i for i,g in enumerate(G) if '/' in n and h in g),4)].append(n)
if __name__=='__main__':
    N=Pool(2).map(make,[(i,sorted(l)) for i,l in enumerate(P)],1);open(O+'/paks.txt','w').write(''.join(n+'\n' for n in N));print(*N)
