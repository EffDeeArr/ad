# stops a release whose Windows programs don't carry the game's icon
import sys
ico=open('/home/claude/q3/setup/icon.ico','rb').read();n=int.from_bytes(ico[4:6],'little')
big=[ico[int.from_bytes(ico[18+16*i:22+16*i],'little'):][:int.from_bytes(ico[14+16*i:18+16*i],'little')] for i in range(n)]
for f in sys.argv[1:]:
    d=open(f,'rb').read()
    if not all(b in d for b in big):sys.exit('WRONG ICON in '+f)
print('icons ok')
