import json,re
P=json.load(open('exp2/powers.json'));W=json.load(open('exp2/weapons.json'));I=json.load(open('exp2/index.json'))
q=lambda s:json.dumps(s,ensure_ascii=True)
o=['// made by tables.py from the game\'s own data','enum{'+','.join('PW_'+p['id'].upper() for p in P)+',PW_COUNT};']
o.append('typedef struct{const char*id,*n,*d;int rare,stat,lo,hi,act,shop,mp,max;}pow_t;\nstatic const pow_t POW[PW_COUNT]={')
for p in P:
    r=p['r'] or [0,0];d=p['d'] or p['fd'];d=d.replace(' (50 in PvP modes)','').replace(' (150 damage in versus)','').replace(' Team modes and co-op.',' Co-op.').replace(' Multiplayer, not bomb defusal.',' Co-op.').replace('Multiplayer.','Co-op.').replace('Start each life','Start each floor')
    if p['id']=='frag':d='Ability: throw a grenade. Hurts you too. Up to 293 damage, doubled by a second copy. 14s cooldown.'
    if p['id']=='tsp':d='Hold Shift to sprint 50% faster.'
    if p['id']=='dual':d='Carry a second weapon (pick one of three). Swap with Q or the scroll wheel.'
    if p['id']=='smoke':d='Ability: smoke that blocks sight for 7s, yours too. 20s cooldown.'
    if p['id']=='deflect':d='Melee only. Hold right click to block and reflect enemy shots. 3s per block, then a 6s cooldown.'
    if p['id']=='oshield':d='Melee only. While you block, you take no damage. Hold right click.'
    if p['id']=='qdraw':d='+20% fire and swing rate. Sold only in shops.'
    if p['id']=='cigar':d='Once you hit an enemy, it moves 40% slower for good. Sold only in shops.'
    if p['id']=='hound':d='Chests show on your minimap.'
    o.append('{%s,%s,%s,%d,%d,%d,%d,%d,%d,%d,%d},'%(q(p['id']),q(p['n']),q(d),p['rare'],p['stat'],r[0],r[1],p['act'],p['shop'],1 if p['id'] in('medkit','dspn','eshield','downed') else 0,p['max']))
o.append('};')
TAG={'Pistol': 'Reliable all-round sidearm', 'Scattergun': 'Close-range shotgun blast', 'Rattler': 'Rapid-fire machine gun', 'Lance': 'Slow, huge piercing shots', 'Twin fang': 'Dual pistols, fast fire', 'Hand cannon': 'Slow, heavy-hitting revolver', 'Fan gun': 'Wide spray of pellets', 'Needler': 'Bursts of tiny needles', 'MP40': 'Steady SMG that tightens as you fire', 'Marksman': 'Precise, accurate rifle', 'Sniper': 'Long-range, scoped one-shots', 'Flamethrower': 'Short-range stream of fire', 'Minigun': 'Spins up, then shreds', 'Grenade launcher': 'Bouncing grenades that burst on contact', 'Reaper axe': 'Wide, heavy melee swings', 'Twin daggers': 'Fast, life-stealing stabs', 'Chain flail': 'Heavy spiked ball on a chain', 'Quake hammer': 'Slow ground-slam melee', 'Ninja sword': 'Fast sword, wide cuts'}
SN={'Pistol':'pistol','Scattergun':'scatter','Rattler':'rattler','Lance':'lance','Twin fang':'twin','Hand cannon':'hcannon','Fan gun':'fan','Needler':'needler','Marksman':'marksman','Sniper':'sniper','Minigun':'minigun','MP40':'mp40'}
PK={None:0,'burn':1,'freeze':2,'blast':3,'leech':4}
o.append('enum{'+','.join('W_'+re.sub('[^A-Z0-9]','',w['t'].upper()) for w in W)+',W_COUNT};')
o.append('typedef struct{const char*n,*tag,*snd;int melee;float d0,d1,r0,r1;int p0,p1;float spr;int mag;float rt,f0,f1,f2,range,arc,kb;int pi,perk;}wt_t;\nstatic const wt_t WT[W_COUNT]={')
for w in W:
    wf=w['wf'] or [0,0,1];o.append('{%s,%s,%s,%d,%g,%g,%g,%g,%d,%d,%g,%d,%g,%g,%g,%g,%g,%g,%g,%d,%d},'%(q(w['t']),q(TAG[w['t']]),q(SN.get(w['t'],'')),w.get('m',0),*w['dmg'],*w['rate'],*w['pel'],w['spr'],w['mag'],w['rt'],*wf,w.get('range',0),w.get('arc',0),w.get('kb',0),w.get('pi',0),PK[w.get('perk')]))
o.append('};')
ST=json.load(open('exp2/stack.json'));o.append('// what you would have with one more copy, for 1 to 5 copies held\nstatic const char*const STKT[PW_COUNT][5]={'+','.join('{'+','.join(q((lambda t:t.split('Total with this one: ')[1] if 'Total' in t else '')(json.loads(x)['t']) if x[0]=='{' else '') for x in ST[p['id']])+'}' if p['id'] in ST else '{"","","","",""}' for p in P)+'};')
GU=json.load(open('exp2/guns.json'));o.append('static const float WTIP[W_COUNT][3]={'+','.join('{%g,%g,%g}'%tuple((g['tip'] or [[0,.05,.5]])[0]) for g in GU)+'};')
KD=['t0','t1','t2','t3','t4','t5','city','mine','rail','west','noir','circus','arena','s5','s10','s15','s20','s25','s30']
KN=['Dungeon','Cavern','Lab','Crypt','Manor','Foundry','City','Mineshaft','Railway','Frontier Town','Noir','Circus','Pillar Hall','Coliseum','Coliseum','Orbit','Bandit Hideout','Castle','Cathedral']
o.append('enum{'+','.join('K_'+k.upper() for k in KD)+',K_COUNT};\nstatic const char*const KKEY[K_COUNT]={'+','.join(q(k) for k in KD)+'};\nstatic const char*const KNAME[K_COUNT]={'+','.join(q(k) for k in KN)+'};')
mx=max(len(v) for v in I['maps'].values());o.append('#define MAXV %d\nstatic const char*const KMAP[K_COUNT][MAXV+1]={'%mx+','.join('{'+','.join(q(m) for m in I['maps'][k])+'}' for k in KD)+'};\nstatic const int KN_[K_COUNT]={'+','.join(str(len(I['maps'][k])) for k in KD)+'};')
G=['pistol','shotgun','smg','rifle','Reaper axe','Quake hammer','Ninja sword','Twin daggers'];TH=['reg','Circus','Noir','Bandit Hideout','Frontier Town']
sel={(a,b):c for a,b,c in I['seen']}
def pick(t,g):
    c=sel.get((t,g)) or [x for gg in G[:4] if g in G[:4] for x in sel.get((t,gg),[])] or sel.get(('reg',g));return (c*3)[:3]
o.append('// character models by floor theme and weapon\nstatic const short CHM[5][8][3]={'+',\n'.join('{'+','.join('{%s}'%','.join(map(str,pick(t,g))) for g in G)+'}' for t in TH)+'};')
o.append('enum{CH_KNIGHT=%d,CH_BANDIT=%d,CH_CINDER=%d,CH_N=%d};'%(sel[('boss','Ashen Knight')][0],sel[('boss','Bandit Leader')][0],sel[('boss','The Cinder Lord')][0],I['nch']))
o.append('static const unsigned char CHF[CH_N]={'+','.join(map(str,I['frames']))+'};')
open('src/arb_tables.h','w').write('\n'.join(o)+'\n')
