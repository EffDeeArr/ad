cd /home/claude/q3/ioq3/code/gen
CF=-fPIC ./build.sh gcc ar /tmp/fg_linux 2>&1 | grep "error" | tail -5; ./build.sh x86_64-w64-mingw32-gcc x86_64-w64-mingw32-ar /tmp/fg_win 2>&1 | grep error| tail -5
gcc -O2 -w -DGEN_TEST -Iquickjs gen.c /tmp/fg_linux/libfloorgen.a -lm -lpthread -o /home/claude/gen/gent 2>&1 | grep "undefined\|multiple" | sort | uniq | head
sed 's/#include <sys\/resource.h>/#define getrusage(a,b) 0\nstruct rusage{long ru_maxrss;};/' gen.c > /tmp/genw.c; x86_64-w64-mingw32-gcc -w -O2 -I. -DGEN_TEST -Iquickjs -Wl,--stack,33554432 /tmp/genw.c /tmp/fg_win/libfloorgen.a -static -lm -lpthread -o /home/claude/gen/gent.exe 2>&1 | head -5
