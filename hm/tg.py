from gear import *;from cv import Cv
def tn(q,h):
    h=h.lstrip('#');k=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]);r=dict(q);r['tex']=np.clip(q['tex'].astype(float)*k*1.18,0,255).astype(np.uint8);return r
def skinpart(B,dele,ratio=.3):
    d=set(np.concatenate([np.asarray(x) for x in dele]).tolist()) if dele else set();hz=B.joint('neck')[2]+.75
    I=[i for i in BODY if not all(x in d for x in BF[i]) and B.V[BF[i],2].mean()<hz and BW[BF[i],JI['head']].mean()<.6];q=deci(B.V,[BF[i] for i in I],[BFT[i] for i in I],BT,BW,ratio);q['tex']=FLAT;return q
if __name__=='__main__':
    C_=Cv(1500,820)
    for k,(fem,L,cols,hr,hc,sk) in enumerate([(0,[('outfits','male_casualsuit05',None),('shoes','shoes01',None)],None,'curtain','#4a3a6e','#e8b48c'),(1,[('outfits','female_casualsuit01',None),('shoes','shoes01',None)],None,'pony','#a03038','#f0c4a0'),(0,[('outfits','toigo_male_double-breasted_suit',None),('shoes','shoes04',None)],None,'slick','#2c2a36','#c98a5c')]):
        B=Body(fem);P=[]
        for a,b,c in L:q=cloth(B,a,b,.5);q['tex']=celcloth(q['src']);P.append(q)
        cl=[['#5a6a4a'],['#5a7fb0'],['#4a5f90']][k][0]
        sk_=skinpart(B,[q['dele'] for q in P]);H=mkhead(fem);H['V']=H['V']*hs(B)+hpos(B);H['tex']=face(sk,'#4a8a5a','#2a1a1a',fem,.6,lips='#b04a4a' if fem else None);h=hair(hr,3);h['V']=h['V']*hs(B)+hpos(B);h['tex']=hairtex()
        for w,a in enumerate((.5,-.2)):
            at=(a,130+k*500+w*240,790,39)
            for q,c in((sk_,sk),(P[0],cl),(P[1],'#6a4630'),(h,hc)):C_.part(tn(q,c),*at,ink=.045)
            C_.part(H,*at,ink=.03)
    C_.save('/tmp/b.jpg')
