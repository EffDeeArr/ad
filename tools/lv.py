import sys,math,json
k=sys.argv[1];L=[l.split() for l in open(f'/home/claude/q3/pk2/maps/a_{k}.lmp') if l.strip()];o=[]
for i in map(int,sys.argv[2].split(',')):
    t,x,y,z,yaw=L[i%len(L)][:5];x=float(x)/64;y=-float(y)/64;a=-math.radians(float(yaw));ux,uy=math.cos(a),math.sin(a)
    if t=='S':d=4
    else:d=2.6
    o.append('%.2f,%.2f,%.0f'%(x+ux*d,y+uy*d,math.degrees(math.atan2(-uy,-ux))+22))
print(';'.join(o))
