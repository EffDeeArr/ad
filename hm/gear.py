# armour, coats, hats, masks: lofted round the body, painted flat with ink lines. neutral paint (205 = base) so any part takes any colour
from body import *
from head import head as mkhead,hair,hairtex,face,curve,C,TH,KEY,smooth,skull,CEN,RAD
from mathutils.bvhtree import BVHTree
from mathutils import Vector
import math
HS=2.62
def hpos(B):n=B.joint('head');return np.array([n[0]+.30,0,18.9-HS])
def hs(B):return HS
class Cn:
    """drawing canvas in 0..1, y down"""
    def __init__(s,w=256,h=256,base=205):
        s.w,s.h=w,h;s.S=C.ImageSurface(C.FORMAT_ARGB32,w*2,h*2);s.c=C.Context(s.S);s.c.scale(w*2,h*2);s.c.set_line_cap(C.LINE_CAP_ROUND);s.c.set_line_join(C.LINE_JOIN_ROUND);s.g(base);s.c.paint();s.k=1/max(w,h)
    def g(s,v,a=1):s.c.set_source_rgba(v/255,v/255*(.96 if v<200 else 1),min(1,v/255*(1.06 if v<200 else 1)),a)
    def rect(s,x,y,w,h,v=None,ln=0,r=0):
        s.c.rectangle(x,y,w,h)
        if v is not None:s.g(v);s.c.fill_preserve()
        if ln:s.g(22);s.c.set_line_width(ln*s.k);s.c.stroke()
        s.c.new_path();return s
    def poly(s,P,v=None,ln=0,cv=0,close=True):
        if cv:curve(s.c,P,close)
        else:
            s.c.move_to(*P[0]);[s.c.line_to(*p) for p in P[1:]]
            if close:s.c.close_path()
        if v is not None:s.g(v);s.c.fill_preserve()
        if ln:s.g(22);s.c.set_line_width(ln*s.k);s.c.stroke()
        s.c.new_path();return s
    def line(s,P,ln=2,v=22,cv=0):
        s.g(v)
        if cv:curve(s.c,P)
        else:s.c.move_to(*P[0]);[s.c.line_to(*p) for p in P[1:]]
        s.c.set_line_width(ln*s.k);s.c.stroke();return s
    def dot(s,x,y,r,v=22,ln=0):
        s.c.save();s.c.translate(x,y);s.c.scale(1,s.w/s.h);s.c.arc(0,0,r,0,7);s.c.restore();s.g(v);s.c.fill_preserve()
        if ln:s.g(22);s.c.set_line_width(ln*s.k);s.c.stroke()
        s.c.new_path();return s
    def tex(s):s.S.flush();a=np.frombuffer(s.S.get_data(),np.uint8).reshape(s.h*2,s.w*2,4)[...,:3][...,::-1].copy();return cv2.resize(a,(s.w,s.h),interpolation=cv2.INTER_AREA)
FLAT=np.full((16,16,3),205,np.uint8)
def P_(V,F,UV,W=None,tex=None):return dict(V=np.asarray(V,float),F=np.asarray(F),UV=np.asarray(UV,float),W=W,tex=FLAT if tex is None else tex)
def rigid(q,j,B):W=np.zeros((len(q['V']),len(J)));W[:,JI[j]]=1;q['W']=W;return q
def merge(L):
    """same texture"""
    o=0;V=[];F=[];U=[];W=[]
    for q in L:V.append(q['V']);F.append(q['F']+o);U.append(q['UV']);W.append(q['W']);o+=len(q['V'])
    return dict(V=np.concatenate(V),F=np.concatenate(F),UV=np.concatenate(U),W=np.concatenate(W),tex=L[0]['tex'])
def grid(P,UV,wrap=False,flip=False):
    n,m=P.shape[:2];F=[]
    for i in range(n-1):
        for j in range(m-1):
            a,b,c,d=i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j
            F+=[(a,b,c),(a,c,d)] if not flip else [(a,c,b),(a,d,c)]
    return P.reshape(-1,3),F,UV.reshape(-1,2)
class Fit:
    """what is already worn, to wrap things around"""
    def __init__(s,B,parts):
        V=[];F=[];W=[];o=0
        for q in parts:V.append(q['V']);F.append(q['F']+o);W.append(q['W']);o+=len(q['V'])
        s.B=B;s.V=np.concatenate(V);s.F=np.concatenate(F);s.W=np.concatenate(W);s.t=BVHTree.FromPolygons([Vector(p) for p in s.V],[tuple(int(x) for x in f) for f in s.F])
        from scipy.spatial import cKDTree;s.k=cKDTree(s.V)
    def near(s,P,k=4,only=None):
        d,i=s.k.query(P,k=k);w=1/(d+.05)**2;w/=w.sum(1,keepdims=True);W=(s.W[i]*w[...,None]).sum(1)
        if only:
            m=np.array([any(n==o or n[:-1]==o for o in only) for n in JN]);W=W*m;W[W.sum(1)<1e-4]=np.eye(len(JN))[[i for i,n in enumerate(JN) if n==only[0] or n[:-1]==only[0]][0]]
        return W/W.sum(1,keepdims=True)
    def ray(s,o,d,far=4.):# outermost surface hit along d
        p=Vector(o+d*far);h=s.t.ray_cast(p,Vector(-d),far);return far-h[3] if h[0] is not None else None
    def wrap(s,p0,p1,front,ts,ang,off,thick=.10,uv=(0,0,1,1),smooth_=2,only=None,maxr=3.,minr=.3,flat=0):
        """loft around the bone p0->p1. off(t,a) extra distance. ang in radians, 0 = front, + = left"""
        p0,p1=np.array(p0,float),np.array(p1,float);ax_=(p1-p0);L_=np.linalg.norm(ax_);ax_/=L_;f=np.array(front,float);f-=ax_*(f@ax_);f/=np.linalg.norm(f);l=np.cross(ax_,f)
        if l[1]<0 and abs(l[1])>.5:l=-l
        ts=np.asarray(ts,float);ang=np.asarray(ang,float);R=np.zeros((len(ts),len(ang)));D=np.zeros((len(ts),len(ang),3));O=np.zeros_like(D)
        for i,t in enumerate(ts):
            for j,a in enumerate(ang):
                d=f*math.cos(a)+l*math.sin(a);o=p0+ax_*L_*t;r=s.ray(o,d,maxr);R[i,j]=np.nan if r is None else max(minr,r);D[i,j]=d;O[i,j]=o
        m=np.nanmedian(R);R=np.where(np.isnan(R),m,R)
        for _ in range(smooth_):
            q=np.pad(R,((1,1),(0,0)),'edge');R2=(q[:-2]+2*q[1:-1]+q[2:])/4;q=np.pad(R2,((0,0),(1,1)),'edge' if abs(ang[-1]-ang[0])<6.2 else 'wrap');R2=(q[:,:-2]+2*q[:,1:-1]+q[:,2:])/4;R=np.maximum(R2,R*.985)
        E_=np.array([[off(t,a) if callable(off) else off for a in ang] for t in ts]);Q=O+D*(R+E_)[...,None];I=O+D*(R+E_-thick)[...,None]
        n,m=len(ts),len(ang);u=(ang-ang[0])/(ang[-1]-ang[0]);v=(ts-ts[0])/(ts[-1]-ts[0]);U=np.stack(np.meshgrid(uv[0]+(uv[2]-uv[0])*(1-u),uv[3]-(uv[3]-uv[1])*v),-1)
        s_=np.sign(np.dot(np.cross(f,l),ax_));V,F,UV=grid(Q,U,flip=s_<0);V2,F2,UV2=grid(I,U*0+np.array([uv[0]+.02,uv[1]+.02]),flip=s_>0);k=len(V);F=list(F)+[tuple(x+k for x in t) for t in F2]
        def rim(a,b,rev):
            for i in range(len(a)-1):
                q=[(a[i],a[i+1],b[i+1]),(a[i],b[i+1],b[i])]
                for t in q:F.append(t if rev else (t[0],t[2],t[1]))
        g=np.arange(k).reshape(n,m);full=abs(abs(ang[-1]-ang[0])-2*np.pi)<.01;pos=s_>0
        rim(g[0],g[0]+k,not pos);rim(g[-1],g[-1]+k,pos)
        if not full:rim(g[:,0],g[:,0]+k,pos);rim(g[:,-1],g[:,-1]+k,not pos)
        VV=np.r_[V,V2];return P_(VV,F,np.r_[UV,UV2],s.near(VV,only=only))
def box(c,x,z,s,bev=.16,uv=None):
    """bevelled box: x = outward, z = up, s = (depth,width,height)"""
    c=np.array(c,float);x=np.array(x,float);x/=np.linalg.norm(x);z=np.array(z,float);z=z-x*(z@x);z/=np.linalg.norm(z);y=np.cross(z,x);a,b,h=np.array(s)/2;e=min(s)*bev;V=[];UV=[];F=[]
    R=[(-a,b,h),(a-e,b,h),(a,b-e,h-e)]
    for q,(d,w,t) in enumerate(R):
        for i,(u,v) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):V.append(c+x*d+y*u*w+z*v*t);UV.append((.5+u*(.34 if q<2 else .5),.5-v*(.34 if q<2 else .5)))
    for q in range(2):
        for i in range(4):j=(i+1)%4;F+=[(q*4+i,q*4+j,q*4+4+j),(q*4+i,q*4+4+j,q*4+4+i)]
    F+=[(8,9,10),(8,10,11),(0,2,1),(0,3,2)];return P_(V,F,UV)
def lathe(c,prof,n=16,sx=1.,sy=1.,up=(0,0,1),fwd=(1,0,0),wob=None,caps=(0,1)):
    """profile of (radius,height) from the bottom up"""
    c=np.array(c,float);u=np.array(up,float);u/=np.linalg.norm(u);f=np.array(fwd,float);f=f-u*(f@u);f/=np.linalg.norm(f);l=np.cross(u,f);V=[];UV=[];F=[];m=n+1;L_=np.r_[0,np.cumsum([math.hypot(prof[i+1][0]-prof[i][0],prof[i+1][1]-prof[i][1]) for i in range(len(prof)-1)])];L_=L_/L_[-1]
    for i,(r,h) in enumerate(prof):
        for j in range(m):
            a=2*np.pi*j/n;rr,hh=(r,h) if wob is None else wob(r,h,a);V.append(c+f*rr*math.cos(a)*sx+l*rr*math.sin(a)*sy+u*hh);UV.append((.5+.5*((j/n)*2-1) if 0 else j/n,1-L_[i]))
    for i in range(len(prof)-1):
        for j in range(n):a,b,d,e=i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j;F+=[(a,b,d),(a,d,e)]
    for q,i in((0,0),(1,len(prof)-1)):
        if caps[q] and prof[i][0]>1e-3:
            k=len(V);V.append(c+u*prof[i][1]);UV.append((.5,1-L_[i]))
            for j in range(n):F.append((k,i*m+j+1,i*m+j) if q==0 else (k,i*m+j,i*m+j+1))
    return P_(V,F,UV)
def tube(P,r,n=6,uvs=1.):
    P=np.array(P,float);D=np.gradient(P,axis=0);V=[];UV=[];F=[];ref=np.array([0,0,1.]) if abs(D[0][2])<.8*np.linalg.norm(D[0]) else np.array([1.,0,0]);k=len(P)
    for i,(p,d) in enumerate(zip(P,D)):
        d=d/np.linalg.norm(d);a=np.cross(ref,d);a/=np.linalg.norm(a);b=np.cross(d,a);rr=r[i] if hasattr(r,'__len__') else r
        for j in range(n+1):t=2*np.pi*j/n;V.append(p+a*math.cos(t)*rr+b*math.sin(t)*rr);UV.append((j/n,i/(k-1)*uvs))
    for i in range(k-1):
        for j in range(n):a,b,c,e=i*(n+1)+j,i*(n+1)+j+1,(i+1)*(n+1)+j+1,(i+1)*(n+1)+j;F+=[(a,b,c),(a,c,e)]
    for q,i in((0,0),(1,k-1)):
        z=len(V);V.append(P[i]);UV.append((.5,.5));F+=[(z,i*(n+1)+j+1,i*(n+1)+j) if q==0 else (z,i*(n+1)+j,i*(n+1)+j+1) for j in range(n)]
    return P_(V,F,UV)
# ---------------- cloth paint
def celcloth(src,sz=512,seam=1.,fold=1.):
    n=src['diffuse'];a=cv2.imread(TX+n);a=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA);g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32);o=np.full((1024,1024),205.,np.float32)
    def keep(m,lo,asp):# long marks only, no speckle
        k,lb,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=8);r=np.zeros(m.shape,bool)
        for q in range(1,k):
            x,y,w,h,ar=st[q]
            if ar<lo:continue
            p=np.argwhere(lb[y:y+h,x:x+w]==q).astype(np.float32);e=np.linalg.eigvalsh(np.cov(p.T)+np.eye(2)*.1)
            if (e[1]/e[0])**.5>asp:r[y:y+h,x:x+w]|=lb[y:y+h,x:x+w]==q
        return r
    if src.get('normal'):
        m=cv2.resize(cv2.imread(TX+src['normal']),(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/127.5-1;h=cv2.GaussianBlur(m[...,1]*.75-m[...,2]*.6,(0,0),9);h-=cv2.GaussianBlur(h,(0,0),50);h/=h.std()+1e-6;o[keep(h<-1.3/fold,900,2.4)]=158
        e=cv2.GaussianBlur(np.abs(m[...,2])+np.abs(m[...,1]),(0,0),1.6);e-=cv2.GaussianBlur(e,(0,0),9);e/=e.std()+1e-6;o[keep(e>2.6/seam,160,5)]=62
    b=cv2.morphologyEx(cv2.GaussianBlur(g,(0,0),1.6),cv2.MORPH_BLACKHAT,np.ones((13,13),np.uint8));o[keep(b>(b.mean()+3.*b.std())/seam,160,5)]=62
    o=cv2.medianBlur(o.astype(np.uint8),7);return cv2.cvtColor(cv2.resize(o,(sz,sz),interpolation=cv2.INTER_AREA),cv2.COLOR_GRAY2RGB)
A360=np.linspace(-np.pi,np.pi,21)
def arcs(a0,a1,n):return np.linspace(a0,a1,n)
