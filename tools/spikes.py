# the pit spikes and the dart: the original's spike bed (spikeMeshes in index.html) in 1x1, 2x2 and 4x4 cells
import math,json
s=open('/home/claude/q3/props3.py').read();exec(s[:s.index('def main():')])
def tri(a,b,c,n,col):return dict(p=[a,b,c],n=n,c=col,e=0)
def bed(k):
    F=[];h=k/2;F.append(dict(p=[[-h,.02,-h],[-h,.02,h],[h,.02,h],[h,.02,-h]],n=[0,1,0],c=[52,46,50],e=0))
    for cx in range(k):
        for cy in range(k):
            for a in(-1,0,1):
                for b in(-1,0,1):
                    x=cx+.5-h+a*.27;z=cy+.5-h+b*.27;H=.22+(0 if (a+b)&1 else .06);r=.075;P=[[x+r*math.cos(i*math.pi/2),.015,z+r*math.sin(i*math.pi/2)] for i in range(4)]
                    for i in range(4):
                        m=(i+.5)*math.pi/2;q=[1,.62,.8,1.12][i];F.append(tri(P[i],P[(i+1)%4],[x,.015+H,z],[math.cos(m),.3,math.sin(m)],[min(255,int(v*q)) for v in(150,156,170)]))
    return F
def bx(x0,x1,y,z,c):
    v=lambda x,b,d:[x,b*y,d*z];return [dict(p=[v(x0,-1,s),v(x1,-1,s),v(x1,1,s),v(x0,1,s)],n=[0,0,s],c=c,e=0) for s in(-1,1)]+[dict(p=[v(x0,s,-1),v(x1,s,-1),v(x1,s,1),v(x0,s,1)],n=[0,s,0],c=[int(q*(1.1 if s>0 else .7)) for q in c],e=0) for s in(-1,1)]+[dict(p=[v(x,-1,-1),v(x,1,-1),v(x,1,1),v(x,-1,1)],n=[1 if x==x1 else -1,0,0],c=c,e=0) for x in(x0,x1)]
# along z in the game's prop axes: forward is +z
def turn(F):
    for f in F:f['p']=[[p[2],p[1],p[0]] for p in f['p']];f['n']=[f['n'][2],f['n'][1],f['n'][0]]
    return F
dart=turn(bx(.0,.11,.006,.006,[190,196,206])+bx(-.07,.0,.014,.014,[214,164,60])+bx(-.12,-.07,.008,.008,[60,40,34])+bx(-.2,-.12,.045,.004,[210,50,46])+bx(-.2,-.12,.004,.045,[210,50,46]))
sh=''
for n,F in(('spk1',bed(1)),('spk2',bed(2)),('spk4',bed(4)),('dart',dart)):
    mk('models/q/'+n,F);sh+='models/q/%s\n{\n\tcull none\n\t{\n\t\tmap models/q/%s.png\n\t\trgbGen lightingDiffuse\n\t}\n}\n'%(n,n)
open(O+'scripts/arberia_spikes.shader','w').write(sh)
