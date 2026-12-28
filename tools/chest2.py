# the cursed chest and the two alien ones, made the same way as the plain chest in art.py
import textwrap,json,re
s=open('art.py').read();head=s.split('\ndef main')[0] if '\ndef main' in s else ''
L=s.split('\n');a=next(i for i,l in enumerate(L) if 'def ears' in l);b=next(i for i,l in enumerate(L) if 'names=[];G=' in l)
import math,numpy as np
from PIL import Image
exec(open('conv.py').read().split('if __name__')[0]);O='/home/claude/q3/pk2/'
exec(textwrap.dedent('\n'.join(L[a:b])))
X=json.load(open('exp/extra.json'));A=json.load(open('/tmp/aln.json'));o=[]
for n,F in(('chestc',X['chest.1']),('chesta',A[0]),('chestac',A[1])):
    n=faces('models/p/'+n,F,None,64);o.append(f"{n}\n{{\n\tcull none\n\tnopicmip\n\tnomipmaps\n\t{{\n\t\tmap {n}.png\n\t\trgbGen lightingDiffuse\n\t}}\n\t{{\n\t\tmap {n}.png\n\t\tblendFunc blend\n\t\trgbGen identity\n\t}}\n}}\n")
open(O+'scripts/arberia_chest.shader','w').write('\n'.join(o))
