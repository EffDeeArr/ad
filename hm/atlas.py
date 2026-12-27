import numpy as np,hashlib,cv2
class Atlas:
    def __init__(s,w=4096,h=2048,g=6):s.w,s.h,s.g=w,h,g;s.t={};s.im=np.full((h,w,3),205,np.uint8)
    def key(s,t):return hashlib.md5(t.tobytes()+str(t.shape).encode()).hexdigest()
    def add(s,t):
        k=s.key(t)
        if k not in s.t:s.t[k]=[t,None]
        return k
    def pack(s):
        g=s.g;x=y=r=0
        for k in sorted(s.t,key=lambda k:(-s.t[k][0].shape[0],-s.t[k][0].shape[1],k)):
            t=s.t[k][0];h,w=t.shape[:2]
            if x+w+2*g>s.w:x=0;y+=r;r=0
            assert y+h+2*g<=s.h,'atlas full';s.im[y:y+h+2*g,x:x+w+2*g]=cv2.copyMakeBorder(t,g,g,g,g,cv2.BORDER_REPLICATE);s.t[k][1]=(x+g,y+g,w,h);x+=w+2*g;r=max(r,h+2*g)
        return y+r
    def uv(s,k,U):x,y,w,h=s.t[k][1];U=np.clip(U,0,1);return np.stack([(x+.5+U[:,0]*(w-1))/s.w,(y+.5+U[:,1]*(h-1))/s.h],1)
