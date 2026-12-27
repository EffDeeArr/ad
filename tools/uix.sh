# uit.sh name secs actions...
cd /home/claude/q3/run; n=$1; s=$2; shift 2; mkdir -p /tmp/h_$n
SDL_AUDIODRIVER=dummy HOME=/tmp/h_$n DISPLAY=:78 timeout $s ./arberia.x86_64 +set fs_homepath /tmp/h_$n +set r_fullscreen 0 +set r_mode -1 +set r_customwidth 1280 +set r_customheight 720 +set r_ext_multisample 0 +set com_maxfps 60 +set s_volume 0 +set com_skipintro 1 $EX > /tmp/h_$n/log 2>&1 &
DISPLAY=:78 python3 -I /home/claude/q3/xk.py "$@"; wait
