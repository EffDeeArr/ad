cd /home/claude/q3; rm -rf /tmp/mt; ./mkt.sh linux /tmp/mt > /tmp/mt.log 2>&1 || { grep -E "error|undefined|multiple" /tmp/mt.log | head; echo BUILD FAILED; exit 1; }
put(){ cp "$1" "$2.new" && mv -f "$2.new" "$2"; }
for f in /tmp/mt/*.so; do put $f run/arberia/$(basename $f); done; put b-linux/Release/arberia run/arberia.x86_64; for f in b-linux/Release/renderer_opengl*.so; do put $f run/$(basename $f); done
