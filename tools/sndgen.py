# sndspec.txt -> pk2/sound/x/*.wav and src/arb_snd.h. The original makes its sounds from these numbers; so does this.
import numpy as np,wave,os,re
from scipy.signal import decimate,lfilter
R=22050;O=8;os.makedirs('pk2/sound/x',exist_ok=True);rng=np.random.default_rng(7)
def lay(f,d,t,v,sl):
    n=int(R*O*d);T=np.arange(n)/(R*O);f1=max(30,f+sl);p=np.cumsum(f*(f1/f)**(T/d))/(R*O)%1;g=v*(.001/v)**(T/d)
    return g*{'s':lambda:np.sin(2*np.pi*p),'q':lambda:np.where(p<.5,1.,-1.),'w':lambda:2*((p+.5)%1)-1,'t':lambda:1-4*abs((p+.25)%1-.5)}[t]()
def noise(f,d,v,q,hp):
    n=int(R*O*d);sr=R*O;x=np.repeat(rng.uniform(-1,1,n//4+1),4)[:n];w=2*np.pi*f/sr;a=np.sin(w)/(2*q);c=np.cos(w);A=[1+a,-2*c,1-a];B=[(1+c)/2,-(1+c),(1+c)/2] if hp else [a,0,-a]
    y=lfilter(np.array(B)/A[0],np.array(A)/A[0],x);T=np.arange(n)/sr;at=min(.05,d*.2);return y*np.where(T<at,v*T/at,v*(.001/v)**np.clip((T-at)/(d-at),0,1))
def render(ls,j):
    P=[]
    for f,d,t,a,b,at in ls:P.append((int(at/1000*R*O),noise(f*j,d,a,b,t=='h') if t in'nh' else lay(f*j,d,t,a,b)))
    b=np.zeros(max(i+len(w) for i,w in P)+1600)
    for i,w in P:b[i:i+len(w)]+=w
    return decimate(decimate(b,4),2)*2.04
N=[]
for l in open('sndspec.txt'):
    l=l.split('#')[0].strip()
    if not l:continue
    h,b=l.split('=');m=re.match(r'(\w+)(?:\*([\d.]+))?(?::(\w+))?$',h);ls=[]
    for q in b.split(';'):
        at=0
        if '@' in q:q,at=q.split('@')
        q=q.split();ls.append((float(q[0]),float(q[1]),q[2],float(q[3]),float(q[4]),float(at)))
    k=3 if m[2] else 1
    for v in range(k):
        w=render(ls,1+(v-1)*float(m[2]) if k>1 else 1);w=np.clip(w,-1,1)
        with wave.open(f"pk2/sound/x/{m[1].lower()}{'_%d'%(v+1) if v else ''}.wav",'wb') as o:o.setnchannels(1);o.setsampwidth(2);o.setframerate(R);o.writeframes((w*32767).astype(np.int16).tobytes())
    N.append((m[1],k,0 if m[3]=='g' else int(m[3] or 4)))
open('src/arb_snd.h','w').write('// made by sndgen.py from sndspec.txt\n#define SX_ENUM '+','.join('SQ_'+n for n,_,_ in N)+'\n#define SX_NAMES '+','.join('"x/%s"'%n.lower() for n,_,_ in N)+'\n#define SX_VAR '+','.join(str(k) for _,k,_ in N)+'\n#define SX_RNG '+','.join(str(r) for _,_,r in N)+'\n#define SX_N %d\n'%len(N));print(len(N))
