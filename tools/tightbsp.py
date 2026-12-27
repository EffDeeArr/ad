import struct,sys,glob,numpy as np
from tight import tighten
S=64.
for f in sys.argv[1:]:
    d=bytearray(open(f,'rb').read());L=[struct.unpack_from('<2i',d,8+i*8) for i in range(17)];lump=lambda i:bytes(d[L[i][0]:L[i][0]+L[i][1]])
    sh=[lump(1)[i:i+64].split(b'\0')[0].decode() for i in range(0,L[1][1],72)];pl=np.frombuffer(lump(2),'<f4').reshape(-1,4).copy();br=np.frombuffer(lump(8),'<i4').reshape(-1,3);bs=np.frombuffer(lump(9),'<i4').reshape(-1,2).copy()
    clip=[i for i,n in enumerate(sh) if n=='textures/a/clip'];V=np.frombuffer(lump(10),np.uint8).reshape(-1,44);X=V[:,:12].copy().view('<f4').astype(float);ix=np.frombuffer(lump(11),'<i4');sf=np.frombuffer(lump(13),np.uint8).reshape(-1,104)[:,:48].copy().view('<i4')
    T=[]
    for s in sf:
        if sh[s[0]]=='textures/a/props' and s[2] in(1,3):T.append(X[s[3]+ix[s[5]:s[5]+s[6]]].reshape(-1,3,3))
    if not T:print(f,'no props');continue
    T=np.concatenate(T)/S;T[...,1]*=-1;ids=[];cb=[]
    for i,(a,n,s) in enumerate(br):
        if s not in clip or n!=6:continue
        p=pl[bs[a:a+6,0]]
        if not all(abs(p[k*2,k]+1)<1e-4 and abs(p[k*2+1,k]-1)<1e-4 for k in range(3)):continue
        q=[-p[0,3]/S,-p[3,3]/S,p[1,3]/S,p[2,3]/S,-p[4,3]/S+.02,p[5,3]/S];m=[abs((v*5)%1-w) for v,w in((q[0],.15),(q[1],.15),(q[2],.85),(q[3],.85))]
        if max(m)<.03:ids.append(i);cb.append(q)
    if not cb:print(f,'no boxes');continue
    o=tighten(cb,T);new=[]
    for i,q in zip(ids,o):
        a=br[i][0];v=[(-1,0,0,-q[0]*S),(1,0,0,q[2]*S),(0,-1,0,q[3]*S),(0,1,0,-q[1]*S),(0,0,-1,-(q[4]-.02)*S),(0,0,1,q[5]*S)]
        for k in range(6):bs[a+k,0]=len(pl)+len(new);new.append(v[k]);new.append((-v[k][0],-v[k][1],-v[k][2],-v[k][3]))
    pl=np.concatenate([pl,np.array(new,'<f4')]);parts=[lump(i) for i in range(17)];parts[2]=pl.astype('<f4').tobytes();parts[9]=bs.astype('<i4').tobytes()
    off=8+17*8;h=b'';body=b''
    for p in parts:h+=struct.pack('<2i',off+len(body),len(p));body+=p+b'\0'*(-len(p)%4)
    open(f,'wb').write(bytes(d[:8])+h+body);c=np.array(cb);print(f.split('/')[-1],len(cb),'boxes, in by',np.round(np.mean([(c[:,2]-c[:,0])-(o[:,2]-o[:,0]),(c[:,3]-c[:,1])-(o[:,3]-o[:,1])])*S,1),'raised',int((o[:,4]>c[:,4]+.05).sum()))
    if len(sys.argv)==2:
        for a,b in list(zip(cb,o))[:14]:print(np.round(a,2),np.round(b,2))
