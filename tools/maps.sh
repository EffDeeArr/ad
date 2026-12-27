# maps.sh name secs map... : one picture of each map -> /tmp/m.jpg
cd /home/claude/q3; n=$1; s=$2; shift 2; c=""; i=10; for m in "$@"; do c="$c set arb_new 1; map $m; wait 45; +left; wait 25; -left; wait 15; screenshotJPEG b$i;"; i=$((i+1)); done
rm -rf /tmp/h_$n/arberia/screenshots /tmp/m.jpg; ./t.sh $n "set s_volume 0; set arb_mode none; set arb_bot 1; set arb_god 1; set arb_floor 3; $c quit" $s >/dev/null; grep -a "rror\|ignal" /tmp/h_$n/log | sort | uniq -c | head; montage /tmp/h_$n/arberia/screenshots/*.jpg -tile 4x -geometry 480x270+2+2 /tmp/m.jpg
