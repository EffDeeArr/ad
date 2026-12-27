cd /home/claude/q3; pkill arberia.x86_64; ./tb.sh b1 "set arb_new 1; set arb_bot 2; set arb_god 1; set s_volume 0; timescale 6; map ${2:-a_t0_0}" $1 >/dev/null 2>&1 & 
./tb.sh b2 "set arb_new 1; set arb_bot 2; set arb_god 1; set arb_floor ${3:-14}; set s_volume 0; timescale 6; map ${4:-a_rail_1}" $1 "+set net_port 27970" >/dev/null 2>&1 & 
sleep $1; sleep 4; for b in b1 b2; do echo "== $b"; grep -a "^floor\|unstuck" /tmp/h_$b/log | cut -c1-130 | tail -40; grep -a "^ST\|^TB" /tmp/h_$b/log | tail -2| cut -c1-180; done
