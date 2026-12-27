C="set arb_new 1; set arb_ammo 3; set arb_god 1; set s_volume 0; set arb_floor 8;"
i=0; for k in 102 103 104 105 106 107; do ./t.sh L$k "$C set arb_kind $k; map a_arena_$((i%5)); wait 200; give tpt 19 17.5 90 -8; wait 60; screenshotJPEG a1; wait 60; screenshotJPEG a2; wait 60; screenshotJPEG a3; quit" 100 >/dev/null; i=$((i+1)); done
python3 - <<'P'
from PIL import Image
o=Image.new('RGB',(640*3,360*6))
for r,k in enumerate(range(102,108)):
    for c in range(3):
        try:o.paste(Image.open(f'/tmp/h_L{k}/arberia/screenshots/a{c+1}.jpg').resize((640,360)),(c*640,r*360))
        except Exception as e:print(e)
o.save('/tmp/sheet.jpg',quality=85)
P
