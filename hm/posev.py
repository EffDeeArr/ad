import ctypes,numpy as np
L=ctypes.CDLL('/home/claude/q3/hm/pose.so');d=open('/home/claude/q3/pk2/models/hm/hm.anm','rb').read();assert L.load(d,len(d))
class In(ctypes.Structure):_fields_=[('fem',ctypes.c_int),('hold',ctypes.c_int),('stl',ctypes.c_int)]+[(k,ctypes.c_float) for k in 'phase walk run move pitch recoil swing crouch air time sit ready reload fg gsc'.split()]+[('fl',ctypes.c_float*10)]
N=33
class Out(ctypes.Structure):_fields_=[('m',ctypes.c_float*(N*9)),('p',ctypes.c_float*(N*3)),('gun',ctypes.c_float*9),('gp',ctypes.c_float*3),('gun2',ctypes.c_float*9),('gp2',ctypes.c_float*3),('mats',ctypes.c_float*(N*12))]
H=dict(none=0,pistol=1,long=2,smg=3,pole=4,sword=5,daggers=6,zombie=7,carry=8,hang=9)
def pose(**k):
    i=In(swing=-1,ready=1,gsc=.6,fg=18)
    for a,b in k.items():setattr(i,a,H[b] if a=='hold' else b)
    o=Out();L.pose(ctypes.byref(i),ctypes.byref(o));return np.array(o.mats).reshape(N,3,4),np.array(o.gun).reshape(3,3),np.array(o.gp),np.array(o.gun2).reshape(3,3),np.array(o.gp2)
S=72/18.9
def skin(q,M):
    W=q['W'];V=q['V']*S;h=np.c_[V,np.ones(len(V))];r=dict(q);r['V']=np.einsum('vj,jab,vb->va',W,M,h);r['N']=None;return r
