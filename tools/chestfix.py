# the maps came with a solid block baked in where each chest stands. The chest itself is solid now (g_play.c), so the block goes when the chest does.
import struct,re,glob
for f in sorted(glob.glob('/home/claude/q3/pk2/maps/*.bsp')):
    d=bytearray(open(f,'rb').read());L=[struct.unpack_from('<2i',d,8+8*i) for i in range(17)];e=d[L[0][0]:sum(L[0])].decode('latin1')
    ch=[[float(v) for v in re.search(r'"origin" "([^"]*)"',x)[1].split()] for x in re.findall(r'\{[^}]*\}',e) if '"arb_chest"' in x]
    if not ch:continue
    P=list(struct.iter_unpack('<4f',d[L[2][0]:sum(L[2])]));S=list(struct.iter_unpack('<2i',d[L[9][0]:sum(L[9])]));nb=L[8][1]//12;g=struct.unpack_from('<f',open(f[:-3]+'nav','rb').read(8),4)[0];hit=0;nv=bytearray(open(f[:-3]+'nav','rb').read());N=struct.unpack_from('<i',nv)[0];blk=0
    B=[]
    for i in range(nb):
        a,n,s=struct.unpack_from('<3i',d,L[8][0]+12*i)
        if n!=6:continue
        q=[P[S[a+k][0]] for k in range(6)];mn=[max([-p[3] for p in q if p[k]<-.99] or [-1e9]) for k in range(3)];mx=[min([p[3] for p in q if p[k]>.99] or [1e9]) for k in range(3)]
        if abs(mx[0]-mn[0]-g)<4 and abs(mx[1]-mn[1]-g)<4 and mx[2]-mn[2]<2*g:B.append((i,mn,mx))
    left=[]
    for o in ch:
        k=[i for i,mn,mx in B if mn[0]<o[0]<mx[0] and mn[1]<o[1]<mx[1] and mn[2]-4<=o[2]<mx[2]]
        for i in k:struct.pack_into('<i',d,L[8][0]+12*i+4,0);hit+=1
        c=int(-o[1]/g)*N+int(o[0]/g);blk+=bool(nv[8+c]&4)
    open(f,'wb').write(d);print(f.split('/')[-1],'chests',len(ch),'blocks gone',hit,'nav',blk)
