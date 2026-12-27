# what each Mac binary needs from outside, and whether the Apple-chip half is signed (it must be)
import struct,glob,sys,os
bad=0
for f in sorted(x for x in glob.glob('MacOS/*')+glob.glob('MacOS/steam/*')+glob.glob('Resources/arberia/*.dylib') if os.path.isfile(x)):
    d=open(f,'rb').read();parts=[(0,len(d))]
    if d[:4]==b'\xca\xfe\xba\xbe':parts=[struct.unpack_from('>II',d,8+20*i+8) for i in range(struct.unpack_from('>I',d,4)[0])]
    for o,n in parts:
        m,c,s,t,nc,sz,fl,r=struct.unpack_from('<8I',d,o);p=o+32;L=[];sig=0
        if m!=0xfeedfacf:continue
        for i in range(nc):
            cmd,l=struct.unpack_from('<2I',d,p)
            if cmd&0xff==0xc:L.append(d[p+24:p+l].split(b'\0')[0].decode())
            if cmd==0x1d:sig=1
            p+=l
        arm=c==0x100000c;print(f,'arm64' if arm else 'x86_64',L,'signed' if sig else 'UNSIGNED');bad|=arm and not sig
sys.exit(bad)
