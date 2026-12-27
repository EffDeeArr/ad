# the character creator's wardrobe: each piece split by what colours it: c its own, a the accent, f fixed, s skin
import pickle,sys
from export import *
OWN,ACC='@c','@a'
PAL=[('White','#f2ece2'),('Silver','#b4b4c0'),('Slate','#5c5a6c'),('Black','#2e2a38'),('Red','#c8343a'),('Wine','#7a2438'),('Rust','#b0552e'),('Orange','#e8842e'),('Gold','#e0b040'),('Olive','#6e7444'),('Green','#4a9a50'),('Teal','#2f8480'),('Sky','#6ab4dc'),('Blue','#3458b0'),('Purple','#6a469c'),('Pink','#e088a8'),('Brown','#6a4630'),('Tan','#c0a078')]
SKN=['#f6d2b4','#f0c4a0','#e2a67c','#d0905c','#a86c44','#8a5638','#6a4230','#4c2e26','#8fae72'];EYE=['#3f7ab0','#5ab0c8','#4a9a5a','#9a6a30','#5a3a28','#7a4a9a','#8a8c98','#d09030','#d83a30']
TOPS=['Field jacket','Button shirt','T-shirt','Long sleeve','Suit','Long coat','Scarf','Wrapped coat','Tailcoat'];LEGS=['Jeans','Cargo','Smart','Greaves','Chaps'];BOOTS=['Tall boots','Short boots','Shoes','Plated boots'];HANDS=['Bare','Gloves','Long gloves','Bracers']
ARMS=['None','Vest','Breastplate','Pauldrons','Bandolier','Spiked plate','Cape','Backpack'];HATS=['None','Goggles','Goggles up','Cap','Beanie','Helmet','Great helm','Hood','Bandana','Gas mask','Skull mask','Oni mask','Top hat','Cowboy hat','Fedora'];HV=[0,0,0,1,1,1,3,2,0,0,0,0,1,1,1]
HAIRS=['Bald','Buzz','Curtains','Spiky','Swept','Shag','Slick','Mohawk','Dreads','Afro','Long','Bob','Ponytail','Twin tails','Bun'];HST=['bald','buzz','curtain','spiky','swept','shag','slick','mohawk','dreads','afro','long','bob','pony','twin','bun'];HL=[0,0,0,0,0,0,0,0,1,0,1,1,1,1,0]
FM=[dict(mood=.6,jaw=0,chin=0),dict(mood=1,jaw=.5,chin=.4,eyw=.95,brw=1.25,mouth=3),dict(mood=.2,jaw=-.4,chin=-.2,mouth=1,eys=1.1),dict(mood=-.25,jaw=-.1,chin=.1,mouth=0,eys=1.15),dict(mood=1,jaw=.3,chin=.6,cheek=-.8,mouth=2,brw=1.1),dict(mood=.5,jaw=.7,chin=.2,cheek=.6,age=1,mouth=3,brw=1.3),dict(mood=.1,jaw=-.2,chin=.5,lid=.55,mouth=1),dict(mood=.9,jaw=.1,chin=-.3,eyw=1.1,lid=.3,mouth=0)]
FF=[dict(mood=.4,jaw=0,chin=0),dict(mood=.9,jaw=.2,chin=.3,eys=.9,mouth=3),dict(mood=-.1,jaw=-.4,chin=-.3,eys=1.2,mouth=1),dict(mood=-.35,jaw=-.2,chin=.1,eys=1.15,mouth=0),dict(mood=.8,jaw=.1,chin=.5,cheek=-.7,mouth=2,eys=.95),dict(mood=.3,jaw=.4,chin=.1,cheek=.6,age=1,eys=.85,mouth=0),dict(mood=.1,jaw=-.3,chin=.4,lid=.5,mouth=1),dict(mood=.7,jaw=-.1,chin=-.3,eyw=1.12,eys=1.05,mouth=0)]
GEOM=('jaw','chin','cheek')
if __name__=='__main__':
    t,HI,INF=pickle.load(open('/tmp/at.pk','rb'));at=Atlas();at.t=t;flags={};MO=[];TX_={};n0=0;base={}
    for nm,L in(('TOP',TOPS),('LEG',LEGS),('BOOT',BOOTS),('HAND',HANDS),('ARM',ARMS),('HAT',HATS),('HAIR',HAIRS),('UNDER',['','']) ):base[nm]=n0;n0+=len(L)
    old=set(at.t)
    for g in(0,1):
        def out(slot,M,skins=()):
            G={'c':[],'a':[],'f':[],'s':[]}
            for q in M.P:c=q['col'];G['c' if c==OWN else 'a' if c==ACC else 's' if c=='skin' else 'f'].append((q,'#d8d8d8' if c in(OWN,ACC,'skin') else c))
            b=0
            for i,l in enumerate('cafs'):
                if G[l]:b|=1<<i;MO.append(('p%s%d%s.iqm'%('mf'[g],slot,l),[('hm/sheet',model(0,0,G[l],at)[2])]))
            flags[(g,slot)]=b
        B=BD(g);wz=B.joint('pelvis')[2]+.9
        def skin_top(M):
            s=M.feet;V=B.V;low=[i for i in range(len(BV)) if V[i,2]<wz];M.dele.append(low);M.skin();M.P=[q for q in M.P if q['k']!='hand']
        def up(fn):
            M=Man(g);fn(M);skin_top(M);return M
        sh='male_casualsuit03' if not g else 'female_elegantsuit01';tee='male_casualsuit04' if not g else 'female_casualsuit01';leg=lambda a,b,n:b[2]<12.6 and b[2]-a[2]>4 and a[2]<8 or b[2]<11
        def T0(M):
            if not g:M.pack('male_casualsuit05',[(leg,None),(lambda a,b,n:n<400,ACC),(ALL,OWN)])
            else:M.pack('toigo_female_double-breasted_suit',[(lambda a,b,n:n>1700 or n>450 and n<500,None),(lambda a,b,n:n>500 and n<560 or n<100 and b[2]<12,ACC),(ALL,OWN)])
        def T1(M):M.pack(sh,[(leg,None),(ALL,OWN)])
        def T2(M):M.pack(tee,[(leg,None),(ALL,OWN)])
        def T3(M):
            if not g:M.pack('male_casualsuit03',[(leg,None),(ALL,OWN)])
            else:M.pack('female_casualsuit01',[(leg,None),(ALL,OWN)]);
            M.limb('larm',ACC,(.05,.92),off=.06,strap=1);M.belt(ACC,hgt=.5,z=.6)
        def T4(M):M.pack('toigo_male_double-breasted_suit' if not g else 'toigo_female_double-breasted_suit',[(lambda a,b,n:n>1700,None),(lambda a,b,n:n>1500 or n>100 and n<200 or n<70,OWN),(lambda a,b,n:n>450 and n<500,ACC),(ALL,'#efe9df')])
        def T5(M):T1(M);M.skirt(OWN,ln=1.,open_=.5);M.collar(OWN,h=.9);M.belt(ACC,z=.5)
        def T6(M):T2(M);M.scarf(ACC,tail=2)
        def T7(M):M.pack(sh,[(leg,None),(ALL,OWN)]);M.skirt(OWN,ln=.5,open_=.5,flare=.5);M.belt(ACC,'#c8c0b0',hgt=.85)
        def T8(M):M.pack('male_elegantsuit01' if not g else 'female_elegantsuit01',[(lambda a,b,n:b[2]<12.9,None),(ALL,OWN)]);M.skirt(OWN,ln=.75,open_=.85);M.ruff('#f0e8d4');M.belt(ACC)
        for i,f in enumerate((T0,T1,T2,T3,T4,T5,T6,T7,T8)):out(base['TOP']+i,up(f))
        jean='male_casualsuit03' if not g else 'female_casualsuit01'
        def L0(M,c=OWN):M.pack(jean,[(leg,c),(ALL,None)])
        def L1(M):L0(M);M.knee(ACC);[M.limb('uleg',OWN,(.35,.68),off=.12,sides=s,strap=1) for s in'LR']
        def L2(M):M.pack('male_elegantsuit01' if not g else 'toigo_female_double-breasted_suit',[(lambda a,b,n:(b[2]<12.8) if not g else n>1700,OWN),(ALL,None)])
        def L3(M):L0(M);M.limb('lleg',ACC,(.14,.80),off=.15,plate=1);M.knee(ACC);M.limb('uleg',ACC,(.22,.66),off=.10,plate=1)
        def L4(M):L0(M);M.limb('uleg',ACC,(.12,.96),off=.13,strap=0);M.limb('lleg',ACC,(.04,.6),off=.12,strap=0)
        for i,f in enumerate((L0,L1,L2,L3,L4)):M=Man(g);f(M);out(base['LEG']+i,M)
        def pre(f,top=None):
            M=Man(g);L0(M);(top or T1)(M);n=len(M.P);M.f();f(M);M.P=M.P[n:];return M
        for i,f in enumerate((lambda M:M.boots(OWN,h=.64),lambda M:M.boots(OWN,h=.34),lambda M:M.boots(OWN,h=0),lambda M:(M.boots(OWN,h=.5),M.limb('lleg',ACC,(.22,.84),off=.20,plate=1)))):out(base['BOOT']+i,pre(f))
        for i in range(4):
            M=Man(g)
            if i in(1,2):M.gloves(OWN,.6 if i==1 else 2.2)
            M.skin();M.P=[q for q in M.P if q['k']=='hand']
            if i==3:M.fit=None;M.limb('larm',OWN,plate=1)
            out(base['HAND']+i,M)
        AR=[lambda M:0,lambda M:M.vest(OWN,ACC,mags=3),lambda M:M.vest(OWN,plate=1,mags=0),lambda M:M.pauldron(OWN,'LR',3,1.12,trim=ACC),lambda M:M.bando(OWN),lambda M:(M.vest(OWN,plate=1,mags=0),M.pauldron(OWN,'LR',3,1.2,trim=ACC,spike='#d8d0bc')),lambda M:M.cape(OWN,ln=1.,w=1.4),lambda M:M.pack_(OWN,ACC)]
        for i,f in enumerate(AR):out(base['ARM']+i,pre(f,T0)) if i else flags.__setitem__((g,base['ARM']),0)
        HT_=[None,lambda M:M.gogg(OWN,'#e0a030'),lambda M:M.gogg(OWN,'#e0a030',up=.33),lambda M:M.hat('cap',OWN,ACC),lambda M:M.hat('beanie',OWN,ACC),lambda M:M.hat('helmet',OWN,ACC),lambda M:M.hat('great',OWN),lambda M:M.hat('hood',OWN),lambda M:M.facewrap(OWN),lambda M:M.gas(OWN,'#3a3440','#e0a030'),lambda M:M.mask(OWN,'skull'),lambda M:M.mask(OWN,'oni'),lambda M:M.hat('top',OWN,ACC),lambda M:M.hat('cowboy',OWN,ACC),lambda M:M.hat('fedora',OWN,ACC)]
        for i,f in enumerate(HT_):
            if f:M=Man(g);f(M);out(base['HAT']+i,M)
            else:flags[(g,base['HAT'])]=0
        for i,s in enumerate(HST):
            M=Man(g)
            if s!='bald':M.add(hairpart(s,g),OWN);out(base['HAIR']+i,M)
            else:flags[(g,base['HAIR'])]=0
        for i,s in enumerate(('under','underlong')):M=Man(g);M.add(hairpart(s,g),OWN);out(base['UNDER']+i,M)
        for i,F_ in enumerate(FF if g else FM):
            ge={k:v for k,v in F_.items() if k in GEOM};fe={k:v for k,v in F_.items() if k not in GEOM};H=headparts(g,**ge);MO.append(('pf%s%d.iqm'%('mf'[g],i),[('hm/f%s%ds'%('mf'[g],i),[(dict(H),'#ffffff',None)])]))
            for l,o in zip('swikb',('skin','white','iris','ink','brow')):TX_['f%s%d%s'%('mf'[g],i,l)]=face('#cdcdcd','#e8e8e8','#ffffff',g,lips='#a84a4a' if g else None,only=o,**fe)
        print('body',g,flush=True)
    for i in(1,2,3,4,5):TX_['fbeard%d'%i]=face('#ffffff','#fff000','#ffffff',0,stub={1:1,2:2,3:3,4:4,5:1}[i],only='beard') if i<5 else np.maximum(face('#ffffff','#fff000','#ffffff',0,stub=3,only='beard'),face('#ffffff','#fff000','#ffffff',0,stub=4,only='beard'))
    for i,k in enumerate((dict(scar=1),dict(scar=2),dict(scar=3),dict(patch=1),dict(paint='stripe'),dict(blush=1)),1):TX_['fextra%d'%i]=face('#f0c4a0','#fff000','#ffffff',0,only='extra',**k)
    print('sheet',at.pack());cv2.imwrite(O+'sheet.png',at.im[...,::-1])
    # enemies were laid out on the old sheet: write everything again on the new one
    EN=pickle.load(open('/tmp/en.pk','rb'));flush(EN,at);flush(MO,at)
    for n,t in TX_.items():
        if t.shape[2]==4:# keep the ink colour under clear pixels, so edges stay dark
            a=t[...,3:].astype(int);c=t[...,:3].astype(int)
            if n[-1]=='k' or n.startswith('fextra'):c=np.where(a<8,np.array([26,16,32]),c)
            else:c=np.where(a<8,255,c)
            t=np.concatenate([c,a],2).astype(np.uint8);cv2.imwrite(O+n+'.png',t[...,[2,1,0,3]])
        else:cv2.imwrite(O+n+'.png',t[...,::-1])
    sh=open('/home/claude/q3/pk2/scripts/arberia_people.shader').read().split('// creator')[0]+'// creator faces: skin first, then drawing, then the shadow over all of it\n'
    for n in TX_:
        op=n[-1]=='s' and n[1] in 'mf' and len(n)==4 and n[2].isdigit()
        sh+='hm/%s\n{\n\tsort %s\n\t{\n\t\tclampmap models/hm/%s.png\n\t\trgbGen exactVertex\n%s\t}\n}\n'%(n,'opaque' if op else '4',n,'' if op else '\t\tblendFunc blend\n')
    sh+='hm/framp\n{\n\tsort 5\n\t{\n\t\tclampmap models/hm/ramp.png\n\t\ttcGen lightmap\n\t\tblendFunc filter\n\t\trgbGen identity\n\t}\n}\n';open('/home/claude/q3/pk2/scripts/arberia_people.shader','w').write(sh)
    b3=lambda c:'{%d,%d,%d}'%tuple(int(x) for x in up_(hx(c)));q=lambda L:'{'+','.join('"%s"'%x for x in L)+'}'
    h='// made by hm/pmods.py\nenum{HP_TOP=%d,HP_LEG=%d,HP_BOOT=%d,HP_HAND=%d,HP_ARM=%d,HP_HAT=%d,HP_HAIR=%d,HP_UNDER=%d,HP_N=%d};\n'%(*[base[k] for k in('TOP','LEG','BOOT','HAND','ARM','HAT','HAIR','UNDER')],n0)
    h+='enum{HPTOP=%d,HPLEG=%d,HPBOOT=%d,HPHAND=%d,HPARM=%d,HPHAT=%d,HPHR=%d,HPCO_N=%d,HPSK_N=%d,HPEY_N=%d};\n'%(len(TOPS),len(LEGS),len(BOOTS),len(HANDS),len(ARMS),len(HATS),len(HAIRS),len(PAL),len(SKN),len(EYE))
    h+='static const byte HPCO[HPCO_N][3]={%s},HPSK[HPSK_N][3]={%s},HPEY[HPEY_N][3]={%s},HPHV[HPHAT]={%s},HPHL[HPHR]={%s};\n'%(','.join(b3(c) for _,c in PAL),','.join(b3(c) for c in SKN),','.join('{%d,%d,%d}'%tuple(int(x) for x in np.clip(hx(c)*1.1,0,255)) for c in EYE),','.join(map(str,HV)),','.join(map(str,HL)))
    h+='static const byte HPF[2][HP_N]={'+','.join('{'+','.join(str(flags.get((g,i),0)) for i in range(n0))+'}' for g in(0,1))+'};\n#ifdef HM_NAMES\n'
    for n,L in(('HNCO',[a for a,_ in PAL]),('HNTOP',TOPS),('HNLEG',LEGS),('HNBOOT',BOOTS),('HNHAND',HANDS),('HNARM',ARMS),('HNHAT',HATS),('HNHR',HAIRS),('HNBEARD',['None','Stubble','Full','Goatee and moustache','Moustache','Goatee']),('HNEXTRA',['None','Eye scar','Nose scar','Plaster','Eyepatch','War paint','Blush'])):h+='static const char*const %s[]=%s;\n'%(n,q(L))
    open('/home/claude/q3/src/arb_hmp.h','w').write(h+'#endif\n');print(len(MO),'pieces',{k:v for k,v in flags.items() if k[0]==0})
