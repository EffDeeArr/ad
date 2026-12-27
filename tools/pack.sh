#!/bin/bash
# pack.sh N : release build N (version in VERSION) for Windows, Linux and Mac, the setup program and the publishing kit; zip to outputs
cd /home/claude/q3; set -e; N=$1; V=$(cat VERSION)
# every build is published with PUBLISH.bat, and players are only offered a higher version: never send the same number twice
[ -n "$NOOUT" ] || ! grep -qx "$V" SHIPPED 2>/dev/null || { echo "version $V was already sent: raise VERSION"; exit 1; }
sed -i "s/#define ARB_VERSION.*/#define ARB_VERSION \"$V\"/" src/arb.h
O=/home/claude/q3/dist/ArberiaDeathmatch-Quake3; A=$O/arberia; R=$O/release; mkdir -p $A $R/mac $R/mover $O/steam
rm -f /home/claude/q3/dist/ArberiaDeathmatch-Quake3/arberia/*; ./mk.sh linux $A; ./mk.sh win $A
(cd pk2; zip -q -r -6 $A/pak0.pk3 maps; zip -q -r -6 $A/pak1.pk3 textures env; zip -q -r -6 $A/pak2.pk3 models; zip -q -r -1 $A/pak3.pk3 sound music video; zip -q -r -6 $A/pak4.pk3 . -x 'maps/*' 'textures/*' 'env/*' 'models/*' 'sound/*' 'music/*' 'video/*')
cp b-linux/Release/arberia $O/arberia.x86_64; cp b-linux/Release/arberia-server $O/arberia-server.x86_64; cp b-linux/Release/*.so $O/
cp b-win/Release/arberia.exe "$O/Arberia Deathmatch.exe"; cp b-win/Release/arberia-server.exe b-win/Release/SDL2.dll b-win/Release/renderer_opengl?.dll $O/; rm -f $O/arberia.exe
x86_64-w64-mingw32-strip $O/*.exe $O/renderer*.dll; strip $O/*.x86_64 $O/*.so
echo $V > $O/version.txt
(cd helper; export CGO_ENABLED=0; GOOS=linux go build -trimpath -ldflags "-s -w" -o $O/arberia-helper .; GOOS=windows go build -trimpath -ldflags "-s -w -H windowsgui" -o $O/arberia-helper.exe .)
gcc -O2 -w steam/arberia-steam.c -o $O/steam/arberia-steam -ldl -lpthread; x86_64-w64-mingw32-windres --target=pe-x86-64 -i steam/icon.rc -I steam -O coff -o /tmp/sticon.o; x86_64-w64-mingw32-gcc -O2 -w -mwindows -s steam/arberia-steam.c /tmp/sticon.o -o $O/steam/arberia-steam.exe; cp /tmp/sw/steamworks.js/dist/win64/steam_api64.dll /tmp/swl/package/dist/linux64/libsteam_api.so $O/steam/
# Mac
python3 mac/macbuild.py $V /tmp/macout; for z in x86_64 aarch64; do python3 -m ziglang cc -target $z-macos.11.0 -O2 -w steam/arberia-steam.c -o /tmp/macb/st_$z; done
python3 - <<'P'
import struct,os
p=[open('/tmp/macb/st_'+a,'rb').read() for a in('x86_64','aarch64')];off=16384;pos=[]
for q in p:off=(off+16383)&~16383;pos.append(off);off+=len(q)
b=struct.pack('>II',0xcafebabe,2)
for (c,s),q,o in zip(((0x01000007,3),(0x0100000c,0)),p,pos):b+=struct.pack('>IIIII',c,s,o,len(q),14)
for q,o in zip(p,pos):b+=b'\0'*(o-len(b))+q
d='/tmp/macout/Arberia Deathmatch.app/Contents/MacOS/steam';os.makedirs(d,exist_ok=True);open(d+'/arberia-steam','wb').write(b);os.chmod(d+'/arberia-steam',0o755)
P
cp /tmp/sw/steamworks.js/dist/osx/libsteam_api.dylib "/tmp/macout/Arberia Deathmatch.app/Contents/MacOS/steam/"; cp $O/version.txt "/tmp/macout/Arberia Deathmatch.app/Contents/Resources/"
(cd "/tmp/macout/Arberia Deathmatch.app/Contents"; python3 /home/claude/q3/mac/check.py >/dev/null); cp -r "/tmp/macout/Arberia Deathmatch.app/Contents/." $R/mac/
# every Windows program carries the game's own icon
python3 iconcheck.py "$O/Arberia Deathmatch.exe" $O/arberia-server.exe $O/arberia-helper.exe $O/steam/arberia-steam.exe
# the setup program (publish.js sticks the game to its end) and the last update of the older game
(cd setup; mkdir -p payload; export CGO_ENABLED=0 GOOS=windows; W(){ sed "s/@V@/$V/g;s/@N@/$(echo $V|tr . ,),0/;s/@D@/$2/;s/@F@/$3/" r.rc.in > r.rc; x86_64-w64-mingw32-windres --target=pe-x86-64 -i r.rc -O coff -o $1; }
 W uninstall/rsrc_windows_amd64.syso "Arberia Deathmatch Uninstall" Uninstall.exe; printf 'module arbuninstall\n\ngo 1.21\n' > uninstall/go.mod; (cd uninstall; go build -trimpath -ldflags "-s -w -H windowsgui" -o ../payload/uninstall.exe .)
 W rsrc_windows_amd64.syso "Arberia Deathmatch Setup" ArberiaDeathmatchInstaller.exe; go build -trimpath -ldflags "-s -w -H windowsgui" -o $R/setup.exe .)
D=/mnt/attach/outputs/ArberiaDeathmatch-Desktop; cp mover/main.js mover/moving.html $R/mover/; cp $D/game-files.zip $R/mover/old-game-files.zip
cp publish/publish.js publish/PUBLISH.bat publish/PUBLISH.sh publish/README.md $R/; chmod +x $R/PUBLISH.sh
# source
python3 srcsync.py; S=dist/source; (cd ioq3; git add -N code cmake 2>/dev/null; git diff > ../$S/ioq3-changes.patch)
(cd $S; rm -f ../ArberiaDeathmatch-Quake3/source.zip; zip -q -r -9 ../ArberiaDeathmatch-Quake3/source.zip .)
sed -i "1s/.*/ARBERIA DEATHMATCH $V (QUAKE 3 ENGINE, BUILD $N)/" $O/README.txt
(cd dist; rm -f /tmp/q3.zip; zip -q -r -1 /tmp/q3.zip ArberiaDeathmatch-Quake3 -x '*/release/out/*')
[ -n "$NOOUT" ] || cp /tmp/q3.zip /mnt/attach/outputs/ArberiaDeathmatch-Quake3.zip
ls -la /tmp/q3.zip $A $R $O
(cd $R; node publish.js build >/dev/null); [ -n "$NOOUT" ] || cp $R/out/ArberiaDeathmatchInstaller.exe $R/out/ArberiaDeathmatch-Mac.zip /mnt/attach/outputs/
[ -n "$NOOUT" ] || echo $V >> SHIPPED
