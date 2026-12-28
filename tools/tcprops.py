# floor 20's Time Component case: shut, open and empty. Added on its own so the other props stay as they are
import json,sys
src=open('props3.py').read().split('def main')[0];exec(src)
o=json.load(open('/tmp/tc.json'));o.pop('h');json.dump(o,open('exp3/meshes_tc.json','w'));sh='';fl={}
for k,F in o.items():
    a=[f for f in F if not f['e']];e=[f for f in F if f['e']]
    if a:mk('models/q/'+k,a);sh+='models/q/%s\n{\n\tcull none\n\t{\n\t\tmap models/q/%s.png\n\t\trgbGen lightingDiffuse\n\t}\n}\n'%(k,k)
    if e:mk('models/q/'+k+'_e',e);sh+='models/q/%s_e\n{\n\tcull none\n\t{\n\t\tmap models/q/%s_e.png\n\t\trgbGen entity\n\t}\n}\n'%(k,k)
    fl[k]=(1 if a else 0)|(2 if e else 0)
open(O+'scripts/arberia_tc.shader','w').write(sh)
t=open('src/arb_props.h').read()
if 'PM_tc17' not in t:
    import re
    t=t.replace(',PM_COUNT}',''.join(',PM_'+k for k in fl)+',PM_COUNT}',1)
    i=t.index('PMN[PM_COUNT]={');j=t.index('}',i);t=t[:j]+''.join(',"%s"'%k for k in fl)+t[j:]
    i=t.index('PMF[PM_COUNT]={');j=t.index('}',i);t=t[:j]+''.join(',%d'%v for v in fl.values())+t[j:]
    open('src/arb_props.h','w').write(t)
print(fl)
