from cast import *;from cv import Cv;from tg import tn;from tw import show;import sys
ks=sorted(CASTL,key=lambda k:CASTL[k]);a,b=int(sys.argv[1]),int(sys.argv[2]);ks=ks[a:b];n=len(ks);c=10
C_=Cv(c*180,-(-n//c)*400)
HRM=['curtain','spiky','swept','shag','slick','mohawk','dreads','afro','buzz'];HRF=['bob','pony','long','twin','bun','shag'];HCS=['#4a3a6e','#c9502c','#e0b04a','#2c2a36','#a03038','#3f6f78','#6a4630'];SKS=['#f0c4a0','#e2a67c','#c98a5c','#8a5638','#5e3a2a']
for i,k in enumerate(ks):
    t,g,v=CASTL[k]
    try:M=recipe(k,t,g,v)
    except Exception as e:import traceback;traceback.print_exc();print('FAIL',k,t,g,v);continue
    hc=HCS[k%7] if t!=2 else '#2c2a30';sk=SKS[(k*3)%5] if t!=2 else ['#d8d4d0','#b8b4b0'][k%2]
    hr={'open':(HRF if M.fem else HRM)[k%(6 if M.fem else 9)],'hat':None,'masked':None,'none':None}[M.head]
    f=face(sk,['#3f7ab0','#4a9a5a','#9a6a30','#7a4a9a'][k%4] if t!=2 else '#8a8890',hc if t!=2 else '#2c2a30',M.fem,.8,paint=getattr(M,'face',None),stub=0 if M.fem else k%5,scar=k%4,lips='#b04a4a' if M.fem and t!=2 else None)
    x,y=(i%c+.5)*180,(i//c+1)*400-18;show(M,C_,x,y,18.2,.5,f,hr,hc,sk)
    if M.head=='hat':
        h=hair('underlong' if M.fem else 'under',3);h['V']=h['V']*HS+hpos(M.B);h['tex']=hairtex();C_.part(tn(h,hc),.5,x,y,18.2,ink=.045)
    cv2.putText(C_.f,'%d t%dg%dv%d %d'%(k,t,g,v,sum(len(q['F']) for q in M.P)),(int(x-80)*2,(i//c*400+16)*2),0,.8,(255,255,255),2)
C_.save('/tmp/c%d.jpg'%a)
