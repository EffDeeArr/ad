from mhlib import *;import pv,time,sys
cat=json.load(open(A+'catalog.json'))
def find(k,i):return next(x for x in cat[k] if x['id']==i)
def person(v,skin,outfits,hair,eye='brown',ox=0,brow='eyebrow001',tint=None):
    dele=set()
    off=np.array([ox,0,0])
    for k,i,t in outfits+[('hair',hair,tint),('eyebrows',brow,None),('eyelashes','eyelashes02',None)]:
        if not i:continue
        c=find(k,i);p=pack(c['file'].split('/')[1][:-5]);m=c['material'];q=fit(p,v)+off;d=m['diffuse']
        if t and m.get('dye'):d=m['dye']
        mt=pv.mat(i+str(ox),TX+d,TX+m['normal'] if m.get('normal') else None,m['alpha']=='mask',tint=t);pv.mesh(i,q,p['F'],p['uvs'],p['FT'],mt);dele|=set(p['deleteVerts'].tolist())
    e=pack('eyes_low-poly' if os.path.exists(A+'proxies/eyes_low-poly.pack') else os.path.basename(cat['eyeMesh'])[:-5]);pv.mesh('eye',fit(e,v)+off,e['F'],e['uvs'],e['FT'],pv.mat('eye',TX+'eyes_%s.png'%eye,rough=.1))
    F=[BF[i] for i in BODY if not all(x in dele for x in BF[i])];FT=[BFT[i] for i in BODY if not all(x in dele for x in BF[i])]
    pv.mesh('body',v+off,F,BT,FT,pv.mat('skin',TX+'skin_%s.jpg'%skin,rough=.55))
if __name__=='__main__':
    pv.clear();t=time.time()
    m=shape(1,.1,.75,.5,.6,.8);f=shape(0,0,.65,.4,.55,.9)
    person(m,'young_caucasian_male',[('outfits','male_casualsuit03',None),('shoes','shoes02',None)],'short02',ox=-10)
    person(f,'young_asian_female',[('outfits','female_casualsuit02',None),('shoes','shoes01',None)],'bob02',ox=0)
    m2=shape(1,.5,.9,.6,.7,.8,(0,1,0));person(m2,'middleage_african_male',[('outfits','toigo_male_double-breasted_suit',None),('shoes','shoes04',None)],'afro01',ox=10)
    print(v:=m[[x for i in BODY for x in BF[i]]].min(0),m.max(0));pv.shot('/tmp/p1.jpg',1400,1000,c=(0,0,-.02),span=3.1,yaw=20);print(time.time()-t)
    pv.shot('/tmp/p2.jpg',900,900,c=(-1,0,.72),span=.42,yaw=25)
