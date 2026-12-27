cd /home/claude/q3; c="set arb_new 1; set arb_god 1; set s_volume 0; map a_city_0; wait 90; pick 1 0; wait 6; pick 2 0; wait 60;"; for i in 2 0 1 9 4 11 10 13 16 5 12 3; do c="$c give w$i; wait 40; screenshotJPEG g$i; wait 3;"; done; ./t.sh g "$c quit" 120
python3 -c "
from PIL import Image
o=Image.new('RGB',(1920,1440))
for i,f in enumerate((2,0,1,9,4,11,10,13,16,5,12,3)):
  o.paste(Image.open(f'/tmp/h_g/arberia/screenshots/g{f}.jpg').resize((640,360)),((i%3)*640,(i//3)*360))
o.save('/tmp/sheet.jpg',quality=90)"
