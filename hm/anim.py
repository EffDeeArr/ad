# legs and body sway from the CMU motion capture library, onto the game's skeleton (bind pose = no rotation)
import numpy as np,glob,os,sys
from body import *
R='/home/claude/mh/cmu-mocap/data/'
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def bvh(f):
    L=[l.split() for l in open(f)];N=[];par=[];off=[];ch=[];st=[];i=0
    while L[i][0]!='MOTION':
        w=L[i]
        if w[0] in('ROOT','JOINT'):N.append(w[1]);par.append(st[-1] if st else -1);st.append(len(N)-1);off.append(None);ch.append([])
        elif w[0]=='End':st.append(-2)
        elif w[0]=='}':st.pop()
        elif w[0]=='OFFSET' and st[-1]!=-2:off[st[-1]]=np.array(w[1:4],float)
        elif w[0]=='CHANNELS':ch[st[-1]]=w[2:]
        i+=1
    D_=np.array([[float(x) for x in l] for l in L[i+3:] if l]);n=len(D_);G=np.zeros((n,len(N),3,3));P=np.zeros((n,len(N),3))
    for t in range(n):
        k=0
        for j in range(len(N)):
            M=np.eye(3);p=off[j].copy()
            for c in ch[j]:
                v=D_[t,k];k+=1
                if c[1:]=='position':p['XYZ'.index(c[0])]=v
                else:M=M@{'X':rx,'Y':ry,'Z':rz}[c[0]](np.radians(v))
            if par[j]<0:G[t,j]=M;P[t,j]=p
            else:G[t,j]=G[t,par[j]]@M;P[t,j]=P[t,par[j]]+G[t,par[j]]@p
    return N,par,np.array(off),G,P
C_=np.array([[0,0,1.],[1,0,0],[0,1,0]])# mocap x left?,y up,z front -> x front,y left,z up
MAP={'pelvis':('Hips',None),'spine':('LowerBack',None),'chest':('Spine1',None),'neck':('Neck1',None),'head':('Head',None)}
for a,b in(('L','Left'),('R','Right')):MAP.update({'uarm'+a:(b+'Arm',b+'ForeArm'),'larm'+a:(b+'ForeArm',b+'Hand'),'uleg'+a:(b+'UpLeg',b+'Leg'),'lleg'+a:(b+'Leg',b+'Foot'),'foot'+a:(b+'Foot',b+'ToeBase')})
def arc(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def clip(f,lo,hi,per=(.4,1.4),n=16,mir=0,dt=.0083333):
    N,par,off,G,P=bvh(R+f);B=BD0;ix={k:i for i,k in enumerate(N)};T=len(G);out=np.tile(np.eye(3),(T,len(J),1,1))
    for j,nm in enumerate(JN):
        if nm in MAP:
            b,ch=MAP[nm];g=np.einsum('ij,tjk,lk->til',C_,G[:,ix[b]],C_)
            if ch:
                bd=B.N[JI[nm]+1]-B.N[JI[nm]];md=C_@off[ix[ch]];g=g@arc(bd,md) if nm[:4]!='foot' else g
            out[:,j]=g
        else:out[:,j]=out[:,JP[j]]
    H=(C_@P[:,ix['Hips']].T).T;hd=out[:,0]@np.array([1.,0,0]);yaw=np.unwrap(np.arctan2(hd[:,1],hd[:,0]))
    lo,hi=int(lo*T),int(hi*T);k=int(.35/dt)
    kn=np.einsum('tij,j->ti',out[:,JI['ulegL']],np.array([0,0,-1.]))-np.einsum('tij,j->ti',out[:,JI['ulegR']],np.array([0,0,-1.]));kn=np.stack([kn[:,0]*np.cos(yaw)+kn[:,1]*np.sin(yaw),kn[:,2]],1)
    fe=np.concatenate([out[:,[JI[x] for x in('ulegL','ulegR','llegL','llegR','footL','footR')]].reshape(T,-1)],1);best=None
    # loop: the pair of frames that match best, facing removed
    f2=np.array([np.concatenate([(rz(-yaw[t])@out[t,JI[x]]).ravel() for x in('ulegL','ulegR','llegL','llegR','footL','footR')]) for t in range(T)])
    for s in range(lo,hi,2):
        for p in range(int(per[0]/dt),int(per[1]/dt),1):
            if s+p+2>=hi:break
            e=((f2[s]-f2[s+p])**2).sum()+((f2[s+2]-f2[s+p+2])**2).sum()
            m=((f2[s]-f2[s+p//2])**2).sum()
            if m<1.:continue
            if best is None or e<best[0]:best=(e,s,p)
    e,s,p=best;my=yaw[s:s+p].mean();sp=np.linalg.norm(H[s+p,:2]-H[s,:2])/(p*dt);leg=np.linalg.norm(off[ix['LeftLeg']])+np.linalg.norm(off[ix['LeftFoot']]);Q=[];hh=[]
    for i in range(n):
        x=s+p*i/n;a=int(x);w=x-a
        def g(t):t0=int(t);u=t-t0;M=out[t0]*(1-u)+out[t0+1]*u;return M
        M=g(x);bl=max(0,(i/n-.75)/.25)*.5+0;M2=g(max(0,x-p)) if x-p>=0 else M;M=M*(1-bl)+M2*bl
        y=np.interp(x,np.arange(T),yaw);yy=yaw[s]+(yaw[s+p]-yaw[s])*i/n
        M=np.array([rz(-yy)@m for m in M]);U,_,Vt=np.linalg.svd(M);M=U@Vt;Q.append(M);hh.append(np.interp(x,np.arange(T),H[:,2]))
    hh=np.array(hh)/leg;print(f,'err %.2f period %.2fs speed %.2f legs/s'%(e,p*dt,sp/leg),'hip',hh.min().round(2),hh.max().round(2));return np.array(Q),hh,p*dt,sp/leg
def quat(M):
    w=np.sqrt(max(0,1+M[0,0]+M[1,1]+M[2,2]))/2
    if w>.05:return np.array([(M[2,1]-M[1,2])/(4*w),(M[0,2]-M[2,0])/(4*w),(M[1,0]-M[0,1])/(4*w),w])
    i=np.argmax(np.diag(M));j,k=(i+1)%3,(i+2)%3;q=np.zeros(4);q[i]=np.sqrt(max(0,1+M[i,i]-M[j,j]-M[k,k]))/2;q[j]=(M[j,i]+M[i,j])/(4*q[i]);q[k]=(M[k,i]+M[i,k])/(4*q[i]);q[3]=(M[k,j]-M[j,k])/(4*q[i]);return q
BD0=Body(0)
if __name__=='__main__':
    BD1=Body(1);S=72/18.9
    CL=[clip('016/16_55.bvh',.05,.95),clip('016/16_15.bvh',.1,.9,(.7,1.4)),clip('020/20_08.bvh',.1,.9,(.8,2.2))]
    with open('/home/claude/q3/pk2/models/hm/hm.anm','wb') as f:
        f.write(np.array([len(J),len(CL),16],'<i4').tobytes());f.write(np.array(JP,'<i4').tobytes())
        for B in(BD0,BD1):f.write((B.N*S).astype('<f4').tobytes());f.write((B.ends*S).astype('<f4').tobytes())
        for M,h,per,sp in CL:# global turns, one per joint and frame; the hip height in leg lengths
            f.write(np.array([per,sp],'<f4').tobytes());f.write(h.astype('<f4').tobytes());f.write(np.array([[quat(m) for m in fr] for fr in M],'<f4').tobytes())
