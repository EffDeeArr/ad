# bodies and clothes: anatomy with drawn proportions, flat cel paint with ink seams
from mhlib import *
import cv2,bpy
from cv import normals
def ax(a):return np.stack([a[:,2],a[:,0],a[:,1]],1)# to x front, y left, z up
XS={'chest':(1.0,1.10,1.0),'spine':(.95,.93,.97),'pelvis':(1,.97,1),'uleg':(1.0,1.0,1.05),'lleg':(1,1,1.06),'uarm':(1,1,1),'larm':(1,1,1),'neck':(1,1,1.0),'clav':(1,1.05,1)}
KM={'hand':(1.17,1.),'fin':(1,1.08),'idx':(1,1.08),'thm':(1,1.08),'larm':(1,1.10),'uarm':(1,1.02),'neck':(1,1.08),'uleg':(1,1.0),'lleg':(1,1.04),'foot':(1.16,1.04),'toe':(1.16,1.04)}
XF={'chest':(.97,1.02,1.0),'spine':(.93,.90,1.0),'pelvis':(1,1.0,1),'uleg':(1,1,1.08),'lleg':(1,1,1.09)}
KF={'hand':(1.08,1.),'larm':(1,1.02),'neck':(1,.95),'uleg':(1,1.02),'lleg':(1,1.02),'foot':(1.10,1.02),'toe':(1.10,1.02)}
class Body:# every body stands exactly as tall
    def __init__(s,fem):
        s.fem=fem;s.sc=1.;s.v0=shape(0,0,.68,.42,.5,1.) if fem else shape(1,0,.92,.5,.55,1.)
        if fem:s.v0=shape(0,0,.68,.42,.5,1.,extra={'breast/female-young-averagemuscle-averageweight-averagecup-averagefirmness':0})
        H,T=heads(s.v0);s.H=ax(H);s.T=ax(T);s.K,s.X=(KF,XF) if fem else (KM,XS);s._n();b=s.w(s.v0,BW);z=b[[i for q in BODY for i in BF[q]],2].min();s.z0=0;s.N[:,2]-=z;b=s.w(s.v0,BW);bi=[i for q in BODY for i in BF[q]];s.k=18.8/b[bi,2].max();s.N*=s.k;s.ends=s.ends-[0,0,z];s.ends*=s.k;s.sc=s.k;s.V=s.w(s.v0,BW)
    def g(s,d,i,df):return np.array(d.get(JN[i].rstrip('LR') if JN[i][-1] in 'LR' else JN[i],d.get(JN[i][:3],df)))
    def _n(s):
        n=len(J);s.N=np.zeros((n,3));s.CS=np.ones(n)
        for i in range(n):
            p=JP[i];k=s.g(s.K,i,(1,1))[0]
            if p<0:s.N[i]=s.H[i]
            else:s.CS[i]=(s.CS[p] if JN[i][:3] in('fin','idx','thm') else 1)*k;s.N[i]=s.N[p]+(s.H[i]-s.H[p])*s.CS[p]*s.g(s.X,p,(1,1,1))
        s.ends=np.array([s.N[i]+(s.T[i]-s.H[i])*s.CS[i]*s.g(s.X,i,(1,1,1)) for i in range(n)])
    def w(s,v,W):
        v=ax(v);o=np.zeros_like(v)
        for i in range(len(J)):
            w=W[:,i];m=w>0
            if not m.any():continue
            d=v[m]-s.H[i];a=s.T[i]-s.H[i];a=a/np.linalg.norm(a);al=(d@a)[:,None]*a;pe=d-al;o[m]+=w[m][:,None]*(s.N[i]+s.sc*s.CS[i]*s.g(s.X,i,(1,1,1))*(al+pe*s.g(s.K,i,(1,1))[1]))
        return o
    def joint(s,n):return s.N[JI[n]]
def corners(V,F,FT,uv,W):# one vertex per position+uv
    k={};P=[];U=[];Wo=[];G=[]
    for f,t in zip(F,FT):
        q=[]
        for a,b in zip(f,t):
            if (a,b) not in k:k[(a,b)]=len(P);P.append(V[a]);U.append(uv[b]);Wo.append(W[a])
            q.append(k[(a,b)])
        G.append(q)
    return np.array(P),G,np.array(U),np.array(Wo)
def deci(V,F,FT,uv,W,ratio):
    """lower the polygon count, keeping seams, texture and weights"""
    me=bpy.data.meshes.new('d');me.from_pydata([tuple(p) for p in V],[],[list(f) for f in F]);u=me.uv_layers.new();u.data.foreach_set('uv',np.asarray(uv)[[i for f in FT for i in f]].astype('f4').ravel());o=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(o)
    if ratio<1:m=o.modifiers.new('m','DECIMATE');m.ratio=ratio
    m=o.modifiers.new('t','TRIANGULATE');dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();n=len(e.vertices);P=np.empty(n*3,'f4');e.vertices.foreach_get('co',P);P=P.reshape(-1,3);nl=len(e.loops);L=np.empty(nl,'i4');e.loops.foreach_get('vertex_index',L);T=L.reshape(-1,3);UV=np.empty(nl*2,'f4');e.uv_layers[0].data.foreach_get('uv',UV);UV=UV.reshape(-1,3,2)
    from scipy.spatial import cKDTree as K
    d,i=K(V).query(P,k=3);w=1/(d+1e-4);w/=w.sum(1,keepdims=True);Wn=(W[i]*w[...,None]).sum(1)
    k={};Po=[];Uo=[];Wo=[];G=[]
    for t,uu in zip(T,UV):
        q=[]
        for a,b in zip(t,uu):
            kk=(a,round(b[0]*4096),round(b[1]*4096))
            if kk not in k:k[kk]=len(Po);Po.append(P[a]);Uo.append((b[0],1-b[1]));Wo.append(Wn[a])
            q.append(k[kk])
        G.append(q)
    bpy.data.objects.remove(o);bpy.data.meshes.remove(me);return dict(V=np.array(Po,float),F=np.array(G),UV=np.array(Uo),W=np.array(Wo))
CAT=json.load(open(A+'catalog.json'))
def item(kind,i):return next(x for x in CAT[kind] if x['id']==i)
def comps(F,n):
    par=list(range(n))
    def f(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for q in F:
        for b in q[1:]:par[f(b)]=f(q[0])
    return np.array([f(q[0]) for q in F])
def cloth(B,kind,i,ratio=.5,pick=None):
    """pick(centre, lo, hi)->bool keeps only some of the separate pieces"""
    c=item(kind,i);p=pack(c['file'].split('/')[1][:-5]);W=pweights(p);V=B.w(fit(p,B.v0),W);F,FT=p['F'],p['FT']
    if pick:
        r=comps(F,len(V));keep=set()
        for q in np.unique(r):
            vs=np.unique([x for f,rr in zip(F,r) if rr==q for x in f]);P=V[vs]
            if pick(P.mean(0),P.min(0),P.max(0),len(vs)):keep.add(q)
        s=[k for k in range(len(F)) if r[k] in keep];F=[F[k] for k in s];FT=[FT[k] for k in s]
    q=deci(V,F,FT,p['uvs'],W,ratio);q['src']=c['material'];q['dele']=p['deleteVerts'];return q
