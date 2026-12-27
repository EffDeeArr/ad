import json
M=json.load(open('/home/claude/q3/exp3/mm.json'));n=0
for k,r in M.items():
    if r['n']*r['n']!=len(r['ix']) or len(r['pal'])<2:continue
    open(f'/home/claude/q3/pk2/maps/a_{k}.mm','wb').write(bytes([len(r['pal'])])+b''.join(c.to_bytes(3,'big') for c in r['pal'])+bytes(int(x,36) for x in r['ix']));n+=1
print(n)
