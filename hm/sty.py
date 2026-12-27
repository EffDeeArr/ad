# the look: exaggerated proportions, solid painted textures
from mhlib import *
import cv2
def warp(v,W,H0,k):
    """k: joint -> (uniform scale about its own head, thickness across the bone). children follow."""
    H,T=H0;n=len(J);S=np.ones(n);TH=np.ones(n)
    for a,(s,t) in k.items():
        for i,nm in enumerate(JN):
            if nm==a or nm[:-1]==a:S[i]=s;TH[i]=t
    # cumulative uniform scale of parents, new joint places
    CS=np.ones(n);N=np.zeros((n,3));L=LEN
    for i in range(n):
        p=JP[i]
        if p<0:N[i]=H[i];CS[i]=S[i]
        else:CS[i]=CS[p]*S[i] if JN[i][:3] in('fin','idx','thm') else S[i];N[i]=N[p]+(H[i]-H[p])*CS[p]*np.array(L.get(JN[p].rstrip('LR'),(1,1,1)))
    out=np.zeros_like(v)
    for i in range(n):
        w=W[:,i]
        m=w>0
        if not m.any():continue
        d=v[m]-H[i];ax=T[i]-H[i];ax=ax/np.linalg.norm(ax);al=(d@ax)[:,None]*ax;pe=d-al;l=np.array(L.get(JN[i].rstrip('LR'),(1,1,1)))
        out[m]+=w[m][:,None]*(N[i]+CS[i]*(al*(l if JN[i].rstrip('LR') in L else 1)+pe*TH[i]))
    return out,N
# stretch along world axes for some bones (x across, y up, z front)
LEN={'uleg':(1,.93,1),'lleg':(1,.93,1),'spine':(1,.95,1)}
KM={'hand':(1.27,1.0),'fin':(1,1.06),'idx':(1,1.06),'thm':(1,1.06),'larm':(1,1.24),'uarm':(1,1.13),'clav':(1,1.08),'chest':(1.08,1.0),'head':(1.24,1),'neck':(1,1.14),'uleg':(1,1.06),'lleg':(1,1.16),'foot':(1.26,1.05),'toe':(1.26,1.05),'pelvis':(1.0,.97),'spine':(1,.96)}
KF={'hand':(1.17,1.0),'larm':(1,1.1),'uarm':(1,1.02),'chest':(1.03,1.0),'head':(1.27,1),'neck':(1,1.02),'uleg':(1,1.06),'lleg':(1,1.12),'foot':(1.2,1.05),'toe':(1.2,1.05),'pelvis':(1.03,1),'spine':(1,.92)}
def kuwahara(a,r=4,it=1):
    for _ in range(it):
        f=a.astype(np.float32);g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32);k=(r+1,r+1);ms=[];vs=[]
        m=cv2.blur(f,k);mg=cv2.blur(g,k);v=cv2.blur(g*g,k)-mg*mg;h=(r+1)//2
        for dx,dy in((-h,-h),(h,-h),(-h,h),(h,h)):
            M=np.float32([[1,0,dx],[0,1,dy]]);ms.append(cv2.warpAffine(m,M,(a.shape[1],a.shape[0]),borderMode=1));vs.append(cv2.warpAffine(v,M,(a.shape[1],a.shape[0]),borderMode=1))
        b=np.argmin(np.stack(vs),0);o=np.zeros_like(f)
        for i in range(4):o[b==i]=ms[i][b==i]
        a=np.clip(o,0,255).astype(np.uint8)
    return a
def sat(a,s=1.3,c=1.12):
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32);h[...,1]=np.clip(h[...,1]*s,0,255);b=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32);return np.clip((b-118)*c+118,0,255).astype(np.uint8)
def paint(f,size=512,r=7,it=2,s=1.35,c=1.15,flat=.35):
    a=cv2.imread(f,-1);al=a[...,3] if a.ndim==3 and a.shape[2]==4 else None;a=a[...,:3];a=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA);lo=cv2.GaussianBlur(a,(0,0),40);a=cv2.addWeighted(a,1-flat,lo,flat,0)
    a=sat(kuwahara(a,r,it),s,c);return cv2.resize(a,(size,size),interpolation=cv2.INTER_AREA)
