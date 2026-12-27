# the part of each melee weapon that takes blood (models/v/*b.md3) and three amounts of splashes
import struct,glob,os,sys,numpy as np
from PIL import Image,ImageDraw
rg=np.random.RandomState(7)
S=1024;lay=[Image.new('L',(S,S),0) for _ in range(3)]
B=[]
for k in range(64):
    x,y=rg.rand(2)*S;r=rg.uniform(22,78);pts=[];st=rg.uniform(1,2.1) if rg.rand()<.45 else 1;an=rg.rand()*6.28
    for i in range(11):
        t=i/11*6.2832;q=r*rg.uniform(.72,1.12);X=np.cos(t)*q*st;Y=np.sin(t)*q;pts.append((x+X*np.cos(an)-Y*np.sin(an),y+X*np.sin(an)+Y*np.cos(an)))
    B.append(pts)
for l,n in enumerate((16,36,64)):
    d=ImageDraw.Draw(lay[l])
    for p in B[:n]:
        for ox in(-S,0,S):
            for oy in(-S,0,S):d.polygon([(a+ox,b+oy) for a,b in p],fill=255)
    a=np.array(lay[l].resize((256,256),Image.LANCZOS));o=np.zeros((256,256,4),np.uint8)+255;o[...,3]=a;Image.fromarray(o).save(f'pk2/spr/vmblood{l+1}.png')
d=open('pk2/models/v/v.dat','rb').read();p=0
def I():
    global p;v=struct.unpack_from('<i',d,p)[0];p+=4;return v
def F():
    global p;v=struct.unpack_from('<f',d,p)[0];p+=4;return v
def parts():return [(I(),I(),I(),I()) for _ in range(I())]
def cut(fn,tip,thr,rng=None):
    b=bytearray(open(fn,'rb').read());nf=struct.unpack_from('<i',b,76)[0];ns=struct.unpack_from('<i',b,84)[0];os_=struct.unpack_from('<i',b,100)[0]
    L=np.linalg.norm(tip);u=np.array(tip)/L;s=os_;surf=[]
    for _ in range(ns):
        nv,nt,ot,osh,ouv,ox,oe=struct.unpack_from('<iiiiiii',b,s+80);
        V=np.frombuffer(bytes(b[s+ox:s+ox+nv*8]),'<i2').reshape(-1,4)[:,:3]/64/48;P=np.stack([-V[:,1],V[:,2],V[:,0]],1)
        T=np.frombuffer(bytes(b[s+ot:s+ot+nt*12]),'<i4').reshape(-1,3).copy();surf.append((s,ot,T,P[T].mean(1)@u,oe));s+=oe
    if rng is None:rng=(min(x[3].min() for x in surf),max(x[3].max() for x in surf))
    keep=0
    for s,ot,T,D,_ in surf:
        k=(D-rng[0])/max(1e-6,rng[1]-rng[0]);T[k<thr]=0;keep+=int((k>=thr).sum());b[s+ot:s+ot+T.nbytes]=T.astype('<i4').tobytes()
    if keep:open(fn[:-4]+'b.md3','wb').write(b)
    return rng,keep
TH={13:.55,14:.5,15:.62,16:.52,19:.52}
for f in glob.glob('pk2/models/v/*b.md3'):os.remove(f)
I();nw=I();tips={}
def skip():
    n=I()
    for j in range(n):
        I();cn=I();F();ng=I();[I() for _ in range(ng)];nc=I()
        for k in range(nc):F();I()
        for k in range(cn*(6+ng*10)):F()
def do(pre,ps,w):
    t=tips[w];rng=None
    for j,q in enumerate(ps):
        if q[0] not in((1,2) if w==14 else (1,)):continue
        tt=t[:3] if w!=14 or q[0]==1 else t[3:]
        if q[3]==0 or rng is None:rng,k=cut(f'{pre}_{j}.md3',tt,TH[w])
        else:_,k=cut(f'{pre}_{j}.md3',tt,TH[w],rng)
        if pre.count('/s')==0:print(pre,j,k)
for i in range(nw):
    ps=parts();[F() for _ in range(21)];t=[F() for _ in range(6)];I();[I() for _ in range(4)];skip();tips[i]=t
    if i in TH:do(f'pk2/models/v/w{i}',ps,i)
n=I()
for i in range(n):
    id=I();w=I();ps=parts()
    if w in TH:do(f'pk2/models/v/s{id}',ps,w)
