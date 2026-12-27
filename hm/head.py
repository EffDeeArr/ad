# original anime heads, 90s cel style: head shape, painted face, clumped hair. head space: x front, y left, z up, chin 0 to crown 1
import numpy as np,cv2,math
import cairocffi as C
TH=np.radians([0,5,11,18,26,36,48,62,78,95,115,140,165,180]);TH=np.r_[TH,(2*np.pi-TH[1:-1])[::-1],2*np.pi]
KEY=dict(z=[-.012,.0,.05,.13,.21,.30,.40,.50,.58,.70,.80,.89,.96,1.0],
 w=[.05,.088,.150,.238,.292,.322,.338,.345,.350,.352,.334,.270,.165,.0],
 f=[.27,.345,.392,.392,.380,.370,.362,.348,.366,.368,.335,.262,.150,.0],
 b=[.04,.05,.12,.235,.315,.365,.42,.465,.485,.490,.465,.375,.235,.0])
def smooth(x,xs,ys):
    from scipy.interpolate import PchipInterpolator as Q
    return Q(xs,ys)(x)
def head(fem=0,jaw=0.,chin=0.,cheek=0.,nose=1.,ear=1.,wide=0.,eyz=.47):
    """jaw wider +, chin longer +, cheek fuller +"""
    z=np.array([-.012,0,.03,.07,.12,.165,.21,.255,.29,.325,.37,.42,.47,.52,.57,.63,.70,.77,.84,.90,.95,.985,1.0]);k=KEY;zz=np.array(k['z']);w=smooth(z,zz,k['w']);f=smooth(z,zz,k['f']);b=smooth(z,zz,k['b'])
    g=np.exp(-((z-.13)/.11)**2);w=w*(1+(.30*jaw-.14*fem)*g)+cheek*.03*np.exp(-((z-.33)/.09)**2);w[z<.03]*=1+.35*jaw;w*=1+wide*.06;f=f-.012*fem*np.exp(-((z-.05)/.06)**2)
    V=[];UV=[];n=len(TH)
    for i,zz_ in enumerate(z):
        for t in TH:
            c,s=math.cos(t),math.sin(t);e=.80 if c>0 else 1.0;ex=(abs(c)**(.72 if .02<zz_<.8 else .9))*(f[i] if c>0 else -b[i]);y=np.sign(s)*abs(s)**(.95 if c>0 else .9)*w[i];x=ex
            if c>0:
                a=max(0,1-abs(zz_-.325)/.10) if zz_<.325 else max(0,1-(zz_-.325)/.21);x+=nose*(.082-.022*fem)*a**1.25*math.exp(-(y/.030)**2)
                x-=.020*math.exp(-((zz_-eyz)/.055)**2-((abs(y)-.15)/.07)**2);x+=.010*math.exp(-((zz_-.57)/.035)**2-((abs(y)-.14)/.12)**2)*(1-.6*fem)
                x+=.008*math.exp(-((zz_-.205)/.018)**2-(y/.06)**2)
            zo=zz_-chin*.05*max(0,1-zz_/.3)
            V.append((x,y,zo));a=t if t<=np.pi else t-2*np.pi;
            if t==2*np.pi:a=0
            UV.append((.5+(t/(2*np.pi) if t<=np.pi+1e-6 else t/(2*np.pi)-1),1-(.12+.88*(zz_+.012)/1.012)))
    V=np.array(V);UV=np.array(UV);F=[]
    # seam at the back
    m=len(TH)
    for i in range(len(z)-1):
        for j in range(m-1):
            a,b_,c,d=i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j
            F+= [(a,b_,c),(a,c,d)]
    F=np.array(F)
    # split the back seam's texture coordinates
    extra={}
    V=list(map(tuple,V));UV=list(map(tuple,UV))
    G=[]
    for t in F:
        u=[UV[q][0] for q in t]
        if max(u)-min(u)>.5:
            t=list(t)
            for q in range(3):
                if UV[t[q]][0]>.5:
                    if t[q] not in extra:extra[t[q]]=len(V);V.append(V[t[q]]);UV.append((UV[t[q]][0]-1,UV[t[q]][1]))
                    t[q]=extra[t[q]]
        G.append(tuple(t))
    # bottom cap
    cb=len(V);V.append((.1,0,-.012));UV.append((.02,.985))
    for j in range(m-1):G.append((cb,j+1,j))
    if ear:
        for s in(1,-1):
            o=len(V);R=8;c0=np.array([-.035,s*(.335+wide*.02),.445]);sz=(.062,.105)
            for q in range(R):
                a=q*2*np.pi/R;ex=math.cos(a)*sz[0]*(1.1 if math.sin(a)>0 else .7);ez=math.sin(a)*sz[1]
                V.append(tuple(c0+[ex-.012,s*(.005 if ex>0 else .050),ez]));UV.append((.10+.045*math.cos(a),.945-.045*math.sin(a)))
            V.append(tuple(c0+[-.004,s*.026,0]));UV.append((.10,.945))
            for q in range(R):V.append(tuple(np.array(V[o+q])*[1,1,1]+[ -.01,-s*.04,0]));UV.append((.02,.985))
            for q in range(R):
                r=(q+1)%R;t1=(o+R,o+q,o+r);t2=[(o+q,o+R+1+q,o+R+1+r),(o+q,o+R+1+r,o+r)]
                for t in [t1]+t2:G.append(t if s<0 else (t[0],t[2],t[1]))
    V=np.array(V,float);G=np.array(G);
    return dict(V=V,F=G,UV=np.array(UV))
def curve(c,P,closed=False):
    P=np.array(P,float);n=len(P);c.move_to(*P[0])
    for i in range(n-1 if not closed else n):
        p0=P[(i-1)%n] if closed or i>0 else P[0];p1=P[i%n];p2=P[(i+1)%n];p3=P[(i+2)%n] if closed or i+2<n else P[-1];c.curve_to(*(p1+(p2-p0)/6),*(p2-(p3-p1)/6),*p2)
def col(c,h,a=1):
    if isinstance(h,str):h=h.lstrip('#');h=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    c.set_source_rgba(*h,a)
INK='#1a1020'
def mixc(h,k,t=(.42,.16,.30)):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)];return [a*(1-k)+a*b*k*1.15 for a,b in zip(v,t)]
def face(skin='#e8b48c',eye='#3f7ab0',brow='#3a2417',fem=0,mood=0,eyz=.47,size=512,brw=1.,lid=0.,lash=1.,stub=0,scar=0,paint=None,age=0,mouth=0,lips=None,blush=0,eys=1.,eyw=1.,patch=0,shadow=1,only=None):
    """drawn as a flat front view, then wrapped on. y left is +x on the canvas for the viewer's right"""
    N=1400;S=C.ImageSurface(C.FORMAT_ARGB32,N,N);c=C.Context(S);c.translate(N/2,N);c.scale(N,-N);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND);LA=['skin']
    def on(n):LA[0]=n
    def ok():return only is None or LA[0]==only
    if ok():col(c,skin);c.paint()
    sh=mixc(skin,.42)
    def poly(P,h,a=1):
        if not ok():return
        curve(c,P,True);col(c,h,a);c.fill()
    def line(P,w,h=INK,a=1):
        if not ok():return
        curve(c,P);col(c,h,a);c.set_line_width(w);c.stroke()
    def brush(P,w,h=INK,t0=.15,t1=.15):# ink stroke: thin, thick, thin
        if not ok():return
        P=np.array(P,float);from scipy.interpolate import CubicSpline as Q;t=np.linspace(0,1,len(P));q=Q(t,P)(np.linspace(0,1,40));d=np.gradient(q,axis=0);n=np.stack([-d[:,1],d[:,0]],1)/np.linalg.norm(d,axis=1)[:,None];u=np.linspace(0,1,40);r=w/2*np.minimum(1,np.minimum(t0+(1-t0)*u/.45,t1+(1-t1)*(1-u)/.35))[:,None];O=np.r_[q+n*r,(q-n*r)[::-1]];c.move_to(*O[0]);[c.line_to(*o) for o in O[1:]];c.close_path();col(c,h);c.fill()
    if shadow:# hard cel shadows that never move: under the brow, beside the nose, under the lip
        for s in(1,-1):poly([(s*.045,.575),(s*.13,.60),(s*.245,.585),(s*.255,eyz+.03),(s*.15,eyz+.055),(s*.06,eyz+.02)],sh,.55 if not fem else .30)
        poly([(.004,.44),(.034,.345),(.030,.312),(-.004,.300),(.002,.34)],sh);poly([(-.05,.150),(0,.140),(.05,.150),(.03,.165),(-.03,.165)],sh,.8)
    on('beard')
    if stub:
        for s in(1,-1):poly([(0,.0),(s*.10,.0),(s*.22,.07),(s*.30,.22),(s*.335,.42),(s*.29,.36),(s*.20,.225),(s*.10,.27),(0,.262)],brow,.20 if stub==1 else .0)
        if stub==2:
            for s in(1,-1):poly([(0,-.02),(s*.12,-.02),(s*.25,.07),(s*.33,.24),(s*.345,.46),(s*.30,.40),(s*.235,.20),(s*.12,.165),(s*.105,.262),(s*.04,.285),(0,.272)],brow);
            poly([(-.075,.205),(0,.232),(.075,.205),(0,.17)],skin)
        if stub==3:poly([(-.055,.02),(.055,.02),(.048,.15),(-.048,.15)],brow);[poly([(0,.282),(s*.09,.262),(s*.115,.20),(s*.075,.24),(0,.252)],brow) for s in(1,-1)]
        if stub==4:[poly([(0,.290),(s*.10,.268),(s*.150,.205),(s*.085,.235),(0,.248)],brow) for s in(1,-1)]
    on('extra')
    if blush:
        for s in(1,-1):poly([(s*.12,.375),(s*.18,.40),(s*.255,.385),(s*.20,.35)],'#e0605a',.35);[line([(s*(.15+i*.03),.36),(s*(.165+i*.03),.392)],.0045,'#a03838',.7) for i in range(3)]
    if paint=='clown':
        for s in(1,-1):poly([(s*.07,.44),(s*.15,.68),(s*.23,.44),(s*.15,.27)],'#2f5fae' if s>0 else '#c23a3a')
        poly([(-.17,.235),(0,.255),(.17,.235),(.13,.17),(0,.135),(-.13,.17)],'#c8242e')
    if paint=='skull':
        for s in(1,-1):poly([(s*.045,.44),(s*.09,.58),(s*.22,.58),(s*.26,.46),(s*.18,.38)],'#1d1826')
        poly([(0,.40),(.03,.31),(-.03,.31)],'#1d1826');[line([(x,.245),(x,.17)],.008) for x in np.linspace(-.13,.13,8)]
    if paint=='stripe':poly([(-.36,.46),(0,.44),(.36,.46),(.36,.36),(0,.345),(-.36,.36)],'#b03030',.9)
    if paint=='tears':[poly([(s*.12,.43),(s*.17,.43),(s*.155,.15),(s*.135,.15)],'#1d1826') for s in(1,-1)]
    on('ink');ew=(.108 if fem else .104)*eyw;eh=(.076 if fem else .052)*eys
    for s in(1,-1):
        if patch and s==1 and only is None:
            poly([(.05,.55),(.15,.575),(.26,.54),(.24,.42),(.15,.37),(.07,.42)],'#17131c');line([(.05,.55),(-.36,.73)],.022,'#17131c');line([(.25,.52),(.36,.56)],.022,'#17131c');continue
        cx,cz=s*.158,eyz;tl=.012+.012*(mood>0);i=lambda x,z:(cx+s*x*ew,cz+z*eh+s*0)
        top=[i(-1,-.12-.25*max(mood,0)),i(-.55,.62-.45*lid-.2*max(mood,0)),i(.1,1.0-.6*lid),i(.72,.80-.35*lid),i(1.08,.12)];bot=[i(.86,-.52),i(.3,-.92),i(-.4,-.82),i(-.85,-.45)]
        c.save();curve(c,top+bot,True);c.clip();on('white');col(c,'#f6f1ea');(c.paint() if ok() else None);ix,iz=cx-s*.004,cz+.004;rx=.047+.008*fem;rz=.062+.022*fem
        on('iris');c.save();c.translate(ix,iz);c.scale(rx,rz);c.arc(0,0,1,0,7);c.restore();col(c,eye);(c.fill() if ok() else c.new_path())
        c.save();c.translate(ix,iz);c.scale(rx,rz);c.arc(0,0,1,0,7);c.restore();c.save();c.clip();poly([(ix-.1,iz+.008),(ix,iz-.008),(ix+.1,iz+.008),(ix+.1,iz+.12),(ix-.1,iz+.12)],mixc(eye if eye[0]=='#' else '#888888',.75,(.35,.3,.45)));c.restore();on('ink')
        c.save();c.translate(ix,iz);c.scale(rx,rz);c.arc(0,0,1,0,7);c.restore();col(c,INK);c.set_line_width(.010);(c.stroke() if ok() else c.new_path());c.save();c.translate(ix,iz+.002);c.scale(rx*.42,rz*.46);c.arc(0,0,1,0,7);c.restore();col(c,INK);(c.fill() if ok() else c.new_path())
        c.save();c.translate(ix-.018,iz+rz*.42);c.scale(.017,.021);c.arc(0,0,1,0,7);c.restore();col(c,'#ffffff');(c.fill() if ok() else c.new_path());c.save();c.translate(ix+.018,iz-rz*.45);c.scale(.008,.010);c.arc(0,0,1,0,7);c.restore();col(c,'#ffffff');(c.fill() if ok() else c.new_path())
        curve(c,[(p[0],p[1]-.016) for p in top]+[(p[0],p[1]+.05) for p in top[::-1]],True);col(c,(.25,.18,.35),.35);(c.fill() if ok() else c.new_path());c.restore()
        brush(top+([i(1.42,.30),] if fem and lash else [i(1.22,-.10)]),.034 if fem else .026,INK,.25,.10)
        if fem and lash:brush([i(.85,.62),i(1.35,.85)],.014,INK,.9,.05)
        brush(bot[:3],.010,INK,.6,.1);brush([i(-.6,1.25-.4*lid),i(.15,1.62-.6*lid),i(.95,1.22-.4*lid)],.007,mixc(skin,.95),.2,.2)
        b=.585+(.012 if fem else 0);m=.030*mood;on('brow');brush([(cx-s*.105,b-.012-m),(cx-s*.01,b+.024-m*.2),(cx+s*.125,b+.002+m*.6)],(.019 if fem else .036)*brw,brow,.75,.08);on('ink')
        if age:brush([i(-.8,-1.35),i(.0,-1.75),i(.7,-1.5)],.007,mixc(skin,.95),.1,.1);brush([(s*.055,.305),(s*.085,.265),(s*.10,.215)],.008,mixc(skin,.95),.2,.1)
    brush([(.034,.335),(.030,.310),(.004,.300),(-.012,.303)],.010,INK,.2,.1);brush([(-.026,.313),(-.020,.303)],.008,INK,.5,.3)
    if lips and paint!='clown':poly([(-.062,.208),(-.018,.224),(0,.218),(.018,.224),(.062,.208),(.022,.180),(-.022,.180)],lips)
    mw=.062 if fem else .080
    if mouth==0:brush([(-mw,.208),(-.02,.203),(.02,.203),(mw,.208+.004*mood)],.011,INK,.2,.2)
    elif mouth==1:brush([(-mw,.196),(0,.204),(mw+.02,.226)],.012,INK,.2,.4)# smirk
    elif mouth==2:# teeth
        poly([(-mw-.012,.222),(0,.216),(mw+.012,.222),(mw-.01,.172),(-mw+.01,.172)],'#f3ede2');c.save();line([(-mw,.196),(mw,.196)],.006);[line([(x,.217),(x,.174)],.005) for x in np.linspace(-mw*.7,mw*.7,5)];c.restore();curve(c,[(-mw-.012,.222),(0,.216),(mw+.012,.222),(mw-.01,.172),(-mw+.01,.172)],True);col(c,INK);c.set_line_width(.011);(c.stroke() if ok() else c.new_path())
    elif mouth==3:brush([(-mw,.192),(0,.210),(mw,.192)],.012,INK,.2,.2)
    if not fem or age:brush([(-.028,.166),(.028,.166)],.007,mixc(skin,.95),.2,.2)
    on('extra')
    if patch and only=='extra':poly([(.05,.55),(.15,.575),(.26,.54),(.24,.42),(.15,.37),(.07,.42)],'#17131c');line([(.05,.55),(-.36,.73)],.022,'#17131c');line([(.25,.52),(.36,.56)],.022,'#17131c')
    if scar==1:brush([(.10,.64),(.15,.50),(.17,.34)],.013,'#8f3a35',.1,.1);[brush([(.12+i*.013,.58-i*.07),(.165+i*.013,.57-i*.07)],.006,'#8f3a35',.3,.3) for i in range(3)]
    if scar==2:brush([(-.09,.345),(0,.365),(.09,.35)],.012,'#8f3a35',.1,.1)
    if scar==3:poly([(-.24,.345),(-.13,.375),(-.12,.325),(-.23,.295)],'#efe6d2');curve(c,[(-.24,.345),(-.13,.375),(-.12,.325),(-.23,.295)],True);col(c,INK);c.set_line_width(.006);(c.stroke() if ok() else c.new_path())
    S.flush();a=np.frombuffer(S.get_data(),np.uint8).reshape(N,N,4).copy()
    if only and only!='skin':al=np.maximum(a[...,3:],1);a[...,:3]=np.clip(a[...,:3].astype(np.int32)*255//al,0,255);a=a[...,[2,1,0,3]]
    else:a=a[...,:3][...,::-1].copy()
    # wrap: texel -> angle and height -> y -> canvas
    v,u=np.mgrid[0:size,0:size]+.5;t=(u/size-.5)*2*np.pi;z=((1-v/size)-.12)/.88*1.012-.012;W=smooth(np.clip(z,-.012,1),KEY['z'],KEY['w']);y=np.sign(t)*np.abs(np.sin(np.clip(t,-np.pi/2,np.pi/2)))**.95*W;mx=(N/2+y*N).astype(np.float32);my=((1-z)*N).astype(np.float32);o=cv2.remap(a,mx,my,cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if only and only!='skin':
        o[(np.abs(t)>np.pi/2*.97)|(z<-.02)]=0;return o
    base=a[5,5].copy();back=np.abs(t)>np.pi/2*.97;o[back]=np.array([int(skin.lstrip('#')[i:i+2],16) for i in(0,2,4)])
    strip=z<-.02;o[strip]=np.array([int(skin.lstrip('#')[i:i+2],16) for i in(0,2,4)])
    e=(int(.10*size),int(.945*size));cv2.ellipse(o,e,(int(.026*size),int(.030*size)),0,-60,200,tuple(int(x*255) for x in sh),-1,16);cv2.ellipse(o,e,(int(.028*size),int(.033*size)),0,-70,190,(40,22,40),2,16)
    return o
# ---------------------------------------------------------------- hair
CEN=np.array([-.055,0,.60]);RAD=np.array([.445,.368,.415])
def skull(th,ph,o=0.):# th: 0 front, + left; ph: 0 level, 90 crown
    d=np.array([math.cos(th)*math.cos(ph),math.sin(th)*math.cos(ph),math.sin(ph)]);return CEN+d*(RAD+o)
def hairline(t):# lowest height of hair at an angle from the front
    a=abs(t);return np.interp(a,[0,.45,.85,1.12,1.32,1.62,1.85,2.3,3.15],[.775,.785,.80,.68,.43,.50,.36,.19,.15])
def cap(o=.028,line=hairline,low=None):
    A=np.linspace(-np.pi,np.pi,33);V=[];UV=[];F=[];n=10
    for i in range(n):
        for a in A:
            zl=line(a) if low is None else max(line(a),low);s=np.clip((zl-CEN[2])/(RAD[2]),-.98,.98);p0=math.asin(s);p=p0+(np.pi/2-p0)*(i/(n-1))**.85;q=skull(a,p,o if i else -.02)
            if i==0:q=skull(a,p-.03,-.03)
            V.append(q);UV.append((.06+.10*((a*4)%1),.06+.80*(1-i/(n-1))*.5))
    m=len(A)
    for i in range(n-1):
        for j in range(m-1):F+=[(i*m+j,i*m+j+1,(i+1)*m+j+1),(i*m+j,(i+1)*m+j+1,(i+1)*m+j)]
    return dict(V=np.array(V),F=np.array(F),UV=np.array(UV))
def lock(root,d,L_,w,t,curl=(0,0,-1.),bend=1.,n=5,up=None,hug=1,tip=.0,o=.03,fat=.35):
    """one clump of hair"""
    p=np.array(root,float);d=np.array(d,float);d/=np.linalg.norm(d);V=[];UV=[];P=[p.copy()];D=[d.copy()]
    for i in range(n):
        d=d+np.array(curl)*bend/n;d/=np.linalg.norm(d);p=p+d*L_/n
        if hug:
            q=(p-CEN)/(RAD+o);r=np.linalg.norm(q)
            if r<1 and p[2]>.1:p=CEN+(p-CEN)/r;d=p-P[-1];d/=np.linalg.norm(d)
        P.append(p.copy());D.append(d.copy())
    for i,(p,d) in enumerate(zip(P,D)):
        s=i/n;ou=p-CEN if up is None else np.array(up,float);ou=ou-d*(ou@d);ou/=np.linalg.norm(ou)+1e-9;sd=np.cross(d,ou);k=(fat+(1-fat)*math.sin(min(1,s/.45)*np.pi/2)) if s<.45 else 1-((s-.45)/.55)**1.5*(1-tip)
        for a,b,u in((-1,-.12,0.),(-.35,.9,.33),(.42,.8,.66),(1,-.12,1.),(0,-.55,.5)):V.append(p+sd*a*w*k/2+ou*b*t*k);UV.append((.22+.76*u,.04+.92*s))
    F=[]
    for i in range(n):
        for j in range(5):a,b,c,e=i*5+j,i*5+(j+1)%5,(i+1)*5+(j+1)%5,(i+1)*5+j;F+=[(a,b,c),(a,c,e)]
    F+=[(0,2,1),(0,3,2),(0,4,3)]
    return dict(V=np.array(V),F=np.array(F),UV=np.array(UV))
def join(L):
    V=[];F=[];U=[];o=0
    for q in L:V.append(q['V']);F.append(q['F']+o);U.append(q['UV']);o+=len(q['V'])
    return dict(V=np.concatenate(V),F=np.concatenate(F),UV=np.concatenate(U))
def hair(style,seed=1):
    R=np.random.RandomState(seed);r=lambda a,b:a+(b-a)*R.rand();L=[];n3=lambda *a:np.array(a,float)
    rad=np.radians
    def ring(ths,ph,Ln,w,out,curl,bend=1.,jit=.12,t=.035,down=1.,swirl=0.,**k):
        for a in ths:
            a+=r(-jit,jit)*.4;q=skull(a,rad(ph+r(-4,4)),.02);e=n3(math.cos(a),math.sin(a),0);tn=n3(-math.sin(a),math.cos(a),0);d=e*out+n3(0,0,-1)*down+tn*(swirl+r(-jit,jit));L.append(lock(q,d,Ln*r(.88,1.12),w*r(.9,1.12),t,curl,bend,**k))
    if style=='bald':return None
    if style=='buzz':return cap(.024)
    if style=='under':# what shows below a hat
        L.append(cap(.016,low=None));L[0]['V'][:,2]=np.minimum(L[0]['V'][:,2],.74+.0*L[0]['V'][:,2]);ring(np.linspace(1.25,2*np.pi-1.25,11),20,.40,.18,.12,(0,0,-.8),.7,t=.03,down=.8);ring([-1.25,1.25],12,.34,.10,.1,(0,0,-1),.4,t=.02);return join(L)
    if style=='underlong':
        L.append(cap(.016));L[0]['V'][:,2]=np.minimum(L[0]['V'][:,2],.74);ring(np.linspace(1.2,2*np.pi-1.2,11),20,1.05,.22,.08,(0,0,-1.5),1.4,t=.045,n=6,jit=.05);return join(L)
    if style=='spiky':
        L.append(cap(.03));ring(np.linspace(-.75,.75,6),58,.30,.17,1.0,(0,0,-1),1.4,t=.045,down=.1)
        for ph,n,Ln in((30,11,.34),(55,8,.38),(78,5,.40)):
            for a in np.linspace(.9,2*np.pi-.9,n)if ph<70 else np.linspace(0,2*np.pi,n,endpoint=False):q=skull(a,rad(ph),-.02);d=(q-CEN)/RAD;d=d+n3(-.55,0,.35);L.append(lock(q,d,Ln*r(.85,1.15),.20,.055,(0,0,-.5),.7,n=4,hug=0))
        ring([-1.32,1.32],8,.26,.09,.1,(0,0,-1),.4,t=.02)
    elif style=='swept':
        L.append(cap(.035))
        for a in np.linspace(-1.0,1.0,7):q=skull(a,rad(52-10*abs(a)),.0);L.append(lock(q,n3(.25,0,1)+n3(0,-.35,0),.62*r(.9,1.1),.19,.06,(-1.25,-.35,-.75),2.2,n=6))
        for ph in(20,42):ring(np.linspace(1.25,2*np.pi-1.25,9),ph,.36,.18,.25,(0,0,-.6),.5,t=.035)
        ring([-1.28,1.28],10,.26,.09,.1,(0,0,-1),.4,t=.02)
    elif style=='curtain':# parted bangs, the 90s lead
        L.append(cap(.035))
        for s in(1,-1):
            for i,(a,Ln,w) in enumerate(((.10,.50,.16),(.38,.56,.19),(.70,.54,.19),(1.02,.46,.17))):q=skull(s*a*.55,rad(66-6*i),.01);L.append(lock(q,n3(.9,s*(.55+.2*i),.10),Ln,w,.045,(-.25,s*.22,-1.15),1.9,n=6))
        for ph,Ln in((18,.34),(44,.42)):ring(np.linspace(1.2,2*np.pi-1.2,9),ph,Ln,.19,.3,(0,0,-.7),.6,t=.04)
        ring([-1.25,1.25],14,.36,.11,.15,(.1,0,-1),.4,t=.025)
    elif style=='shag':
        L.append(cap(.04));ring(np.linspace(-.9,.9,7),54,.42,.17,.95,(0,0,-1.2),1.6,t=.05,down=.2)
        for ph,Ln,n in((12,.46,11),(38,.52,10),(66,.5,7)):ring(np.linspace(1.1,2*np.pi-1.1,n),ph,Ln,.20,.4,(0,0,-1.2),1.1,t=.05,down=.7)
    elif style=='long':
        L.append(cap(.04))
        for s in(1,-1):
            for a,Ln,w in((.12,.42,.15),(.42,.50,.17),(.80,.72,.17)):L.append(lock(skull(s*a*.6,rad(62),.01),n3(.85,s*.5,.0),Ln,w,.045,(-.3,s*.18,-1.2),1.9,n=6))
        ring(np.linspace(1.15,2*np.pi-1.15,11),34,1.12,.235,.10,(0,0,-1.6),1.6,t=.05,n=7,jit=.06);ring(np.linspace(1.5,2*np.pi-1.5,7),58,1.25,.25,.2,(0,0,-1.6),2.,t=.05,n=7,jit=.06)
    elif style=='bob':
        L.append(cap(.045));ring(np.linspace(-.8,.8,7),56,.43,.165,.9,(-.15,0,-1.2),1.8,t=.04,down=.2,jit=.04,tip=.5)
        for ph,Ln,n in((20,.44,13),(46,.58,11)):ring(np.linspace(.98,2*np.pi-.98,n),ph,Ln,.22,.22,(-.1,0,-1.5),1.5,t=.055,jit=.04,tip=.55)
    elif style=='pony':
        L.append(cap(.032))
        for s in(1,-1):
            for a in(.15,.45):L.append(lock(skull(s*a*.7,rad(60),.01),n3(.85,s*.6,0),.42,.13,.035,(-.25,s*.2,-1.2),1.9,n=6))
            L.append(lock(skull(s*1.2,rad(16),.01),n3(.2,s*.3,-1),.40,.085,.02,(.1,0,-1),.3))
        q=n3(-.47,0,.86);L.append(lock(q+n3(.08,0,-.02),n3(-1,0,.3),.16,.17,.07,(0,0,0),0,n=2,hug=0,tip=1.,up=(0,0,1)))
        for y,Ln in((-.09,.95),(0,1.1),(.09,.98),(-.04,1.0),(.05,.9)):L.append(lock(q+n3(-.03,y*.5,0),n3(-.9,y*3,.35),Ln,.19,.07,(-.05,0,-1.5),2.0,n=7,hug=0,up=(-1,0,.3)))
    elif style=='mohawk':
        L.append(cap(.010))
        for x in np.linspace(-.1,1,9):ph=np.pi*(.28+.62*x);q=CEN+n3(math.cos(ph),0,math.sin(ph))*(RAD+.0);d=(q-CEN)/RAD+n3(-.25,0,.2);L.append(lock(q,d,.40*(1-.35*abs(x-.4)),.20,.065,(-.4,0,-.2),.7,n=4,hug=0,up=(0,1,0),fat=.8))
    elif style=='slick':
        L.append(cap(.03))
        for a in np.linspace(-.95,.95,8):L.append(lock(skull(a,rad(54-9*abs(a)),.0),n3(-.2,.1*a,1),.78,.17,.04,(-1.1,0,-.55),1.9,n=7))
        ring(np.linspace(1.3,2*np.pi-1.3,9),24,.34,.17,.15,(0,0,-.5),.4,t=.03)
    elif style=='dreads':
        L.append(cap(.035))
        for ph,n,Ln in((22,15,.62),(48,12,.80),(72,6,.92)):
            for a in np.linspace(.75 if ph<60 else 0,2*np.pi-(.75 if ph<60 else 0),n):q=skull(a,rad(ph),.02);e=n3(math.cos(a),math.sin(a),0);L.append(lock(q,e*.8+n3(0,0,.1),Ln*r(.85,1.1),.085,.045,(0,0,-1.6),1.6,n=5,tip=.8,fat=.9))
    elif style=='afro':
        q=cap(.03);d=(q['V']-CEN);k=np.clip((q['V'][:,2]-.42)/.25,0,1)[:,None];b=1+.42*k*(1+.05*np.sin(q['V'][:,1:2]*38)*np.sin(q['V'][:,:1]*36));q['V']=CEN+d*b;L.append(q)
    elif style=='twin':
        L.append(cap(.032));ring(np.linspace(-.8,.8,6),56,.42,.17,.9,(0,0,-1.2),1.7,t=.04,down=.2,jit=.05)
        for s in(1,-1):
            q=n3(-.18,s*.36,.86)
            for y,Ln in((-.07,1.0),(0,1.2),(.07,1.05)):L.append(lock(q+n3(y,0,0),n3(y*2,s*1.,.4),Ln,.20,.07,(0,-s*.12,-1.6),2.1,n=7,hug=0,up=(0,s,.4)))
            L.append(lock(skull(s*1.2,rad(16),.01),n3(.2,s*.3,-1),.46,.10,.025,(.1,0,-1),.3))
    elif style=='bun':
        L.append(cap(.034))
        for a in np.linspace(-.9,.9,7):L.append(lock(skull(a,rad(54-9*abs(a)),.0),n3(-.1,0,1),.70,.18,.035,(-1.1,-a*.3,-.4),1.7,n=7))
        for i in range(7):a=i*2*np.pi/7;L.append(lock(n3(-.40,0,.98)+n3(0,math.cos(a)*.08,math.sin(a)*.08),n3(-.3,math.cos(a),math.sin(a)),.24,.15,.07,(-1,-math.cos(a)*1.2,-math.sin(a)*1.2),2.2,n=4,hug=0,up=(-1,math.cos(a)*.4,math.sin(a)*.4),tip=.4))
        for s in(1,-1):L.append(lock(skull(s*1.15,rad(24),.01),n3(.35,s*.3,-1),.46,.075,.02,(-.05,0,-1),.3))
    return join(L)
def hairtex(n=128):# white is the base colour; tinted in game
    N=n*4;a=np.full((N,N,3),205,np.uint8);x=np.arange(N)/N
    # deep strokes between strands, darker root and a jagged shine band
    for u in(.36,.52,.60,.80,.90):
        for k in range(N):
            v=k/N;w=int(N*.012*math.sin(v*np.pi)+1);c=int((u+.012*math.sin(v*7+u*20))*N);a[k,c-w:c+w]=118
    a[:int(N*.07)]=(a[:int(N*.07)]*.62).astype(np.uint8)
    for c in range(int(.20*N),N):
        u=c/N;z=abs(((u*7.3)%1)-.5)*2;t=.27+.05*z;b=t+.045+.07*(1-z);a[int(t*N):int(b*N),c]=255
    a[:, :int(.19*N)]=172
    return cv2.resize(a,(n,n),interpolation=cv2.INTER_AREA)
def tint(t,h):
    h=h.lstrip('#');k=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]);return np.clip(t.astype(float)*k*1.18,0,255).astype(np.uint8)
