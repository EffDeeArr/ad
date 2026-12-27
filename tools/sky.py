# the original's painted skies (glr.js animeSky / noirSky) as sky boxes: day (desert), cel (green hills), dusk, ruin, alien, noir
import numpy as np,glob,re,sys
from PIL import Image
O='/home/claude/q3/pk2/'
f1=np.float64
def V(*c):return np.array(c,f1)
def h3(p):p=p*.3183099+.1;p=p-np.floor(p);p=p*17.;x,y,z=p[...,0],p[...,1],p[...,2];q=x*y*z*(x+y+z);return q-np.floor(q)
def vn(x):
    i=np.floor(x);f=x-i;f=f*f*(3-2*f);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+h3(i+V(a,b,c))*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r
def cl(p):return vn(p)*.6+vn(p*2.1+5.3)*.28+vn(p*4.3+1.7)*.12
st=lambda *a:np.stack(np.broadcast_arrays(*a),-1)
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t):t=np.asarray(t)[...,None];return a*(1-t)+b*t
def cum(a,v,base,hg):tt=(v-base)/hg;n=cl(st(np.cos(a)*3.2,np.sin(a)*3.2,v*5.5));gap=vn(st(np.cos(a)*2.3,np.sin(a)*2.3,base*3));return np.where(tt<0,-9,n+.42-tt*.62+(gap-.5)*.8)
def hill(a,f,sd):q=st(np.cos(a),np.sin(a),a*0);return vn(q*f+V(sd,sd*.7,1.3))*.6+vn(q*f*2.7+V(sd*1.9,3.,sd))*.28+vn(q*f*7.+V(1.,sd,5.))*.12
W=lambda m,x,c:np.where(m[...,None],x,c)
def noir(a,v):
    c=mix(V(.20,.20,.21),V(.015,.015,.02),ss(-.02,.55,v));q=st(np.cos(a)*1.8,np.sin(a)*1.8,v*3.5);n=cl(q*1.4+V(1.3,2.,0.));c=mix(c,V(.17,.17,.18)*(.55+.8*ss(.5,.05,v))[...,None],ss(.42,.72,n)*ss(0,.2,v)*.9)
    da=np.arctan2(np.sin(a-.9),np.cos(a-.9))*.55;dv=v-.38;mr=np.hypot(da,dv);c=W(mr<.05,V(.88,.88,.84)*(.82+.18*vn(st(da*70,dv*70,3.)))[...,None],c+(np.exp(-(mr-.05)*16)*.22*.6)[...,None]);c=mix(c,V(.1,.1,.11),ss(.6,.82,cl(q*2.2+V(5.,1.,2.)))*.75*ss(.1,.35,v));c=c+V(.24,.22,.21)*(np.exp(-np.maximum(v,0)*12)*.7)[...,None]
    fr=lambda x:x-np.floor(x);b=np.floor(a*9.5);hb=h3(st(b,1.,7.));hh=.015+.11*hb*hb;tw=np.where(hb>.78,.04*(1-abs(fr(a*9.5)-.5)*2),0);b2=np.floor(a*23+.5);hh2=.01+.05*h3(st(b2,3.,9.));F=fr(a*9.5);sk=np.maximum(hh+tw*(F>=.35)*(F<=.65),hh2)
    wx=fr(a*260);wy=fr(v*140);c=W(v<sk,V(.035,.035,.04),c);c=W((v<sk-.004)&(wx>.25)&(wx<.7)&(wy>.3)&(wy<.75)&(h3(st(np.floor(a*260),np.floor(v*140),2.))>.84),V(.55,.52,.44),c);c=W((hb>.78)&(abs(F-.5)<.025)&(abs(v-(hh+.043))<.004),V(1.,.08,.06),c);return c
def sky(a,v,m):
    if m==6:return noir(a,v)
    des=m>2;ash=m==4;aln=m==5;day=m in(1,3)
    top=V(.055,.17,.62) if day else V(.10,.07,.30);mid=V(.13,.36,.86) if day else V(.42,.20,.50);hor=V(.98,.86,.62) if des else V(.50,.74,.97) if day else V(1.,.62,.42)
    if ash:top=V(.16,.08,.07);mid=V(.42,.18,.12);hor=V(.78,.42,.24)
    if aln:top=V(.06,.05,.2);mid=V(.55,.30,.62);hor=V(1.,.62,.62)
    c=W(v>.22,mix(mid,top,ss(.22,.75,v)),mix(hor,mid,ss(-.02,.22,v)))
    q=st(np.cos(a)*1.7,np.sin(a)*1.7,a*0);lay=(v>.5)*1.;base=.15+.08*vn(q*1.3+V(3.1,1.2,.5))+lay*.42;hg=.17+.2*vn(q*1.9+V(7.3,2.,1.)+(lay*5)[...,None])
    if not aln:
        A=a+lay*2.1;S=cum(A,v,base,hg);tt=(v-base)/hg;cw=V(1.,.97,.96) if day else V(1.,.86,.76);cm=V(.99,.83,.90) if day else V(.95,.60,.62);cs=V(.62,.72,.97) if day else V(.50,.30,.52)
        cc=np.broadcast_to(cm,c.shape);cc=W((cum(A,v+.02,base,hg)<.55)|(cum(A,v+.042,base,hg)<.5),cw,cc);cc=W(tt<.31,(cs+cm)/2,cc);cc=W(tt<.26,cs,cc);cc=W((S<.6)&(tt>.3),cw,cc);fade=ss(1.5,.95,v);c=np.where((S>.55)[...,None],mix(c,cc,fade),c)
    else:
        s=h3(st(np.floor(a*180),np.floor(v*90),7.));c=W((s>.985)&(v>.12)&(v<2.5),c*.2+V(.9,.95,1.)*.8,c)
        au=ss(.18,.32,v)*ss(.75,.45,v)*(.5+.5*np.sin(a*9+vn(st(np.cos(a)*4,np.sin(a)*4,v*3))*6))*ss(.45,.7,vn(st(np.cos(a)*2,np.sin(a)*2,v*6)));c=mix(c,V(.2,.9,.8),au*.45);c=c+V(.9,.3,.8)*(au*ss(.6,.8,vn(st(np.cos(a)*3,np.sin(a)*3,v*5+7)))*.35)[...,None]
        sg=np.arctan2(np.sin(a+.6),np.cos(a+.6));c=c+V(1.,.55,.4)*(np.exp(-(sg*sg*6+(v-.05)**2*40))*.35)[...,None]
        da=np.arctan2(np.sin(a-1.1),np.cos(a-1.1))*.55;dv=v-.36;pr=np.hypot(da,dv);sh=np.clip(.55+(da*-1.6+dv*2.2),0,1);bd=np.sin(dv*70+np.sin(da*12)*1.5);pc=mix(V(.82,.56,.78),V(.32,.55,.78),ss(-.6,.6,dv/.17+.15*bd))*(.35+.75*sh)[...,None];c=W(pr<.17,pc,c+V(.5,.3,.7)*(np.exp(-(pr-.17)*30)*.18)[...,None])
        ry=dv*3.2-da*.7;rr=np.hypot(da,ry);c=np.where(((rr>.2)&(rr<.3)&(abs(dv+da*.22)<.03)&~((pr<.17)&(dv+da*.22>0)))[...,None],c*.25+V(.9,.82,.7)*.75,c)
        mv=np.hypot(np.arctan2(np.sin(a+2.3),np.cos(a+2.3))*.55,v-.58);c=W(mv<.035,V(.85,.86,.93),c);m2=np.hypot(np.arctan2(np.sin(a-2.8),np.cos(a-2.8))*.55,v-.44);c=W(m2<.018,V(.75,.9,1.),c)
        iq=hill(a,1.9,5.3);ic=.06+.05*vn(st(np.cos(a)*3,np.sin(a)*3,1.));it=ic+.018;w=ss(.56,.62,iq);bot=ic-.05*w;isl=(iq>.56)&(v<it)&(v>bot)&(v>ic-.05*w*np.clip((it-v)/.07,0,1));ic_=W(v>it-.004,V(.72,.62,.92),mix(V(.44,.35,.6),V(.58,.45,.7),np.clip((v-bot)/.07,0,1)));c=W(isl,ic_,c)
        sp=a*14-np.floor(a*14);s2=vn(st(np.cos(a)*9,np.sin(a)*9,4.))>.5;tp=(iq>.56)&s2&(v>=it)&(v<it+.06*w*(1-abs(sp-.5)*2)**2);c=W(tp,W(abs(sp-.5)<.08,V(.25,.95,.92),np.broadcast_to(V(.93,.9,.98),c.shape)),c)
        lo=ss(.035,0,v)*.9;c=np.where((v<.035)[...,None],mix(c,mix(V(1.,.82,.86),V(.95,.9,1.),vn(st(np.cos(a)*6,np.sin(a)*6,v*30))),lo),c);return c
    if des:
        q2=hill(a,1.6,2.9);h=np.where(q2>.52,.02+.11*ss(.52,.56,q2),.012+.01*q2);m1=V(.30,.16,.12) if ash else V(.80,.50,.40);m2=V(.52,.28,.18) if ash else V(.94,.66,.46);c=W(v<h,W(v>h-.006,m2,np.broadcast_to(m1*.65+V(.86,.72,.62)*.35,c.shape)),c)
        q1=hill(a+1.3,2.4,8.3);h=np.where(q1>.58,.008+.06*ss(.58,.61,q1),.004);x,y=(V(.46,.24,.16),V(.22,.12,.1)) if ash else (V(.86,.48,.30),V(.66,.32,.22));return W(v<h,W(v>h-.007,x,np.broadcast_to(y,c.shape)),c)
    h=.012+.075*hill(a,2.2,4.7);x=V(.36,.60,.66) if day else V(.36,.22,.46);c=W(v<h,W(v>h-.007,x*.86+.14,np.broadcast_to(x,c.shape)),c)
    h=.004+.05*hill(a+1.3,3.4,9.1);x,y=(V(.17,.50,.36),V(.27,.63,.40)) if day else (V(.20,.13,.34),V(.30,.18,.42));return W(v<h,W(v>h-.009,y,np.broadcast_to(x,c.shape)),c)
TW=np.asarray(Image.open('/home/claude/q3/exp3/skyt.png')).astype(f1)/255
def towers(c,a,v):
    r=127.5-v/.4*128;u=(a/(2*np.pi)%1)*1024-.5;i=np.floor(u).astype(int);f=u-i;j=np.clip(np.floor(r).astype(int),0,127);g=np.clip(r-j,0,1);j2=np.minimum(j+1,127);T=lambda y,x:TW[y,x%1024]
    s=(T(j,i)*(1-f)[...,None]+T(j,i+1)*f[...,None])*(1-g)[...,None]+(T(j2,i)*(1-f)[...,None]+T(j2,i+1)*f[...,None])*g[...,None]
    return np.where(((s[...,3]>.5)&(r>=0)&(r<128)&(v>=0))[...,None],s[...,:3]/np.maximum(s[...,3:],.01),c)
K={'coli':1,'day':3,'cel':1,'dusk':2,'ruin':4,'alien':5,'noir':6};n=1024
def main():
    g=(np.arange(n*2)+.5)/(n*2)*2-1;a,b=np.meshgrid(g,g);o=np.ones_like(a);dirs={'rt':(o,-a,-b),'bk':(a,o,-b),'lf':(-o,a,-b),'ft':(-a,-o,-b),'up':(b,-a,o),'dn':(-b,-a,-o)}
    txt=open(O+'scripts/arberia_world.shader').read()
    for d,m in K.items():
        for s,(x,y,z) in dirs.items():
            R=[]
            for q in range(0,n*2,256):
                x_,y_,z_=x[q:q+256],y[q:q+256],z[q:q+256];r=np.hypot(x_,y_);v=np.where(z_<0,-.01,np.minimum(6,z_/np.maximum(r,1e-6)));A_=np.arctan2(-y_,x_);c=sky(A_,v,m);R.append((np.clip(towers(c,A_,v) if d=='coli' else c,0,1)*255).astype(np.uint8))
            c=np.concatenate(R)/255.;im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).resize((n,n),Image.LANCZOS);im.save(O+f'env/{d}_{s}.jpg',quality=90)
        if 'textures/a/sky_'+d+'\n' not in txt:txt+=f"\ntextures/a/sky_{d}\n{{\n\tsurfaceparm sky\n\tskyparms env/{d} 512 -\n}}\n"
        print(d)
    open(O+'scripts/arberia_world.shader','w').write(txt)
def patch():
    for f in glob.glob(O+'maps/*.bsp'):
        b=os.path.basename(f);t='dusk' if '_rail_' in b and not re.search(r'_[24]\d\.',b) else 'coli' if re.match(r'a_(s5|s10)_',b) else 'cel' if re.match(r'a_(br|s20|ctf)_',b) else None
        if not t:continue
        s=open(f,'rb').read();ks=[k_.ljust(64,b'\0') for k_ in(b'textures/a/sky_day',b'textures/a/sky_cel')];q=('textures/a/sky_'+t).encode().ljust(64,b'\0')
        s0=s
        for k in ks:s=s.replace(k,q)
        if s!=s0:open(f,'wb').write(s);print('patched',b,t)
import os
if __name__=='__main__':main();patch()
