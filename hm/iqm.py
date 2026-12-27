# writes skinned models; no animation inside, the game makes the poses
import struct,numpy as np
from body import JN,JP,J,JI
from cv import normals
S_=72/18.9
def write(fn,surfs):
    """surfs: list of (shader, dict V F UV W C) in body units"""
    txt=b'\0';ofs={}
    def st(s):
        nonlocal txt
        if s not in ofs:ofs[s]=len(txt);txt+=s.encode()+b'\0'
        return ofs[s]
    V=[];N=[];U=[];BI=[];BW=[];CC=[];T=[];M=[];nv=nt=0
    for sh,q in surfs:
        W=q['W'];o=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,o,1);w=w/w.sum(1,keepdims=True);b=np.round(w*255).astype(int);b[:,0]+=255-b.sum(1)
        # fewer distinct blends means quicker skinning
        b=(np.round(b/255*16)*255/16).astype(int);b[:,0]+=255-b.sum(1);o=np.where(b>0,o,0);v=q['V']*S_;n=q['N'] if q.get('N') is not None else normals(v,q['F'],.02)
        V.append(v);N.append(n);U.append(q['UV']);BI.append(o);BW.append(b);CC.append(q.get('C',np.full((len(v),4),255)));T.append(q['F'][:,[0,2,1]]+nv);M.append((st('m%d'%len(M)),st(sh),nv,len(v),nt,len(q['F'])));nv+=len(v);nt+=len(q['F'])
    V=np.concatenate(V).astype('<f4');N=np.concatenate(N).astype('<f4');U=np.concatenate(U).astype('<f4');BI=np.concatenate(BI).astype('u1');BW=np.concatenate(BW).astype('u1');CC=np.concatenate(CC).astype('u1');T=np.concatenate(T).astype('<u4')
    jt=b''
    for n,p in zip(JN,JP):jt+=struct.pack('<Ii10f',st(n),p,0,0,0,0,0,0,1,1,1,1)
    ps=b''.join(struct.pack('<iI10f10f',p,0,*([0]*6+[1]+[1]*3),*([0]*10)) for p in JP);an=st('pose')
    while len(txt)%4:txt+=b'\0'
    H=124;o=H;b=b'';ot=o;b+=txt;om=H+len(b);b+=b''.join(struct.pack('<6I',*m) for m in M);ova=H+len(b);va_n=7;dat=[(0,7,3,V.tobytes()),(1,7,2,U.tobytes()),(2,7,3,N.tobytes()),(3,7,4,np.tile(np.array([1,0,0,1],'<f4'),(len(V),1)).tobytes()),(4,1,4,BI.tobytes()),(5,1,4,BW.tobytes()),(6,1,4,CC.tobytes())];p=ova+20*va_n;vt=b'';vd=b''
    for ty,fm,sz,d in dat:vt+=struct.pack('<5I',ty,0,fm,sz,p+len(vd));vd+=d
    b+=vt+vd;otr=H+len(b);b+=T.tobytes();oj=H+len(b);b+=jt;op=H+len(b);b+=ps;oa=H+len(b);b+=struct.pack('<3IfI',an,0,1,10,1);of=H+len(b);bd=H+len(b);b+=struct.pack('<8f',-60,-60,-10,60,60,90,85,100)
    h=b'INTERQUAKEMODEL\0'+struct.pack('<27I',2,H+len(b),0,len(txt),ot,len(M),om,va_n,nv,ova,nt,otr,0,len(J),oj,len(J),op,1,oa,1,0,of,bd,0,0,0,0);assert len(h)==H
    open(fn,'wb').write(h+b);return nv,nt
