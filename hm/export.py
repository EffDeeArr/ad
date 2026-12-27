import sys,json
from people import *;from iqm import write;from atlas import Atlas;from head import *;from tg import FLAT
import pickle
O='/home/claude/q3/pk2/models/hm/';hx=lambda h:np.array([int(h.lstrip('#')[i:i+2],16) for i in(0,2,4)],float)
def up_(c):return c*min(1.18,255/max(c.max(),1))
def colr(h,n):c=up_(hx(h)).astype(int);return np.tile(np.r_[c,255],(n,1))
def small(q,r):
    U=q['UV'].copy();U[:,1]=1-U[:,1];d=deci(q['V'],q['F'].tolist(),q['F'].tolist(),U,q['W'],r);d['tex']=q['tex'];return d
def model(fn,sh,L,at,lod=0):
    """L: (part, colour) sharing the sheet"""
    out=[]
    for q,c in L:
        if lod and len(q['F'])>60:q2=small(q,lod);q=q2 if len(q2['F'])>20 else q
        k=at.add(q['tex']);out.append((q,c,k))
    return (fn,sh,out)
def flush(M,at):
    for fn,surfs in M:
        S=[]
        for sh,L in surfs:
            if L and isinstance(L,dict):S.append((sh,L));continue
            V=[];F=[];U=[];W=[];C=[];N=[];o=0
            for q,c,k in L:
                f=np.asarray(q['F']);p=q['V'][f];ok=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1)>1e-6;f=f[ok]
                if not len(f):continue
                V.append(q['V']);N.append(normals(q['V']*3.81,f,.02));F.append(f+o);U.append(at.uv(k,q['UV']) if k else q['UV']);W.append(q['W']);C.append(colr(c,len(q['V'])));o+=len(q['V'])
            S.append((sh,dict(V=np.concatenate(V),N=np.concatenate(N),F=np.concatenate(F),UV=np.concatenate(U),W=np.concatenate(W),C=np.concatenate(C))))
        write(O+fn,S)
def headparts(fem,**k):H=mkhead(fem,**k);H['V']=H['V']*HS+hpos(BD(fem));return rigid(H,'head',BD(fem))
def hairpart(st,fem,sd=3):h=hair(st,sd);h['V']=h['V']*HS+hpos(BD(fem));h=rigid(h,'head',BD(fem));h['tex']=HT;return h
HT=hairtex()
HCS=['#4a3a6e','#c9502c','#e0b04a','#2c2a36','#a03038','#3f6f78','#6a4630','#d8d0c8','#7a4a2c'];SKS=['#f0c4a0','#e2a67c','#c98a5c','#8a5638','#5e3a2a'];EYS=['#3f7ab0','#4a9a5a','#9a6a30','#7a4a9a']
if __name__=='__main__':
    at=Atlas();MO=[];INF={}
    for k,(t,g,v) in sorted(CASTL.items()):
        M=recipe(k,t,g,v);INF[k]=(M.fem,{'open':0,'hat':1,'masked':2,'none':3}[M.head],t);A=[(q,q['col']) for q in M.P if q['col']!='skin'];K=[(q,'#d8d8d8') for q in M.P if q['col']=='skin']
        for lod,sf in((0,''),(.38,'l')):
            MO.append(('b%d%s.iqm'%(k,sf),[('hm/sheet',model(0,0,A,at,lod)[2])]))
            if K:MO.append(('b%ds%s.iqm'%(k,sf),[('hm/sheet',model(0,0,K,at,lod)[2])]))
        print(k,end=' ',flush=True)
    for i in range(28):
        M=town(i) if i<18 else dead(i-18) if i<20 else troupe(i-19);k=100+i if i<20 else 44+i;INF[k]=(M.fem,{'open':0,'hat':1,'masked':2,'none':3}[M.head],4 if i<18 else 5 if i<20 else 1 if i in(20,26) else 6);A=[(q,q['col']) for q in M.P if q['col']!='skin'];K=[(q,'#d8d8d8') for q in M.P if q['col']=='skin']
        for lod,sf in((0,''),(.38,'l')):MO.append(('b%d%s.iqm'%(k,sf),[('hm/sheet',model(0,0,A,at,lod)[2])]));MO.append(('b%ds%s.iqm'%(k,sf),[('hm/sheet',model(0,0,K,at,lod)[2])]))
    for i,L in enumerate(held()):
        A=[]
        for q,c in L:q=dict(q);q['W']=np.zeros((len(q['V']),len(J)));q['W'][:,0]=1;A.append((q,c))
        MO.append(('k%d.iqm'%i,[('hm/sheet',model(0,0,A,at)[2])]))
    # heads: pool 0 anyone, 1 clowns, 2 the grey city, 3 the dead. for each: open hair, hair under a hat, bare
    HRM=['curtain','spiky','swept','shag','slick','mohawk','dreads','afro','buzz','bald'];HRF=['bob','pony','long','twin','bun','shag','curtain'];HI=[];TX_={}
    for pool,n in((0,12),(1,4),(2,5),(3,3)):
        for fem in(0,1):
            for i in range(n):
                R=np.random.RandomState(pool*1000+fem*100+i);sk=[SKS[i%5],SKS[(i*2)%5],['#d8d4d0','#c0bcb8'][i%2],['#9ab07a','#8aa088','#a8a878'][i%3]][pool];hc=HCS[(i*4+fem*3)%9] if pool!=2 else ['#2c2a30','#6a6870','#d0ccc8'][i%3];nm='h%d%s%d'%(pool,'mf'[fem],i)
                T=face(sk,EYS[i%4] if pool!=2 else '#8a8890',hc if pool!=3 else '#3a3a2a',fem,mood=[.7,1.,.3,.9][i%4],stub=0 if fem else [0,1,2,0,3,4][i%6] if pool!=1 else 0,scar=[0,0,1,0,2,3][(i+fem)%6] if pool!=3 else 1,mouth=[0,1,2,3,0,1][i%6] if pool!=3 else 2,lips=('#b04a4a' if pool!=2 else '#c02830') if fem and pool!=3 else None,paint='clown' if pool==1 else None,age=int(pool==3 or (i%7==5)),patch=int(pool==0 and i%12==7),eyw=1+.12*(R.rand()-.5),brw=.8+.5*R.rand())
                if pool==3:g=T.astype(int);T=np.clip(g,0,255).astype(np.uint8)
                TX_[nm]=T;H=headparts(fem,jaw=(R.rand()-.35)*.9,chin=(R.rand()-.4)*.9,cheek=(R.rand()-.5),nose=.85+.4*R.rand(),wide=(R.rand()-.5));HM=(dict(H,tex=T),'#d8d8d8',None)
                st=(HRF if fem else HRM)[(i*3+pool) % (7 if fem else 10)] if pool!=3 else ('long' if fem else 'shag')
                for sf,s in(('o',st),('h','underlong' if fem else 'under'),('n',None)):
                    L=[('hm/'+nm,[HM])]
                    if s and s!='bald':L.append(('hm/sheet',model(0,0,[(hairpart(s,fem,i+1),hc)],at)[2]))
                    MO.append((nm+sf+'.iqm',L))
                HI.append((nm,sk))
    print('sheet used',at.pack());pickle.dump((at.t,HI,INF),open('/tmp/at.pk','wb'));cv2.imwrite(O+'sheet.png',at.im[...,::-1]);[cv2.imwrite(O+n+'.png',t[...,::-1]) for n,t in TX_.items()];flush(MO,at);pickle.dump(MO,open('/tmp/en.pk','wb'))
    r=np.zeros((8,256,3),np.uint8);x=(np.arange(256)+.5)/256;s=np.clip((x-.505)/.012,0,1)[:,None];r[:]=((np.array([.64,.58,.74])*(1-s)+s)*255).astype(np.uint8);r[4:]=((.62*(1-s)+s)*255).astype(np.uint8);cv2.imwrite(O+'ramp.png',r[...,::-1])
    sh='// people: flat paint, then one hard step of shadow\ninkp\n{\n\tcull back\n\tdeformVertexes wave 1000 sin 0.42 0 0 0\n\t{\n\t\tmap $whiteimage\n\t\trgbGen const ( 0.06 0.045 0.1 )\n\t}\n}\n'
    for n in['sheet']+list(TX_):sh+='hm/%s\n{\n\t{\n\t\tmap models/hm/%s.png\n\t\trgbGen exactVertex\n\t}\n\t{\n\t\tclampmap models/hm/ramp.png\n\t\ttcGen lightmap\n\t\tblendFunc filter\n\t\trgbGen identity\n\t}\n}\n'%(n,n)
    open('/home/claude/q3/pk2/scripts/arberia_people.shader','w').write(sh)
    h='// made by hm/export.py\n#define HMB_N 120\nstatic const signed char HMB[HMB_N][3]={'
    for k in range(120):h+='{%d,%d,%d},'%INF.get(k,(-1,0,0))
    h+='};// woman, hair (0 any 1 under a hat 2 hidden 3 no head), group\nstatic const byte HMPN[4]={12,4,5,3};static const struct{const char*n;byte c[3];}HMH[]={'+''.join('{"%s",{%d,%d,%d}},'%(n,*[int(x) for x in up_(hx(c))]) for n,c in HI)+'};\n'
    open('/home/claude/q3/src/arb_hm.h','w').write(h)
