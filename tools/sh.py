import sys
from PIL import Image
n=sys.argv[1];fs=sys.argv[2:];ims=[Image.open(f'/tmp/h_{n}/arberia/screenshots/{f}.jpg').resize((640,360)) for f in fs]
c=min(3,len(ims)) if len(ims)>1 else 1;r=(len(ims)+c-1)//c;o=Image.new('RGB',(640*c,360*r))
for i,m in enumerate(ims):o.paste(m,((i%c)*640,(i//c)*360))
o.save('/tmp/sheet.jpg',quality=88)
