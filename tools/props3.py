# every small prop: models from the game's own meshes, and a header with their numbers
import json,glob,os,re,math,numpy as np
from PIL import Image
src=open('conv.py').read().split('if __name__')[0];exec(src)
O='/home/claude/q3/pk2/'
def mk(n,F,frames=None,sc=64,ns=None):
    frames=frames or [F];pal=[];pk={};ci=[];idx=[];V=[[] for _ in frames]
    for i,f in enumerate(F):
        k=tuple(f['c'])+(1,)
        if k not in pk:
            if len(pal)<256:pk[k]=len(pal);pal.append(list(f['c'])+[1])
            else:pk[k]=min(range(256),key=lambda j:sum((pal[j][q]-k[q])**2 for q in range(3)))
        b=len(V[0]);m=len(f['p'])
        for j,fr in enumerate(frames):
            p=np.array(fr[i]['p'],float);p[:,0]*=-1;nn=np.cross(p[1]-p[0],p[2]-p[0]) if m<4 else np.cross(p[2]-p[0],p[3]-p[1]);l=np.linalg.norm(nn);nn=nn/l if l>1e-9 else np.array([0,1,0.]);g=fr[i].get('n')
            if g is not None and nn@(np.array(g)*[-1,1,1])<0:nn=-nn
            V[j]+=[(*q,*nn) for q in p]
        ci+=[pk[k]]*m
        for q in range(1,m-1):idx+=[b,b+q,b+q+1]
    if len(ci)>1500 and n.split('/')[-1][:4] in('wch_','wsit','wach','wasi','czom'):
        P0=np.round(np.array(V[0],np.float32)[:,:3]*50).astype(np.int64);_,g_=np.unique(np.concatenate([P0,np.array(ci)[:,None]],1),axis=0,return_inverse=True);g_=g_.ravel();m_=g_.max()+1
        for j in range(len(V)):
            a_=np.array(V[j],np.float32);s_=np.zeros((m_,3));np.add.at(s_,g_,a_[:,3:]);l_=np.linalg.norm(s_,axis=1,keepdims=True);s_=np.where(l_>1e-3,s_/np.maximum(l_,1e-3),0);q_=s_[g_];ok=(q_*a_[:,3:]).sum(1)>.55;a_[ok,3:]=q_[ok];V[j]=a_
        A_=np.concatenate([np.round(np.concatenate([np.array(v)[:,:3]*50,np.array(v)[:,3:]*12],1)) for v in V]+[np.array(ci,np.float32)[:,None]],1).astype(np.int32);_,fi,inv=np.unique(A_,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();V=[np.array(v,np.float32)[fi] for v in V];ci=[ci[i] for i in fi];idx=[int(inv[i]) for i in idx]
    elif len(ci)>1500:
        A_=np.concatenate([np.round(np.array(v,np.float32)*(400 if 0 else 200)) for v in V]+[np.array(ci,np.float32)[:,None]],1).astype(np.int32);_,fi,inv=np.unique(A_,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();V=[np.array(v,np.float32)[fi] for v in V];ci=[ci[i] for i in fi];idx=[int(inv[i]) for i in idx]
    md3(n+'.md3',n,[np.array(v,np.float32) for v in V],ci,pal,idx,sc);return n
def main():
    names=[];M=json.load(open(D.replace('exp2','exp3')+'meshes.json'))
    for fn in sorted(glob.glob('exp3/meshes_*.json')):q=json.load(open(fn));SC=dict(M.get('_scale',{}),**q.get('_scale',{}));M.update(q);M['_scale']=SC
    os.makedirs(O+'models/q',exist_ok=True);sh='';sc_=M.get('_scale',{})
    for k,F in M.items():
        if k[0]=='_':continue
        gp=k.startswith('gp_')
        if gp:
            for f in F:
                n=f['n'] or [0,1,0];l=(n[0]*-.35+n[1]*.8+n[2]*-.45)/.983;q=1.0 if l>.86 else .86 if l>.36 else .58;f['c']=[int(v*q) for v in f['c']]
        sc=sc_.get(k,64);fr=None
        if F and isinstance(F[0],list):fr=F;F=F[0]
        a=[i for i,f in enumerate(F) if not f['e']];e=[i for i,f in enumerate(F) if f['e']]
        if a:sh+='models/q/%s\n{\n\tcull none\n\t{\n\t\tmap models/q/%s.png\n\t\trgbGen %s\n\t}\n}\n'%(k,k,'entity' if gp else 'lightingDiffuse');mk('models/q/'+k,[F[i] for i in a],[[x[i] for i in a] for x in fr] if fr else None,sc)
        if e:mk('models/q/'+k+'_e',[F[i] for i in e],[[x[i] for i in e] for x in fr] if fr else None,sc);sh+='models/q/%s_e\n{\n\tcull none\n\t{\n\t\tmap models/q/%s_e.png\n\t\trgbGen entity\n\t}\n}\n'%(k,k)
        names.append((k,(1 if a else 0)|(2 if e else 0)))
    open(O+'scripts/arberia_props.shader','w').write(sh)
    open('src/arb_props.h','w').write('// made by props3.py from the game\'s own meshes\nenum{'+','.join('PM_'+n for n,_ in names)+',PM_COUNT};\n#ifdef ARB_PROPS_DATA\nstatic const char*const PMN[PM_COUNT]={'+','.join('"%s"'%n for n,_ in names)+'};static const byte PMF[PM_COUNT]={'+','.join(str(f) for _,f in names)+'};\n#endif\nstatic const float WRK[%d][4]={'%len(M['_wreck'])+','.join('{%s}'%','.join('%gf'%v if '.' in '%g'%v else '%g.f'%v for v in q) for q in M['_wreck'])+'};\n')
    L=M['_lord'];KS=['thorn','wyrm','colossus','bog','scarecrow','cinder'];t=[]
    for k in KS:t.append('{'+','.join('{'+','.join('{%d,%d}'%tuple(x) for x in c)+'}' if c else '{{0,0}}' for c in L[k]['tab'])+'}')
    open('src/arb_props.h','a').write('static const short LDM[6]={'+','.join('PM_ld_%s_0'%k for k in KS)+'};\n// pose table: clip, step -> model, frame\nstatic const signed char LDT[6][5][12][2]={'+','.join(t)+'};\n')
    print(len(names),'props')
main()
import os;os.system('python3 doorfix.py')
