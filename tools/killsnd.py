# the kill mark and each monster's death sound, from the original's own numbers
import numpy as np,wave
from scipy.signal import decimate
R=44100;O=4
def snd(f,d,t,v,sl,at=0):
    n=int(R*O*d);T=np.arange(n)/(R*O);f1=max(30,f+sl);fr=f*(f1/f)**(T/d);p=np.cumsum(fr)/(R*O)%1;g=v*(.001/v)**(T/d)
    w={'sine':np.sin(2*np.pi*p),'square':np.where(p<.5,1.,-1.),'sawtooth':2*((p+.5)%1)-1,'triangle':1-4*abs((p+.25)%1-.5)}[t]
    return int(at*R*O),w*g
S={'kill_mark':[(95,.16,'sine',.16,-45),(1320,.18,'triangle',.05,-160),(1980,.14,'sine',.03,-200,.035)],
'kill_mark_head':[(95,.16,'sine',.16,-45),(1760,.18,'triangle',.05,-260),(2640,.14,'sine',.03,-200,.035),(3400,.05,'square',.012,-1200)],
'die0':[(180,.3,'sawtooth',.09,-140),(95,.16,'square',.06,-40)],'die1':[(900,.45,'sawtooth',.05,-700)],'die2':[(120,.2,'square',.08,-60),(60,.35,'sawtooth',.07,-20)],
'die3':[(70,.5,'sine',.12,-30),(160,.3,'sawtooth',.05,-120)],'die4':[(1400,.5,'sine',.04,-1200),(500,.5,'triangle',.05,-400)],'die5':[(1800,.08,'square',.04,-900),(1300,.12,'square',.04,-700)],
'die6':[(1200,.25,'sawtooth',.05,600),(220,.2,'square',.05,-150)],'die7':[(2400,.15,'square',.05,-2000),(110,.3,'sawtooth',.06,-60)]}
for k,L in S.items():
    P=[snd(*a) for a in L];b=np.zeros(max(i+len(w) for i,w in P)+200)
    for i,w in P:b[i:i+len(w)]+=w
    b=decimate(b,O)*2.04;w=wave.open(f'pk2/sound/{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(b,-1,1)*32767).astype(np.int16).tobytes());print(k,round(len(b)/R,2),round(abs(b).max(),2))
