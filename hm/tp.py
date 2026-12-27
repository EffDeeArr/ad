from tw import *;from posev import *;import sys;sys.path.insert(0,'../chr');import view
def gun(i,s=.6):
    nf,tg,Q=view.rd(view.R+'models/w/w%d.md3'%i);return [dict(V=t[3][0][:,:3]/64.*s,F=t[0],UV=t[2],tex=view.tex(t[1])[...,:3].copy(),one=0) for t in Q]
M=Man(0);M.pack('male_casualsuit03',[(z_(None,12),'#4a4658'),(ALL,'#8a3a3a')]);M.boots('#5a4030');M.gloves('#3a3038');M.skin();M.belt('#3a2a24',pouch=2)
B=M.B;h=hair('spiky',3);h['V']=h['V']*HS+hpos(B);h['tex']=hairtex();h=rigid(h,'head',B);Hd=mkhead(0);Hd['V']=Hd['V']*HS+hpos(B);Hd=rigid(Hd,'head',B);Hd['tex']=face('#e2a67c','#4a8a5a','#c9502c',0,.8)
PARTS=[tn(q,'#e2a67c' if q['col']=='skin' else q['col']) for q in M.P]+[tn(h,'#c9502c'),Hd]
T=[dict(hold='pistol'),dict(hold='long',fg=20),dict(hold='smg',fg=14),dict(hold='long',run=1,phase=.1),dict(hold='long',run=1,phase=.6,move=60),dict(hold='pistol',walk=1,phase=.3,move=180),dict(hold='pistol',crouch=1),dict(hold='long',crouch=1,walk=1,phase=.4),
 dict(hold='pole'),dict(hold='pole',swing=.4),dict(hold='pole',swing=.54),dict(hold='pole',swing=.7),dict(hold='sword'),dict(hold='sword',swing=.52),dict(hold='daggers'),dict(hold='daggers',swing=.5),
 dict(hold='zombie',walk=1,phase=.2),dict(hold='hang',walk=1,phase=.2),dict(hold='hang',run=1,phase=.5),dict(hold='hang'),dict(hold='pistol',air=1),dict(hold='hang',sit=1),dict(hold='long',pitch=-40),dict(hold='pistol',pitch=35,ready=0)]
C_=Cv(8*210,3*330)
for i,t in enumerate(T):
    m,g,gp,g2,gp2=pose(**t);a=.75 if i%2==0 else .75;x,y=(i%8+.45)*210,(i//8+1)*330-22;at=(a,x,y,3.6)
    for q in PARTS:C_.part(skin(q,m),*at,ink=.55)
    hd=t['hold']
    if hd in('pistol','long','smg'):
        for q in gun({'pistol':0,'long':1,'smg':18}[hd]):q['V']=q['V']@g.T+gp;C_.part(q,*at,ink=0)
    if hd in('pole','sword','daggers'):
        for G,P in((g,gp),(g2,gp2)) if hd=='daggers' else ((g,gp),):q=box([0,0,8 if hd=='daggers' else 12],(1,0,0),(0,0,1),(1,1,{'pole':48,'sword':38,'daggers':20}[hd]));q['V']=q['V']@G.T+P;C_.part(q,*at,ink=.3)
C_.save('/tmp/pz.jpg')
