# the ruined and the alien floors' maps, for the server
import glob,os
KD=['t0', 't1', 't2', 't3', 't4', 't5', 'city', 'mine', 'rail', 'west', 'noir', 'circus', 'arena', 's5', 's10', 's15', 's20', 's25', 's30']
q=lambda L:'{'+','.join('"%s"'%x for x in L+[None]*(3-len(L)) if x)+'}' if L else '{0}'
o='// made by eras.py\nstatic const char*const EMAP[2][%d][3]={'%len(KD)
o+=','.join('{'+','.join(q([os.path.basename(f)[:-4] for f in sorted(glob.glob('pk2/maps/a_%s_%d[0-9].bsp'%(k,e)))][:3]) for k in KD)+'}' for e in (2,4))+'};\n'
open('src/arb_eras.h','w').write(o);print(o)
