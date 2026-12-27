# quick cel preview: x forward, y left, z up. A part is dict(V,F(tris),UV,W,tex)
import ctypes,numpy as np,cv2
L=ctypes.CDLL('/home/claude/q3/hm/cel.so')
def p(a,t):return a.ctypes.data_as(ctypes.POINTER(t))
def normals(P,T,weld=1e-3):
    f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);k=np.round(P/weld).astype(np.int64);_,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel();m=np.zeros((inv.max()+1,3))
    for j in range(3):np.add.at(m,inv[T[:,j]],f)
    n=m[inv];return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
class Cv:
    def __init__(s,W,H,bg=(150,142,160),ss=2):s.ss=ss;s.W,s.H=W*ss,H*ss;s.z=np.full(s.W*s.H,1e9,np.float32);s.f=np.empty((s.H,s.W,3),np.uint8);s.f[:]=bg
    def part(s,q,yaw,x0,y0,k,ink=.02,light=(.55,.45,.75),pitch=.06):
        P=np.asarray(q['V'],float);T=np.ascontiguousarray(q['F'],np.int32);UV=np.ascontiguousarray(q['UV'],np.float32);N=q.get('N');N=normals(P,T) if N is None else N;c,sn=np.cos(yaw),np.sin(yaw);S=s.ss
        def rot(a):return np.stack([a[:,0]*c-a[:,1]*sn,a[:,0]*sn+a[:,1]*c,a[:,2]],1)
        R=rot(P);RN=rot(N);l=np.array(light)/np.linalg.norm(light);nd=np.ascontiguousarray(RN@l,np.float32)
        def pr(A):return np.ascontiguousarray(np.stack([(x0+A[:,1]*k)*S,(y0-A[:,2]*k+A[:,0]*k*pitch)*S,-A[:,0]-A[:,2]*pitch],1),np.float32)
        I=ctypes.c_int;F=ctypes.c_float;U=ctypes.c_ubyte;t=np.ascontiguousarray(q['tex'],np.uint8)
        def go(PP,tx,col,side):
            cc=np.array(col,np.float32);L.cel(s.W,s.H,p(s.z,F),p(s.f,U),len(T),p(T,I),p(PP,F),p(UV,F),p(nd,F),p(tx,U) if tx is not None else None,tx.shape[1] if tx is not None else 0,tx.shape[0] if tx is not None else 0,p(cc,F),side)
        go(pr(R),t,(1,1,1),-1 if q.get('one',1) else 0)
        if ink:go(pr(R+RN*ink),None,(.07,.045,.11),1)
    def save(s,fn):cv2.imwrite(fn,cv2.resize(s.f,(s.W//s.ss,s.H//s.ss),interpolation=cv2.INTER_AREA)[...,::-1],[1,90])
