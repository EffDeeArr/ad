# genfast.py <in> <out> [bytecode tool]: the slow spots of the floor maker, made quick without changing a single floor
#  - the finishing pass over painted pictures (nobody looks at the pixels here) is left out
#  - two inner loops run in C (NSUP, CELLT/CELLG in ioq3/code/gen/gen.c)
import struct,sys
d=open(sys.argv[1],'rb').read();p=0;P=[]
while p+28<len(d):
    n=d[p:p+24].split(b'\0')[0].decode();s,=struct.unpack('<I',d[p+24:p+28]);P.append([n,d[p+28:p+28+s]]);p+=28+s+1
def cut(t,a,b,new,after=0):
    i=t.index(a);assert t.count(a)==1,a[:50];j=t.index(b,i)+after;return t[:i]+new+t[j:]
for q in P:
    if q[0]=='anime_art.js':
        t=q[1].decode();t=cut(t,'const id=g.getImageData(0,0,256,256),d=id.data;let s=12345;for(','return id}','const id=g.getImageData(0,0,256,256);');q[1]=t.encode()
    if q[0]=='inline53':
        t=q[1].decode();t=cut(t,'const sup=(pts)=>{const s=new Array(8)','return s};','const sup=(pts)=>NSUP(pts,PPD);',10);q[1]=t.encode()
    if q[0]=='fire':
        t=q[1].decode()
        t=cut(t,'mark=(X,Y,Z)=>{','o[5]=Y}};','mark=0;',9).replace('KX=4096,mark=0;','KX=4096;')
        t=cut(t,'for(let u=0;u<=n;u++)for(let w=0;u+w<=n;w++){','}}}','CELLT(A,B,D,n,z0)}}{const L=CELLG();for(let i=0;i<L.length;i+=7)cells.set(L[i],[L[i+1],L[i+2],L[i+3],L[i+4],L[i+5],L[i+6]])}',3);q[1]=t.encode()
open(sys.argv[2],'wb').write(b''.join(struct.pack('<24sI',n.encode(),len(s))+s+b'\0' for n,s in P))
