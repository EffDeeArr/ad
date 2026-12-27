# the red round the edge of the screen under 50 HP, and noir's soft corners, drawn as the original draws them
import cairocffi as C,math
W,H,K=355.5,200,5;S=C.ImageSurface(C.FORMAT_ARGB32,int(W*K),H*K);c=C.Context(S);c.scale(K,K)
g=C.RadialGradient(W/2,H/2,H*.42,W/2,H/2,math.hypot(W,H)*.52);g.add_color_stop_rgba(0,150/255,0,0,0);g.add_color_stop_rgba(.6,150/255,0,0,.16);g.add_color_stop_rgba(1,120/255,0,0,.5);c.set_source(g);c.paint()
sd=7
def r():
    global sd
    a=(sd*1664525)&0xffffffff;sd=((a if a<2**31 else a-2**32)+1013904223)&0xffffffff;return sd/4294967296
c.set_line_cap(C.LINE_CAP_ROUND)
def vein(x,y,a,ln,w,d):
    al=.3+r()*.2;sub=[];pts=[(x,y)];
    for i in range(math.ceil(ln)):
        a+=(r()-.5)*.7;x+=math.cos(a)*2.2;y+=math.sin(a)*2.2;pts.append((x,y))
        if d<2 and r()<.05:sg=-.8 if r()<.5 else .8;vein(x,y,a+sg,int(ln*.45),w*.7,d+1)
    c.set_line_width(w);c.set_source_rgba(165/255,12/255,12/255,al);c.move_to(*pts[0]);[c.line_to(*p) for p in pts[1:]];c.stroke()
per=2*(W+H)
for q in range(round(per/22)):
    t=r()*per
    if t<W:x,y,a=t,0,1.5708
    elif t<W+H:x,y,a=W,t-W,3.1416
    elif t<2*W+H:x,y,a=t-W-H,H,-1.5708
    else:x,y,a=0,t-2*W-H,0
    a+=(r()-.5)*.8;vein(x,y,a,6+int(r()*11),1,0)
def save(S,n,sz):
    from PIL import Image;im=Image.frombuffer('RGBA',(S.get_width(),S.get_height()),bytes(S.get_data()),'raw','BGRa',S.get_stride(),1) if 0 else None
    import numpy as np;a=np.frombuffer(S.get_data(),np.uint8).reshape(S.get_height(),-1,4).astype(float);al=a[...,3:];rgb=np.where(al>0,a[...,2::-1]*255/np.maximum(al,1),130);Image.fromarray(np.concatenate([rgb,al],2).clip(0,255).astype(np.uint8)).resize(sz,Image.LANCZOS).save(n)
save(S,'pk2/ui/hurtedge.png',(1024,512))
S=C.ImageSurface(C.FORMAT_ARGB32,512,512);c=C.Context(S);g=C.RadialGradient(256,256,0,256,256,256*2**.5);g.add_color_stop_rgba(.58,190/255,16/255,24/255,0);g.add_color_stop_rgba(1,190/255,16/255,24/255,.5);c.set_source(g);c.paint();save(S,'pk2/ui/hurtnoir.png',(256,256))
