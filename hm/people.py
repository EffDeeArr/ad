# townsfolk, the dead, and what they hold
from cast import *
def town(k):
    """0-9 locals, 10 Dusty Reed, 11 Rio Vance, 12-13 locals, 14 outlaw, 15-17 deputies"""
    R=np.random.RandomState(40+k);pk=lambda L:L[R.randint(len(L))];fem=k in(12,13,16);M=Man(fem,k);lea=pk(['#5a3a24','#3a2620','#6a4a2c'])
    a=['#d8c8a8','#8a3a34','#4a6a80','#6a7a4a','#b89a78','#c8a0a8','#7a5a8a','#e8e0d0','#d8d0c8','#3a4a6a','#b0522e','#2f6a6a','#c0a060','#6a3038','#2a2830','#b8a888','#a89878','#8a8a78'][k];b=pk(['#4a4a5a','#5a4636','#3a3438','#6a5a48']);i='male_casualsuit03' if not fem else 'female_casualsuit01'
    M.pack(i,[(lambda x,y,n:y[2]<12.4 and y[2]-x[2]>5,b if k!=8 else '#5a3040'),(ALL,a)]);M.boots(lea,h=.55);M.skin();M.belt(lea,holster=lea if k in(10,11,14,15,16,17) else None)
    if k in(7,13,9):M.vest('#3a2a34' if k==7 else lea,mags=0) if k!=7 else M.hat('bowler','#2c2628','#8a3a34')
    if k==9:M.hat('fedora','#4a4048','#8a3a34')
    if k in(0,2,6,12,13):M.hat('cowboy',pk(['#b89868','#7a5638','#5a4a40']),pk(['#a83028','#2f5a6a','#d0a040']))
    if k==10:M.bando(lea);M.scarf('#d8b04a',tail=1,r=.32);M.hat('cowboy','#8a5a34','#d8b04a');M.gloves
    if k==11:M.scarf('#c83a30',tail=1,r=.32);M.hat('cowboy','#e0d4b8','#c83a30');M.limb('lleg',lea,(.05,.4))
    if k==14:M.skirt('#3a3438',ln=1.,open_=.55);M.collar('#3a3438');M.hat('cowboy','#2c2628','#a83028');M.scarf('#a83028',tail=0,r=.3)
    if k>=15:
        M.vest('#4a3a30',mags=0);M.hat('cowboy',['#7a5638','#5a4a40','#9a7a50'][k-15],'#2c2628');cn=Cn(64,64);cn.rect(0,0,1,1,230);st=[(.5+.42*math.cos(q*math.pi/5-math.pi/2)*(1 if q%2==0 else .42),.5+.42*math.sin(q*math.pi/5-math.pi/2)*(1 if q%2==0 else .42)) for q in range(10)];cn.poly(st,255,4);p=M.B.joint('chest')+[0,.85,1.25];r=M.f().ray(p,np.array([1.,0,0])) or 1.;q=lathe(p+[r+.30,0,0],[(.34,0),(.34,.05),(0,.07)],5,up=(1,.1,.1),fwd=(0,0,1));M.add(rigid(q,'chest',M.B),'#e8c040')
    return M
def dead(k):
    M=Man(k%2,k);M.pack('male_casualsuit04' if not k%2 else 'female_casualsuit02',[(lambda x,y,n:y[2]<12.4 and n>300,['#4a4438','#3f4450'][k%2]),(lambda x,y,n:n<300,None),(ALL,['#6a6450','#5a4a48'][k%2])]);M.feet=0;M.skin();M.limb('larm','#c8bca0',(.35,.85),sides='LR'[k%2]);M.scarf('#8a8468',tail=1,r=.28) if k%2 else M.belt('#4a3a2c');M.head='open';return M
def held():
    """axe, sledge, sword, dagger: origin at the fist, blade up z and forward x"""
    P=[]
    def g(L):P.append(L)
    wd='#6a4630';st='#c4c8d4';dk='#4a4654'
    def blade(pts,th,z0=0):# flat blade in x,z with a thick spine
        pts=np.array(pts,float);n=len(pts);c=pts.mean(0);V=[(p[0],y,p[1]) for y in(th*.12,-th*.12) for p in pts]+[(c[0],th,c[1]),(c[0],-th,c[1])];F=[]
        for i in range(n):j=(i+1)%n;F+=[(2*n,i,j),(2*n+1,n+j,n+i),(i,n+i,n+j),(i,n+j,j)]
        q=P_(V,F,np.zeros((len(V),2))+.5);nn=normals(q['V'],q['F']);
        if nn[2*n][1]<0:q['F']=q['F'][:,[0,2,1]]
        return q
    a=[(lathe((0,0,-7.2),[(.17,0),(.20,.1),(.16,.4),(.15,11.6),(.20,12.0),(0,12.1)],7),wd),(blade([(.2,3.2),(1.6,4.0),(3.6,3.6),(5.2,2.2),(5.9,.6),(4.4,1.7),(2.6,2.3),(.2,2.4)],.16),st),(lathe((0,0,2.2),[(.30,0),(.34,.2),(.34,1.2),(.28,1.4)],7),dk),(tube([[0,0,-1.6],[0,0,1.2]],.21,7),'#a83a34')];g(a)
    q=box((0,0,3.7),(1,0,0),(0,0,1),(3.4,1.6,1.7),.18);cn=Cn(64,64);cn.rect(0,0,1,1,215,4);cn.line([(0,.5),(1,.5)],2,140);q['tex']=cn.tex();b=[(lathe((0,0,-6.2),[(.20,0),(.22,.1),(.18,.4),(.17,9.4)],7),wd),(q,'#8a8898'),(box((1.75,0,3.7),(1,0,0),(0,0,1),(.3,1.9,2.0),.2),'#d8743a'),(box((-1.75,0,3.7),(-1,0,0),(0,0,1),(.3,1.9,2.0),.2),'#d8743a')];g(b)
    s=[(tube([[0,0,-2.4],[0,0,.75]],.17,7),'#2f2c3a'),(lathe((0,0,.75),[(.55,0),(.58,.05),(.58,.14),(.3,.18)],8),'#d8b04a'),(blade([(-.16,.9),(.20,.9),(.34,4.5),(.62,8.0),(.95,9.6),(.38,9.1),(.05,6.0),(-.12,3.0)],.08),'#dfe4ee')];g(s)
    d=[(tube([[0,0,-.95],[0,0,.65]],.16,6),'#4a3028'),(box((0,0,.72),(1,0,0),(0,0,1),(.95,.36,.16),.2),'#d8b04a'),(blade([(-.24,.8),(.28,.8),(.36,2.4),(.05,4.1),(-.22,2.6)],.10),'#dfe4ee')];g(d)
    e=[(lathe((0,0,-.25),[(.30,0),(.50,.12),(.46,.34),(.30,.42),(0,.44)],9),'#a01c24'),(lathe((0,0,.05),[(.15,0),(.17,.42),(.13,.50),(0,.44)],7),'#efe4d0')];g(e)# raw end
    g([(lathe((0,0,-2.4),[(.13,0),(.16,.1),(.15,4.2),(.26,4.4),(.28,5.1),(0,5.2)],8),'#6a4630'),(lathe((0,0,2.6),[(.20,0),(.36,.35),(.30,.8),(.12,1.3),(0,1.6)],7),'#ff9a2e')])# torch
    g([(lathe((0,0,0),[(.16,0),(.20,.1),(.20,13.2),(.50,13.3),(.52,13.55),(.20,13.65)],8),'#c8323c'),(lathe((0,0,.8),[(.21,0),(.215,.05),(.215,1.4),(.21,1.45)],8),'#f0e4c8'),(lathe((0,0,6.2),[(.21,0),(.215,.05),(.215,1.4),(.21,1.45)],8),'#f0e4c8')])# stilt
    return P
def troupe(k):
    """1 juggler 2 knife thrower 3 fire breather 4 strongman 5 acrobat 6 stilt walker 7 clown 8 ringmaster"""
    M=Man(1 if k in(2,5) else 0,k);lw=lambda a,b,n:b[2]<12.6 and b[2]-a[2]>5
    if k==1:
        M.pack('male_casualsuit03',[(lw,'#e0b84a'),(ALL,'#c8323c')]);M.boots('#c8323c',h=.3);M.gloves('#f0ece0',.5);M.skin();M.limb('uarm','#e0b84a',(.3,.75));M.limb('larm','#4a9a50',(.1,.5));M.limb('uleg','#c8323c',(.3,.6));M.limb('lleg','#4a9a50',(.1,.4));M.ruff('#f0e8d4');M.belt('#2a2434','#e0c050')
        M.head='hat';M.onhead(lathe(np.array([-.05,0,0]),[(.40,.70),(.425,.71),(.42,.82),(.37,.97),(.22,1.07),(0,1.09)],14,sx=1.15),'#4a9a50')
        for a,c in((1.45,'#c8323c'),(-1.45,'#e0b84a'),(3.14,'#5a3a8a')):
            d=np.array([math.cos(a),math.sin(a),0]);P=[np.array([-.05,0,.90])+d*r+[0,0,z] for r,z in((.18,.02),(.42,.26),(.68,.24),(.84,.0),(.88,-.16))];M.onhead(tube(P,[.24,.20,.14,.08,.03],8),c);M.onhead(lathe(P[-1]-[0,0,.11],[(0,0),(.055,.03),(.06,.08),(0,.13)],8),'#f0c850')
    if k==2:M.pack('female_casualsuit01',[(lw,'#2c2836'),(ALL,'#e8e0d0')]);M.boots('#2a2434',h=.75);M.gloves('#2a2434',.5);M.skin();M.vest('#2c2836',mags=0);M.belt('#c8323c','#e0c050',hgt=.8);M.bando('#5a3a28');M.limb('uleg','#5a3a28',(.4,.55),sides='R');M.facewrap('#c8323c',.36)
    if k==3:M.pack('male_casualsuit03',[(lw,'#3a2430'),(ALL,None)]);M.dele=[np.array([i for i in range(len(BV)) if M.B.V[i,2]<11.2])];M.boots('#2a2430',h=.7);M.skin();M.belt('#e8842e','#e0c050',hgt=.85);M.skirt('#c8502c',ln=.45,open_=.8,flare=.5);M.limb('larm','#5a3a28',plate=0);M.bando('#5a3a28')
    if k==4:M.pack('male_worksuit01',[(lambda a,b,n:n>2000,'#c8323c'),(ALL,None)]);M.dele=[M.dele[0]] if 0 else [np.array([i for i in range(len(BV)) if M.B.V[i,2]<11.6])];M.boots('#2a2434',h=.6);M.skin();M.belt('#5a3a28','#e0c050',hgt=1.0,off=.16);M.limb('larm','#5a3a28',(.5,.95),strap=1)
    if k==5:M.pack('female_sportsuit01',[(ALL,'#6a3a9a')]);M.boots('#e0b84a',h=.0);M.gloves('#e0b84a',1.8);M.skin();M.belt('#e0b84a','#f0e4c8');M.limb('uleg','#e0b84a',(.5,.62),off=.05);M.limb('lleg','#e0b84a',(.05,.18),off=.05)
    if k==6:M.pack('male_elegantsuit01',[(lambda a,b,n:b[2]<12.6,'#f0e4c8'),(ALL,'#2f6a9a')]);M.boots('#2a2434',h=0);M.gloves('#f0ece0',.5);M.skin();M.skirt('#2f6a9a',ln=.7,open_=.8);M.ruff('#f0e8d4');M.belt('#c8323c');M.limb('uleg','#c8323c',(.35,.6));M.limb('lleg','#c8323c',(.1,.35));M.hat('top','#c8323c','#f0e4c8',tilt=-.1)
    if k==7:
        M.pack('toigo_male_double-breasted_suit',[(lambda a,b,n:n>1700,'#3a8a9a'),(lambda a,b,n:n>1500 or n>100 and n<200,'#e8b83a'),(lambda a,b,n:n>450 and n<500,'#c8323c'),(ALL,'#f0ece0')]);M.boots('#c8323c',h=0);M.gloves('#f0ece0',.5);M.skin();M.ruff('#f0e8d4');p=M.f()
        for z,c in((14.6,'#c8323c'),(13.5,'#4a9a50'),(12.4,'#5a3a8a')):q=np.array([M.B.joint('chest')[0],0,z]);r=p.ray(q,np.array([1.,0,0])) or 1.5;M.add(rigid(lathe(q+[r+.05,0,0],[(.30,0),(.30,.12),(.12,.26),(0,.28)],9,up=(1,0,0),fwd=(0,0,1)),'chest' if z>13 else 'spine',M.B),c)
        M.onhead(lathe(np.array([.44,0,.335]),[(0,-.07),(.06,-.03),(.07,.02),(.04,.07),(0,.08)],9,up=(1,0,0),fwd=(0,0,1)),'#d8242e');M.onhead(lathe(np.array([-.02,.12,1.0]),[(.20,0),(.20,.02),(.12,.03),(.11,.18),(0,.19)],10,up=(-.1,.25,1)),'#5a3a8a')
        for q in[hair('afro',2)]:q['V'][:,2]=np.minimum(q['V'][:,2],1.02);M.onhead(dict(q,tex=hairtex()),'#e8642e');M.head='hat'
    if k==8:M.pack('male_elegantsuit01',[(lambda a,b,n:b[2]<12.6,'#f0ece0'),(ALL,'#b02430')]);M.boots('#241f2c',h=.75,trim=1);M.gloves('#f0ece0',.5);M.skin();M.skirt('#b02430',ln=.9,open_=.8);M.belt('#241f2c','#e0c050');M.pauldron('#e0b84a','LR',1,1.1);M.cape('#241f2c',ln=.95,w=1.3);M.hat('top','#241f2c','#b02430');M.collar('#e0b84a',h=.7)
    return M
