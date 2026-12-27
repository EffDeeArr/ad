# us.sh name "go gy;go gy;..." [pre-cmds] : menu pages to /tmp/m.jpg
cd /home/claude/q3; c="wait 40; "; IFS=';'; for a in $2; do set -- "$1" "$2" "$3"; g=${a%% *}; y=${a##* }; [ "$y" = "$g" ] && y=0; c="$c set ui_gy $y; set ui_go $g; wait 25; screenshotJPEG; wait 3; "; done; unset IFS
rm -rf /tmp/h_$1/arberia/screenshots; ./t.sh $1 "$3 $c quit" ${4:-90} >/dev/null; grep -a "rror\|ignal" /tmp/h_$1/log | sort | uniq -c | head -5; montage /tmp/h_$1/arberia/screenshots/*.jpg -tile 2x -geometry 1000x562+2+2 /tmp/m.jpg
