# the Chain flail's spiked ball and its links as models: models/p/fl_ball0-6 (clean, then blood red x3, green x3), fl_link, and smooth copies for the ink line
import math,random,numpy as np
src=open('/home/claude/q3/circmd.py').read();exec(src[:src.index("mv=lambda")]);sh=[]
P=(1+5**.5)/2
V=[np.array(v,float)/math.sqrt(1+P*P) for v in[(-1,P,0),(1,P,0),(-1,-P,0),(1,-P,0),(0,-1,P),(0,1,P),(0,-1,-P),(0,1,-P),(P,0,-1),(P,0,1),(-P,0,-1),(-P,0,1)]]
# turned so that one corner faces along +z: that is where the chain is fastened
z=V[4];x=np.cross([0,1,0],z);x/=np.linalg.norm(x);y=np.cross(z,x);M=np.array([x,y,z]);V=[M@v for v in V]
T=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
def face(p,c,ce=None):
    p=[np.array(q,float) for q in p];n=np.cross(p[1]-p[0],p[2]-p[0]);n/=max(np.linalg.norm(n),1e-9);c0=ce if ce is not None else np.zeros(3)
    if n@(sum(p)/len(p)-c0)<0:n=-n
    return{'p':[q.tolist() for q in p],'n':n.tolist(),'c':[int(max(0,min(255,v))) for v in c],'e':0}
def mix(a,b,t):return[a[i]+(b[i]-a[i])*t for i in range(3)]
RB=.082;TIP=.136
def ball(lv,gr):
    r=random.Random(7);F=[];b=random.Random(lv*97+gr*31+5)
    tri=[]
    for a in T:
        q=[V[i] for i in a]
        for _ in range(1):
            m=[(q[i]+q[(i+1)%3])/2 for i in range(3)];m=[v/np.linalg.norm(v) for v in m];tri+=[(q[0],m[0],m[2]),(m[0],q[1],m[1]),(m[2],m[1],q[2]),(m[0],m[1],m[2])]
    BL=[[90,10,16],[142,16,24],[200,32,42]] if not gr else[[62,110,20],[95,154,30],[134,196,58]]
    spots=[np.array([b.gauss(0,1) for _ in range(3)]) for _ in range(lv*3)];spots=[s/np.linalg.norm(s) for s in spots]
    def col(c,d):
        d=d/np.linalg.norm(d);k=max([s@d for s in spots],default=-1);return BL[1] if k>.93 else BL[0] if k>.82 else c
    for t in tri:
        c=sum(t)/3;k=r.uniform(-9,9);F.append(face([v*RB for v in t],col([128+k,134+k,160+k],c)))
    for i,v in enumerate(V):
        if i==4:continue
        u=np.cross(v,[.3,1,.2]);u/=np.linalg.norm(u);w=np.cross(v,u);R_=.030;L=TIP*r.uniform(.94,1.05);cc=v*RB*.9;tip=v*L+u*r.uniform(-.006,.006)
        ring=lambda s,h:[v*h+(u*math.cos(a)+w*math.sin(a))*s for a in[j*math.pi*2/5+i for j in range(5)]]
        A=ring(R_*1.18,RB*.90);B=ring(R_*1.12,RB*1.07);C=ring(R_*.8,RB*1.09);D_=ring(R_*.34,RB+(L-RB)*.62)
        for j in range(5):
            n=(j+1)%5;bl=lv and b.random()<.2+lv*.2
            F.append(face([A[j],A[n],B[n],B[j]],col([84,86,110],v),cc));F.append(face([B[j],B[n],C[n],C[j]],col([106,110,136],v),v*RB*.8))
            F.append(face([C[j],C[n],D_[n],D_[j]],BL[1] if bl else[196,202,220],cc));F.append(face([D_[j],D_[n],tip],BL[0] if bl and lv>1 else[240,243,250],cc))
    # the eye the chain hooks into
    F+=torus(np.array([0,0,RB+.012]),.020,.0075,[84,88,110],'yz')
    return F
def torus(o,R,r,c,pl,st=1,ns=8,nr=5):
    F=[];g=[]
    for i in range(ns):
        a=i*2*math.pi/ns+math.pi/ns;row=[]
        for j in range(nr):
            b=j*2*math.pi/nr;d=R+r*math.cos(b);h=r*math.sin(b);p=np.array([h,d*math.sin(a),d*math.cos(a)*st]);row.append((p if pl=='yz' else np.array([p[1],p[0],p[2]]))+o)
        g.append(row)
    for i in range(ns):
        k=(i+1)%ns;cc=(sum(g[i])+sum(g[k]))/(2*nr)
        for j in range(nr):
            m=(j+1)%nr;q=[g[i][j],g[i][m],g[k][m],g[k][j]];s=.9+.16*((j+i)%2);F.append(face(q,[v*s for v in c],cc))
    return F
def put(n,F):
    n='models/p/'+n;faces(n,F,[F],64);shd(n)
    S=smooth(F);faces(n+'_i',S,[S],64);print(n,len(F))
for i in range(7):put('fl_ball%d'%i,ball(0 if i==0 else(i-1)%3+1,1 if i>3 else 0))
put('fl_link',torus(np.zeros(3),.0185,.0072,[174,180,204],'yz',1.5))
open(O+'scripts/arberia_flail.shader','w').write('\n'.join(sh))
