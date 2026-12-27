# the key doors: the same picture as the game's, but with the key whole and the right way round on both sides, and one door for each ceiling height
import math,json
s=open('/home/claude/q3/props3.py').read();exec(s[:s.index('def main():')])
KC=[[235,50,50],[60,120,255],[255,206,40]];ST=[70,74,88];DK=[38,40,50];RV=[120,124,140];INK=[18,12,30]
def box(x,y,z,w,h,d,c,e=0):
    X=[x-w/2,x+w/2];Y=[y-h/2,y+h/2];Z=[z-d/2,z+d/2];q=lambda *p:[list(v) for v in p];o=[]
    for s in(0,1):
        n=2*s-1
        o.append(dict(p=q((X[s],Y[0],Z[0]),(X[s],Y[1],Z[0]),(X[s],Y[1],Z[1]),(X[s],Y[0],Z[1])),n=[n,0,0],c=c,e=e))
        o.append(dict(p=q((X[0],Y[s],Z[0]),(X[1],Y[s],Z[0]),(X[1],Y[s],Z[1]),(X[0],Y[s],Z[1])),n=[0,n,0],c=c,e=e))
        o.append(dict(p=q((X[0],Y[0],Z[s]),(X[1],Y[0],Z[s]),(X[1],Y[1],Z[s]),(X[0],Y[1],Z[s])),n=[0,0,n],c=c,e=e))
    return o
def disc(x,y,z0,z1,r,n,c,e=0):
    P=[(x+math.cos(i/n*2*math.pi)*r,y+math.sin(i/n*2*math.pi)*r) for i in range(n)];o=[dict(p=[[a,b,z1] for a,b in P],n=[0,0,1],c=c,e=e)]
    for i in range(n):
        a,b=P[i],P[(i+1)%n];m=(i+.5)/n*2*math.pi;o.append(dict(p=[[*a,z0],[*b,z0],[*b,z1],[*a,z1]],n=[math.cos(m),math.sin(m),0],c=c,e=e))
    return o
def door(H,K):
    F=box(0,H/2,0,.98,H,.22,ST);z=.11;S=[]
    slab=lambda x,y,w,h,t,c,e=0:S.extend(box(x,y,z+t/2,w,h,t,c,e))
    for y in(.12,H-.12):
        for x in(-.4,-.2,0,.2,.4):slab(x,y,.074,.074,.008,INK);slab(x,y,.05,.05,.018,RV)
    for y in(H*.22,H*.78):slab(0,y,.98,.126,.008,INK);slab(0,y,.98,.09,.02,K,1)
    slab(0,H*.5,.52,.52,.008,INK);slab(0,H*.5,.46,.46,.016,DK)
    # the key: a ring, a shaft and two teeth, all inside the plate
    cy=H*.5+.095;S.extend(disc(0,cy,z,z+.022,.122,16,INK));S.extend(disc(0,cy,z,z+.03,.1,16,K,1));S.extend(disc(0,cy,z,z+.038,.046,12,DK))
    for x,y,w,h in((0,H*.5-.085,.045,.2),(.05,H*.5-.155,.065,.035),(.045,H*.5-.09,.055,.035)):slab(x,y,w+.044,h+.044,.022,INK);slab(x,y,w,h,.03,K,1)
    for f in S:
        F.append(f);F.append(dict(p=[[-a,b,-c] for a,b,c in f['p']],n=[-f['n'][0],f['n'][1],-f['n'][2]],c=f['c'],e=f['e']))
    return F
for i,K in enumerate(KC):
    A,B=door(1.95,K),door(1.5,K)
    for t,e in(('',0),('_e',1)):
        ix=[j for j,f in enumerate(A) if f['e']==e];mk(f'models/q/door{i}{t}',[A[j] for j in ix],[[X[j] for j in ix] for X in(A,B)],64)
