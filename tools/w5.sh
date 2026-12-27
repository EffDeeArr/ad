C="set arb_new 1; set arb_ammo 3; set arb_god 1; set s_volume 0; set arb_floor 6;"
python3 - <<'P'
import json
d=json.load(open('/home/claude/q3/exp3/doors.json'));print(d['city_0']['doors'],d['circus_0']['games'])
P
./t.sh s1 "$C map a_city_0; wait 150; give money; give clear; wait 60; give tpt 1.2 7.5 0 0; wait 20; +forward; wait 40; -forward; wait 30; screenshotJPEG a1; give tpt 55.5 13.5 90 -20; wait 20; screenshotJPEG a2; give tpt 56.5 11.6 90 15; wait 20; screenshotJPEG a3; give use; wait 20; screenshotJPEG a4; give tpt 62 15.7 90 5; wait 20; screenshotJPEG a5; give use; wait 30; screenshotJPEG a6; quit" 120 >/dev/null
./t.sh s2 "$C map a_circus_0; wait 150; give peace; give tpt 15.5 15.35 90 20; wait 20; screenshotJPEG a1; give use; wait 100; screenshotJPEG a2; +attack; wait 60; -attack; screenshotJPEG a3; give tpt 21.5 20.6 -90 20; wait 10; give use; wait 130; screenshotJPEG a4;+attack; wait 60; -attack; screenshotJPEG a5; quit" 120 >/dev/null
python3 sh.py s1 a1 a2 a3 a4 a5 a6; cp /tmp/sheet.jpg /tmp/sA.jpg; python3 sh.py s2 a1 a2 a3 a4 a5
