# pulls the boxes that stand in for props in to the shapes themselves (maps and rooms exported before the finer boxes)
import numpy as np
def points(T):
    # T: (n,3,3) triangles in tiles, z up -> points all over them
    out=[]
    L=np.maximum(np.linalg.norm(T[:,1]-T[:,0],axis=1),np.linalg.norm(T[:,2]-T[:,0],axis=1));N=np.minimum(60,np.ceil(L/.04).astype(int)+1)
    for n in np.unique(N):
        t=T[N==n];u,w=np.meshgrid(np.arange(n+1),np.arange(n+1));k=u+w<=n;a=(u[k]/n)[None,:,None];b=(w[k]/n)[None,:,None]
        out.append((t[:,None,0]+(t[:,None,1]-t[:,None,0])*a+(t[:,None,2]-t[:,None,0])*b).reshape(-1,3))
    return np.concatenate(out) if out else np.zeros((0,3))
def tighten(cb,T):
    cb=np.array(cb,float).reshape(-1,6)
    if not len(cb):return cb
    P=points(np.asarray(T,float));P=P[np.argsort(P[:,0])];out=cb.copy();low=np.full(len(cb),1e9)
    for i,(x0,y0,x1,y1,z,t) in enumerate(cb):
        a,b=np.searchsorted(P[:,0],[x0-.031,x1+.031]);p=P[a:b];p=p[(p[:,1]>=y0-.031)&(p[:,1]<=y1+.031)&(p[:,2]>=z+.14)&(p[:,2]<=t+.01)]
        if not len(p):continue
        lo=p.min(0);hi=p.max(0);low[i]=lo[2]
        for k in(0,1):
            if hi[k]-lo[k]<.05:m=(hi[k]+lo[k])/2;lo[k]=m-.025;hi[k]=m+.025
        out[i]=[max(x0-.03,lo[0]),max(y0-.03,lo[1]),min(x1+.03,hi[0]),min(y1+.03,hi[1]),z,min(t,hi[2])]
    hang=(low>cb[:,4]+.3)&(low<1e8)
    for _ in range(12):
        # a lid stays closed only if boxes that reach the floor are all round it
        ch=False
        for i in np.flatnonzero(hang):
            x0,y0,x1,y1=cb[i,:4];op=False
            for x,y in [(x,y0-.1) for x in np.arange(x0+.07,x1,.2)]+[(x,y1+.1) for x in np.arange(x0+.07,x1,.2)]+[(x0-.1,y) for y in np.arange(y0+.07,y1,.2)]+[(x1+.1,y) for y in np.arange(y0+.07,y1,.2)]:
                k=(cb[:,0]-.04<=x)&(cb[:,2]+.04>=x)&(cb[:,1]-.04<=y)&(cb[:,3]+.04>=y)
                if not k.any() or (out[k,4]>cb[k,4]+.2).any():op=True;break
            if op and out[i,4]<low[i]-.01:out[i,4]=low[i];ch=True
        if not ch:break
    return out
