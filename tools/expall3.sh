cd /home/claude/q3; for k in t1,t2 t3,t4 t5,mine s5,s10,s15 s20,s25,s30 west city noir circus; do echo "# $k"; node export3.js maps $k nochars 2>&1 | cut -c1-170; done; echo ALLDONE
