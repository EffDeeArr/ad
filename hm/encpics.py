from people import *;from posev import *;from cv import Cv;from tg import tn
import sys;sys.path.insert(0,'../chr');import view
def gunp(i,s):nf,tg,Q=view.rd(view.R+'models/w/w%d.md3'%i);return [dict(V=t[3][0][:,:3]/64.*s,F=t[0],UV=t[2],tex=view.tex(t[1])[...,:3].copy(),one=0) for t in Q]
HL=held();K=[0,11,20,24,21,15,32,3];GN=[('pistol',0,0),('long',1,19),('smg',2,17),('long',8,18),('pole',0,0),('pole',1,0),('sword',2,0),('daggers',3,0)]
SK_=['#f0c4a0','#e2a67c','#c98a5c','#8a5638']
for v,(k,(h,g,fg)) in enumerate(zip(K,GN)):
    t,gg,vv=CASTL[k];M=recipe(k,t,gg,vv);sk=SK_[v%4];hc=['#c9502c','#2c2a36','#a03038','#e0b04a'][v%4];P=[tn(q,sk if q['col']=='skin' else q['col']) for q in M.P]
    if M.head!='none':
        H=mkhead(M.fem);H['V']=H['V']*HS+hpos(M.B);H=rigid(H,'head',M.B);H['tex']=face(sk,'#4a8a5a',hc,M.fem,.8);P.append(H)
        s={'open':['spiky','bob','curtain','pony'][v%4],'hat':'underlong' if M.fem else 'under'}.get(M.head)
        if s:q=hair(s,3);q['V']=q['V']*HS+hpos(M.B);q['tex']=hairtex();P.append(tn(rigid(q,'head',M.B),hc))
    m,G,gp,G2,gp2=pose(hold=h,fem=M.fem,fg=fg);R=[skin(q,m) for q in P]
    for A,B_ in(((G,gp),(G2,gp2)) if h=='daggers' else ((G,gp),)):
        if h in('pistol','long','smg'):
            for q in gunp(g,.6):q['V']=q['V']@A.T+B_;R.append(q)
        else:
            for q,c in HL[g]:q=tn(q,c);q['V']=q['V']*S@A.T+B_;R.append(q)
    for f in range(16):
        C_=Cv(256,256,(20,16,30),ss=3)
        for q in R:C_.part(q,f*2*np.pi/16,128,236,2.75,ink=0 if q.get('one')==0 else .6)
        a=(C_.z.reshape(C_.H,C_.W)<1e8).astype(np.uint8)*255;a=cv2.dilate(a,np.ones((7,7),np.uint8));im=np.dstack([C_.f,a]);im=cv2.resize(im,(256,256),interpolation=cv2.INTER_AREA);cv2.imwrite('/home/claude/q3/pk2/ui/en_10_%d_%d.png'%(v,f),im[...,[2,1,0,3]])
