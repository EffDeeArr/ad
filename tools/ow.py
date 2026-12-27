# the open world: exp3/ow_K.json -> maps/a_ow_K.{bsp,owd,owt}, textures/w/*.jpg, scripts/ow.shader, gfx/owmap_K.jpg
import json,base64,struct,os,sys,shutil,glob
import numpy as np
from PIL import Image
from scipy import ndimage
D='/home/claude/q3/exp3/';O='/home/claude/q3/pk2/';A=lambda s,t:np.frombuffer(base64.b64decode(s),t)
os.makedirs(O+'textures/w',exist_ok=True);SH={}
for f in glob.glob(O+'textures/w/*'):os.remove(f)
def tex(h):
    n='w/'+h
    if n in SH:return n
    im=Image.open(D+'owtex/'+h+'.png').convert('RGBA');a=np.asarray(im);al=a[...,3].min()<128
    a=np.clip(a.astype(np.float32)*[1.4,1.4,1.4,1],0,255).astype(np.uint8);im=Image.fromarray(a)
    p=O+'textures/w/'+h+('.png' if al else '.jpg')
    if al:im.save(p)
    else:im.convert('RGB').save(p,quality=80)
    SH[n]=n+'\n{\n\tnopicmip\n\tcull none\n\t{\n\t\tmap textures/w/'+h+('.png\n\t\talphaFunc GE128\n\t\tdepthWrite' if al else '.jpg')+'\n\t\trgbGen exactVertex\n\t}\n}\n'
    return n
SH['w/water']=''
for fn in sorted(glob.glob(D+'ow_?.json')):
    m=json.load(open(fn));K=int(fn[-6]);n=m['n'];nm=m['names'];used={};lst=[]
    def T(i):
        if i is None or i<0:return -1
        h=nm[i]
        if h not in used:used[h]=len(lst);lst.append(tex(h))
        return used[h]
    td=[[T(t[0]),T(t[1]),T(t[2]),T(t[3]),t[4]] for t in m['TD']];ct=[T(i) for i in m['ct']];ct=(ct+[-1]*32)[:32];ex=[T(i) for i in m['ex']]+[T(m['geo'])]
    if m['wt']>=0:
        h=nm[m['wt']];tex(h);SH['w/water']='w/water\n{\n\tcull none\n\tsurfaceparm trans\n\t{\n\t\tmap textures/w/'+h+'.jpg\n\t\tblendFunc blend\n\t\trgbGen exactVertex\n\t\talphaGen vertex\n\t\ttcMod scroll .02 .03\n\t}\n}\n'
    g=A(m['g'],np.uint16).reshape(n,n).copy();cm=A(m['cmask'],np.uint8).reshape(n,n).copy();whm=A(m['whm'],np.uint16).reshape(n,n).copy();rfh=A(m['rfh'],np.uint8).reshape(n,n);cave=A(m['cave'],np.uint8).reshape(n,n)
    # how high each roofed cell's roof stands: what the walls round it reach
    lab,k=ndimage.label(cm);dil=np.where(g>0,whm,0).astype(np.int32)
    nb=ndimage.maximum_filter(dil,3);avg=ndimage.uniform_filter(dil.astype(float),5)/np.maximum(.04,ndimage.uniform_filter((g>0).astype(float),5))
    for i,s in enumerate(ndimage.find_objects(lab)):
        s2=tuple(slice(max(0,q.start-1),q.stop+1) for q in s);L=lab[s2]==i+1;c=cave[s2][L].any()
        if c:v=np.where(L,avg[s2],0);whm[s2][L]=np.maximum(v[L],rfh[s2][L]*5+40)
        else:
            ring=ndimage.binary_dilation(L)&~L&(g[s2]>0);h=whm[s2][ring];h=np.min(h) if len(h) else 0;whm[s2][L]=np.maximum(h,rfh[s2][L]*5+12)
    dr=A(m['doors'],np.float32).reshape(-1,4)
    for i,ds,t,fh in dr:cm.reshape(-1)[int(i)]=2
    pr=A(m['pr'],np.float32).reshape(-1,8);ge=A(m['ge'],np.float32).reshape(-1,10).copy()
    for q in ge:q[8]=T(int(q[8]));q[9]=T(int(q[9]))
    b=struct.pack('<4s7i',b'OWD2',n,len(td),len(lst),len(pr),len(dr),len(ge),0)
    b+=g.tobytes()+A(m['ctg'],np.uint8).tobytes()+cm.tobytes()+A(m['blk'],np.uint8).tobytes()+rfh.tobytes()+whm.tobytes()+A(m['off'],np.int8).tobytes()+A(m['vh'],np.int16).tobytes()+A(m['wet'],np.uint8).tobytes()+cave.tobytes()+A(m['rg'],np.uint16).tobytes()
    b+=np.array(ct,'<i2').tobytes()+np.array(ex+[-1]*(8-len(ex)),'<i2').tobytes()+np.array(td,'<i2').tobytes()+b''.join(struct.pack('<16s',s.encode()) for s in lst)+pr.astype('<f4').tobytes()+dr.astype('<f4').tobytes()+ge.astype('<f4').tobytes()
    open(O+'maps/a_ow_%d.owd'%K,'wb').write(b);s0=m['start'];open(O+'maps/a_ow_%d.owt'%K,'w').write('start %.2f %.2f %.3f\n'%(s0['x'],s0['y'],s0['a'])+m['S']+'\n');shutil.copy(D+'ow_%d.jpg'%K,O+'gfx/owmap_%d.jpg'%K)
    # a map with nothing in it but the sky
    S=64.;lo=np.array([-512.,-n*S-512,-1024]);hi=np.array([n*S+512,512.,4096]);pl=[];bs=[];br=[]
    for a in range(3):
        for sd in(0,1):
            q0=lo-64;q1=hi+64
            if sd==0:q1=q1.copy();q1[a]=lo[a]
            else:q0=q0.copy();q0[a]=hi[a]
            f=len(bs)
            for k in range(3):
                e=[0,0,0];e[k]=-1;pl.append((*e,-q0[k]));bs.append((len(pl)-1,0));e=[0,0,0];e[k]=1;pl.append((*e,q1[k]));bs.append((len(pl)-1,0))
            br.append((f,6,0))
    V=[];I=[];sf=[]
    for a in range(3):
        for sd in(0,1):
            u,v=[(1,2),(0,2),(0,1)][a];q=np.zeros((4,3));q[:,a]=(lo,hi)[sd][a];q[:,u]=[lo[u],hi[u],hi[u],lo[u]];q[:,v]=[lo[v],lo[v],hi[v],hi[v]];N=np.zeros(3);N[a]=1 if sd==0 else -1
            c=np.cross(q[1]-q[0],q[2]-q[0]);ix=[0,2,1,0,3,2] if c@N>0 else [0,1,2,0,2,3];sf.append((len(V),len(I),N));V+=[struct.pack('<3f2f2f3f4B',*p,0,0,0,0,*N,255,255,255,255) for p in q];I+=ix
    pl.append((1,0,0,n*S/2));nl=len(sf);L=lambda a:[int(x) for x in a]
    gs=np.array([4096.,4096,2048]);W0=lo-64;W1=hi+64;gm=np.ceil(W0/gs)*gs;gn=((np.floor(W1/gs)*gs-gm)/gs).astype(int)+1
    sp=m['start'];ents='{\n"classname" "worldspawn"\n"message" "Open World"\n"kind" "ow"\n"floor" "1"\n"gridsize" "4096 4096 2048"\n"zmin" "-400"\n}\n{\n"classname" "info_player_start"\n"origin" "%.1f %.1f 60"\n"angle" "%.0f"\n}\n'%(sp['x']*S,-sp['y']*S,-np.degrees(sp['a']))
    lum=[ents.encode()+b'\0',struct.pack('<64s2i',b'textures/a/sky_day',4|16,1),b''.join(struct.pack('<4f',*p) for p in pl),struct.pack('<9i',len(pl)-1,-1,-2,*L(W0),*L(W1)),b''.join(struct.pack('<12i',0,0,*L(W0),*L(W1),0,nl,0,6) for _ in(0,1)),np.arange(nl,dtype='<i4').tobytes(),np.arange(6,dtype='<i4').tobytes(),struct.pack('<6f4i',*W0,*W1,0,nl,0,6),b''.join(struct.pack('<3i',*x) for x in br),b''.join(struct.pack('<2i',*x) for x in bs),b''.join(V),np.array(I,'<i4').tobytes(),b'',b''.join(struct.pack('<12i12f2i',0,-1,1,a,4,c,6,-1,0,0,0,0,*[0]*9,*N,0,0) for a,c,N in sf),b'',np.tile(np.array([175,168,155,90,84,72,30,40],np.uint8),(int(gn.prod()),1)).tobytes(),b'']
    off=8+17*8;hd=b'IBSP'+struct.pack('<i',46);bd=b''
    for l in lum:hd+=struct.pack('<2i',off+len(bd),len(l));bd+=l+b'\0'*(-len(l)%4)
    open(O+'maps/a_ow_%d.bsp'%K,'wb').write(hd+bd);print(K,'td',len(td),'tex',len(lst),'props',len(pr),'owd',len(b)//1024,'KB','geo',len(ge))
from PIL import ImageDraw,ImageFont
ft=ImageFont.truetype([f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in f and 'Sans' in f][0],100)
for i,(c,col) in enumerate((('!',(255,210,74)),('?',(255,210,74)),('?',(184,176,160)),('!',(122,208,255)))):
    im=Image.new('RGBA',(128,128),(26,20,36,0));ImageDraw.Draw(im).text((64,64),c,font=ft,anchor='mm',fill=col+(255,),stroke_width=9,stroke_fill=(26,20,36,255));im.save(O+'spr/ow_m%d.png'%(i+1));k='spr/ow_m%d'%(i+1);SH[k]=k+'\n{\n\tcull none\n\t{\n\t\tmap '+k+'.png\n\t\tblendFunc blend\n\t\trgbGen vertex\n\t\talphaGen vertex\n\t}\n}\n'
for K in range(3):k='gfx/owmap_%d'%K;SH[k]=k+'\n{\n\tnopicmip\n\tnomipmaps\n\t{\n\t\tmap '+k+'.jpg\n\t\trgbGen vertex\n\t}\n}\n'
open(O+'scripts/ow.shader','w').write('\n'.join(SH.values()));print('shaders',len(SH))
