# the second half of a boss theme: X_in.ogg plays once (the hit and one round), then X.ogg goes round
import wave,numpy as np,subprocess
for n,dt,g in(('knight2',.09375,-1.4),('veil2',60/136/4,.3)):
    w=wave.open('exp/mus/%s.wav'%n);sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)
    P=round(256*dt*sr);i=round((.6+128*dt+256*dt)*sr);f=a.astype(float)
    print(n,'peak at',np.argmax(np.abs(f[:sr*2]).max(1)>1000)/sr,'end',(i+P)/sr,len(a)/sr,'corr',np.corrcoef(f[i:i+P,0],f[i-P:i,0])[0,1],
      'quiet gaps',sum(np.abs(f[k:k+441]).max()<20 for k in range(sr,i+P,441)))
    # the seam: what comes after the loop's end should be what its start sounds like
    s=np.corrcoef(f[i+P:i+P+sr//4,0],f[i:i+sr//4,0])[0,1];print('seam',s)
    for nm,x in((n+'_in',a[:i]),(n,a[i:i+P])):
        o=wave.open('/tmp/%s.wav'%nm,'w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(x.tobytes());o.close()
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/%s.wav'%nm,'-af','volume=%gdB'%g,'-c:a','libvorbis','-b:a','112k','pk2/music/%s.ogg'%nm],check=True)
