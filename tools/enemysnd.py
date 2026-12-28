raise SystemExit("not any more: the guns are at the original level now, so the enemies are too")
# enemy shots: the original's sounds, brought up to the level they have next to the recorded guns
import wave,numpy as np
for n,p in dict(enemy_pistol_shot=.44,enemy_rifle_shot=.48,enemy_shotgun_shot=.5,acid_spit=.4).items()|{'x/hsmg':.38,'x/htur':.38,'x/impball':.4,'x/cijug':.36,'x/ciknife':.36,'x/cibarrel':.42,'x/cifire':.38}.items():
    f='/home/claude/q3/pk2/sound/%s.wav'%n
    try:w=wave.open(f)
    except Exception as e:print('no',n);continue
    q=w.getparams();d=np.frombuffer(w.readframes(q.nframes),np.int16).astype(float);m=abs(d).max()/32767;print(n,round(m,3),'->',p)
    if m>=p:continue
    with wave.open(f,'wb') as o:o.setparams(q);o.writeframes(np.round(d*p/m).astype(np.int16).tobytes())
