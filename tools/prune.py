# floor pictures nothing uses any more -> maps_old/tex
import os,glob,struct,re,json,shutil
P='/home/claude/q3/pk2/';use=set()
for f in glob.glob(P+'maps/*.bsp'):
    d=open(f,'rb').read();o,l=struct.unpack_from('<2i',d,8+8)
    for i in range(l//72):use.add(d[o+i*72:o+i*72+64].split(b'\0')[0].decode())
for f in glob.glob(P+'maps/*.vx'):
    d=open(f,'rb').read();use.update(x.decode() for x in re.findall(rb'(?:textures/a|vx)/[A-Za-z0-9_]+',d))
s=open('/home/claude/gen/mkdata.py').read()
b=open(P+'gen/floors.dat','rb').read().decode('latin1');T=json.loads(re.search(r'globalThis\.TEXN=(\[.*?\]);',b)[1]);ST=json.loads(re.search(r'globalThis\.STYLES=(\{.*?\});\n',b,re.S)[1]);IN=re.search(r'const X=(\{.*?\}),T=\{F:',b,re.S);IN=json.loads(IN[1])
for k,L in ST.items():
    for S in L:
        for i in list(S['m'].values())+[v[0] for v in S['v'].values()]:use.add('textures/a/'+('n_' if k.startswith('noir') else '')+T[i])
for m in IN.values():
    for i in m['tex']:use.add('textures/a/'+T[i]);use.add('textures/a/n_'+T[i])
use={u.replace('vx/','textures/a/') for u in use}
sh=''.join(open(f).read() for f in glob.glob(P+'scripts/*.shader') if 'arberia_world' not in f);use|=set(re.findall(r'textures/a/[A-Za-z0-9_]+',sh))
for q in glob.glob('/home/claude/q3/src/*.[ch]'):use|=set(re.findall(r'textures/a/[A-Za-z0-9_]+',open(q).read()))
os.makedirs('/home/claude/q3/maps_old/tex',exist_ok=True);n=z=0
for f in glob.glob(P+'textures/a/*'):
    k='textures/a/'+os.path.basename(f).rsplit('.',1)[0]
    if k in use or not re.match(r'(n_)?[0-9a-f]{10}$',os.path.basename(k)):continue
    n+=1;z+=os.path.getsize(f);shutil.move(f,'/home/claude/q3/maps_old/tex/'+os.path.basename(f))
print('unused',n,z>>20,'MB','kept',len(os.listdir(P+'textures/a')))
