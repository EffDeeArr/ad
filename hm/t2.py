from t1 import *
O=[x['id'] for x in cat['outfits'] if 'racer' not in x['id'] and not any(k in x['id'] for k in('dress','ruffle'))]+['cut']
O=O[:-1];print(O)
pv.clear();m=shape(1,.1,.8,.5,.6,.85);f=shape(0,0,.65,.4,.55,.9)
for i,o in enumerate(O):
    fem='female' in o or 'kimono' in o or 'toigo_suit' in o and 0
    x=(i%9)*13;v=(f if fem else m)+[0,-(i//9)*21,0]
    person(v,'young_caucasian_%s'%('female' if fem else 'male'),[('outfits',o,None),('shoes','shoes0%d'%(i%6+1),None)],'short01' if not fem else 'ponytail01',ox=x)
pv.shot('/tmp/p3.jpg',1900,900,c=(5.2,0,-1.0),span=12.0,yaw=25,spp=12)
