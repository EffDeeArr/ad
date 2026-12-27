# the monsters' extra drawings into the pack
import glob,os,numpy as np;from PIL import Image
O='pk2/spr/';sh=[]
def noir(a):
    f=a[...,:3].astype(np.float32)/255;l=f@[.3,.59,.11];g=np.clip(l*1.32-.05,0,1);r=np.clip(4*f[...,0]-6*f[...,1]-1.5*f[...,2]-.6,0,1)[...,None];b=a.copy();b[...,:3]=(np.clip(f*[1.1,.7,.7]*r+g[...,None]*(1-r),0,1)*255).astype(np.uint8);return b
def bleed(a):
    a=a.copy();m=a[...,3]>10
    for _ in range(4):
        s=np.zeros(a.shape[:2]+(3,));c=np.zeros(a.shape[:2])
        for d in((0,1),(0,-1),(1,0),(-1,0)):q=np.roll(m,d,(0,1));s+=np.roll(a[...,:3],d,(0,1))*q[...,None];c+=q
        z=~m&(c>0);a[z,:3]=s[z]/c[z][:,None];m|=z
    return a
for f in sorted(glob.glob('exp3/mon/*.png')):
    n=os.path.basename(f)[:-4];a=bleed(np.asarray(Image.open(f).convert('RGBA')))
    for x,b in((('',a),('_n',noir(a))) if n[0]=='k' else (('',a),)):
        Image.fromarray(b).save(O+n+x+'.png');sh.append(f"spr/{n}{x}\n{{\n\tcull none\n\tnopicmip\n{'' if n[0]=='k' else chr(9)+'polygonOffset'+chr(10)}\t{{\n\t\tclampmap spr/{n}{x}.png\n\t\talphaFunc GE128\n\t\tdepthWrite\n\t\trgbGen vertex\n\t}}\n}}\n")
for v in range(3):
    for i in range(6):sh.append(f"spr/k4f_{v}_{i}\n{{\n\tcull none\n\tnopicmip\n\t{{\n\t\tclampmap spr/k4_{v}_{i}.png\n\t\tblendFunc blend\n\t\trgbGen vertex\n\t\talphaGen vertex\n\t}}\n}}\n")
sh=[(q.replace('rgbGen vertex','rgbGen vertex\n\t\talphaGen vertex') if q.startswith('spr/f_') else q) for q in sh];sh=[q.replace('alphaFunc GE128\n\t\tdepthWrite','blendFunc blend') if q.startswith(('spr/rune','spr/f_chip','spr/f_spl','spr/f_shell','spr/f_bigb','spr/f_brass','spr/f_gl','spr/f_hole')) else q for q in sh]
open('pk2/scripts/arberia_mon.shader','w').write(''.join(sh));print(len(sh))
