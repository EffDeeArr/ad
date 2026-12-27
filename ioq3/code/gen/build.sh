#!/bin/bash
# build.sh cc ar outdir : the floor generator as one small library
cd "$(dirname "$0")"; CC=$1; AR=$2; O=$3; mkdir -p "$O"
F="-O2 -fno-strict-aliasing -ffp-contract=off -fwrapv -funsigned-char -D_GNU_SOURCE -D_WIN32_WINNT=0x0601 -DQUICKJS_NG_BUILD -DNDEBUG -w -Iquickjs -Imusl $CF"
L=""; n=0; for f in quickjs/*.c musl/*.c gen.c mapc.c; do o=$O/$(basename $f .c).o; L="$L $o"; $CC $F -include musl/gm_names.h -c $f -o $o & n=$((n+1)); [ $((n%3)) = 0 ] && wait; done; wait
$AR rcs $O/libfloorgen.a $L
