# cmpv.sh key floor "x,y,adeg;..." : original (top) vs port (bottom) at the same cameras
cd /home/claude/q3; IFS=';' read -ra V <<< "$3"; o="";c="";n=0; for v in "${V[@]}"; do IFS=, read x y a <<< "$v"; o="$o;$x,$y,$(python3 -c "print($a*3.14159265/180)")"; c="$c give tpt $x $y $(python3 -c "print(-($a)%360)") 0; wait 25; screenshotJPEG c$n; wait 3;"; n=$((n+1)); done
rm -f /tmp/cmp/org?.jpg; (cd /tmp/cmp; node same.js $1 "${o#;}")
./uc.sh gk3 "wait 20; set arb_god 1; set arb_mode none; set arb_floor $2;map a_$1; wait 90; pick 1 0; wait 5; pick 2 0; wait 30; give clear;$c" 120; wait
montage /tmp/cmp/org?.jpg /tmp/h_gk3/arberia/screenshots/c?.jpg -tile ${n}x -geometry 660x371+2+2 /tmp/m.jpg
