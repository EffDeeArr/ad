from wear import *;from cv import Cv;from tg import tn;import sys
def show(M,C_,x,y,k,ang,face_=None,hr=None,hc='#3a2a3a',sk='#e2a67c'):
    B=M.B
    for q in M.P:C_.part(tn(q,sk if q['col']=='skin' else q['col']),ang,x,y,k,ink=.045)
    if M.head!='none':
        H=mkhead(M.fem);H['V']=H['V']*hs(B)+hpos(B);H['tex']=face_ if face_ is not None else face(sk,'#4a8a5a',hc,M.fem,.7);C_.part(H,ang,x,y,k,ink=.03)
    if hr and M.head=='open':h=hair(hr,3);h['V']=h['V']*hs(B)+hpos(B);h['tex']=hairtex();C_.part(tn(h,hc),ang,x,y,k,ink=.045)
if __name__=='__main__':
    C_=Cv(1700,820)
    a=Man(0);a.pack('male_casualsuit05',[(z_(None,12),'#4a4658'),(lambda l,h,n:h[1]>4,'#6a4a3a'),(ALL,'#8a3a3a')]);a.boots('#5a4030');a.gloves('#3a3038');a.skin();a.vest('#5a6248','#4a4a38',mags=3);a.belt('#3a2a24',pouch=2);a.pauldron('#8a8478','L');a.knee('#8a8478')
    b=Man(1);b.pack('female_casualsuit01',[(z_(None,12.5),'#3a3a4a'),(ALL,'#c8b8a0')]);b.boots('#6a4630',h=.7);b.gloves('#4a3028');b.skin();b.belt('#4a3028',holster='#6a4630');b.scarf('#a83a34');b.bando('#5a3a28');b.gogg('#4a4048','#e0a030',up=.30)
    c=Man(0);c.pack('male_elegantsuit01',[(z_(None,12),'#3a3448'),(ALL,'#8a2a34')]);c.boots('#2a2430',h=.0);c.skin();c.skirt('#8a2a34');c.ruff('#e8e0d0');c.hat('top','#2a2434','#c8a040')
    d=Man(0);d.pack('male_casualsuit03',[(z_(None,12),'#5a4a3a'),(ALL,'#3a3a44')]);d.boots('#4a3a34',h=.75);d.gloves('#6a6470');d.skin();d.vest('#7a7a88',plate=1,mags=0);d.pauldron('#7a7a88',n=3,spike='#c8c0b0');d.limb('larm','#7a7a88',plate=1);d.limb('lleg','#7a7a88',(.12,.8),plate=1);d.knee('#8a8a98');d.belt('#4a3028');d.hat('great','#7a7a88');d.cape('#6a2430')
    e=Man(0);e.pack('male_casualsuit01',[(ALL,'#6a5a48')]);e.boots('#5a4030');e.skin();e.skirt('#7a5a3a',ln=.95);e.collar('#7a5a3a');e.hat('cowboy','#7a5638','#3a2420');e.facewrap('#a03830');e.belt('#3a2420',holster='#5a3a28')
    for i,(M,hr,hc) in enumerate(((a,'spiky','#c9502c'),(b,'pony','#30242c'),(c,None,'#333'),(d,None,''),(e,None,'#6a4630'))):
        print(i,sum(len(q['F']) for q in M.P));show(M,C_,170+i*340,790,38,.55,hr=hr,hc=hc if len(hc)>4 else '#30242c')
    C_.save('/tmp/w.jpg')
