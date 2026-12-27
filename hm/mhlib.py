# people from the MakeHuman CC0 base mesh: shape, clothes, skin weights
import numpy as np,json,gzip,os,glob,functools
D='/home/claude/mh/makehuman/makehuman/data/';A='/home/claude/mh/npm/ara/package/assets/';TX=A+'textures/'
def load_obj(f):
    v=[];vt=[];F=[];FT=[];G=[];g=''
    for l in open(f):
        p=l.split()
        if not p:continue
        if p[0]=='v':v.append([float(x) for x in p[1:4]])
        elif p[0]=='vt':vt.append([float(x) for x in p[1:3]])
        elif p[0]=='g':g=p[1]
        elif p[0]=='f':
            q=[x.split('/') for x in p[1:]];F.append([int(x[0])-1 for x in q]);FT.append([int(x[1])-1 for x in q]);G.append(g)
    return np.array(v),np.array(vt),F,FT,G
import pickle
def base():
    c='/tmp/base.pk'
    if not os.path.exists(c):pickle.dump(load_obj(D+'3dobjs/base.obj'),open(c,'wb'))
    return pickle.load(open(c,'rb'))
BV,BT,BF,BFT,BG=base()
@functools.lru_cache(None)
def target(n):
    a=np.loadtxt(D+'targets/'+n+'.target',comments='#',ndmin=2)
    if a.size==0:return np.zeros_like(BV)
    d=np.zeros_like(BV);d[a[:,0].astype(int)]=a[:,1:4];return d
def tent(x,names):# x 0..1 over min/average/max
    return {names[0]:max(0,1-2*x),names[1]:1-abs(2*x-1),names[2]:max(0,2*x-1)}
def shape(gender=1,age=0,muscle=.5,weight=.5,height=.5,prop=.5,race=(1,0,0),extra=None):
    """gender 1 male; age 0 young 1 old; race caucasian,african,asian"""
    v=BV.copy();G={'male':gender,'female':1-gender};A_={'young':1-age,'old':age};R=dict(zip(('caucasian','african','asian'),race))
    M=tent(muscle,('minmuscle','averagemuscle','maxmuscle'));W=tent(weight,('minweight','averageweight','maxweight'));H={'minheight':max(0,1-2*height),'maxheight':max(0,2*height-1)};P={'uncommonproportions':max(0,1-2*prop),'idealproportions':max(0,2*prop-1)}
    def add(n,k):
        nonlocal v
        if k>1e-4 and os.path.exists(D+'targets/'+n+'.target'):v=v+k*target(n)
    for g,a in G.items():
        for y,b in A_.items():
            for r,c in R.items():add('macrodetails/%s-%s-%s'%(r,g,y),a*b*c)
            for m,c in M.items():
                for w,d in W.items():
                    add('macrodetails/universal-%s-%s-%s-%s'%(g,y,m,w),a*b*c*d)
                    for h,e in H.items():add('macrodetails/height/%s-%s-%s-%s-%s'%(g,y,m,w,h),a*b*c*d*e)
                    for p,e in P.items():add('macrodetails/proportions/%s-%s-%s-%s-%s'%(g,y,m,w,p),a*b*c*d*e)
                    if g=='female':
                        pass
    for n,k in (extra or {}).items():add(n,k)
    return v
def pack(f):
    d=gzip.open(A+'proxies/'+f+'.pack').read();n=int.from_bytes(d[4:8],'little');j=json.loads(d[8:8+n]);o=8+n;o+=(-o)%4;r=dict(meta=j['meta'])
    for a in j['arrays']:
        t={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2'}[a['type']];r[a['name']]=np.frombuffer(d,t,a['length'],o+a['offset'])
    q=np.cumsum(np.r_[0,r['faceSizes']]);r['F']=[r['faceVerts'][q[i]:q[i+1]].tolist() for i in range(len(q)-1)];r['FT']=[r['faceUVs'][q[i]:q[i+1]].tolist() for i in range(len(q)-1)]
    r['refs']=r['refs'].reshape(-1,3);r['weights']=r['weights'].reshape(-1,3);r['offsets']=r['offsets'].reshape(-1,3);r['uvs']=r['uvs'].reshape(-1,2);return r
def fit(p,v):
    s=[abs(v[q[0]][i]-v[q[1]][i])/q[2] if q else 1 for i,q in enumerate(p['meta'].get('scale') or [None]*3)]
    return (v[p['refs']]*p['weights'][...,None]).sum(1)+p['offsets']*np.array(s)
SK=json.load(open(D+'rigs/default.mhskel'));WT_=json.load(open(D+'rigs/default_weights.mhw'))['weights']
def joint(v,n):return v[SK['joints'][n]].mean(0)
# the game's own, smaller skeleton: name, parent, head joint, tail joint, source bones folded into it
def _f(s):
    o=[]
    for i in range(2,6):o+=['finger%d-1.%s'%(i,s),'metacarpal%d.%s'%(i-1,s)]
    return o
J=[('pelvis',None,'spine05____head','spine04____head',['root','pelvis.L','pelvis.R','spine05']),
('spine',0,'spine04____head','spine02____head',['spine04','spine03']),
('chest',1,'spine02____head','neck01____head',['spine02','spine01','breast.L','breast.R']),
('neck',2,'neck01____head','head____head',['neck01','neck02','neck03']),
('head',3,'head____head','head____tail',['head','jaw']),]
for s in 'LR':
    c=len(J);J+=[('clav'+s,2,'clavicle.%s____head'%s,'upperarm01.%s____head'%s,['clavicle.'+s,'shoulder01.'+s]),
    ('uarm'+s,c,'upperarm01.%s____head'%s,'lowerarm01.%s____head'%s,['upperarm01.'+s,'upperarm02.'+s]),
    ('larm'+s,c+1,'lowerarm01.%s____head'%s,'wrist.%s____head'%s,['lowerarm01.'+s,'lowerarm02.'+s]),
    ('hand'+s,c+2,'wrist.%s____head'%s,'finger3-1.%s____head'%s,['wrist.'+s]+['metacarpal%d.%s'%(i,s) for i in range(1,5)]),
    ('finA'+s,c+3,'finger3-1.%s____head'%s,'finger3-2.%s____head'%s,['finger%d-1.%s'%(i,s) for i in(3,4,5)]),
    ('finB'+s,c+4,'finger3-2.%s____head'%s,'finger3-3.%s____tail'%s,['finger%d-%d.%s'%(i,k,s) for i in(3,4,5) for k in(2,3)]),
    ('idxA'+s,c+3,'finger2-1.%s____head'%s,'finger2-2.%s____head'%s,['finger2-1.'+s]),
    ('idxB'+s,c+6,'finger2-2.%s____head'%s,'finger2-3.%s____tail'%s,['finger2-2.'+s,'finger2-3.'+s]),
    ('thmA'+s,c+3,'finger1-1.%s____head'%s,'finger1-2.%s____head'%s,['finger1-1.'+s]),
    ('thmB'+s,c+8,'finger1-2.%s____head'%s,'finger1-3.%s____tail'%s,['finger1-2.'+s,'finger1-3.'+s])]
for s in 'LR':
    c=len(J);J+=[('uleg'+s,0,'upperleg01.%s____head'%s,'lowerleg01.%s____head'%s,['upperleg01.'+s,'upperleg02.'+s]),
    ('lleg'+s,c,'lowerleg01.%s____head'%s,'foot.%s____head'%s,['lowerleg01.'+s,'lowerleg02.'+s]),
    ('foot'+s,c+1,'foot.%s____head'%s,'toe1-1.%s____head'%s,['foot.'+s]),
    ('toe'+s,c+2,'toe1-1.%s____head'%s,'toe1-2.%s____tail'%s,['toe%d-%d.%s'%(i,k,s) for i in range(1,6) for k in(1,2,3)])]
JN=[j[0] for j in J];JI={n:i for i,n in enumerate(JN)};JP=[-1 if j[1] is None else j[1] for j in J]
def weights():
    c='/tmp/wts.npy'
    if os.path.exists(c):return np.load(c)
    own={}
    for i,j in enumerate(J):
        for b in j[4]:own[b]=i
    def res(b):
        while b not in own:b=SK['bones'][b]['parent']
        return own[b]
    W=np.zeros((len(BV),len(J)))
    for b,l in WT_.items():
        a=np.array(l);np.add.at(W[:,res(b)],a[:,0].astype(int),a[:,1])
    W/=np.maximum(W.sum(1,keepdims=True),1e-6);np.save(c,W);return W
BW=weights()
def pweights(p):
    w=np.clip(p['weights'],0,1);w=w/np.maximum(w.sum(1,keepdims=True),1e-6);W=(BW[p['refs']]*w[...,None]).sum(1);return W/np.maximum(W.sum(1,keepdims=True),1e-6)
def heads(v):return np.array([joint(v,j[2]) for j in J]),np.array([joint(v,j[3]) for j in J])
BODY=[i for i,g in enumerate(BG) if g=='body']
