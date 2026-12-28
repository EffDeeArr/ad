# guns.js renders each shot through the original's own sound chain; this turns those into pk2/sound/gun/<env>_<gun>_<n>.ogg
# (2.04 is the level all the other sounds are stored at)
import numpy as np,glob,os,subprocess
from scipy.signal import resample_poly
for f in glob.glob('pk2/sound/gun/*'):os.remove(f)
for f in sorted(glob.glob('/tmp/ab/g/*.f32')):
    x=np.fromfile(f,np.float32).astype(float);m=abs(x).max();e=np.where(abs(x)>.0025*m)[0][-1]+1;x=x[:e];n=min(2000,e);x[-n:]*=np.linspace(1,0,n)
    y=np.clip(resample_poly(x,1,2)*2.04,-1,1);b=os.path.basename(f)[:-4]
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','22050','-ac','1','-i','-','-c:a','libvorbis','-q:a','7','pk2/sound/gun/%s.ogg'%b],input=(y*32767).astype(np.int16).tobytes(),check=True)
