import cairocffi as C,json,math,random,os,struct,shutil,glob,subprocess
import numpy as np
from PIL import Image
from conv import md3,O,D
U=O+'ui/';os.makedirs(U,exist_ok=True);os.makedirs(O+'models/w',exist_ok=True);os.makedirs(O+'models/p',exist_ok=True);shutil.rmtree(O+'spr',ignore_errors=True);os.makedirs(O+'spr')
INK=(.086,.07,.13);PAPER=(.855,.808,.71);PAPER2=(.75,.69,.69);PLUM=(.36,.31,.53);GOLD=(.86,.68,.22);GOLD2=(.83,.6,.17);RED=(.85,.16,.27);RED2=(.95,.33,.38);WH=(.9,.88,.86)
S=2
def surf(w,h):
    s=C.ImageSurface(C.FORMAT_ARGB32,w*S,h*S);c=C.Context(s);c.scale(S,S);return s,c
def save(s,n):
    s.flush();w,h=s.get_width(),s.get_height();a=np.frombuffer(s.get_data(),np.uint8).reshape(h,w,4).astype(np.float32);al=np.maximum(a[...,3:],1);o=np.empty_like(a);o[...,:3]=np.clip(a[...,2::-1]*255/al,0,255);o[...,3]=a[...,3]
    Image.fromarray(o.astype(np.uint8)).save(U+n+'.png')
def poly(c,p):
    c.move_to(*p[0]);[c.line_to(*q) for q in p[1:]];c.close_path()
def wob(w,h,m,sd,k=5):
    r=random.Random(sd);j=lambda:r.uniform(-k,k)*.5
    if h<76:
        m=2;z=min(k,3)*.45;t=lambda:r.uniform(0,z);return[(m+t(),m+t()),(w*.5,m+t()*.5),(w-m-t(),m+t()),(w-m-t(),h-m-t()),(w*.5,h-m-t()*.5),(m+t(),h-m-t())]
    return[(m+j(),m+j()+k*.4),(w*.5,m+j()*.5),(w-m-4+j(),m+j()),(w-m-2+j()*.5,h*.45),(w-m+j()*.4,h-m-6+j()),(w*.5,h-m-3+j()*.5),(m+5+j(),h-m-2+j())]
def card(n,w,h,sd,a=PAPER,b=PAPER2,sh=PLUM,k=5,lw=2.2,ds=(4,5),m=6):
    s,c=surf(w,h);p=wob(w-ds[0],h-ds[1],m,sd,k)
    c.save();c.translate(*ds);poly(c,p);c.set_source_rgb(*sh);c.fill();c.restore();poly(c,p);c.set_source_rgb(*a);c.fill()
    c.save();poly(c,p);c.clip();poly(c,[(0,h*.82),(w,h*.5),(w,h),(0,h)]);c.set_source_rgb(*b);c.fill();c.set_source_rgba(1,1,.95,.5);c.set_line_width(5);c.move_to(0,m+1);c.line_to(w,m+1);c.stroke();c.restore()
    poly(c,p);c.set_source_rgb(*INK);c.set_line_width(lw);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke();save(s,n)
if __name__=='__main__':
    for i in range(3):card(f'card{i}',280,380,11+i*7)
    for i in range(3):card(f'cardh{i}',280,380,11+i*7,(.95,.91,.8),(.86,.8,.78),GOLD)
    card('label',240,60,3,GOLD,GOLD2,INK,5,2.4,(4,4));card('btn1',270,72,5,GOLD,GOLD2,PLUM,4);card('btn1h',270,72,5,(.98,.82,.36),(.93,.7,.25),PLUM,4)
    card('btn2',370,56,8,PAPER,PAPER2,PLUM,4);card('btn2h',370,56,8,(.96,.92,.82),(.88,.82,.8),GOLD,4);card('btn3',180,54,9,PAPER,PAPER2,PLUM,4);card('btn3h',180,54,9,(.96,.92,.82),(.88,.82,.8),GOLD,4)
    card('panel',366,160,21,WH,(.76,.74,.78),INK,7,3,(5,5));card('tag',160,48,22,(.96,.82,.29),GOLD,INK,5,3,(4,4));card('panelb',400,72,31,WH,(.76,.74,.78),INK,6,3,(5,5));card('tagb',210,46,32,(.66,.33,.9),(.55,.25,.8),INK,5,3,(4,4));card('mapf',220,218,23,WH,(.76,.74,.78),INK,7,3,(5,5));card('tip',420,60,24,PAPER,PAPER2,PLUM,4)
    for i in range(3):
        for h in(150,190,230):card(f'pcard{i}_{h}',272,h,11+i*7,ds=(5,6));card(f'pcardh{i}_{h}',272,h,11+i*7,(.95,.91,.8),(.86,.8,.78),GOLD,ds=(5,6))
    card('labelr',240,60,3,(1,.84,.38),(1,.72,.17),INK,5,2.4,(4,4));card('none',134,40,9,PAPER,PAPER2,PLUM,3);card('noneh',134,40,9,(.96,.92,.82),(.88,.82,.8),GOLD,3)
    card('sec',668,68,41,PAPER,PAPER2,PLUM,4,ds=(7,7));card('sech',668,68,41,(.96,.92,.82),(.88,.82,.8),GOLD,4,ds=(7,7));card('setp',668,610,42,PAPER,PAPER2,PLUM,5,ds=(7,7));card('sel',210,36,43,(.95,.92,.85),(.88,.84,.8),INK,3,2,(2,2));card('selh',210,36,43,(1,.97,.9),(.95,.9,.86),GOLD,3,2,(2,2))
    y,x=np.mgrid[0:128,0:160];d=np.clip(1-np.maximum(np.maximum(20-x,x-139)/20,np.maximum(20-y,y-107)/20).clip(0),0,1)**2;v=np.zeros((128,160,4),np.uint8);v[...,:3]=(255,176,60);v[...,3]=(d*190).astype(np.uint8);Image.fromarray(v).save(U+'rglow.png')
    for f in glob.glob(D+'ab/*.png'):Image.open(f).convert('RGBA').save(U+('ab_'+os.path.basename(f)[2:] if os.path.basename(f)[:2]=='b_' else 'pi_'+os.path.basename(f)))
    def bar(n,w,h,f,f2):
        s,c=surf(w,h);p=[(14,6),(w-8,12),(w-18,h-6),(6,h-14)] if h>30 else [(9,4),(w-5,6),(w-10,h-4),(5,h-6)]
        c.save();c.translate(2,3);poly(c,p);c.set_source_rgb(*INK);c.set_line_width(8);c.set_line_join(C.LINE_JOIN_MITER);c.stroke_preserve();c.fill();c.restore();poly(c,p);c.set_source_rgb(*f);c.fill()
        if f2:poly(c,[(14,6),(w-8,12),(w-11,20),(12,14)] if h>30 else [(9,4),(w-5,6),(w-6,12),(8,10)]);c.set_source_rgb(*f2);c.fill()
        poly(c,p);c.set_source_rgb(*INK);c.set_line_width(4);c.stroke();save(s,n)
    bar('hp',310,56,RED,RED2);bar('hp0',310,56,(.2,.13,.2),None);bar('am',220,40,(.93,.69,.3),(.99,.82,.47));bar('am0',220,40,(.2,.16,.2),None);bar('boss',360,26,(.6,.25,.85),(.72,.42,.95));bar('boss0',360,26,(.2,.13,.2),None)
    s,c=surf(90,48);c.rectangle(2,2,86,44);c.set_source_rgb(.95,.83,.31);c.fill();save(s,'abl')
    s,c=surf(32,32);
    def star(c,x,y,r):
        for i in range(8):
            a=i*math.pi/4;q=r if i%2==0 else r*.3;(c.move_to if i==0 else c.line_to)(x+q*math.sin(a),y-q*math.cos(a))
        c.close_path()
    star(c,16,16,13);c.set_source_rgb(1,.8,.3);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(2);c.stroke();save(s,'star')
    s,c=surf(32,32);c.set_antialias(C.ANTIALIAS_NONE);sk=["..######..",".########.","##########","##..##..##","##..##..##","####..####",".########.","..#.##.#..","..#.##.#.."]
    c.rectangle(3,2,26,23);c.set_source_rgb(*INK);c.fill();c.rectangle(6,24,20,7);c.fill()
    for y,r in enumerate(sk):
        for x,q in enumerate(r):
            if q=='#':c.rectangle(6+x*2,4+y*2.7,2,2.7)
    c.set_source_rgb(1,1,1);c.fill();save(s,'skull')
    s,c=surf(32,32);c.arc(16,16,13,0,7);c.set_source_rgb(*INK);c.fill();c.arc(16,16,10,0,7);c.set_source_rgb(.96,.77,.25);c.fill();c.rectangle(14,9,4,14);c.set_source_rgb(.7,.48,.1);c.fill();save(s,'coin')
    s,c=surf(32,32);poly(c,[(2,8),(29,8),(29,16),(16,16),(14,26),(6,26),(8,16),(2,16)]);c.set_source_rgb(.45,.45,.55);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(2.5);c.stroke();save(s,'gun')
    s,c=surf(8,8);c.set_source_rgb(1,1,1);c.paint();save(s,'white')
    s,c=surf(32,32);c.arc(16,16,5,0,7);c.set_source_rgb(1,1,1);c.fill();save(s,'dot')
    s,c=surf(24,24);poly(c,[(4,4),(21,12),(4,20),(9,12)]);c.set_source_rgb(1,1,1);c.fill();save(s,'arrow')
    s,c=surf(32,32);poly(c,[(4,3),(4,25),(10,20),(14,29),(19,27),(15,18),(23,18)]);c.set_source_rgb(.98,.95,.88);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(2.6);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke();save(s,'cur')
    y,x=np.mgrid[0:256,0:256];d=np.clip((np.hypot(x-127.5,y-127.5)/127.5-.62)/.75,0,1)**1.6;v=np.full((256,256,4),255,np.uint8);v[...,3]=(d*255).astype(np.uint8);Image.fromarray(v).save(U+'vig.png')
    d=np.clip((np.hypot(x-127.5,y-127.5)-118)/3,0,1);v=np.zeros((256,256,4),np.uint8);v[...,3]=(d*255).astype(np.uint8);v[126:130,:,3]=255;v[:,126:130,3]=255;Image.fromarray(v).save(U+'scope.png')
    # soft glow
    d=np.clip(1-np.hypot(x-127.5,y-127.5)/127,0,1)**2;v=np.stack([d*255]*3,-1).astype(np.uint8);Image.fromarray(v).resize((64,64)).save(O+'spr/glow.png')
    # fonts: monospaced, 16x6 cells
    for n,f,px,cw,ch in(('f0','DejaVu Sans Mono',30,20,40),('f1','DejaVu Sans Mono:b',52,32,64)):
        s=C.ImageSurface(C.FORMAT_ARGB32,512,512 if n=='f1' else 256);c=C.Context(s);c.select_font_face('DejaVu Sans Mono',C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD if n=='f1' else C.FONT_WEIGHT_NORMAL);c.set_font_size(px);c.set_source_rgb(1,1,1);adv=c.text_extents('M')[4];asc=c.font_extents()[0];print(n,adv,c.font_extents())
        for i in range(95):c.move_to((i%16)*cw+(cw-adv)/2,(i//16)*ch+asc+(ch-c.font_extents()[2])/2);c.show_text(chr(32+i))
        save(s,n)
    os.makedirs(O+'gfx/2d',exist_ok=True);z=C.ImageSurface(C.FORMAT_ARGB32,256,256);c=C.Context(z);c.select_font_face('DejaVu Sans Mono',C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD);c.set_font_size(14);c.set_source_rgb(1,1,1)
    for i in range(33,127):c.move_to((i%16)*16+4,(i//16)*16+13);c.show_text(chr(i))
    for i,w in((10,8),(11,8)):c.rectangle((i%16)*16+3,(i//16)*16+(12 if i==10 else 1),9,2 if i==10 else 13);c.fill()
    z.flush();a=np.frombuffer(z.get_data(),np.uint8).reshape(256,256,4);v=np.full((256,256,4),255,np.uint8);v[...,3]=a[...,3];Image.fromarray(v).save(O+'gfx/2d/bigchars.png')
    lg=Image.open(D+'ui/logo.png').convert('RGBA');lg.save(U+'logo.png')
    for f in glob.glob(D+'ui/*_*.png'):Image.open(f).convert('RGBA').save(U+os.path.basename(f))
    t=Image.open('/home/claude/q3/ref/titlebg.png').convert('RGB').crop((0,10,1248,712)).resize((1280,720),Image.LANCZOS) if os.path.exists('/home/claude/q3/ref/titlebg.png') else Image.new('RGB',(1280,720),(40,20,70));t.save(U+'title.jpg',quality=92)
    # sprites, with a noir copy
    sh=[]
    def noir(a):
        f=a[...,:3].astype(np.float32)/255;l=f@[.3,.59,.11];g=np.clip(l*1.32-.05,0,1);r=np.clip(4*f[...,0]-6*f[...,1]-1.5*f[...,2]-.6,0,1)[...,None];b=a.copy();b[...,:3]=(np.clip(f*[1.1,.7,.7]*r+g[...,None]*(1-r),0,1)*255).astype(np.uint8);return b
    def bleed(a):
        a=a.copy();m=a[...,3]>10
        for _ in range(4):
            s=np.zeros(a.shape[:2]+(3,));c=np.zeros(a.shape[:2])
            for d in((0,1),(0,-1),(1,0),(-1,0)):q=np.roll(m,d,(0,1));s+=np.roll(a[...,:3],d,(0,1))*q[...,None];c+=q
            z=~m&(c>0);a[z,:3]=s[z]/c[z][:,None];m|=z
        return a
    for f in glob.glob(D+'spr/*.png'):
        n=os.path.basename(f)[:-4];a=bleed(np.asarray(Image.open(f).convert('RGBA')))
        for x,b in(('',a),('_n',noir(a))):
            if x and not(n[0]=='k' or n.startswith('shv')):continue
            Image.fromarray(b).save(O+'spr/'+n+x+'.png');sh.append(f"spr/{n}{x}\n{{\n\tcull none\n\tnopicmip\n\t{{\n\t\tclampmap spr/{n}{x}.png\n\t\talphaFunc GE128\n\t\tdepthWrite\n\t\trgbGen vertex\n\t}}\n}}\n" if n[0]=='k' or n.startswith('shv') else f"spr/{n}\n{{\n\tcull none\n\tnopicmip\n\tpolygonOffset\n\t{{\n\t\tclampmap spr/{n}.png\n\t\tblendFunc blend\n\t\trgbGen vertex\n\t\talphaGen vertex\n\t}}\n}}\n")
    def ears(P):
        n=len(P)
        if n<4:return[0,1,2]
        P=np.array(P,float);nn=sum(np.cross(P[i],P[(i+1)%n]) for i in range(n));l=np.linalg.norm(nn);fan=[x for q in range(1,n-1) for x in(0,q,q+1)]
        if l<1e-12:return fan
        nn/=l;tri=lambda a,b,c:np.cross(P[b]-P[a],P[c]-P[a])@nn
        if all(tri(i,(i+1)%n,(i+2)%n)>=-1e-9 for i in range(n)):return fan
        I=list(range(n));out=[]
        while len(I)>3:
            for k in range(len(I)):
                a,b,c=I[k-1],I[k],I[(k+1)%len(I)]
                if tri(a,b,c)<=1e-12:continue
                if any(tri(a,b,q)>=0 and tri(b,c,q)>=0 and tri(c,a,q)>=0 for q in I if q not in(a,b,c)):continue
                out+=[a,b,c];I.pop(k);break
            else:out+=[x for q in range(1,len(I)-1) for x in(I[0],I[q],I[q+1])];return out
        return out+I
    # shapes made in the game out of coloured faces
    def faces(n,F,frames=None,sc=1,smooth=None):
        frames=frames or [F];pal=[];pk={};ci=[];idx=[];V=[[] for _ in frames]
        for i,f in enumerate(F):
            k=tuple(f['c'])+(f['e'],)
            if k not in pk:
                if len(pal)<256:pk[k]=len(pal);pal.append(list(f['c'])+[f['e']])
                else:pk[k]=min(range(256),key=lambda j:sum((pal[j][q]-k[q])**2 for q in range(3)))
            b=len(V[0]);m=len(f['p'])
            for j,fr in enumerate(frames):
                p=np.array(fr[i]['p'],float);nn=np.cross(p[1]-p[0],p[2]-p[0]) if m<4 else np.cross(p[2]-p[0],p[3]-p[1]);l=np.linalg.norm(nn);nn=nn/l if l>1e-9 else np.array([0,1,0.])
                g=fr[i].get('n')
                if g is not None and nn@np.array(g)<0:nn=-nn
                if smooth is None:V[j]+=[(*q,*nn) for q in p]
                else:
                    for q in p:
                        w_=np.array(smooth.get(tuple(round(x*400) for x in q),nn),float);w_/=max(np.linalg.norm(w_),1e-6);V[j].append((*q,*w_))
            ci+=[pk[k]]*m
            idx+=[b+q for q in ears([fr0 for fr0 in F[i]['p']])]
        md3(n+'.md3',n,[np.array(v,np.float32) for v in V],ci,pal or [[0,0,0,0]],idx,sc);return n
    names=[];G=json.load(open(D+'guns.json'))
    VM=json.load(open(D+'vm.json'));place=[[],[]]
    def lit(n):
        l=(n[0]*-.35+n[1]*.8+n[2]*-.45)/math.sqrt(.35**2+.8**2+.45**2);return 1.2 if l>.86 else 1.0 if l>.36 else .64
    for q,v in enumerate(VM):
        i=q%19;right=q//19;gp=v['g'];Fs=v['faces']
        if gp[0] is None or Fs[0]['p'][0][0] is None:gp=[.2,-.34,.74];Fs=[dict(p=[[a_+gp[0],b_+gp[1],c_+gp[2]] for a_,b_,c_ in f['p']],n=f['n'],c=f['c'],e=f['e'],a=1) for f in G[i]['F'] if f['p']]
        out=[];sm={}
        for f in Fs:
            if f.get('a',1)==0 or len(f['p'])<3:continue
            k=1.15 if f['e'] else lit(f['n']);pp=[[x-y for x,y in zip(p,gp)] for p in f['p']];out.append(dict(p=pp,n=f['n'],c=[min(255,int(x*k)) for x in f['c']],e=f['e']))
            for p in pp:
                kk=tuple(round(x*400) for x in p);s_=sm.setdefault(kk,[0,0,0])
                for z in range(3):s_[z]+=f['n'][z]
        nm=f"models/w/{'r' if right else 'w'}{i}";names.append(faces(nm,out,None,48,sm))
        im=np.asarray(Image.open(O+nm+'.png').convert('RGBA')).copy();al=im[...,3:].copy();im2=noir(im);im2[...,3:]=al;Image.fromarray(im2).save(O+nm+'_n.png');names.append(nm+'_n')
        P_=[p for f in out for p in f['p']];mz=max(p[2] for p in P_);T_=[p for p in P_ if p[2]>mz-.03];hw=[p for p in T_ if (p[0]+gp[0]>0)] if i==4 else T_;tp=[sum(p[z] for p in hw)/len(hw) for z in range(3)];place[right].append((gp,tp))
    gunset=set(n for n in names if n.startswith('models/w/'))
    open('/home/claude/q3/src/arb_guns.h','w').write('// where each weapon is held and where its barrel ends, taken from the game by art.py\nstatic const float WHOLD[2][19][6]={'+',\n'.join('{'+','.join('{%.4f,%.4f,%.4f,%.4f,%.4f,%.4f}'%(*g_,*t_) for g_,t_ in pl)+'}' for pl in place)+'};\n')
    X=json.load(open(D+'extra.json'))
    for n,k,sc in(('chest','chest.0',64),('tbase','turret.0.base',64),('thead','turret.0.head',64),('sbase','turret.2.base',64),('shead','turret.2.head',64),('med','med',64),('dsp','dsp',64),('portal','portal',64)):names.append(faces('models/p/'+n,X[k],None,sc))
    VS=json.load(open(D+'vesp.json'));names.append(faces('models/p/vesp',VS[0],VS,53.1/8))
    # the shop stall: ours, made here from wonky boards
    def bx(x,y,z,w,h,d,c,r=0,e=0):
        ca,sa=math.cos(r),math.sin(r);P=[(sx*w/2,sy*h/2,sz*d/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)];P=[[x+a*ca-b*sa,y+a*sa+b*ca,z+q] for a,b,q in P]
        return[dict(p=[P[i] for i in f],n=n,c=[min(255,int(v*k)) for v in c],e=e) for f,n,k in(((0,1,3,2),(-1,0,0),.8),((4,6,7,5),(1,0,0),.8),((0,4,5,1),(0,-1,0),.6),((2,3,7,6),(0,1,0),1.1),((0,2,6,4),(0,0,-1),.7),((1,5,7,3),(0,0,1),1))]
    W=(150,98,58);DK=(96,60,40);F=[]
    for i,x in enumerate((-.5,-.25,0,.25,.5)):F+=bx(x,.25+.008*(i%2),.22,.235,.46,.05,W if i%2 else (166,110,66),.02*(1-i%3))
    F+=bx(0,.5,.12,1.32,.05,.4,(188,132,80),.012);F+=bx(-.6,.62,-.2,.06,1.24,.06,DK,.02);F+=bx(.6,.62,-.2,.06,1.24,.06,DK,-.025);F+=bx(-.6,.55,.22,.055,1.1,.055,DK,-.015);F+=bx(.6,.55,.22,.055,1.1,.055,DK,.02)
    for i in range(7):
        c=(206,48,56) if i%2==0 else (244,234,214);x=-.6+i*.2;q=.006*(i%3)
        F.append(dict(p=[[x-.1,1.3+q,-.3],[x+.1,1.3-q,-.3],[x+.1,1.1-q,.42],[x-.1,1.1+q,.42]],n=(0,1,.3),c=c,e=0));F.append(dict(p=[[x-.1,1.1+q,.42],[x+.1,1.1-q,.42],[x+.08,.99-q,.43],[x,.96,.43],[x-.08,.99+q,.43]],n=(0,0,1),c=[int(v*.9) for v in c],e=0))
    F+=bx(-.36,.58,.14,.16,.12,.14,(86,96,150),.05);F+=bx(-.1,.56,.18,.2,.07,.12,(240,140,40),-.04);F+=bx(.2,.6,.1,.1,.17,.1,(70,190,90),.03);F+=bx(.42,.57,.16,.15,.1,.13,(255,214,70),-.05);F+=bx(0,1.0,.45,.52,.17,.03,(232,184,60),-.05);
    names.append(faces('models/p/shop',F,None,64))
    BS=json.load(open(D+'bosses.json'))
    for n in('vhal','ward'):names.append(faces('models/p/'+n,BS[n][0],BS[n],1.25))
    idx=json.load(open(D+'index.json'));names+=[f'models/ch/c{i}{s}' for i in range(idx['nch']) for s in('','_n')]
    # noir palettes
    for i in range(idx['nch']):Image.fromarray(noir(np.asarray(Image.open(O+f'models/ch/c{i}.png').convert('RGBA')))).save(O+f'models/ch/c{i}_n.png')
    for n in names:sh.append(f"{n}\n{{\n\tcull none\n\tnopicmip\n\tnomipmaps\n\t{{\n\t\tmap {n}.png\n\t\trgbGen {'entity' if n in gunset else 'lightingDiffuse'}\n\t}}\n\t{{\n\t\tmap {n}.png\n\t\tblendFunc blend\n\t\trgbGen identity\n\t}}\n}}\n")
    for n,w in(('ink',.9),('inkw',.3),('inkb',3)):sh.append(f"{n}\n{{\n\tcull back\n\tdeformVertexes wave 1000 sin {w} 0 0 0\n\t{{\n\t\tmap $whiteimage\n\t\trgbGen const ( 0.06 0.045 0.1 )\n\t}}\n}}\n")
    sh.append("console\n{\n\tnopicmip\n\tnomipmaps\n\t{\n\t\tmap $whiteimage\n\t\tblendFunc blend\n\t\trgbGen const ( 0.09 0.05 0.16 )\n\t\talphaGen const 0.93\n\t}\n}\nflash\n{\n\tcull none\n\t{\n\t\tmap $whiteimage\n\t\trgbGen const ( 1 0.85 0.8 )\n\t}\n}\nglow\n{\n\tcull none\n\t{\n\t\tmap spr/glow.png\n\t\tblendFunc add\n\t\trgbGen vertex\n\t}\n}\ntrace\n{\n\tcull none\n\t{\n\t\tmap $whiteimage\n\t\tblendFunc blend\n\t\trgbGen vertex\n\t\talphaGen vertex\n\t}\n}\nbarrier\n{\n\tcull none\n\t{\n\t\tmap $whiteimage\n\t\tblendFunc add\n\t\trgbGen vertex\n\t}\n}\nmark\n{\n\tpolygonOffset\n\tcull none\n\t{\n\t\tclampmap spr/hole.png\n\t\tblendFunc blend\n\t\trgbGen vertex\n\t\talphaGen vertex\n\t}\n}\n")
    open(O+'scripts/arberia_things.shader','w').write('\n'.join(sh));print(len(names),'models')
