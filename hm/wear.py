# the wardrobe. every function returns a list of parts; colour is chosen by whoever wears it
from gear import *
import functools
_celc={}
def ct(q,**k):
    n=q['src']['diffuse']+str(k)
    if n not in _celc:_celc[n]=celcloth(q['src'],**k)
    return _celc[n]
class Man:
    def __init__(s,fem,seed=0):s.B=BD(fem);s.fem=fem;s.P=[];s.dele=[];s.fit=None;s.nohands=0;s.R=np.random.RandomState(seed);s.head='open'
    def add(s,q,c,k=''):q=dict(q);q['col']=c;q['k']=k;s.P.append(q);return q
    def pack(s,i,cols,ratio=.42,kind='outfits',**k):
        """cols: list of (test, colour), first match wins; None drops the piece"""
        B=s.B;c=item(kind,i);p=pack(c['file'].split('/')[1][:-5])
        r=comps(p['F'],p['meta']['vertexCount'] if 'vertexCount' in p['meta'] else int(max(max(f) for f in p['F'])+1));W=pweights(p);V=B.w(fit(p,B.v0),W);g={}
        for q in np.unique(r):
            vs=np.unique([x for f,rr in zip(p['F'],r) if rr==q for x in f]);P_v=V[vs];col=None
            for t,cc in cols:
                if t(P_v.min(0),P_v.max(0),len(vs)):col=cc;break
            if col:g.setdefault(col,[]).append(q)
        for col,qs in g.items():
            I=[j for j in range(len(r)) if r[j] in qs];n=len(I);q=deci(V,[p['F'][j] for j in I],[p['FT'][j] for j in I],p['uvs'],W,ratio if n>500 else (.18 if n<900 and n>200 else .5));q['src']=c['material'];q['tex']=ct(q,**k);s.add(q,col,'cloth')
        s.dele.append(p['deleteVerts']);s.fit=None
    def f(s):
        if s.fit is None:
            s.fit=Fit(s.B,[dict(V=s.B.V,F=np.array([t for i in BODY if s.B.V[BF[i],2].mean()<s.B.joint('neck')[2]+.6 for t in((BF[i][0],BF[i][1],BF[i][2]),(BF[i][0],BF[i][2],BF[i][-1]))]),W=BW)]+[q for q in s.P if q['k']=='cloth'])
        return s.fit
    def skin(s,col='skin',ratio=.24):
        B=s.B;d=set(np.concatenate([np.asarray(x) for x in s.dele]).tolist()) if s.dele else set();hz=B.joint('neck')[2]+.85
        h=[JI['hand'+a] for a in 'LR']+[JI[x+a] for x in('finA','finB','idxA','idxB','thmA','thmB') for a in 'LR'];HW=BW[:,h].sum(1);FT_=BW[:,[JI[x+a] for x in('foot','toe') for a in 'LR']].sum(1)
        I=[i for i in BODY if not all(x in d for x in BF[i]) and B.V[BF[i],2].mean()<hz and BW[BF[i],JI['head']].mean()<.6]
        ha=[i for i in I if HW[BF[i]].mean()>.5 or (s.nohands and BW[BF[i]][:,[JI['larmL'],JI['larmR']]].sum(1).mean()>.5 and np.linalg.norm(B.V[BF[i]].mean(0)-B.joint('hand'+('L' if B.V[BF[i][0],1]>0 else 'R')))<s.nohands)];st=set(ha)
        ot=[i for i in I if i not in st and not(FT_[BF[i]].mean()>.6 and s.feet)]
        def mk(I,r,o=0.):
            if not I:return None
            V=B.V
            if o:V=V+o*normals(B.V,np.array([t for i in BODY for t in((BF[i][0],BF[i][1],BF[i][2]),(BF[i][0],BF[i][2],BF[i][-1]))]))
            q=deci(V,[BF[i] for i in I],[BFT[i] for i in I],BT,BW,r);q['tex']=FLAT;return q
        q=mk(ot,ratio)
        if q:s.add(q,col)
        q=mk(ha,.34,(.05 if s.nohands<2 else .17) if s.nohands else 0)
        if q:s.add(q,s.gl if s.nohands else col,'hand')
    feet=1;gl=None
    # ---- pieces
    def gloves(s,c,cuff=1.3):s.nohands=cuff;s.gl=c
    def boots(s,c,sole='#2a2430',h=.62,trim=None):
        B=s.B
        for a in 'LR':
            A_,K_,T_=B.joint('foot'+a),B.joint('lleg'+a),B.ends[JI['foot'+a]];sg=1 if a=='L' else -1;y=A_[1];d=(T_-A_)*[1,1,0];d/=np.linalg.norm(d);l=np.array([-d[1],d[0],0]);L0=1.0;R=[]
            # sole outline from heel to toe, and the upper lofted over it
            o=np.array([A_[0],A_[1],0]);S=[(-.92,.34),(-.80,.50),(-.2,.52),(.5,.52),(1.15,.64),(1.75,.60),(2.15,.40),(2.28,.12)]
            def ring(z,ins,xs=1.):
                q=[];
                for x,w in S:q.append(o+d*x*xs*(1-ins*.05)+l*(w-ins*.06)+[0,0,z])
                for x,w in S[::-1]:q.append(o+d*x*xs*(1-ins*.05)-l*(w-ins*.06)+[0,0,z])
                q.append(q[0]);return q
            G=np.array([ring(0,1),ring(.06,0),ring(.26,0),ring(.27,.8)]);u=np.linspace(0,1,G.shape[1]);V,F,UV=grid(G,np.stack(np.meshgrid(u,[.9,.7,.4,.3]),-1),flip=True);V=list(V);F=list(F);UV=list(UV);k=len(V);V.append(o+d*.6);UV.append((.5,.9));m=G.shape[1];F+=[(k,j,j+1) for j in range(m-1)]
            q=P_(V,F,UV);s.add(rigid(q,'foot'+a,B),sole)
            W=q['W'];x=(np.array(V)-o)@d;t=np.clip((x-1.25)/.3,0,1);W[:]=0;W[:,JI['foot'+a]]=1-t;W[:,JI['toe'+a]]=t
            top=lambda x:np.interp(x,[-.92,-.8,-.2,.5,1.15,1.75,2.15,2.28],[1.0,1.25,1.35,1.18,.86,.70,.54,.40]);R=[]
            for h_,ins in((.24,.3),(.55,.0),(.8,.35),(1.,.75)):
                q=[]
                for sd in(1,-1):
                    for x,w in(S if sd>0 else S[::-1]):hh=top(x)*h_ if h_>.3 else .24;w2=w*(1-ins*(.75 if h_>=1 else .5));q.append(o+d*(x*(1-.05*h_))+l*sd*w2+[0,0,hh])
                q.append(q[0]);R.append(q)
            G=np.array(R);cn=Cn(256,128);cn.rect(0,.62,1,.38,170);cn.line([(0,.62),(1,.62)],2);[cn.line([(x,.05),(x+.05,.3)],3) for x in(.27,.31,.35,.62,.66,.70)];V,F,UV=grid(G,np.stack(np.meshgrid(u,[.98,.6,.3,.02]),-1),flip=True);V=list(V);F=list(F);UV=list(UV)
            r=G[-1];k=len(V);V.append(r[:-1].mean(0)+[0,0,.0]);UV.append((.5,.02));b=3*m;F+=[(k,b+j+1,b+j) for j in range(m-1)]
            q=P_(V,F,UV,tex=cn.tex());x=(np.array(V)-o)@d;t=np.clip((x-1.25)/.3,0,1);W=np.zeros((len(V),len(J)));W[:,JI['foot'+a]]=1-t;W[:,JI['toe'+a]]=t;q['W']=W;s.add(q,c)
            if h:
                cn=Cn(256,256);cn.rect(0,0,1,.13,235 if trim is None else 235);cn.line([(0,.13),(1,.13)],3)
                for z in(.42,.74):cn.rect(0,z,1,.07,150,2);cn.rect(.46,z-.02,.08,.11,250,2)
                cn.poly([(.44,.16),(.56,.16),(.54,.95),(.46,.95)],180,1.5)
                q=s.f().wrap(A_+[0,0,-.25],A_*(1-h)+K_*h,d,np.linspace(0,1,6),np.linspace(-np.pi,np.pi,13),lambda t,a_:.16+.08*(t>.9)+.03*(t<.1),.08,only=['lleg'+a] if h>.3 else ['foot'+a,'lleg'+a],maxr=2.,minr=.45);q['tex']=cn.tex();s.add(q,c)
    def belt(s,c,buckle='#d8b04a',z=.35,pouch=0,off=.13,hgt=.62,holster=None):
        B=s.B;p=B.joint('pelvis')+[0,0,z];cn=Cn(512,64);cn.line([(0,.12),(1,.12)],1.5,120);cn.line([(0,.88),(1,.88)],1.5,120)
        q=s.f().wrap(p,p+[0,0,hgt],(1,0,0),[0,.5,1],A360,off,.12,only=['pelvis','spine']);q['tex']=cn.tex();s.add(q,c);r=s.f().ray(p+[0,0,hgt/2],np.array([1.,0,0]));cn=Cn(64,64);cn.rect(.05,.05,.9,.9,220,5);cn.rect(.28,.28,.44,.44,90,4)
        q=box(p+[r+off+.04,0,hgt/2],(1,0,0),(0,0,1),(.16,.72,.72));q['tex']=cn.tex();s.add(rigid(q,'pelvis',B),buckle)
        for a in(np.radians([38,62,-38,-62,95,-95,140,-140])[:pouch]):s.pouch(p+[0,0,hgt/2],a,(.38,.62,.80),c,'pelvis',off)
        if holster:
            sd=-1;h=p+[0,0,-.1];r=s.f().ray(h+[0,0,-.9],np.array([0.,sd,0]));cn=Cn(64,128);cn.rect(0,.0,1,.22,170,3);cn.line([(.2,.3),(.25,.95)],2);cn.dot(.5,.12,.08,250,2);q=box(h+[.1,sd*(r+.20),-.75],(0,sd,0),(.12,0,1),(.34,.62,1.7),.25);q['tex']=cn.tex();W=np.zeros((len(q['V']),len(J)));W[:,JI['ulegR']]=.65;W[:,JI['pelvis']]=.35;q['W']=W;s.add(q,holster)
    def pouch(s,o,a,sz,c,j,off=.1,flap=1):
        d=np.array([math.cos(a),math.sin(a),0]);r=s.f().ray(o,d)
        if r is None:return
        cn=Cn(64,64);cn.rect(0,0,1,.42,180);cn.line([(0,.42),(1,.42)],3);cn.rect(.42,.32,.16,.2,240,3);q=box(o+d*(r+off+sz[0]/2),d,(0,0,1),sz);q['tex']=cn.tex();s.add(rigid(q,j,s.B),c)
    def vest(s,c,pock=None,plate=0,mags=3,off=.24,back=1):
        B=s.B;a,b=B.joint('spine')+[0,0,-.2],B.joint('neck')+[0,0,-.55];cn=Cn(512,512)
        # u .5 = front, 0/1 = back
        if plate:
            cn.poly([(.30,.06),(.42,.0),(.58,.0),(.70,.06),(.70,.50),(.60,.62),(.40,.62),(.30,.50)],232,4);cn.line([(.5,0),(.5,.60)],3);cn.poly([(.33,.30),(.48,.34),(.48,.56),(.40,.58),(.33,.48)],205,2);cn.poly([(.67,.30),(.52,.34),(.52,.56),(.60,.58),(.67,.48)],205,2);[cn.rect(.36,.68+i*.09,.28,.07,190,3) for i in range(3)];cn.poly([(0,.05),(.16,.05),(.12,.6),(0,.65)],225,4);cn.poly([(1,.05),(.84,.05),(.88,.6),(1,.65)],225,4);[cn.dot(x,y,.008,120) for x in(.325,.675) for y in(.1,.46)]
        else:
            cn.line([(.5,0),(.5,1)],4);cn.rect(.47,.0,.06,1,185,2);[cn.rect(0,y,1,.045,170,2) for y in(.55,.75)];[cn.line([(x,.55),(x,.80)],2,110) for x in np.linspace(.05,.95,19)];[cn.rect(x,.12,.12,.22,220,3) for x in(.32,.56)]
        cut=lambda t,g:off
        q=s.f().wrap(a,b,(1,0,0),np.linspace(0,1,8),A360,cut,.12,only=['spine','chest'],smooth_=3);
        # arm holes: pull the sides down
        q['tex']=cn.tex();V=q['V'];t=(V[:,2]-a[2])/(b[2]-a[2]);sd=np.clip((np.abs(np.arctan2(V[:,1],V[:,0]-a[0]))-.75)/.5,0,1)*np.clip((2.45-np.abs(np.arctan2(V[:,1],V[:,0]-a[0])))/.5,0,1);V[:,2]-=np.clip(t-.62,0,1)*sd*3.1*(b[2]-a[2])/4
        s.add(q,c)
        for y in(1,-1):# shoulder straps
            P=[]
            for x in np.linspace(-.9,1.25,8):
                o=np.array([x+a[0]-.1,y*1.05,b[2]-1.2]);r=s.f().ray(o,np.array([0,0,1.]),3.);P.append(o+[0,0,(r if r is not None and r<2.8 else 1.2)+.10])
            P=np.array(P);G=np.stack([P+[0,.30,-.08],P+[0,.26,.03],P+[0,-.26,.05],P+[0,-.30,-.05]],1);G=np.r_[[G[0]-[0,0,.55]],G,[G[-1]-[0,0,.55]]];V,F,UV=grid(G,np.stack(np.meshgrid([0,.3,.7,1],np.linspace(0,1,len(G))),-1));F=[f for f in F]+[(f[0],f[2],f[1]) for f in F];q=P_(V,F,UV);q['W']=s.f().near(q['V'],only=['chest','clav']);s.add(q,c)
        for i in range(mags):s.pouch(np.array([a[0],0,a[2]+1.05]),(i-(mags-1)/2)*.42,(.36,.60,1.0),pock or c,'spine',off)
    def pauldron(s,c,sides='LR',n=2,big=1.,trim=None,spike=None):
        B=s.B
        for a in sides:
            sg=1 if a=='L' else -1;S,E_=B.joint('uarm'+a),B.joint('larm'+a);ax_=(E_-S)/np.linalg.norm(E_-S);f=np.array([1.,0,0]);out=np.array([0,sg*1.,.45]);out-=ax_*(out@ax_);out/=np.linalg.norm(out)
            for k in range(n):
                R=[];t0=-.95+k*.74*big;ln=(1.15 if k==0 else .85)*big;o=S+ax_*t0;nt=5;na=9;rr=(1.20-.10*k)*big*(1 if not s.fem else .84)
                for i in range(nt):
                    u=i/(nt-1);row=[]
                    for g in np.linspace(-1.75,1.75,na):r=rr*(math.sin(min(1,u*1.5+.12)*np.pi/2)**.8 if k==0 else .92+.10*u)*(1-.10*abs(g)/1.75);row.append(o+ax_*ln*u*(1-.18*(abs(g)/1.75)**2)+(out*math.cos(g)+np.cross(ax_,out)*math.sin(g))*r)
                    R.append(row)
                cn=Cn(128,128);cn.rect(0,.80,1,.2,240,3);cn.line([(.12,.02),(.12,.78)],2,140);cn.line([(.88,.02),(.88,.78)],2,140);[cn.dot(x,.9,.03,120,1) for x in(.1,.3,.5,.7,.9)];cn.poly([(.38,.1),(.5,.05),(.58,.6),(.44,.62)],238)
                G=np.array(R);V,F,UV=grid(G,np.stack(np.meshgrid(np.linspace(0,1,na),np.linspace(0,1,nt)),-1));V2=V-np.repeat([(out*.10)],len(V),0);F2=[(f[0]+len(V),f[2]+len(V),f[1]+len(V)) for f in F];q=P_(np.r_[V,V2],list(F)+F2,np.r_[UV,UV*0+.5],tex=cn.tex())
                n_=normals(V,np.array(F))
                if (n_[na*2+na//2]@out)<0:q['F']=q['F'][:,[0,2,1]]
                W=np.zeros((len(q['V']),len(J)));W[:,JI['uarm'+a]]=.55+.2*k;W[:,JI['clav'+a]]=.45-.2*k;q['W']=W;s.add(q,c if k==0 or trim is None else trim)
            if spike:
                for g in(-.6,0,.6):d=out*math.cos(g)+np.cross(ax_,out)*math.sin(g);q=lathe(S+ax_*.05+d*1.08*big,[(.17,0),(.10,.35),(0,.72)],6,up=d);W=np.zeros((len(q['V']),len(J)));W[:,JI['uarm'+a]]=.55;W[:,JI['clav'+a]]=.45;q['W']=W;s.add(q,spike)
    def limb(s,bone,c,t=(.2,.9),off=.10,sides='LR',plate=0,strap=1,half=0):
        B=s.B
        for a in sides:
            p,e=B.joint(bone+a),B.ends[JI[bone+a]];cn=Cn(256,128)
            if plate:cn.rect(.0,.0,1,.12,238,3);cn.rect(0,.86,1,.14,238,3);cn.line([(.5,.12),(.5,.86)],3);cn.poly([(.36,.2),(.45,.2),(.45,.78),(.40,.78)],238);[cn.dot(x,y,.012,120) for x in(.08,.92) for y in(.25,.75)]
            elif strap:[cn.rect(0,y,1,.10,165,2) for y in(.22,.66)]
            g=np.linspace(-np.pi,np.pi,13) if not half else np.linspace(-1.7,1.7,9);fr=(1,0,0) if 'leg' in bone else (0,1 if a=='L' else -1,.3)
            q=s.f().wrap(p,e,fr,np.linspace(t[0],t[1],5),g,lambda x,y:off+.04*(x<t[0]+.05 or x>t[1]-.05),.08,only=[bone+a],maxr=1.2 if bone=='uleg' else 1.6,minr=.28);q['tex']=cn.tex();s.add(q,c)
    def knee(s,c,trim='#2a2430',sides='LR'):
        B=s.B
        for a in sides:
            k=B.joint('lleg'+a);r=s.f().ray(k,np.array([1.,0,0])) or .6;cn=Cn(64,64);cn.poly([(.5,.05),(.9,.3),(.8,.9),(.2,.9),(.1,.3)],235,4);q=lathe(k+[r-.10,0,-.05],[(.60,0),(.54,.20),(.30,.32),(0,.36)],8,sx=1.15,up=(1,0,.05),fwd=(0,0,1));V=q['V'];q['tex']=cn.tex();q['UV']=np.stack([.5+(V[:,1]-k[1])/1.3,.5-(V[:,2]-k[2])/1.4],1);W=np.zeros((len(V),len(J)));W[:,JI['uleg'+a]]=.5;W[:,JI['lleg'+a]]=.5;q['W']=W;s.add(q,c)
            q=s.f().wrap(k-[0,0,.18],k+[0,0,.14],(1,0,0),[0,1],np.linspace(-np.pi,np.pi,13),.05,.06,only=['lleg'+a,'uleg'+a],maxr=.95);s.add(q,trim)
    def skirt(s,c,ln=.72,open_=.32,flare=.9,z=.9,back=None,tex=None,wid=np.pi,off=.12,hem=None):
        """coat tails"""
        B=s.B;p=B.joint('pelvis')+[0,0,z];n=9;zk=B.joint('llegL')[2]*1.;ze=p[2]-(p[2]-zk)*ln*1.25;g=np.linspace(open_,2*np.pi-open_,21);R0=[s.f().ray(p,np.array([math.cos(a),math.sin(a),0])) or 1.3 for a in g];G=[]
        for i in range(n):
            u=i/(n-1);r_=[]
            for a,r in zip(g,R0):
                d=np.array([math.cos(a),math.sin(a),0]);zz=p[2]+(ze-p[2])*u;pl=1+.05*math.sin(a*7)*u;rr=max(r+off,(s.f().ray(np.array([p[0],0,zz]),d,3.2) or 0)*0+r+off)+flare*u**1.15*(.75+.25*abs(math.cos(a)))*1.1;r_.append(np.array([p[0],0,zz])+d*rr*pl)
            G.append(r_)
        G=np.array(G);cn=Cn(256,256)
        if tex:tex(cn)
        else:
            cn.rect(0,.93,1,.07,180);cn.line([(0,.93),(1,.93)],1.5);cn.rect(0,0,.035,1,180);cn.rect(.965,0,.035,1,180);[cn.poly([(x,.35),(x+.012,1),(x+.05,1)],158) for x in(.14,.26,.40,.56,.70,.84)]
        V,F,UV=grid(G,np.stack(np.meshgrid(np.linspace(0,1,21),np.linspace(0,1,n)),-1));V2=V*1.;ctr=np.array([p[0],0,0]);V2[:,:2]=ctr[:2]+(V[:,:2]-ctr[:2])*.965;k=len(V);F2=[(f[0]+k,f[2]+k,f[1]+k) for f in F];m=21
        rim=[]
        for i in range(m-1):a,b=(n-1)*m+i,(n-1)*m+i+1;rim+=[(a,b,b+k),(a,b+k,a+k)]
        for i in range(n-1):
            for j,rv in((0,0),(m-1,1)):a,b=i*m+j,(i+1)*m+j;rim+=[(a,b,b+k),(a,b+k,a+k)] if not rv else [(a,b+k,b),(a,a+k,b+k)]
        q=P_(np.r_[V,V2],list(F)+F2+rim,np.r_[UV,UV*0+.5],tex=cn.tex());n_=normals(V,np.array(F))
        if (n_[4*m+10]@np.array([-1,0,0]))<0:q['F']=q['F'][:,[0,2,1]]
        VV=q['V'];u=np.clip((p[2]-VV[:,2])/(p[2]-ze),0,1);y=VV[:,1];l=np.clip(.5+y/1.6,0,1);k_=np.clip(u*1.15-.05,0,.82);bk=np.clip(-(VV[:,0]-p[0])/1.8,0,1);k_=k_*(1-.35*bk);W=np.zeros((len(VV),len(J)));W[:,JI['pelvis']]=1-k_;W[:,JI['ulegL']]=k_*l;W[:,JI['ulegR']]=k_*(1-l);q['W']=W;s.add(q,c)
    def collar(s,c,h=1.0,fl=.35,open_=.55):
        B=s.B;p=B.joint('neck')+[-.05,0,-.35];g=np.linspace(open_,2*np.pi-open_,15);G=[]
        for i,(u,r) in enumerate(((0,.92),(.45,.98),(1,.98+fl))):G.append([p+np.array([math.cos(a)*r*1.0,math.sin(a)*r*1.12,u*h*(1-.25*max(0,math.cos(a)))-.15*max(0,math.cos(a))]) for a in g])
        G=np.array(G);V,F,UV=grid(G,np.stack(np.meshgrid(np.linspace(0,1,15),[.9,.5,.05]),-1));k=len(V);V2=V-(V-p)*[.08,.08,0];cn=Cn(128,64);cn.line([(0,.12),(1,.12)],2,120)
        F2=[(f[0]+k,f[2]+k,f[1]+k) for f in F];rim=[];m=15
        for i in range(m-1):a,b=2*m+i,2*m+i+1;rim+=[(a,b,b+k),(a,b+k,a+k)]
        q=P_(np.r_[V,V2],list(F)+F2+rim,np.r_[UV,UV],tex=cn.tex());q['W']=np.zeros((len(q['V']),len(J)));q['W'][:,JI['chest']]=.7;q['W'][:,JI['neck']]=.3;s.add(q,c)
    def scarf(s,c,tail=1,r=.42):
        B=s.B;p=B.joint('neck')+[.12,0,.05];P=[p+[math.cos(a)*.86,math.sin(a)*.92,-.12*math.cos(a)] for a in np.linspace(0,2*np.pi,15)];cn=Cn(128,128);[cn.line([(.0,y),(1,y+.08)],2,120) for y in(.1,.3,.55,.8)];q=tube(P,r,7);q['V'][:,2]=p[2]+(q['V'][:,2]-p[2])*1.15;q['tex']=cn.tex();W=np.zeros((len(q['V']),len(J)));W[:,JI['chest']]=.5;W[:,JI['neck']]=.5;q['W']=W;s.add(q,c)
        for i in range(tail):
            G=[];x=-.95;y0=.35-.75*i
            for u in np.linspace(0,1,6):z=p[2]-.1-2.6*u*(1-.2*i);w=.36+.12*u;G.append([np.array([x-.30-.45*u+.1*math.sin(u*5),y0+w*e,z+.08*abs(e)]) for e in(-1,-.33,.33,1)])
            V,F,UV=grid(np.array(G),np.stack(np.meshgrid([0,.33,.66,1],np.linspace(0,1,6)),-1));V2=V+[.08,0,0];k=len(V);q=P_(np.r_[V,V2],F+[(f[0]+k,f[2]+k,f[1]+k) for f in F],np.r_[UV,UV],tex=cn.tex())
            if normals(V,np.array(F))[9][0]>0:q['F']=q['F'][:,[0,2,1]]
            q['W']=np.zeros((len(q['V']),len(J)));q['W'][:,JI['chest']]=1;s.add(q,c)
    def cape(s,c,ln=1.,w=1.25,hood=0,torn=0):
        B=s.B;p=B.joint('neck')+[-.1,0,-.35];ze=B.joint('footL')[2]+1.2+(1-ln)*7;g=np.linspace(np.pi-w,np.pi+w,17);n=10;G=[]
        for i in range(n):
            u=i/(n-1);z=p[2]+.1+(ze-p[2])*u;row=[]
            for a in g:
                d=np.array([math.cos(a),math.sin(a),0]);rs=s.f().ray(np.array([p[0],0,min(z,p[2]-.5)]),d) if u<.55 else None;sh=np.interp(u,[0,.08,.2,1],[1.0,1.9,2.55 if not s.fem else 2.2,3.0]);r=max((rs or 0)+.22,np.interp(u,[0,.08,1],[1.0,1.35,1.35])+ (sh-1.35)*abs(math.sin(a))**1.0*.72)+.10*math.sin(a*9)*u;row.append(np.array([p[0]-.15,0,z+(.35*abs(math.sin(a*6)) if torn and i==n-1 else 0)])+d*r)
            G.append(row)
        cn=Cn(256,256);[cn.poly([(x,.18),(x+.02,1),(x+.06,1)],158) for x in(.1,.24,.38,.55,.68,.82)];cn.rect(0,0,1,.05,170,2);G=np.array(G);V,F,UV=grid(G,np.stack(np.meshgrid(np.linspace(0,1,17),np.linspace(0,1,n)),-1));c0=np.array([p[0],0,0]);V2=V*1.;V2[:,:2]+=(c0[:2]-V[:,:2])*.05;k=len(V);q=P_(np.r_[V,V2],F+[(f[0]+k,f[2]+k,f[1]+k) for f in F],np.r_[UV,UV],tex=cn.tex())
        if normals(V,np.array(F))[4*17+8][0]>0:q['F']=q['F'][:,[0,2,1]]
        VV=q['V'];u=np.clip((p[2]-VV[:,2])/(p[2]-ze),0,1);W=np.zeros((len(VV),len(J)));a=np.clip(1-u/.42,0,1);b=np.clip(1-abs(u-.42)/.3,0,1);W[:,JI['chest']]=a+.15*(u<.5);W[:,JI['spine']]=b*.6;W[:,JI['pelvis']]=np.clip((u-.3)/.3,0,1)*.7;l=np.clip(.5+VV[:,1]/2,0,1);k_=np.clip((u-.45)/.5,0,1)*.45;W[:,JI['ulegL']]=k_*l;W[:,JI['ulegR']]=k_*(1-l);q['W']=W/W.sum(1,keepdims=True);s.add(q,c)
    def bando(s,c,shell='#d8a03a',flip=1):
        B=s.B;f=s.f();a=B.joint('chest');cn=Cn(512,64);cn.line([(0,.08),(1,.08)],2,120);cn.line([(0,.92),(1,.92)],2,120);[cn.rect(x,.18,.022,.64,250,2) for x in np.linspace(.02,.96,24)]
        n_=np.array([.0,.72*flip,1.]);n_/=np.linalg.norm(n_);u=np.array([1.,0,0]);v=np.cross(n_,u);G=[]
        for k,h in enumerate((-.27,.27)):
            row=[]
            for t in np.linspace(0,2*np.pi,25):d=u*math.cos(t)+v*math.sin(t);o=a+[0,0,.55]+n_*h;r=f.ray(o,d) or 1.8;row.append(o+d*(min(r,2.6)+.20))
            G.append(row)
        V,F,UV=grid(np.array(G),np.stack(np.meshgrid(np.linspace(0,1,25),[1,0]),-1));q=P_(V,F,UV,tex=cn.tex())
        if (normals(V,np.array(F))[0]@np.array([1,0,0]))<0:q['F']=q['F'][:,[0,2,1]]
        V2=q['V']-(q['V']-a)*.05;k=len(V);q=P_(np.r_[q['V'],V2],list(map(tuple,q['F']))+[(t[0]+k,t[2]+k,t[1]+k) for t in q['F']],np.r_[UV,UV],tex=cn.tex());q['W']=f.near(q['V'],only=['chest','spine','clav']);s.add(q,c)
    def pack_(s,c,c2='#2a2430',tank=0):
        B=s.B;a=B.joint('chest')+[0,0,.5];r=s.f().ray(a,np.array([-1.,0,0])) or 1.
        if tank:
            for y in(-.62,.62):cn=Cn(64,128);cn.rect(0,.15,1,.08,120,2);cn.rect(0,.75,1,.08,120,2);cn.rect(.15,.25,.12,.48,240);q=lathe(a+[-r-.62,y,-1.35],[(.10,-.1),(.45,.0),(.52,.2),(.52,2.2),(.40,2.45),(.14,2.5),(.14,2.7),(0,2.72)],10);q['tex']=cn.tex();s.add(rigid(q,'chest',B),c)
        else:
            cn=Cn(128,128);cn.rect(0,0,1,.35,180,2);cn.rect(.15,.5,.7,.42,215,3);cn.rect(.25,.28,.1,.2,240,2);cn.rect(.65,.28,.1,.2,240,2);q=box(a+[-r-.62,0,-.1],(-1,0,0),(0,0,1),(1.15,2.3,2.7),.18);q['tex']=cn.tex();s.add(rigid(q,'chest',B),c);q=tube([a+[-r-.55,-1.1,1.5],a+[-r-.55,1.1,1.5]],.36,8);s.add(rigid(q,'chest',B),c2)
    # ---- on the head. H: head space -> body
    def onhead(s,q,c):B=s.B;q=dict(q);q['V']=q['V']*hs(B)+hpos(B);s.add(rigid(q,'head',B),c)
    def hat(s,kind,c,band='#2a2430',tilt=0.):
        c0=np.array([-.05,0,.0]);
        def ob(w,z=0):return dict(c=c0+[0,0,z],sx=1.17,sy=1.0)
        def T(q):
            if tilt:a=tilt;V=q['V']-[-.05,0,.8];q['V']=np.stack([V[:,0]*math.cos(a)+V[:,2]*math.sin(a),V[:,1],-V[:,0]*math.sin(a)+V[:,2]*math.cos(a)],1)+[-.05,0,.8]
            return q
        fl=lambda q,cn:(q.__setitem__('tex',cn.tex()),q)[1]
        z=.735;s.head='hat'
        if kind=='cowboy':
            w=lambda r,h,a:(r,h+.17*max(0,(r-.42)/.36)**1.3*abs(math.sin(a))**1.6-.07*max(0,(r-.42)/.36)*abs(math.cos(a)));cn=Cn(256,64);s.onhead(T(lathe(prof=[(.30,z-.01),(.80,z-.02),(.80,z+.02),(.40,z+.03)],n=20,wob=w,**ob(0))),c);w2=lambda r,h,a:(r*(1-.10*(h>z+.25)*(math.cos(a)>.5)),h-(.10*abs(math.cos(a))**3*0+.13*(1-min(1,abs(math.sin(a))*2.2)))*(h>z+.36));s.onhead(T(lathe(prof=[(.405,z),(.395,z+.12),(.36,z+.36),(.29,z+.45),(.10,z+.42),(0,z+.41)],n=16,wob=w2,**ob(0))),c);s.onhead(T(lathe(prof=[(.40,z+.03),(.418,z+.035),(.412,z+.12),(.39,z+.125)],n=16,**ob(0))),band)
        if kind in('fedora','bowler','top'):
            br={'fedora':.66,'bowler':.58,'top':.60}[kind];w=lambda r,h,a:(r,h+({'fedora':-.07*math.cos(a),'bowler':.05*abs(math.sin(a)),'top':.06*abs(math.sin(a))}[kind])*max(0,(r-.42)/.25));s.onhead(T(lathe(prof=[(.30,z),(br,z-.01),(br,z+.025),(.40,z+.035)],n=20,wob=w,**ob(0))),c)
            pr={'fedora':[(.402,z),(.385,z+.14),(.33,z+.34),(.26,z+.39),(.08,z+.355),(0,z+.35)],'bowler':[(.402,z),(.40,z+.16),(.33,z+.31),(.18,z+.39),(0,z+.41)],'top':[(.395,z),(.375,z+.3),(.41,z+.62),(.40,z+.64),(0,z+.64)]}[kind];w2=(lambda r,h,a:(r*(1-.16*(h>z+.2)*max(0,math.cos(a))**2),h-.09*(h>z+.3)*max(0,1-abs(math.sin(a))*2))) if kind=='fedora' else None
            s.onhead(T(lathe(prof=pr,n=16,wob=w2,**ob(0))),c);s.onhead(T(lathe(prof=[(.39,z+.03),(.414,z+.035),(.404,z+.13),(.37,z+.135)],n=16,**ob(0))),band)
        if kind=='cap':
            cn=Cn(128,64);[cn.line([(x,0),(x,1)],2,120) for x in(.25,.5,.75,.99,.01)];s.onhead(fl(lathe(prof=[(.395,.70),(.40,.80),(.36,.96),(.22,1.055),(0,1.075)],n=16,**ob(0)),cn),c);G=np.array([[c0+[.36*1.1*math.cos(a)*(1+.85*u),.37*math.sin(a),.715-.09*u-.05*abs(math.sin(a))] for a in np.linspace(-1.15,1.15,9)] for u in(0,1)]);V,F,UV=grid(G,np.zeros((2,9,2))+.5);k=len(V);q=P_(np.r_[V+[0,0,.02],V-[0,0,.012]],F+[(f[0]+k,f[2]+k,f[1]+k) for f in F],np.r_[UV,UV])
            if normals(V,np.array(F))[3][2]<0:q['F']=q['F'][:,[0,2,1]]
            s.onhead(q,band)
        if kind=='beanie':cn=Cn(256,64);[cn.line([(x,.0),(x,.98)],1.5,140) for x in np.linspace(0,1,25)];s.onhead(fl(lathe(prof=[(.40,.655),(.425,.665),(.425,.785),(.40,.79)],n=16,**ob(0)),cn),band);s.onhead(fl(lathe(prof=[(.40,.76),(.40,.86),(.34,1.0),(.2,1.08),(0,1.10)],n=16,**ob(0)),cn),c)
        if kind=='helmet':# combat helmet
            cn=Cn(256,128);cn.rect(0,.72,1,.05,120);cn.dot(.25,.55,.02,120);cn.dot(.75,.55,.02,120);cn.poly([(.08,.2),(.16,.15),(.15,.6),(.09,.62)],238);w=lambda r,h,a:(r,h-(.24*max(0,-math.cos(a+0))**.6+.16*abs(math.sin(a))**2)*(h<.72));s.onhead(fl(lathe(prof=[(.40,.715),(.455,.71),(.445,.80),(.405,.95),(.27,1.07),(0,1.115)],n=18,wob=w,**ob(0)),cn),c);[s.onhead(lathe(c0+[.02,y*.44,.66],[(0,-.03),(.055,-.03),(.055,.02),(0,.035)],8,up=(0,y,.05)),band) for y in(1,-1)]
        if kind=='great':# closed riveted helm
            s.head='none';cn=Cn(512,256);cn.rect(0,.0,1,.06,235,2);cn.rect(.40,.38,.20,.055,18,3);cn.rect(.485,.30,.03,.62,235,3);[cn.rect(x,y,.02,.035,18) for x in(.42,.445,.54,.565) for y in(.62,.70,.78)];cn.line([(.25,0),(.25,1)],3);cn.line([(.75,0),(.75,1)],3);[cn.dot(x,y,.006,120) for x in(.235,.265,.735,.765) for y in(.2,.4,.6,.8)];cn.rect(0,.93,1,.07,235,3)
            q=fl(lathe(prof=[(.30,-.10),(.40,-.06),(.42,.30),(.435,.62),(.41,.88),(.28,1.06),(0,1.12)],n=20,**ob(0)),cn);q['UV'][:,0]=(q['UV'][:,0]+.5);s.onhead(uvfix(q),c)
        if kind=='hood':
            s.head='masked';A_=np.linspace(-np.pi,np.pi,25);G=[]
            for i,(r,h) in enumerate([(.56,-.30),(.50,-.08),(.47,.25),(.475,.55),(.455,.80),(.36,.98),(.19,1.09),(.03,1.13)]):G.append([c0+[r*1.12*math.cos(a)*(1+.10*(abs(a)>2.2)*(h<.9)),r*math.sin(a),h-.05*max(0,-math.cos(a))] for a in np.linspace(.95-.0*i if i<5 else .95-.32*(i-4),2*np.pi-(.95 if i<5 else .95-.32*(i-4)),19)])
            G=np.array(G);cn=Cn(256,128);cn.rect(0,0,.06,1,170,2);cn.rect(.94,0,.06,1,170,2);cn.line([(.5,0),(.5,1)],2,120);V,F,UV=grid(G,np.stack(np.meshgrid(np.linspace(0,1,19),np.linspace(1,0,8)),-1));V2=c0+[0,0,.4]+(V-c0-[0,0,.4])*.93;k=len(V);m=19;rim=[]
            for i in range(7):
                for j,rv in((0,1),(m-1,0)):a,b=i*m+j,(i+1)*m+j;rim+=[(a,b,b+k),(a,b+k,a+k)] if rv==0 else [(a,b+k,b),(a,a+k,b+k)]
            s.onhead(P_(np.r_[V,V2],F+[(f[0]+k,f[2]+k,f[1]+k) for f in F]+rim,np.r_[UV,UV*0+.5],tex=cn.tex()),c)
    def facewrap(s,c,top=.36,tex=None,o=.022):
        """cloth over the lower face"""
        q=mkhead(s.fem,ear=0,nose=.8);V=q['V'];n_=normals(V,q['F']);V=V+n_*o;F=[f for f in q['F'] if V[f][:,2].mean()<top and V[f][:,0].mean()>-.30];cn=Cn(256,256);
        if tex:tex(cn)
        else:cn.line([(.3,.72),(.5,.76),(.7,.72)],2,120,1);cn.line([(.34,.80),(.5,.86),(.66,.80)],2,120,1);cn.line([(.25,.62),(.4,.66)],2,120,1);cn.line([(.75,.62),(.6,.66)],2,120,1)
        s.onhead(P_(V,F,q['UV'],tex=cn.tex()),c)
    def gogg(s,c,lens='#e0a030',z=.47,up=0):
        z=z+up
        for y in(1,-1):
            o=np.array([.30-.02*(up>0)-.10*(up>.2),y*.155,z]);u=np.array([1,y*.28,.05+.4*(up>.2)]);s.onhead(lathe(o,[(.115,0),(.125,.03),(.125,.11),(.10,.115)],10,up=u,caps=(0,0)),c);cn=Cn(64,64);cn.poly([(.2,0),(.45,0),(.3,1),(.05,1)],255);q=lathe(o,[(.105,.09),(0,.10)],10,up=u);q['tex']=cn.tex();s.onhead(q,lens)
        s.onhead(lathe(np.array([-.05,0,0]),[(.355,z-.035),(.385,z-.03),(.385,z+.03),(.355,z+.035)],16,sx=1.16),c)
    def gas(s,c,c2='#2a2430',lens='#e0b040'):
        s.facewrap(c,.42,o=.03);s.gogg(c2,lens)
        for y in(1,-1):s.onhead(lathe(np.array([.31,y*.13,.16]),[(.09,0),(.095,.03),(.095,.15),(.07,.17),(0,.172)],9,up=(.75,y*.65,-.25)),c2)
        s.onhead(lathe(np.array([.37,0,.20]),[(.075,0),(.08,.06),(.05,.09),(0,.095)],9,up=(1,0,-.1)),c2)
    def mask(s,c,kind='skull'):
        def t(cn):
            m=lambda y,z:(.5+math.asin(max(-1,min(1,y/.36)))/(2*np.pi),1-(.12+.88*(z+.012)/1.012))
            for y in(1,-1):cn.poly([m(y*.06,.45),m(y*.09,.57),m(y*.21,.575),m(y*.255,.47),m(y*.17,.385)],18,cv=1);cn.line([m(y*.30,.28),m(y*.20,.24)],3,60)
            if kind=='skull':cn.poly([m(0,.40),m(.035,.30),m(-.035,.30)],18);[cn.line([m(x,.245),m(x,.13)],3) for x in np.linspace(-.12,.12,7)];cn.line([m(-.15,.19),m(.15,.19)],3)
            if kind=='oni':cn.poly([m(-.14,.22),m(.14,.22),m(.10,.13),m(-.10,.13)],18,cv=0);[cn.poly([m(x-.015,.215),m(x+.015,.215),m(x,.16)],245) for x in(-.1,-.05,0,.05,.1)];[cn.line([m(y*.03,.62),m(y*.22,.70)],5) for y in(1,-1)]
            if kind=='slit':[cn.line([m(-.08,z),m(.08,z)],3) for z in(.24,.20,.16)]
        q=mkhead(s.fem,ear=0,nose=.6);V=q['V']+normals(q['V'],q['F'])*.03;F=[f for f in q['F'] if V[f][:,0].mean()>.02 and V[f][:,2].mean()<.74];cn=Cn(512,512);t(cn);s.onhead(P_(V,F,q['UV'],tex=cn.tex()),c);s.head='masked'
        if kind=='oni':[s.onhead(tube([np.array([.33,y*.16,.66]),np.array([.42,y*.20,.78]),np.array([.42,y*.22,.95])],[.045,.035,.004],6),'#e8dcc0') for y in(1,-1)]
    def ruff(s,c):
        B=s.B;p=B.joint('neck')+[.05,0,.12];n=36;G=[[p+np.array([math.cos(a)*r,math.sin(a)*r,(.16*(1 if i%2 else -1))*(r>1)+z]) for i,a in enumerate(np.linspace(0,2*np.pi,n+1))] for r,z in((.75,.05),(1.65,.0),(1.65,-.06),(.75,-.10))];V,F,UV=grid(np.array(G),np.stack(np.meshgrid(np.linspace(0,1,n+1),[0,.45,.55,1]),-1));q=P_(V,F,UV)
        if normals(V,np.array(F))[3][2]<0:q['F']=q['F'][:,[0,2,1]]
        W=np.zeros((len(V),len(J)));W[:,JI['chest']]=.6;W[:,JI['neck']]=.4;q['W']=W;s.add(q,c)
def uvfix(q):
    """wrap texture seam to the back after a half turn"""
    U=q['UV'];V=list(q['V']);u=list(map(tuple,U));F=[]
    for f in q['F']:
        a=[u[i][0] for i in f]
        if min(a)>=1-1e-6:
            g=[]
            for i in f:V.append(q['V'][i]);u.append((u[i][0]-1,u[i][1]));g.append(len(V)-1)
            F.append(g)
        else:F.append(list(f))
    r=dict(q);r['V']=np.array(V);r['UV']=np.array(u);r['F']=np.array(F);return r
@functools.lru_cache(None)
def BD(fem):return Body(fem)
big=lambda a,b,n:n>400
def z_(lo=None,hi=None):return lambda a,b,n:(lo is None or a[2]>lo) and (hi is None or b[2]<hi)
ALL=lambda a,b,n:True
