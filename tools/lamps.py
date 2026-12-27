# lamp fixtures: every baked lamp gets the thing it shines from. Writes models/lamp/* and maps/a_*.lmp
import re
s=open('props3.py').read();s=s[:s.rindex('main()')];exec(s)
import math,json,glob,os
os.makedirs(O+'models/lamp',exist_ok=True)
M=json.load(open('exp3/lamps_.json'));sh=''
for k,F in M.items():
    a=[f for f in F if not f['e']];e=[dict(f,c=[255,255,255]) for f in F if f['e']]
    for q,L in((k,a),(k+'_e',e)):
        if not L:continue
        mk('models/lamp/'+q,L);sh+='models/lamp/%s\n{\n\tcull none\n\t{\n\t\tmap models/lamp/%s.png\n\t\trgbGen %s\n\t}\n}\n'%(q,q,'entity' if q[-2:]=='_e' else 'lightingDiffuse')
open(O+'scripts/arberia_lamps.shader','w').write(sh)
exec(re.search(r"def inside.*?(?=\ndef build)",open('conv3.py').read(),re.S).group(0).replace("m['tris']=","0;m_=").split("        t=A(q['tris']")[0]+"\n        m['LT']+=[dict(l,x=l['x']+ox) for l in q['LT'] if not l['sun']]+[dict(x=15.5+ox,y=13.5,z=1.05,r=9,c=[1,.95,.85],k=.55,sun=0)][:1 if k>=0 else 0]\n") if 0 else None
src3=open('conv3.py').read();DOORS=json.load(open(D+'doors.json')) if os.path.exists(D+'doors.json') else {}
D3='/home/claude/q3/exp3/';DOORS=json.load(open(D3+'doors.json'));tot={}
for fn in sorted(glob.glob(D3+'map_*.json')):
    m=json.load(open(fn));nm=os.path.basename(fn)[4:-5];th=m['th'];N=m['N'];S=44.8/m['EYE'] if m['EYE'] else 64.;LT=list(m['LT'] or [])
    kinds=sorted(set(q[4] for q in (DOORS.get(nm,{}).get('doors') or [])));ins=[]
    for i,k in enumerate(kinds):
        ox=N-2+16*i;q=json.load(open(D3+'interior_%d.json'%k));LT+=[dict(l,x=l['x']+ox,ins=1) for l in q['LT'] if not l['sun']]+[dict(x=15.5+ox,y=13.5,z=1.05,r=9,c=[1,.95,.85],k=.55,sun=0,ins=1)]
    out=[]
    for l in LT:
        if l['sun'] or l.get('ins'):continue        # shops are lit by their ceiling panels
        x,y,z,r,c=l['x'],l['y'],l['z'],l['r'],l['c'];fx,fy=x%1,y%1;t=None;d=(0,1);n=lambda a,b:abs(a-b)<.012
        def off(v,o):return 1 if n(v,(.5+o)%1) else -1 if n(v,(.5-o)%1) else 0
        if abs(z%1-.72)<.01 and r<9 and c[2]<.25:continue      # braziers
        if c[0]>=1 and c[1]<.21:continue                        # signal lamps, neon signs
        if l.get('ins'):t='H'
        elif th in('City','Noir','Circus') and r>7:             # street lamps
            a,b=off(fx,.63),off(fy,.63)
            if a or b:t='S';d=(a,0) if a else (0,b);x-=d[0]*.27;y-=d[1]*.27;z-=1.5
            else:t='H'
        elif th=='Noir' and n(z%1,.45):
            a,b=off(fx,.62),off(fy,.62);t='W' if a or b else None;d=(a,0) if a else (0,b);x-=d[0]*.1;y-=d[1]*.1
        elif th=='Noir':continue                                # the glow of the portal
        elif th=='Circus':
            if r==4.2:continue                                  # the strings of bulbs
            t='H'
        else:
            a,b=off(fx,.34),off(fy,.34)
            if (a!=0)!=(b!=0):
                w=(a,0) if a else (0,b);d=(-w[0],-w[1]);x+=w[0]*.12;y+=w[1]*.12;t='W'
            elif th=='Frontier Town' and n(z%1,.12):continue    # table lanterns
            else:t='H'
        if not t:continue
        g=[255,214,112] if c[0]>.9 and c[2]<.55 and c[1]>.5 else [int(255*min(1,v*.8+.2)) for v in c];tot[(th,t)]=tot.get((th,t),0)+1
        out.append('%s %.1f %.1f %.1f %.0f %d %d %d'%(t,x*S,-y*S,z*S,math.degrees(math.atan2(-d[1],d[0])),*g))
    open(O+'maps/a_%s.lmp'%nm,'w').write('\n'.join(out)+'\n')
print(tot)
