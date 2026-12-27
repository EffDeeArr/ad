from body import *;from cv import Cv;import time
for fem in(0,1):
    B=Body(fem);print(B.V[[i for q in BODY for i in BF[q]]].min(0),B.V[[i for q in BODY for i in BF[q]]].max(0),{n:B.N[JI[n]].round(2).tolist() for n in('head','neck','handL','footL','pelvis')})
    F=[BF[i] for i in BODY];FT=[BFT[i] for i in BODY];q=deci(B.V,F,FT,BT,BW,.3);q['tex']=np.full((8,8,3),(226,166,124),np.uint8);print(len(q['F']))
    if not fem:C_=Cv(1500,800)
    C_.part(q,.5,200+fem*750,760,38,ink=.05);C_.part(q,1.6,450+fem*750,760,38,ink=.05)
    for k,i in enumerate(['male_casualsuit05','male_worksuit01'] if not fem else ['female_casualsuit01','female_sportsuit01']):
        o=cloth(B,'outfits',i);o['tex']=cv2.imread(TX+o['src']['diffuse'])[...,::-1].copy();r=comps(o['F'].tolist(),len(o['V']));print(i,len(o['F']),len(np.unique(r)));C_.part(o,.5,560+fem*750+k*130,760,38,ink=.05)
C_.save('/tmp/b.jpg')
