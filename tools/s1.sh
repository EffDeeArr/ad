cd /home/claude/q3; P="set s_volume 0; set arb_new 1; sv_maxclients 8; set arb_bots 6; set arb_skill 1; set arb_limit 0; set arb_god 0;"
A=$1; shift; ./t.sh $A "$P $1" ${2:-100} >/dev/null; grep -a "rror" /tmp/h_$A/log | grep -v IP6 | head -3
