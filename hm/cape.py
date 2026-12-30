# capes, cloaks and the serape, fitted over the shoulders of both bodies. python3 hm/cape.py
import sys,struct,glob,re,numpy as np,cv2
sys.path.insert(0,'/tmp');sys.path.insert(0,'/home/claude/q3/hm')
O='/home/claude/q3/pk2/models/hm/'
def iqm(p):
    b=open(p,'rb').read();h=struct.unpack('<27I',b[16:124]);nva,nv,ova=h[7],h[8],h[9];d={}
    for i in range(nva):
        t,f,fm,sz,of=struct.unpack('<5I',b[ova+i*20:ova+i*20+20]);d[t]=np.frombuffer(b,'<f4' if fm==7 else 'u1',nv*sz,of).reshape(-1,sz)
    return d[0]
from iqm import JN,JP,JI
CH=[JI[n] for n in('finAL','finBL','idxAL','idxBL','thmAL')]   # these joints carry the hanging cloth instead (HmCape)
CZ=[54,45,36,27,18]                                          # where each one starts
CAP=[10,11,12,13,14,15,42,48,49,50,54,55]
hx=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],float)
# ---- cloth: a cell of 128 for each, glow in alpha
AT=np.zeros((512,512,4),np.uint8)
SW={}
def sw(c):
    if c not in SW:
        k=len(SW);SW[c]=k;x,y=384+(k%8)*16,384+(k//8)*16;AT[y:y+16,x:x+16,:3]=hx(c)
    k=SW[c];return((384+(k%8)*16+8)/512,(384+(k//8)*16+8)/512)
def cell(i):return (i%4)*128,(i//4)*128
def bands(L):# (from, colour)
    a=np.zeros((128,128,4),np.uint8)
    for f,c in L:a[int(f*128):,:,:3]=hx(c)
    return a
def paint(i,id):
    R=np.random.RandomState(id);a=None
    def star(a,n,c,s=2,lo=.12):
        for _ in range(n):
            x,y=R.randint(6,121),R.randint(int(lo*128),120);k=s+R.randint(0,2)
            for d in range(-k,k+1):a[y+d if 0<=y+d<128 else y,x]=[*hx(c),255];a[y,min(127,max(0,x+d))]=[*hx(c),255]
            a[y-1:y+2,x-1:x+2]=[*hx(c),255]
    def folds(a,c,n=7):
        for k in range(n):
            x=int((k+.5+.3*R.rand())*128/n);w=R.randint(3,6);t=int(128*(.18+.25*R.rand()))
            for y in range(t,128):
                q=int(w*(y-t)/(128-t))+1;m=(a[y,x-q//2:x+q//2+1,3]==0);a[y,x-q//2:x+q//2+1][m,:3]=hx(c)
    if id==10:a=bands([(0,'cc242e')]);folds(a,'9c1a26');a[121:,:,:3]=hx('7c141e')
    if id==11:
        a=bands([(0,'6a2ca0')]);folds(a,'522080');a[108:113,:,:3]=hx('e4b840');a[113:,:,:3]=hx('f2f2f8')
        for k in range(14):x=5+k*9;a[118:123,x:x+3,:3]=hx('221e2c')
    if id==12:a=bands([(0,'2a2438')]);folds(a,'1c1826');a[122:,:,:3]=hx('9e1632')
    if id==13:a=bands([(0,'327240')]);folds(a,'25562f',8);[a.__setitem__((slice(y,y+9),slice(x,x+9),slice(0,3)),hx(c)) for x,y,c in((24,70,'295d34'),(86,46,'3f8450'),(60,96,'1e442a'))]
    if id==14:a=bands([(0,'c23a14'),(.2,'e05a1a'),(.42,'f58a24'),(.64,'ffb63a'),(.84,'ffe07a')]);folds(a,'d8641c',6);a[...,3]=np.clip(np.linspace(40,330,128),0,255)[:,None]
    if id==15:a=bands([(0,'241c5c')]);folds(a,'1a1446');star(a,26,'f4f0ff',1);star(a,6,'ffe08a',3)
    if id==42:
        a=bands([(0,'0f2c3e')]);folds(a,'0a1e2e',6)
        for k in range(7):
            for y in range(0,128):
                x=64+int((k-3)*(6+13.5*y/127));
                if 0<=x<126:a[y,x:x+2]=[*hx('38e8b0'),255]
        cv2.circle(t:=a.copy(),(64,46),13,(8,14,22,0),-1);cv2.circle(t,(64,46),13,(56,232,176,255),3);cv2.ellipse(t,(64,46),(3,9),0,0,360,(56,232,176,255),-1);a=t
    if id==48:a=bands([(0,'8cc0e4'),(.7,'a8d4f0'),(.88,'dff2ff')]);folds(a,'74a8d0');star(a,15,'ffffff',3)
    if id==49:a=bands([(0,'1e3a1e'),(.3,'28521f'),(.5,'3f8a24'),(.7,'6cd23a'),(.87,'b8ff70')]);folds(a,'2f6a20',6);a[...,3]=np.clip(np.linspace(-120,300,128),0,255)[:,None]
    if id==50:a=bands([(0,'e4b23a')]);folds(a,'c39028');a[112:,:,:3]=hx('96182c');a[109:112,:,:3]=hx('fff0b0');star(a,13,'fffbe8',2)
    if id==54:a=bands([(0,'6a4a2e')]);folds(a,'543820',5);a[122:,:,:3]=hx('46301e')
    if id==55:# a woven blanket: bands down the length, with rows of diamonds
        a=bands([(0,'a84825')]);y=0
        for h,c in((6,'a84825'),(2,'e4b840'),(4,'7c2e1e'),(2,'f0e4c8'),(11,'D'),(2,'f0e4c8'),(4,'7c2e1e'),(2,'e4b840'),(9,'c85a2c'),(2,'2a2030'),(3,'e4b840'),(2,'2a2030'),(9,'a84825'),(2,'e4b840'),(4,'7c2e1e'),(2,'f0e4c8'),(11,'D'),(2,'f0e4c8'),(4,'7c2e1e'),(2,'e4b840'),(9,'c85a2c'),(2,'2a2030'),(5,'e4b840'),(2,'2a2030'),(9,'a84825'),(2,'e4b840'),(5,'7c2e1e'),(9,'2a2030')):
            if y>127:break
            if c!='D':a[y:y+h,:,:3]=hx(c)
            else:
                a[y:y+h,:,:3]=hx('2a2030')
                for x in range(128):
                    for q in range(h):
                        d=abs(x%16-7.5)/8*1.0+abs(q-(h-1)/2)/((h+1)/2)
                        if d<.95 and y+q<128:a[y+q,x,:3]=hx('e4b840' if d>.45 else 'c85a2c')
            y+=h
    X,Y=cell(i);AT[Y:Y+128,X:X+128]=a
LIN={10:'7c141e',11:'401a64',12:'d21e40',13:'1e442a',14:'8c2410',15:'140f38',42:'080e16',48:'5c8cb4',49:'16280f',50:'96182c',54:'3c2818',55:'7c2e1e'}
# ---- shapes
class Body:
    def __init__(s,g):
        P=[iqm(f) for f in sorted(glob.glob(O+'p%s[0-9]*.iqm'%g)) if int(re.search(r'p[mf](\d+)',f)[1])<9];s.V=np.concatenate(P);s.V=np.concatenate([s.V,s.V*[1,-1,1]])
    def top(s,x,y):
        d=(abs(s.V[:,0]-x)<1.7)&(abs(s.V[:,1]-y)<1.5);return s.V[d,2].max() if d.any() else -99
    def back(s,y,z,f=0):
        d=(abs(s.V[:,1]-y)<1.7)&(abs(s.V[:,2]-z)<2);V=s.V[d]
        if not len(V):return None
        return V[:,0].max() if f else V[:,0].min()
def grid(P,uv,W,lin,th=.45,loop=0,flip=0):
    """a slab from a grid of points; returns V F UV W"""
    n,m,_=P.shape;du=np.gradient(P,axis=1);dv=np.gradient(P,axis=0)
    if loop:du=(np.roll(P,-1,1)-np.roll(P,1,1))/2
    N=np.cross(du,dv);N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9
    if flip:N=-N
    I=P-N*th;V=np.concatenate([P.reshape(-1,3),I.reshape(-1,3)]);UV=np.concatenate([uv.reshape(-1,2),np.tile(sw(lin),(n*m,1))]);WW=np.concatenate([W.reshape(n*m,-1)]*2);F=[];c=n*m;id=lambda i,j,k=0:i*m+j%m+k*c
    def q(a,b,cc,d):F.extend([(a,b,cc),(a,cc,d)] if not flip else [(a,cc,b),(a,d,cc)])
    e=m if loop else m-1
    for i in range(n-1):
        for j in range(e):q(id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1));q(id(i,j,1),id(i,j+1,1),id(i+1,j+1,1),id(i+1,j,1))
    for j in range(e):q(id(n-1,j),id(n-1,j,1),id(n-1,j+1,1),id(n-1,j+1));q(id(0,j),id(0,j+1),id(0,j+1,1),id(0,j,1))
    if not loop:
        for i in range(n-1):q(id(i,0),id(i,0,1),id(i+1,0,1),id(i+1,0));q(id(i,m-1),id(i+1,m-1),id(i+1,m-1,1),id(i,m-1,1))
    return dict(V=V,F=np.array(F),UV=UV,W=WW,N=np.concatenate([N.reshape(-1,3),-N.reshape(-1,3)]))
def hang(z):# weights down the hanging joints
    w=np.zeros(len(JN))
    if z>=CZ[0]+3:w[JI['chest']]=1;return w
    if z>CZ[0]-3:t=(CZ[0]+3-z)/6;w[JI['chest']]=1-t;w[CH[0]]=t;return w
    for k in range(5):
        lo=CZ[k+1] if k<4 else -99
        if z>lo+3:w[CH[k]]=1;return w
        if z>lo-3:t=(lo+3-z)/6;w[CH[k]]=1-t;w[CH[k+1]]=t;return w
def arm(w,p,k):
    s='L' if p[1]>0 else 'R';w=w*(1-k);w[JI['clav'+s]]+=k;return w
def cuv(i,u,v):
    X,Y=cell(i);return np.stack([(X+2+u*124)/512,(Y+1.5+v*125)/512],-1)
def curtain(B,i,id,hem=15,rag=0,g=1.,vent=0,phi0=122,rows=None,cape2=0,width=1.):
    nu=19;R=np.random.RandomState(id)
    K=rows or [(62.3,3.9,4.3,phi0),(60.8,5.0,7.2,phi0-6),(58.6,5.8,10.6,104),(55.2,6.9,13.4,90),(50,8.8,14.4,78),(42,10.0,15.2,74),(33,10.2,15.6,71),(24,10.6,16.0,69),(hem,11.2,16.6,68)]
    n=len(K);P=np.zeros((n,nu,3));U=np.linspace(-1,1,nu)
    for r,(z,rx,ry,ph) in enumerate(K):
        a=np.radians(U*ph);t=r/(n-1);f=1+.085*t*np.cos(U*np.pi*5);wd=1+(width-1)*t
        P[r]=np.stack([.6-rx*f*np.cos(a),ry*g*wd*np.sin(a),np.full(nu,float(z))],-1)
    if rag:
        j=np.array([0 if k%2 else 1 for k in range(nu)])*rag*(.6+.7*R.rand(nu));P[-1,:,2]+=j;P[-1,:,0]+=j*.05
    for r in range(n):
        for c in range(nu):
            p=P[r,c]
            if 1<=r<=3 and p[2]>53:
                h=B.top(p[0],p[1])
                if h>p[2]-.7 and h<64:p[2]=h+.7
            if p[2]<60 and abs(p[1])<11:
                b=B.back(p[1],p[2])
                if b is not None and p[0]<0:p[0]=min(p[0],b-.9)
    for c in range(nu):# room for the elbows
        k=np.clip((abs(U[c])-.35)/.3,0,1)*np.clip((1.05-abs(U[c]))/.1,0,1)
        for r,o in((3,.6),(4,2.4),(5,2.6),(6,1.4),(7,.5)):P[r,c,0]-=o*k
    Q=P.copy()
    for r in range(1,4):Q[r,1:-1]=(P[r,:-2]+2*P[r,1:-1]+P[r,2:])/4
    P=Q
    for c in range(nu):# no folds behind the neck
        for r in range(1,5):
            if abs(U[c])<.62:P[r,c,2]=min(P[r,c,2],P[r-1,c,2]-1.2);P[r,c,0]=min(P[r,c,0],P[r-1,c,0]-(.5 if r<3 else .15))
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,nu//2],axis=0),axis=1))];L/=L[-1];uv=np.stack([cuv(i,(U+1)/2,np.full(nu,l)) for l in L])
    W=np.stack([np.stack([arm(hang(K[r][0]),P[r,c],.45*np.clip((abs(P[r,c,1])-6)/6,0,1)*(1 if r in(2,3) else .5 if r==1 else 0)) for c in range(nu)]) for r in range(n)]);out=[]
    if vent:
        m=nu//2;A,Bp=P.copy(),P.copy()
        for r in range(5,n):A[r,m,1]-=.5*(r-4)*.8;Bp[r,m,1]+=.5*(r-4)*.8
        out+=[grid(A[:,:m+1],uv[:,:m+1],W[:,:m+1],LIN[id]),grid(Bp[:,m:],uv[:,m:],W[:,m:],LIN[id])]
    else:out.append(grid(P,uv,W,LIN[id]))
    return out,P
def capelet(P,W0,id,c,z1,spots=None,o=.9):
    """a short upper layer following the shoulders"""
    n=5;T=np.stack([P[0],P[1],P[2],P[3],P[3]*.55+P[4]*.45]).copy()
    T[:,:,0]-=np.array([.2,.5,.6,.8,.9])[:,None]*(T[:,:,0]<1.5);T[:,:,2]+=np.array([.5,.7,.8,.5,z1])[:,None];T[:,:,1]*=np.array([1.05,1.06,1.06,1.06,1.07])[:,None]
    nu=T.shape[1];uv=np.tile(sw(c),(n,nu,1)).astype(float);W=np.stack([np.stack([arm(hang(max(T[r,k,2],57.5)),T[r,k],.45*np.clip((abs(T[r,k,1])-6)/6,0,1)*(r>0)) for k in range(nu)]) for r in range(n)])
    return grid(T,uv,W,c),T
def collar(id,c,lin,h=6.5,fl=2.6,ph=112,rx=4.0,ry=4.7):
    nu=13;U=np.linspace(-1,1,nu);T=[]
    for t in(0,.5,1):a=np.radians(U*ph);k=1-.45*abs(U)**2;T.append(np.stack([.6-(rx+fl*t)*np.cos(a),(ry+fl*.9*t)*np.sin(a),61.3+h*t*k+.9*t*(1-abs(U))*0],-1))
    T=np.array(T)[::-1];w=np.zeros(len(JN));w[JI['chest']]=1;return grid(T,np.tile(sw(c),(3,nu,1)).astype(float),np.tile(w,(3,nu,1)),lin,.35)
def blob(p,s,c,j='chest'):
    v=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],float);F=np.array([(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)]);w=np.zeros((6,len(JN)));w[:,JI[j]]=1;return dict(V=np.array(p)+v*s,F=F[:,[0,2,1]] if 0 else F,UV=np.tile(sw(c),(6,1)),W=w,N=v)
def serape(B,i,id,g):
    """a blanket with a slit for the head: over both shoulders and down front and back, arms free below"""
    nu=36;a=np.linspace(0,2*np.pi,nu,endpoint=False);fb=np.abs(np.cos(a));sd=np.abs(np.sin(a))   # a=0 is the back
    sq=lambda e:1/((np.abs(np.cos(a))**e+np.abs(np.sin(a))**e)**(1/e))
    K=[(0.,3.9,4.5),(.12,5.0,7.0),(.26,6.0,10.6),(.40,6.9,14.0),(.55,7.9,16.4),(.70,8.6,17.6),(.85,9.2,18.6),(1.,9.8,19.4)];n=len(K);P=np.zeros((n,nu,3))
    ZT=[62.2,61.0,59.4,56.6]
    for r,(t,rx,ry) in enumerate(K):
        e=2+1.2*t;q=sq(e);end=30.5+11.5*sd**2.2   # longer front and back
        z=ZT[r] if r<4 else 56.6+(end-56.6)*((t-.40)/.60)
        f=1+.055*max(0,t-.35)*np.cos(a*7+.6)*1.6
        P[r]=np.stack([.9-rx*q*np.cos(a)*f,ry*g*q*np.sin(a)*f,np.zeros(nu)+z],-1)
    for r in range(n):
        for c in range(nu):
            p=P[r,c]
            if 1<=r<=3:
                h=B.top(p[0],p[1])
                if h<64:p[2]=max(p[2],h+1.5) if abs(p[1])<13 else p[2]
            if p[2]<60 and abs(p[1])<9.5:
                fr=p[0]>.9;b=B.back(p[1],p[2],fr)
                if b is not None:p[0]=max(p[0],b+1.) if fr else min(p[0],b-1.)
    for _ in range(2):Q=P.copy();Q[1:]=(np.roll(P,1,1)[1:]+2*P[1:]+np.roll(P,-1,1)[1:])/4;P=Q
    W=np.zeros((n,nu,len(JN)))
    for r in range(n):
        for c in range(nu):
            p=P[r,c];w=np.zeros(len(JN));s='L' if p[1]>0 else 'R';k=np.clip((abs(p[1])-5.5)/8,0,1);ks=k*k*(3-2*k)
            t=np.clip((57-p[2])/12,0,1);w[JI['chest']]=1-.55*t;w[JI['spine']]=.55*t
            A=np.zeros(len(JN));A[JI['clav'+s]]=max(0,1-r*.48);A[JI['uarm'+s]]=1-A[JI['clav'+s]];m=ks*np.interp(r,[0,1,3,4,7],[.8,1,1,.86,.42]);W[r,c]=w*(1-m)+A*m
    # the weave runs down the blanket's length: rows of v, wrapped once round for each half
    uu=np.abs(((a/np.pi)%2)-1);L=np.array([k[0] for k in K]);uv=np.stack([cuv(i,.04+.92*uu,np.full(nu,min(1,l))) for l in L]);out=[grid(P,uv,W,LIN[id],.5,1)]
    # fringe
    H=P[-1];V=[];F=[];UV=[];WW=[];o=0;cs=('f0e4c8','e4b840')
    for c in range(nu):
        for h in range(3):
            t0=(h+.12)/3;t1=(h+.88)/3;A=H[c]*(1-t0)+H[(c+1)%nu]*t0;Bv=H[c]*(1-t1)+H[(c+1)%nu]*t1;D=(A+Bv)/2+np.array([0,0,-2.3]);nn=np.array([(A+Bv)[0]/2-.9,(A+Bv)[1]/2,0]);nn/=np.linalg.norm(nn);b=-nn*.45
            V+=[A,Bv,D+(Bv-A)*.28,D-(Bv-A)*.28];V+=[x+b for x in V[-4:]];w=W[-1,c]*(1-(t0+t1)/2)+W[-1,(c+1)%nu]*(t0+t1)/2;WW+=[w]*8;UV+=[sw(cs[(c*3+h)%2])]*8
            for q in((0,3,2,1),(4,5,6,7),(0,4,7,3),(1,2,6,5),(3,7,6,2)):F+=[(o+q[0],o+q[1],o+q[2]),(o+q[0],o+q[2],o+q[3])]
            o+=8
    out.append(dict(V=np.array(V),F=np.array(F),UV=np.array(UV),W=np.array(WW),N=None));return out
def fixw(q):# faces outward: agree with the normals
    V,F=q['V'],q['F']
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if q.get('N') is not None:s=(n*q['N'][F].sum(1)).sum(1)<0;F=F.copy();F[s]=F[s][:,[0,2,1]];q['F']=F
    else:
        c=np.repeat(V.reshape(-1,8,3).mean(1),10,0);s=(n*(V[F].mean(1)-c)).sum(1)<0;F=F.copy();F[s]=F[s][:,[0,2,1]];q['F']=F
        N=np.zeros_like(V);n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);[np.add.at(N,F[:,k],n) for k in range(3)];q['N']=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
    return q
def make():
    import iqm as I
    for i,id in enumerate(CAP):paint(i,id)
    for gi,gd in enumerate('mf'):
        B=Body(gd);g=1. if gd=='m' else .9
        for i,id in enumerate(CAP):
            if id==55:L=serape(B,i,id,g)
            else:
                kw={13:dict(rag=5),14:dict(rag=6),48:dict(rag=4.5),49:dict(rag=6),42:dict(rag=7,width=1.35,hem=14),54:dict(hem=11,vent=1),12:dict(hem=11),50:dict(hem=12),11:dict(hem=12)}.get(id,{});L,P=curtain(B,i,id,g=g,**kw)
                if id==11:q,T=capelet(P,0,id,'f2f2f8',-.5);L.append(q);[L.append(blob(T[r,c]+[.1 if T[r,c,0]<1 else -.1,0,.05],.6,'221e2c')) for r in(2,3,4) for c in range(1+r%2,18,3)]
                if id==54:q,T=capelet(P,0,id,'7a5636',-3.);L.append(q)
                if id==12:L.append(collar(id,'2a2438','d21e40',7.5,3.2))
                if id==50:L.append(collar(id,'96182c','6c1020',5.5,2.4))
                if id==54:L.append(collar(id,'543820','3c2818',3.6,1.6))
                if id==42:L.append(collar(id,'0f2c3e','38e8b0',5.,2.8))
                f=P[0];a,b=f[0],f[-1];c={12:'d21e40',42:'38e8b0',54:'3c2818'}.get(id,'f0c846');L+=[blob(a+[.2,0,-.4],1.15,c),blob(b+[.2,0,-.4],1.15,c)]
                w=np.zeros((2,5,len(JN)));w[:,:,JI['chest']]=1;t=np.linspace(0,1,5);ch=a*(1-t[:,None])+b*t[:,None]+np.stack([1.6*np.sin(t*np.pi),0*t,-1.6*np.sin(t*np.pi)-.4],-1)
                if gd and id!=54:L.append(grid(np.stack([ch+[0,0,.35],ch-[0,0,.35]]),np.tile(sw(c),(2,5,1)).astype(float),w,c,.4))
            S=[fixw(dict(q)) for q in L];o=0;V=[];F=[];U=[];W=[];N=[]
            for q in S:V.append(q['V']);F.append(q['F']+o);U.append(q['UV']);W.append(q['W']);N.append(q['N']);o+=len(q['V'])
            Q=dict(V=np.concatenate(V)/I.S_,F=np.concatenate(F),UV=np.concatenate(U),W=np.concatenate(W),N=np.concatenate(N));r=I.write(O+'c%s%d.iqm'%(gd,id),[('hm/capes',Q)])
            if gi==0:print(id,r,end=' ')
    cv2.imwrite(O+'capes.png',AT[...,[2,1,0,3]]);p='/home/claude/q3/pk2/scripts/arberia_people.shader';s=open(p).read().split('// capes')[0]
    s+='// capes: painted, shadowed, and what glows on top\nhm/capes\n{\n\t{\n\t\tmap models/hm/capes.png\n\t\trgbGen exactVertex\n\t}\n\t{\n\t\tclampmap models/hm/ramp.png\n\t\ttcGen lightmap\n\t\tblendFunc filter\n\t\trgbGen identity\n\t}\n\t{\n\t\tmap models/hm/capes.png\n\t\tblendFunc blend\n\t\trgbGen exactVertex\n\t}\n}\n';open(p,'w').write(s);print()
make()
