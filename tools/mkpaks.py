# mkpaks.py <pk2> <out>: the big paks of 1.0.3 stay exactly as they are (base/), and whatever is new or different since then goes into small
# paks on top (pak9-*, read after them). So an update is only a few MB. A pak is named after its content and never changes under its name:
# the updaters of 1.0.0-1.0.2 can't replace a pak that is open. When the small ones get big, make a new base (one full download for everybody).
import os,sys,zipfile,hashlib,zlib,shutil
S,O=sys.argv[1:3];B='base/'
have={}
base=open(B+'paks.txt').read().split()
for n in base:
    shutil.copy(B+n,O+'/'+n)
    for q in zipfile.ZipFile(B+n).infolist():have[q.filename]=(q.file_size,q.CRC)
G={}
for d,ds,fs in os.walk(S):
    for f in fs:
        n=os.path.relpath(os.path.join(d,f),S).replace(os.sep,'/');b=open(S+'/'+n,'rb').read()
        if have.get(n)==(len(b),zlib.crc32(b)):continue
        # files that change together share a pak: a folder of sounds, everything of one map, the scripts
        k=n.rsplit('.',1)[0] if n.startswith(('maps/','textures/','models/','music/','video/')) else os.path.dirname(n)
        # each film is a pak of its own, so it is downloaded only once
        G.setdefault(100+sorted(os.listdir(S+'/video')).index(f) if n.startswith('video/') else int(hashlib.sha256(k.encode()).hexdigest(),16)%24,[]).append(n)
new=[]
for g in sorted(G):
    t=O+'/tmp'
    with zipfile.ZipFile(t,'w') as z:
        for n in sorted(G[g]):
            q=zipfile.ZipInfo(n,(2026,1,1,0,0,0));q.external_attr=0o644<<16;q.create_system=3
            z.writestr(q,open(S+'/'+n,'rb').read(),zipfile.ZIP_STORED if n.endswith(('.ogg','.roq','.mpg','.png','.jpg')) else zipfile.ZIP_DEFLATED,9)
    n='pak9-%s.pk3'%hashlib.sha256(open(t,'rb').read()).hexdigest()[:8];os.replace(t,O+'/'+n);new.append(n);print(n,os.path.getsize(O+'/'+n)>>10,'KB',len(G[g]),'files',G[g][:3])
open(O+'/paks.txt','w').write(''.join(n+'\n' for n in base+sorted(new)))
