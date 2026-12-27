# the workbench on the Create a Gun card: small voxel model, drawn blocky with an ink edge like the weapon pictures
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
B=[]
def b(x0,y0,z0,x1,y1,z1,c):B.append((x0,y0,z0,x1,y1,z1,c))
W=(150,96,52);D=(112,68,38);L=(176,120,68);M=(92,98,118);S=(150,158,178);K=(44,46,62);R=(196,58,52);G=(226,170,52)
for x in(1,35):
    for y in(1,13):b(x,y,0,x+3,y+3,15,D)
b(2,2,4,37,15,5.5,D)                       # low shelf
b(4,4,5.5,13,12,10,R);b(7,7,10,10,9,11,K)    # toolbox
b(4,3.6,8.6,13,4,9.2,G)
b(22,5,5.5,32,13,9,(96,110,74));b(22,4.8,7,32,5,7.6,G) # ammo box
b(0,0,15,39,17,18,W);b(0,-.2,15.2,39,0,16.2,L)
b(14,-.3,15.6,22,0,17.4,D);b(17,-.8,16.2,19,-.3,16.8,G) # drawer
b(0,16,18,39,17.2,31,D);b(1,15.7,19,38,16,30,(130,80,44)) # peg board
b(5,14.8,21,6.4,15.7,28,G);b(3.4,14.6,26.5,8,15.7,29,S) # hammer
b(12,14.8,20.5,13.2,15.7,28,S);b(11.2,14.8,27,14,15.7,29.4,S);b(12,14.6,28.4,13.2,15.8,29.6,(130,80,44)) # spanner
b(18,14.8,20.5,20,15.7,24,R);b(18.6,14.8,24,19.4,15.7,29,S) # screwdriver
b(24,14.8,25.4,35,15.7,27.4,S);b(24,14.8,22,27,15.7,27.6,D)  # saw
b(1.5,2,18,8,9,19.5,K);b(3,3,19.5,6.5,5,24,M);b(3,6.5,19.5,6.5,8.5,24,M);b(4,1,21,5.4,3,22.2,S);b(4.3,.4,19.8,5.1,1,23.4,K) # vice
b(14,5,18,33,8,20.4,M);b(14,5.6,20.4,26,7.4,21.2,K);b(28,4.8,18,34,8.2,20,(176,110,56));b(10,5.8,18.7,14,7.2,20,K) # a gun being put together
b(12,1.6,18,15,3.4,18.9,G);b(17,1.4,18,18.2,2.6,19.6,G);b(19.4,1.8,18,20.6,3,19.6,G);b(24,1.4,18,29,3,18.8,S)
Wd,Hd=120,60;q=3.0/1.0
a=np.radians(-27);p=np.radians(24);ca,sa,cp,sp=np.cos(a),np.sin(a),np.cos(p),np.sin(p)
def T(P):
    P=P-np.array([19.5,8,14]);x=P[...,0]*ca-P[...,1]*sa;y=P[...,0]*sa+P[...,1]*ca;z=P[...,2]
    return x,-(z*cp+y*sp),y*cp-z*sp
s=1.18;Z=np.full((Hd,Wd),1e9);C=np.zeros((Hd,Wd,3));I=np.zeros((Hd,Wd),int)
for n,(x0,y0,z0,x1,y1,z1,c) in enumerate(B):
    for ax,sh in((2,1.12),(1,.92),(0,.7)):
        N=np.mgrid[0:1:90j,0:1:90j];v=np.zeros((90,90,3));lo=[x0,y0,z0];hi=[x1,y1,z1];o=[i for i in range(3) if i!=ax]
        for j,i in enumerate(o):v[...,i]=lo[i]+(hi[i]-lo[i])*N[j]
        # visible faces: top, front (y low), and the side the camera sees
        v[...,ax]=hi[2] if ax==2 else lo[1] if ax==1 else (hi[0] if sa>0 else lo[0])
        x,y,d=T(v);X=np.floor(Wd/2+x*s).astype(int).ravel();Y=np.floor(Hd/2+y*s).astype(int).ravel();d=d.ravel()
        k=(X>=0)&(X<Wd)&(Y>=0)&(Y<Hd)
        for X_,Y_,d_ in zip(X[k],Y[k],d[k]):
            if d_<Z[Y_,X_]:Z[Y_,X_]=d_;C[Y_,X_]=np.minimum(255,np.array(c)*sh);I[Y_,X_]=n+1
E=I.copy()
for y in range(1,Hd):
    for x in range(1,Wd):
        for dy,dx in((1,0),(0,1)):
            if I[y,x]and I[y-dy,x-dx]and I[y,x]!=I[y-dy,x-dx]and abs(Z[y,x]-Z[y-dy,x-dx])>1.2:
                t=(y,x) if Z[y,x]>Z[y-dy,x-dx] else (y-dy,x-dx);C[t]*=.55
im=np.zeros((Hd,Wd,4),np.uint8);im[...,:3]=C;im[...,3]=(I>0)*255
im=Image.fromarray(im).resize((300,150),Image.NEAREST);A=im.split()[3]
def lay(c,a):l=Image.new('RGBA',(300,150),c+(0,));l.putalpha(a);return l
def grow(a,n):
    for _ in range(n):a=a.filter(ImageFilter.MaxFilter(3)) if _%2 else a.filter(ImageFilter.GaussianBlur(.9)).point(lambda v:255 if v>40 else 0)
    return a
w=grow(A,11);sh=Image.new('L',(300,150));sh.paste(w,(5,6));o=lay((58,49,80),sh)
o.alpha_composite(lay((255,252,240),w));o.alpha_composite(lay((26,16,36),A.filter(ImageFilter.MaxFilter(5))));o.alpha_composite(im)
src=Image.open('/home/claude/q3/pk2/ui/w_1.png').convert('RGBA') # the same little stars
for r in((0,8,38,48),(270,8,298,34),(264,106,298,140)):q_=src.crop(r);o.alpha_composite(q_,r[:2])
o.save('/home/claude/q3/pk2/ui/w_bench.png')
