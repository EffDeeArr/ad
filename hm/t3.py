from sty import *;import pv,sys
from t1 import find,cat
import bpy
def build(v,k,skin,outfits,ox,fem,ratio=.4,brow='eyebrow009'):
    H0=heads(v);dele=set();o_=np.array([ox,0,0]);y0=None;out=[]
    for kk,i in outfits:
        c=find(kk,i);p=pack(c['file'].split('/')[1][:-5]);q,_=warp(fit(p,v),pweights(p),H0,k);n='/tmp/tx_%s.png'%i
        if not os.path.exists(n):cv2.imwrite(n,paint(TX+c['material']['diffuse']))
        o=pv.mesh(i,q+o_,p['F'],p['uvs'],p['FT'],pv.mat(i+str(ox),n,rough=.9));out.append((o,.55));dele|=set(p['deleteVerts'].tolist())
    b,_=warp(v,BW,H0,k);e=pack(os.path.basename(cat['eyeMesh'])[:-5])
    F=[BF[i] for i in BODY if not all(x in dele for x in BF[i])];FT=[BFT[i] for i in BODY if not all(x in dele for x in BF[i])]
    n='/tmp/tx_%s.png'%skin;cv2.imwrite(n,paint(TX+'skin_%s.jpg'%skin,1024,5,2,1.45,1.25,.1))
    out.append((pv.mesh('body',b+o_,F,BT,FT,pv.mat('skin'+str(ox),n,rough=.8)),ratio))
    cv2.imwrite('/tmp/eye.png',paint(TX+'eyes_blue.png',256,3,1,1.5,1.3,0));pv.mesh('eye',warp(fit(e,v),pweights(e),H0,k)[0]+o_,e['F'],e['uvs'],e['FT'],pv.mat('eye','/tmp/eye.png',rough=.3))
    for o,r in out:m=o.modifiers.new('d','DECIMATE');m.ratio=r;m.use_symmetry=False
if __name__=='__main__':
    pv.clear()
    m=shape(1,.15,1,.55,.5,.7,extra={'head/head-square':.6,'chin/chin-width-incr':.8,'chin/chin-prominent-incr':.5,'head/head-fat-decr':.5} if os.path.exists(D+'targets/chin/chin-width-incr.target') else {'head/head-square':.6})
    f=shape(0,0,.7,.45,.5,.8)
    build(m,KM,'middleage_caucasian_male',[('outfits','male_casualsuit05'),('shoes','shoes02')],-11,0)
    build(f,KF,'young_caucasian_female',[('outfits','female_sportsuit01'),('shoes','shoes02')],0,1)
    m2=shape(1,.4,.9,.65,.5,.7,(0,1,0));build(m2,KM,'middleage_african_male',[('outfits','male_worksuit01'),('shoes','shoes02')],12,0)
    pv.shot('/tmp/p1.jpg',1400,900,c=(0,0,.0),span=3.6,yaw=20,spp=16);pv.shot('/tmp/p2.jpg',900,700,c=(-1.1,0,.75),span=.8,yaw=25,spp=16)
