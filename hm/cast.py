# the enemies. original designs, one for each old model number, grouped by where they fight
from wear import *
import random
def bot(z=12):return z_(None,z)
def recipe(kind,theme,gun,var):
    """gun 0 pistol 1 shotgun 2 smg 3 rifle 4 axe 5 hammer 6 sword 7 daggers"""
    R=np.random.RandomState(900+kind*7);pk=lambda L:L[R.randint(len(L))];fem=[0,1,0][var] if gun not in(4,5) else [0,0,1][var] if gun==4 else 0
    if theme==1:fem=var==1
    M=Man(fem,kind);M.pal=None
    def base(top,pant,shirt=None,jean=1):
        i=pk(['male_casualsuit03','male_casualsuit05','male_casualsuit06','male_casualsuit04'] if jean!=5 else ['male_casualsuit05']) if not fem else pk(['female_casualsuit01','female_sportsuit01'] if jean!=5 else ['female_casualsuit01'])
        if jean==3:i='male_casualsuit03' if not fem else 'female_casualsuit01'
        M.pack(i,[(lambda a,b,n:b[2]<12.4 and b[2]-a[2]>5,pant),(lambda a,b,n:i=='male_casualsuit05' and n<400,shirt or '#c8bca0'),(ALL,top)]);return i
    if theme==0:# dungeon raiders: scavenged armour, one loud colour each
        A=[('#8f3b3a','#3d3a4c','#c9a24a'),('#3f6f78','#4a4038','#d8743a'),('#b8862e','#38404e','#a33a3a'),('#5b4a86','#3a3a44','#6fb0a0'),('#4f7a48','#4a3c34','#d8b84a'),('#b0552e','#3a4650','#e0d0a8'),('#2f5a92','#443a40','#c84848'),('#7d3560','#33384a','#e0a040')][kind%8];a,b,t=A;lea=pk(['#5a4030','#4a3834','#6a4a34'])
        if gun==0:base(a,b,t,5 if var==0 else 3);M.boots(lea);M.gloves('#3a3038',.9);M.skin();M.belt(lea,holster=lea,pouch=2);M.limb('larm',lea,sides='L');(M.pauldron('#8a8590','L',2) if var!=1 else M.bando(lea));(M.scarf(t) if var!=2 else M.gogg('#3a3038','#e0a030',up=.33))
        if gun==1:base(a,b,t,5);M.boots(lea,h=.7);M.gloves(lea);M.skin();M.vest(pk(['#5a6248','#54505e','#6a5a40']),mags=0);M.bando('#4a3428');M.belt(lea,pouch=4);M.pauldron(t,'LR',2,1.05);M.knee('#8a8590');(M.hat('beanie',t,a) if var==0 else M.facewrap(t) if var==2 else None)
        if gun==2:base(a,b,t,3);M.boots('#3a343e');M.gloves('#3a3038');M.skin();M.vest('#4a4654','#3a3644',mags=3);M.belt('#3a343e',pouch=2);M.knee('#6a6674');M.limb('larm','#4a4654',plate=1);(M.gas('#5a6248') if var==2 else M.gogg('#3a3038',t) if var==0 else M.facewrap(t));(M.hat('helmet','#5a6248') if var==2 else None)
        if gun==3:base(a,b,t,3);M.boots(lea,h=.7);M.gloves(lea);M.skin();M.belt(lea,pouch=3);M.bando(lea);M.cape(t,ln=.62,w=1.3,torn=1);(M.hat('hood',t) if var==0 else M.scarf(t));(M.facewrap('#3a3644') if var==0 else None);M.limb('lleg','#8a8590',(.62,.86),plate=1) if 0 else None
        if gun==4:base('#3a3644','#2f2c3a',a,3);M.boots('#4a3834',h=.7);M.gloves('#2f2c3a');M.skin();M.cape(['#4a2430','#2c3a48','#3a4a34'][var],ln=1.,w=1.45,torn=1);M.hat('hood',['#4a2430','#2c3a48','#3a4a34'][var]);M.mask('#e8dcc4',['skull','slit','oni'][var]);M.belt('#5a4030',pouch=2);M.limb('larm','#8a8590',plate=1);M.skirt(['#4a2430','#2c3a48','#3a4a34'][var],ln=.6,open_=.9,off=.10)
        if gun==5:c=['#7c7f8e','#8a6a4a','#5f6f86'][var];base('#4a4048','#3f3a40',None,3);M.boots('#4a3a34',h=.5);M.gloves('#54505a');M.skin();M.vest(c,plate=1,mags=0);M.pauldron(c,'LR',3,1.18,trim=t,spike='#d8d0bc' if var!=1 else None);M.limb('larm',c,plate=1);M.limb('lleg',c,(.16,.78),off=.16,plate=1);M.knee(t);M.belt(lea,z=.2);M.skirt(t,ln=.42,open_=.7,flare=.4,off=.10);(M.hat('great',c) if var!=2 else (M.hat('helmet',c),M.mask(t,'oni')))
        if gun==6:c=['#26283a','#6e2230','#1f3a40'][var];base(c,c,None,3);M.boots('#2a2430',h=.55);M.gloves('#2a2430');M.skin();M.belt(t,'#c8c0b0',hgt=.8);M.skirt(c,ln=.55,open_=.55,flare=.5);M.limb('larm','#6a6674',plate=1);M.limb('lleg','#6a6674',(.3,.8),off=.14,plate=1);M.facewrap(c,.40);M.scarf(t,tail=2,r=.36);M.pauldron('#54505e','LR',2,1.0,trim=t)
        if gun==7:base(a,b,t,3);M.boots(lea,h=.5);M.gloves(lea,.5);M.skin();M.belt(lea,pouch=5);M.bando(lea);M.limb('larm',lea);M.limb('uleg',lea,(.35,.55),sides='R');M.hat('hood',a);M.facewrap(t) if var==0 else None
    if theme==1:# circus staff gone bad
        c1,c2=[('#a82e38','#e0b84a'),('#5a3a8a','#e07a9a'),('#2f7a78','#e0a03a')][var%3] if kind<9 else [('#2f4f9a','#e0c050'),('#a82e38','#f0e4c8'),('#e07a2a','#5a3a8a')][var%3];st=lambda cn:([cn.poly([(x,0),(x+.09,0),(x+.09,1),(x,1)],110) for x in np.linspace(0,.9,6)])
        M.pack('male_elegantsuit01' if not fem else 'female_elegantsuit01',[(lambda a,b,n:b[2]<12.6,'#f0e4c8' if var==0 else '#3a3044'),(ALL,c1)] if not fem else [(lambda a,b,n:b[2]<11.6,None),(ALL,c1)])
        if fem:M.pack('female_sportsuit01',[(lambda a,b,n:b[2]<11.8 and b[2]-a[2]>4,c2)])
        M.boots('#2a2430' if not fem else c1,h=.0 if var==0 else .55);M.gloves('#f0ece0',.5);M.skin();M.skirt(c1,ln=.62 if gun<3 else .8,open_=.75);M.ruff('#f0e8d4');M.belt(c2,'#f0e4c8');
        (M.hat('top','#2a2434' if var!=1 else c1,c2,tilt=-.12 if var else .0) if gun<3 else M.hat('bowler',c1,c2));M.pauldron(c2,'LR',1,1.0) if gun==3 else None;M.face='clown'
    if theme==2:# the city that never colours in: greys, one red
        g=[('#4a4850','#34323a'),('#d2cec8','#8a868c'),('#77747c','#46434c')][var]
        if var!=1:M.pack('toigo_male_double-breasted_suit' if not fem else 'toigo_female_double-breasted_suit',[(lambda a,b,n:n>1700,g[1]),(lambda a,b,n:n>1500 or n<100 and a[2]<13,g[0]),(lambda a,b,n:n>450 and n<500,'#c02830'),(lambda a,b,n:n>100 and n<200,g[0]),(ALL,'#e8e4dc')])
        else:M.fem=0;M.B=BD(0);M.pack('male_elegantsuit01',[(bot(12.4),g[1]),(ALL,'#5a565e')]);fem=0
        M.boots('#24222a',h=0);M.skin() if var else (M.gloves('#24222a',.4),M.skin());
        if var:M.skirt(g[0] if var==2 else '#5a565e',ln=.95,open_=.35);M.collar(g[0] if var==2 else '#5a565e',h=.9);M.belt(g[1],'#a8a4a0',z=.5)
        M.hat('fedora',g[0],'#c02830' if var==0 else '#24222a',tilt=.06);M.noir=1
    if theme==3:# badland raiders: rust, leather and gas masks
        a=pk(['#9a6a3a','#8a5a48','#7a7a52','#a07a4a']);b=pk(['#5a5048','#4a4a44','#6a5a48']);t=pk(['#b0452a','#c8963a','#5a7a80']);lea=pk(['#4a3428','#5a4030']);base(a,b,'#b8a888',5 if gun in(0,1,3) else 3);M.boots(lea,h=.62);M.gloves(lea);M.skin();M.belt(lea,pouch=3);M.bando(lea);rust=pk(['#8a6a5a','#7a7270','#96603c'])
        M.pauldron(rust,pk(['L','R','LR']),2,1.12,trim=lea,spike='#c8c0b0' if gun in(4,5,1) else None);M.knee(rust)
        if gun in(1,5):M.vest(rust,plate=1,mags=0)
        if gun in(2,3):M.pack_('#6a5a40')
        if gun==5:M.pack_(t,tank=1);M.pauldron(rust,'LR',3,1.2,spike='#c8c0b0')
        k=kind%5
        if k==0:M.gas(lea,'#3a3430',t)
        elif k==1:M.facewrap(t);M.gogg('#3a3430','#e0a030')
        elif k==2:M.hat('helmet',rust);M.gogg('#3a3430',t)
        elif k==3:M.hat('hood','#8a7a5a');M.gogg('#3a3430','#6ab0c0');M.facewrap(lea)
        else:M.scarf(t);M.gogg('#3a3430','#e0a030',up=.33)
        if gun==4:M.cape('#8a7a5a',ln=.6,w=1.2,torn=1)
    if theme==4:# outlaws
        a=pk(['#b89a78','#8a3a34','#4a6a80','#d8c8a8','#6a5a3a']);b=pk(['#4a4a5a','#5a4636','#3a3438']);t=pk(['#a83028','#d0a040','#2f5a6a']);lea=pk(['#5a3a24','#3a2620','#6a4a2c']);ht=pk(['#7a5638','#2c2628','#b89868','#5a4a40']);co=pk(['#6a4a30','#3a3438','#8a6a4a'])
        base(a if var else co,b,None,3);M.boots(lea,h=.58);M.skin();M.belt(lea,holster=lea,pouch=0);M.limb('lleg',lea,(.0,.35)) if 0 else None
        if var==0:M.skirt(co,ln=1.0,open_=.6);M.collar(co,h=.8)
        if var==1:M.bando(lea)
        if var==2 or gun==1:M.vest(co,mags=0)
        M.hat('cowboy',ht,t);(M.facewrap(t) if (kind%3)!=1 else M.scarf(t,tail=0,r=.30))
    return M
CHM=[[[0,17,19],[11,16,31],[2,20,25],[12,22,24],[21,23,26],[15,18,27],[13,32,52],[1,3,4]],[[6,7,8],[6,7,8],[6,7,8],[9,10,14]],[[28,29,30]],[[42,46,48],[34,36,43],[37,39,40],[35,41,45],[38,47,38],[50,50,50],[44,44,44],[49,49,49]],[[57,60,62],[54,55,56],[57,60,62],[58,59,61]]]
CASTL={}
for t,G in enumerate(CHM):
    for g,L in enumerate(G):
        for v,k in enumerate(L):CASTL.setdefault(k,(t,g,v))
