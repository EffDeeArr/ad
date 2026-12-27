# the coliseum's gatehouse comes off the map and becomes a piece that can rise: map faces hidden, its two solid blocks lifted, models/q/coligate made from its picture
import struct,numpy as np,shutil
T='textures/a/2be23ff754'
for f in('a_s5_0','a_s10_0'):
    p=f'/home/claude/q3/pk2/maps/{f}.bsp';d=bytearray(open(p,'rb').read());L=[struct.unpack_from('<2i',d,8+i*8) for i in range(17)];sh=[bytes(d[L[1][0]+i:L[1][0]+i+64]).split(b'\0')[0].decode() for i in range(0,L[1][1],72)]
    hid=0
    for k in range(L[13][1]//104):
        o=L[13][0]+k*104;s=struct.unpack_from('<12i',d,o)
        if sh[s[0]]!=T:continue
        V=[struct.unpack_from('<3f',d,L[10][0]+(s[3]+i)*44) for i in range(s[4])];a=np.array(V)/64
        if a[:,0].min()>=18.99 and a[:,0].max()<=21.01 and a[:,1].min()>=-7.01 and a[:,1].max()<=-5.99 and a[:,2].max()<2.85:
            for i in range(s[4]):struct.pack_into('<3f',d,L[10][0]+(s[3]+i)*44,1280,-416,-2)
            hid+=1
    up=0
    for i in range(L[8][1]//12):
        a,n,s=struct.unpack_from('<3i',d,L[8][0]+i*12)
        if n!=6:continue
        P=[struct.unpack_from('<4f',d,L[2][0]+struct.unpack_from('<i',d,L[9][0]+(a+k)*8)[0]*16) for k in range(6)];b=[-P[0][3]/64,-P[3][3]/64,-P[4][3]/64,P[1][3]/64,P[2][3]/64,P[5][3]/64]
        if b[0]>=18.99 and b[3]<=21.01 and abs(b[1]-6)<.01 and abs(b[4]-7)<.01 and abs(b[5]-2.8)<.01 and abs(b[2])<.01:
            struct.pack_into('<i',d,L[9][0]+(a+4)*8,L[2][1]//16);up+=1
    parts=[bytes(d[x:x+n]) for x,n in L];parts[2]+=struct.pack('<8f',0,0,-1,-2.35*64,0,0,1,2.35*64);off=8+17*8;h=b'';body=b''
    for q in parts:h+=struct.pack('<2i',off+len(body),len(q));body+=q+b'\0'*(-len(q)%4)
    d=bytes(d[:8])+h+body
    print(f,'faces',hid,'blocks',up);open(p,'wb').write(d)
O='/home/claude/q3/pk2/models/q/coligate';H=2.8;v=[];t=[]
def quad(p,n,uv):
    b=len(v);[v.append((q,n,u)) for q,u in zip(p,uv)];t.extend([(b,b+1,b+2),(b,b+2,b+3)])
def wall(a,b,n,w):quad([(*a,0),(*a,H),(*b,H),(*b,0)],n,[(0,1),(0,1-H),(w,1-H),(w,1)])
wall((-1,-.5),(1,-.5),(0,-1,0),2);wall((1,.5),(-1,.5),(0,1,0),2);wall((-1,.5),(-1,-.5),(-1,0,0),1);wall((1,-.5),(1,.5),(1,0,0),1)
quad([(-1,-.5,0),(1,-.5,0),(1,.5,0),(-1,.5,0)],(0,0,-1),[(0,0),(2,0),(2,1),(0,1)]);quad([(-1,-.5,H),(-1,.5,H),(1,.5,H),(1,-.5,H)],(0,0,1),[(0,0),(0,1),(2,1),(2,0)])
def ll(n):
    lng=int(round(np.arctan2(n[1],n[0])*255/(2*np.pi)))&255;lat=int(round(np.arccos(n[2])*255/(2*np.pi)))&255;return lat|lng<<8
nv=len(v);sk='models/q/coligate';xyz=b''.join(struct.pack('<3hH',*[int(round(c*64*64)) for c in p],ll(n)) for p,n,_ in v);st=b''.join(struct.pack('<2f',*u) for _,_,u in v);tr=b''.join(struct.pack('<3i',a,c,b) if np.cross(np.subtract(v[b][0],v[a][0]),np.subtract(v[c][0],v[a][0]))@np.array(v[a][1])>0 else struct.pack('<3i',a,b,c) for a,b,c in t)
hs=108;o2=hs+len(tr);o3=o2+68;o4=o3+len(st);o5=o4+len(xyz);so=b'IDP3'+struct.pack('<64s10i',b'gate',0,1,1,nv,len(t),hs,o2,o3,o4,o5)+tr+struct.pack('<64si',sk.encode(),0)+st+xyz
fr=struct.pack('<10f16s',-64,-32,0,64,32,H*64,0,0,0,200,b'f0');ot=108+len(fr)
open(O+'.md3','wb').write(b'IDP3'+struct.pack('<i64s9i',15,b'coligate',0,1,0,1,0,108,ot,ot,ot+len(so))+fr+so)
from PIL import Image;Image.open('/home/claude/q3/pk2/'+T+'.jpg').convert('RGB').save(O+'.png')
