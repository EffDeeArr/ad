import re,os,sys
G='/mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/'
SKIP=set('notes.js glnative-shaders.js glnative.js glr.js anime_city.js logo.js humparts.js netp2p.js srvweb.js runshare.js fmus.js gsfx.js sfx.js ledger.js race.js wskin.js inspect.js dmpick.js title.js promptoutline.js powerbadge.js exitarrow.js hitch.js mp40.js bloodymess.js pbstom.js'.split())
s=open(G+'index.html',errors='replace').read();out=[]
for a,b in re.findall(r'<script([^>]*)>(.*?)</script>',s,re.S):
    m=re.search(r'src="([^"]+)"',a)
    if m:
        if m[1] in SKIP or not os.path.exists(G+m[1]):continue
        b=open(G+m[1],errors='replace').read();n=m[1]
    else:n='inline%d'%len(out)
    out.append((n,b))
import json;json.dump(out,open('parts.json','w'));print(len(out),sum(len(b) for _,b in out))
