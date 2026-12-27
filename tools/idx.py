import json,glob,os
o=json.load(open('exp/index.json'));m={}
for f in sorted(glob.glob('pk2/maps/*.bsp')):
    n=os.path.basename(f)[:-4];int(n.split("_")[2])<20 and m.setdefault(n.split('_')[1],[]).append(n)
o['maps']=m;json.dump(o,open('exp2/index.json','w'))
