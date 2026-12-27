# rb.sh name secs "cvars" map : unattended run
cd /home/claude/q3; ./tb.sh $1 "$3; set arb_mode none; set arb_new 1; set arb_bot 2; set arb_god 1; set s_volume 0; timescale 5; map $4" $2 >/dev/null 2>&1; echo "== $1"; grep -a "^floor\|unstuck\|rror:\|ignal" /tmp/h_$1/log | cut -c1-130 | tail -12;grep -a "^ST\|^TB" /tmp/h_$1/log | tail -2| cut -c1-200
