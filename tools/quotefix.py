# names such as Cal "the Rattler" Reyes broke the map's own list of things; same length, single quotes
import struct,re,glob
for f in sorted(glob.glob('/home/claude/q3/pk2/maps/*.bsp')):
    d=bytearray(open(f,'rb').read());o,l=struct.unpack_from('<2i',d,8);e=bytes(d[o:o+l]).decode('latin1');out=[];ch=0
    for line in e.split('\n'):
        m=re.match(r'^"([^"]*)" "(.*)"$',line)
        if m and '"' in m[2]:line='"%s" "%s"'%(m[1],m[2].replace('"',"'"));ch+=1;print(f.split('/')[-1],line)
        out.append(line)
    if ch:
        q='\n'.join(out).encode('latin1');assert len(q)==l;d[o:o+l]=q;open(f,'wb').write(d)
