cd /home/claude/q3; L=$(ls pk2/maps/*.bsp | xargs -n1 basename | sed 's/.bsp//' | grep -v "ow_\|_br\|ctf"); rm -f /tmp/fill.txt; echo "$L" | split -l 45 - /tmp/swp_
for f in /tmp/swp_a?; do c="set s_volume 0
set arb_mode none
set arb_bot 1
set arb_god 1
set arb_floor 6"; for m in $(cat $f); do c="$c
set arb_new 1
map $m
wait ${1:-25}"; done; ./tb.sh sw "$c
quit" 400 >/dev/null; grep -a "FILL\|^Server:\|rror" /tmp/h_sw/log | awk '/Server/{m=$2}/FILL|rror/{print m,$0}' >> /tmp/fill.txt; done; echo SWEPT >> /tmp/fill.txt
