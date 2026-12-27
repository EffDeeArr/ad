#!/bin/bash
# t.sh name "commands" [secs]
cd /home/claude/q3/run; mkdir -p /tmp/h_$1; printf '%s\n' "$2" > arberia/t_$1.cfg
SDL_AUDIODRIVER=dummy HOME=/tmp/h_$1 timeout ${3:-90} xvfb-run -a -s "-screen 0 400x300x24" ./arberia.x86_64 +set fs_homepath /tmp/h_$1 +set r_fullscreen 0 +set r_mode -1 +set r_customwidth 320 +set r_customheight 200 +set r_ext_multisample 0 +set com_maxfps 200 +set con_notifytime 0 $4 +exec t_$1.cfg > /tmp/h_$1/log 2>&1; echo exit $?
sed -i "/GL_EXTENSIONS/d;/ALSA/d" /tmp/h_$1/log
