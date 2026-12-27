# people cut into head, body, arms and legs, so a body can fall apart and tumble: models/ch/cN.md3 -> models/rg/cN_{1..6}.md3
import struct,glob,os,sys,numpy as np
R='/home/claude/q3/pk2/models/'
def rd(f):
    d=open(f,'rb').read();h=struct.unpack('<4s i 64s 9i',d[:108]);nf=h[4];ns=h[6];o=h[10];S=[]
    for _ in range(ns):
        s=struct.unpack('<4s 64s 10i',d[o:o+108]);nfr,nsh,nv,nt,ot,osh,ost,oxy,oe=s[3:12]
        T=np.frombuffer(d,'<i4',nt*3,o+ot).reshape(-1,3);sh=d[o+osh:o+osh+68];st=np.frombuffer(d,'<f4',nv*2,o+ost).reshape(-1,2);xy=np.frombuffer(d,'<i2',nv*4*nfr,o+oxy).reshape(nfr,nv,4);S.append((T,sh,st,xy));o+=oe
    return nf,S
def comps(S):
    P=np.concatenate([s[3][0][:,:3]/64. for s in S]);b=0;T=[]
    for s in S:T.append(s[0]+b);b+=len(s[2])
    T=np.concatenate(T);k={};w=np.array([k.setdefault(tuple(np.round(p*20).astype(int)),len(k)) for p in P]);par=list(range(len(k)))
    def f(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for t in T:
        a,b_,c=(f(w[i]) for i in t);par[b_]=a;par[f(c)]=a
    r=np.array([f(w[t[0]]) for t in T]);return P,T,r

def split(src,dst):
    nf,S=rd(src);P,T,r=comps(S);U=P/1.143;C={}
    for q in np.unique(r):
        v=np.unique(T[r==q].ravel());p=U[v];C[q]=(p,p.mean(0),p.min(0),p.max(0),int((r==q).sum()))
    pt={}
    for q,(p,c,a,b,n) in C.items():
        if c[2]<34 and abs(c[1])>1.7 and b[2]<36 and n>5 and abs(c[0])<9 and c[2]<31.8:pt[q]=2 if c[1]<0 else 1
        elif c[2]>50.4 and abs(c[0])<7.5 and abs(c[1])<6:pt[q]=4
        elif 34<c[2]<50 and n>=60 and max(abs(a[1]),abs(b[1]))>8.6 and abs(c[1])>3:pt[q]=6 if c[1]<0 else 5
        elif 34<c[2]<50 and n>=100 and abs(c[1])>7:pt[q]=6 if c[1]<0 else 5
    core=[q for q in C if C[q][4]>300 and q not in pt]
    for q in core:pt[q]=3
    def dist(a,b):
        a=a[::max(1,len(a)//60)];b=b[::max(1,len(b)//120)];return np.sqrt(((a[:,None]-b[None])**2).sum(-1)).min()
    rest=sorted([q for q in C if q not in pt],key=lambda q:-C[q][4]);ref=dict(pt)
    for q in rest:
        d={}
        for z,k in ref.items():
            if k in(3,4,5,6) or C[q][1][2]<34:d[k]=min(d.get(k,99),dist(C[q][0],C[z][0]))
        if not d:pt[q]=3;continue
        k=min(d,key=d.get)
        if k==5 and C[q][1][0]>7 and d.get(6,99)<d[5]+2.5 and not(C[q][4]>=60 and d[5]<1.2 and C[q][1][1]>-2.2):k=6
        pt[q]=k
        if C[q][4]>=30:ref[q]=k
    PT=np.array([pt[q] for q in r]);cnt=[]
    for k in range(1,7):
        b=0;t0=0;out=[]
        for Tq,sh,st,xy in S:
            m=PT[t0:t0+len(Tq)]==k;t0+=len(Tq);t=Tq[m]
            if len(t):u,inv=np.unique(t.ravel(),return_inverse=True);out.append((inv.reshape(-1,3).astype('<i4'),sh,st[u],xy[:,u]))
        cnt.append(sum(len(o[0]) for o in out))
        if not out:
            if os.path.exists(dst%k):os.remove(dst%k)
            continue
        fr=b''
        for i in range(nf):
            p=np.concatenate([o[3][i][:,:3] for o in out]).astype(float)/64;fr+=struct.pack('<10f16s',*p.min(0),*p.max(0),0,0,0,float(np.linalg.norm(p,axis=1).max()),b'f')
        sb=b''
        for si,(t,sh,st,xy) in enumerate(out):
            o1=108;o2=o1+t.nbytes;o3=o2+68;o4=o3+st.nbytes;xb=np.ascontiguousarray(xy).tobytes();o5=o4+len(xb);sb+=b'IDP3'+struct.pack('<64s10i',b's%d'%si,0,nf,1,len(st),len(t),o1,o2,o3,o4,o5)+t.tobytes()+sh+np.ascontiguousarray(st).tobytes()+xb
        of=108;ot=of+len(fr);oe=ot+len(sb);open(dst%k,'wb').write(b'IDP3'+struct.pack('<i64s9i',15,b'rg',0,nf,0,len(out),0,of,ot,ot,oe)+fr+sb)
    return cnt
if __name__=='__main__':
    os.makedirs(R+'rg',exist_ok=True)
    for f in glob.glob(R+'rg/*'):os.remove(f)
    L=[('c%d'%i,R+'ch/c%d.md3'%i) for i in range(63)]
    for f in sorted(glob.glob(R+'q/*.md3')):
        n=os.path.basename(f)[:-4]
        if not n.endswith('_e') and any(n.startswith(x) for x in('pvpl','pvzomb','czomb','wch_')):L.append((n,f))
    for n,f in L:
        if not os.path.exists(f):print('no',f);continue
        c=split(f,R+'rg/'+n+'_%d.md3')
        print(n,c,'!!' if min(c)==0 else '')
