#!/bin/bash
# builds the three game modules: ./mk.sh linux|win outdir
cd "$(dirname "$0")/src"; Q=../ioq3/code/qcommon; F="-O2 -fno-strict-aliasing -fvisibility=hidden -DNDEBUG -DARB_TEST -Wall -Wno-misleading-indentation -Wno-unused -Wno-parentheses -Wno-maybe-uninitialized"
if [ "$1" = win ]; then CC=x86_64-w64-mingw32-gcc; X=dll; F="$F -static-libgcc"; else CC=gcc; X=so; F="$F -fPIC"; fi
mkdir -p $2; for m in "qagame g_main.c g_syscalls.c" "cgame cg_main.c cg_syscalls.c" "ui ui_main.c ui_syscalls.c"; do set -- $1 $2 $m; $CC $F -shared -o $2/$3x86_64.$X $4 $5 bg.c vx.c $Q/q_shared.c $Q/q_math.c -lm || exit 1; set -- $1 $2; done
