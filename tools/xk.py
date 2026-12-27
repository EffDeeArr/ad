# xk.py actions: k:<key> | m:x,y | c | w:secs | s:file
import sys,time,subprocess
from Xlib import X,display,XK
from Xlib.ext import xtest
d=display.Display()
for a in sys.argv[1:]:
    o,_,v=a.partition(':')
    if o=='k':
        c=d.keysym_to_keycode(XK.string_to_keysym(v))
        xtest.fake_input(d,X.KeyPress,c);d.sync();time.sleep(.15);xtest.fake_input(d,X.KeyRelease,c)
    elif o=='m':
        x,y=map(int,v.split(','));xtest.fake_input(d,X.MotionNotify,x=x,y=y)
    elif o=='r':
        x,y=map(int,v.split(','))
        n=max(1,max(abs(x),abs(y))//20)
        for i in range(n):
            xtest.fake_input(d,X.MotionNotify,True,x=x*(i+1)//n-x*i//n,y=y*(i+1)//n-y*i//n);d.sync();time.sleep(.04)
    elif o=='c':
        xtest.fake_input(d,X.ButtonPress,1);d.sync();time.sleep(.15);xtest.fake_input(d,X.ButtonRelease,1)
    elif o=='d':xtest.fake_input(d,X.ButtonPress,int(v))
    elif o=='u':xtest.fake_input(d,X.ButtonRelease,int(v))
    elif o=='o':
        import math
        R,n,sh=v.split(',');R=float(R);n=int(n)
        px=py=0
        for i in range(n):
            a=i*.5;x=int(R*math.cos(a));y=int(R*math.sin(a));xtest.fake_input(d,X.MotionNotify,True,x=x-px,y=y-py);d.sync();px,py=x,y;time.sleep(.03)
            if i%4==3 and i>30:subprocess.run(['import','-window','root','/tmp/o/%s%02d.png'%(sh,i)])
    elif o=='w':time.sleep(float(v))
    elif o=='s':d.sync();subprocess.run(['import','-window','root',v])
    d.sync();time.sleep(.15)
