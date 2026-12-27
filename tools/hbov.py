import sys,glob,re
from PIL import Image,ImageDraw
n=sys.argv[1];L=[l.split('HB ')[1].strip() for l in open(f'/tmp/h_{n}/log',errors='ignore') if 'HB ' in l and len(l)>120]
fs=sorted(glob.glob(f'/tmp/h_{n}/arberia/screenshots/*.jpg'));out=[]
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB');W,H=im.size;d=ImageDraw.Draw(im,'RGBA');g=L[i*72:i*72+72];c={'1':(0,160,255,110),'2':(0,255,0,110),'3':(255,0,0,130),'b':(255,255,0,110)}
    for y,r in enumerate(g):
        for x,ch in enumerate(r):
            if ch in c:d.rectangle([x*W/128,y*H/72,(x+1)*W/128-2,(y+1)*H/72-2],fill=c[ch])
    im=im.crop((int(W*.15),int(H*.15),int(W*.85),int(H*.85)));out.append(im.resize((640,360)))
c=3;R=(len(out)+c-1)//c;S=Image.new('RGB',(c*644,R*364))
for i,o in enumerate(out):S.paste(o,(i%c*644,i//c*364))
S.save('/tmp/m.jpg')
