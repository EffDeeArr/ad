import json,base64,struct,ctypes,os,sys,glob,math,hashlib
import numpy as np
from PIL import Image
D='/home/claude/q3/exp2/';O='/home/claude/q3/pk2/';lib=ctypes.CDLL('/home/claude/q3/lit.so');FP=ctypes.POINTER(ctypes.c_float)
fp=lambda a:a.ctypes.data_as(FP)
A=lambda s,t:np.frombuffer(base64.b64decode(s),t)
for d in('maps','textures/a','env','models/ch','scripts'):os.makedirs(O+d,exist_ok=True)
shaders={}
def texture(h,noir):
    n='textures/a/'+('n_' if noir else '')+h
    if n in shaders:return n
    im=Image.open(D+'tex/'+h+'.png').convert('RGBA');a=np.asarray(im).copy()
    if noir:
        f=a[...,:3].astype(np.float32)/255;l=f@[.3,.59,.11];g=np.clip(l*1.32-.05,0,1);red=np.clip(4*f[...,0]-6*f[...,1]-1.5*f[...,2]-.6,0,1)[...,None];rc=f*[1.1,.7,.7];a[...,:3]=(np.clip(rc*red+g[...,None]*(1-red),0,1)*255).astype(np.uint8)
    al=a[...,3].min()<128
    if al:Image.fromarray(a).save(O+n+'.png')
    else:Image.fromarray(a[...,:3]).save(O+n+'.jpg',quality=90)
    ext='png' if al else 'jpg'
    shaders[n]=n+"\n{\n"+("\tcull none\n" if al else "")+"\t{\n\t\tmap "+n+"."+ext+("\n\t\talphaFunc GE128\n\t\tdepthWrite" if al else "")+"\n\t\trgbGen identity\n\t}\n\t{\n\t\tmap $lightmap\n\t\tblendFunc GL_DST_COLOR GL_ZERO\n\t\trgbGen identity\n"+("\t\tdepthFunc equal\n" if al else "")+"\t}\n}\n"
    return n
AMB={'west':(.62,.58,.52),'rail':(.60,.60,.62),'coliseum':(.62,.6,.56),'city':(.50,.48,.60),'noir':(.30,.30,.32),'circus':(.40,.36,.50),'mine':(.52,.47,.43)}
SKY={'west':'day','rail':'day','coliseum':'day','city':'dusk','noir':'noir','circus':'night','mine':'night'}
def build(fn):
    m=json.load(open(fn));N=m['N'];th=m['th'];nm=os.path.basename(fn)[4:-5]
    kind={'Frontier Town':'west','Railway':'rail','Coliseum':'coliseum','City':'city','Noir':'noir','Circus':'circus','Mineshaft':'mine'}.get(th,'dun');noir=kind=='noir'
    S=44.8/m['EYE'] if m['EYE'] else 64.;special=m['fmat'] is None
    tr=A(m['tris'],np.float32).reshape(-1,3,5).copy();tf=A(m['tf'],np.int32);fsh=A(m['fsh'],np.uint8)/255.;fn_=A(m['fn'],np.float32).reshape(-1,3);fmat=A(m['fmat'],np.uint16) if m['fmat'] else A(m['fcls'],np.uint8)
    BP=A(m['BP'],np.float32).reshape(-1,4).copy();B0=A(m['B0'],np.int32).copy();nB=m['nB']
    # brush bounds from planes (vertex enumeration only for sloped ones)
    bb=np.zeros((nB,6),np.float32);keep=[]
    for i in range(nB):
        P=BP[B0[i]:B0[i+1]];mn=[-1e5]*3;mx=[1e5]*3
        for a,b,c,d in P:
            v=(a,b,c)
            for k in range(3):
                if v[k]>.9999:mx[k]=min(mx[k],d)
                elif v[k]<-.9999:mn[k]=max(mn[k],-d)
        if min(mn)<-1e4 or max(mx)>1e4 or True and any(abs(p[:3]).max()<.9999 for p in P):
            pts=[]
            for x in range(len(P)):
                for y in range(x+1,len(P)):
                    for z in range(y+1,len(P)):
                        M=P[[x,y,z],:3].astype(float);de=np.linalg.det(M)
                        if abs(de)<1e-6:continue
                        q=np.linalg.solve(M,P[[x,y,z],3]);
                        if (P[:,:3]@q-P[:,3]<=1e-3).all():pts.append(q)
            if len(pts)<4:continue
            pts=np.array(pts);mn=pts.min(0);mx=pts.max(0)
        if any(mx[k]-mn[k]<1e-4 for k in range(3)):continue
        bb[i,:3]=mn;bb[i,3:]=mx;keep.append(i)
    lib.setup(nB,fp(bb),B0.ctypes.data_as(ctypes.POINTER(ctypes.c_int)),fp(BP),int(N))
    ambient=np.array(AMB.get(kind,(.44,.40,.50)),np.float32);LT=m['LT'];
    if special:ambient=np.array((.8,.78,.82),np.float32)
    if kind in('west','rail') and not any(l['sun'] for l in LT):LT=LT+[dict(x=N*.5-40,y=N*.5-60,z=90,r=2000,c=[1,.95,.82],k=.62,sun=1)]
    La=np.array([[l['x'],l['y'],l['z'],l['r'],*(l['c'] if not noir else [sum(l['c'])/3]*3),l['k'],l['sun']] for l in LT] or [[0]*9],np.float32);nl=len(LT)
    def lightp(pts,shadow,bad=True):
        pts=np.ascontiguousarray(pts,np.float32);out=np.zeros((len(pts),3),np.float32);bd=np.zeros(len(pts),np.uint8);lib.light(len(pts),fp(pts),nl,fp(La),fp(ambient),1 if shadow else 0,fp(out),bd.ctypes.data_as(ctypes.POINTER(ctypes.c_ubyte)) if bad else None);return out,bd
    # ---- textures
    if m['tex']:names=[texture(h,noir) for h in m['tex']]
    else:names=['textures/a/plain']
    shlist=[];shidx={}
    def sh(n,surf=0,cont=1):
        k=(n,surf,cont)
        if k not in shidx:shidx[k]=len(shlist);shlist.append(k)
        return shidx[k]
    # ---- faces -> planar surfaces with lightmap blocks
    order=np.argsort(tf,kind='stable');bounds=np.flatnonzero(np.diff(tf[order]))+1;groups=np.split(order,bounds)
    pages=[];cur=None
    def alloc(w,h):
        nonlocal cur
        for pi,pg in enumerate(pages):
            for sfl in pg['sh']:
                if sfl[1]>=h and sfl[1]<=h*1.6+2 and sfl[2]+w<=128:x=sfl[2];sfl[2]+=w;return pi,x,sfl[0]
            if pg['y']+h<=128:y=pg['y'];pg['y']+=h;pg['sh'].append([y,h,w]);return pi,0,y
        pages.append({'y':h,'sh':[[0,h,w]],'px':np.zeros((128,128,3),np.float32)});return len(pages)-1,0,0
    blocks=[];lux=[];nlux=0;surfs=[]
    for gr in groups:
        f=int(tf[gr[0]]);n=fn_[f].astype(float);T=tr[gr].reshape(-1,5);
        if len(T)>900:T=T[:900]
        ax=int(np.argmax(np.abs(n)));u,v=[(1,2),(0,2),(0,1)][ax];p=T[:,:3];a0=p[:,[u,v]].min(0);a1=p[:,[u,v]].max(0);st=.25*(64/S) if not special else 1.0*(64/S)
        ls=max(st,(a1-a0).max()/120);w=int(math.ceil((a1[0]-a0[0])/ls))+2;h=int(math.ceil((a1[1]-a0[1])/ls))+2;w=max(2,min(w,126));h=max(2,min(h,126));blocks.append((f,T,n,ax,u,v,a0,ls,w,h))
    blocks.sort(key=lambda b:-b[9])
    for f,T,n,ax,u,v,a0,ls,w,h in blocks:
        pi,x,y=alloc(w,h);ii,jj=np.meshgrid(np.arange(w),np.arange(h));P=np.zeros((w*h,6),np.float32);P[:,u]=a0[0]+(ii.ravel()-.5)*ls;P[:,v]=a0[1]+(jj.ravel()-.5)*ls
        uu=np.clip(P[:,u],a0[0]+.02,T[:,u].max()-.02);vv=np.clip(P[:,v],a0[1]+.02,T[:,v].max()-.02);P[:,u]=uu;P[:,v]=vv
        d=float(n@T[0,:3]);P[:,ax]=(d-n[u]*P[:,u]-n[v]*P[:,v])/n[ax];P[:,:3]+=n*.03;P[:,3:]=n
        lux.append(P);surfs.append((f,T,n,ax,u,v,a0,ls,w,h,pi,x,y,nlux));nlux+=w*h
    L,bad=lightp(np.concatenate(lux),True) if lux else (np.zeros((0,3)),0)
    dv=[];di=[];sf=[];sb=[]
    def addsurf(shn,verts,idx,typ,lm,lmr,nrm):
        sb.append((verts[:,:3].min(0),verts[:,:3].max(0)));fv=sum(len(x) for x in dv);fi=sum(len(x) for x in di);
        sf.append(struct.pack('<12i12f2i',shn,-1,typ,fv,len(verts),fi,len(idx),lm,*lmr,0,0,0,0,0,0,0,0,0,0,*nrm,0,0) if False else (shn,typ,fv,len(verts),fi,len(idx),lm,lmr,nrm));dv.append(verts);di.append(np.asarray(idx,np.int32))
    cnt=[0,0]
    flip=np.array([S,-S,S])
    allv=[];alli=[];fv=0;fi=0
    def emit(shn,typ,pos,uv,luv,nrm,col,idx,lm,lmr,sn):
        nonlocal fv,fi
        a=np.zeros(len(pos),dtype=[('p','<3f4'),('t','<2f4'),('l','<2f4'),('n','<3f4'),('c','u1',4)]);a['p']=pos*flip;a['t']=uv;a['l']=luv;a['n']=nrm*[1,-1,1];a['c']=col
        allv.append(a);alli.append(np.asarray(idx,'<i4'));q=a['p'];sb.append((q.min(0),q.max(0)));sf.append((shn,typ,fv,len(a),fi,len(idx),lm,lmr,(sn[0],-sn[1],sn[2])));fv+=len(a);fi+=len(idx)
    for f,T,n,ax,u,v,a0,ls,w,h,pi,x,y,o in surfs:
        blk=L[o:o+w*h].reshape(h,w,3).copy();bd=bad[o:o+w*h].reshape(h,w).astype(bool)
        if bd.any() and not bd.all():
            for _ in range(6):
                if not bd.any():break
                s=np.zeros_like(blk);c=np.zeros((h,w))
                for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
                    g=np.roll(~bd,(dy,dx),(0,1));
                    if dy==1:g[0]=0
                    if dy==-1:g[-1]=0
                    if dx==1:g[:,0]=0
                    if dx==-1:g[:,-1]=0
                    s+=np.roll(blk,(dy,dx),(0,1))*g[...,None];c+=g
                q=bd&(c>0);blk[q]=s[q]/c[q][:,None];bd=bd&~q
        pages[pi]['px'][y:y+h,x:x+w]=blk*(.55+.45*fsh[f])
        lu=(x+.5+(T[:,u]-a0[0])/ls+.5)/128;lv=(y+.5+(T[:,v]-a0[1])/ls+.5)/128
        idx=[]
        for t in range(0,len(T)-2,3):
            e=np.cross(T[t+1,:3]-T[t,:3],T[t+2,:3]-T[t,:3]);idx+=[t,t+1,t+2] if e@n>0 else [t,t+2,t+1]
        # shared corners
        mi=int(fmat[f]);mi=mi if mi<len(names) else 0
        emit(sh(names[mi],0,1),1,T[:,:3],T[:,3:5],np.stack([lu,lv],1),np.repeat(n[None],len(T),0),(255,255,255,255),idx,pi,(x,y,w,h),n)
    # ---- props: coloured triangles, lit at the corners
    sp=A(m['soup'],np.float32).reshape(-1,16)
    if len(sp):
        V=sp[:,:9].reshape(-1,3);NN=np.repeat(sp[:,9:12],3,0);C=np.repeat(sp[:,12:15],3,0);Em=np.repeat(sp[:,15],3)
        li,_=lightp(np.concatenate([V+NN*.03,NN],1),False);li=li*(.8+.2*NN[:,2:3]);
        if noir:
            f=C/255;l=f@[.3,.59,.11];g=np.clip(l*1.32-.05,0,1)[:,None]*255;red=np.clip(4*f[:,0]-6*f[:,1]-1.5*f[:,2]-.6,0,1)[:,None];C=C*[1.1,.7,.7]*red+g*(1-red)
        col=np.where(Em[:,None]>0,C,np.clip(C*np.clip(li,0,1.35),0,255));col=np.concatenate([np.clip(col,0,255),np.full((len(col),1),255)],1).astype(np.uint8)
        ce=sp[:,:9].reshape(-1,3,3).mean(1);k=(ce[:,1]//6).astype(int)*1000+(ce[:,0]//6).astype(int);od=np.argsort(k,kind='stable');s=0
        ps=sh('textures/a/props',0,1)
        while s<len(od):
            e=s
            while e<len(od) and k[od[e]]==k[od[s]] and e-s<330:e+=1
            q=(od[s:e,None]*3+np.arange(3)).ravel();idx=[]
            vv=V[q];nn=NN[q]
            for t in range(0,len(q),3):
                c_=np.cross(vv[t+1]-vv[t],vv[t+2]-vv[t]);idx+=[t,t+1,t+2] if c_@nn[t]>0 else [t,t+2,t+1]
            emit(ps,3,vv,np.zeros((len(q),2)),np.zeros((len(q),2)),nn,col[q],idx,-3,(0,0,0,0),(0,0,1));s=e
    # ---- sky box and world limits
    zmin=float(tr[:,:,2].min()) if len(tr) else 0;lo=np.array([-4.,-4.,min(zmin-3,-9)]);hi=np.array([N+4.,N+4.,max(14.,float(tr[:,:,2].max())+6)])
    if m['key'] in('s15','s25','s30'):hi[2]=max(hi[2],float(tr[:,:,2].max())+8)
    skyn='textures/a/sky_'+SKY.get(kind,'black');ss=sh(skyn,4|16,1)
    for a in range(3):
        for sd in(0,1):
            u,v=[(1,2),(0,2),(0,1)][a];q=np.zeros((4,3));q[:,a]=(lo,hi)[sd][a];q[:,u]=[lo[u],hi[u],hi[u],lo[u]];q[:,v]=[lo[v],lo[v],hi[v],hi[v]];n=np.zeros(3);n[a]=1 if sd==0 else -1
            c_=np.cross(q[1]-q[0],q[2]-q[0]);idx=[0,1,2,0,2,3] if c_@n>0 else [0,2,1,0,3,2]
            emit(ss,1,q,np.zeros((4,2)),np.zeros((4,2)),np.repeat(n[None],4,0),(255,255,255,255),idx,-1,(0,0,0,0),n)
    # ---- brushes
    planes=[];pk={}
    def plane(n,d):
        key=(round(n[0],5),round(n[1],5),round(n[2],5),round(d,3))
        if key not in pk:pk[key]=len(planes);planes.append((n[0],n[1],n[2],d))
        return pk[key]
    br=[];bs=[];bbx=[];cl=sh('textures/a/clip',0,1);
    def addbrush(mn,mx,extra,shn):
        f=len(bs)
        for k in range(3):
            n=[0,0,0];n[k]=-1;bs.append((plane(n,-mn[k]),shn));n=[0,0,0];n[k]=1;bs.append((plane(n,mx[k]),shn))
        for a,b,c,d in extra:bs.append((plane((a,b,c),d),shn))
        br.append((f,len(bs)-f,shn));bbx.append((np.array(mn),np.array(mx)))
    def flipbox(a,b):return [a[0]*S,-b[1]*S,a[2]*S],[b[0]*S,-a[1]*S,b[2]*S]
    for i in keep:
        ex=[(float(p[0]),-float(p[1]),float(p[2]),float(p[3])*S) for p in BP[B0[i]:B0[i+1]] if np.abs(p[:3]).max()<.9999];a,b=flipbox(bb[i,:3].tolist(),bb[i,3:].tolist());addbrush(a,b,ex,cl)
    # props that stand in the way
    for x0,y0,x1,y1,z,t in m['cb']:
        a,b=flipbox([x0,y0,z-.02],[x1,y1,t]);addbrush(a,b,[],cl)
    for a in range(3):
        for sd in(0,1):
            q0=lo-1.;q1=hi+1.
            if sd==0:q1=q1.copy();q1[a]=lo[a]
            else:q0=q0.copy();q0[a]=hi[a]
            x0,x1=flipbox(q0.tolist(),q1.tolist());addbrush(x0,x1,[],ss)
    # ---- tree: split the floor into columns
    nodes=[];leafs=[];lsf=[];lbr=[];SB0=np.array([s[0] for s in sb]);SB1=np.array([s[1] for s in sb]);BB0=np.array([b[0] for b in bbx]);BB1=np.array([b[1] for b in bbx])
    W0=np.array(flipbox((lo-1).tolist(),(hi+1).tolist())[0]);W1=np.array(flipbox((lo-1).tolist(),(hi+1).tolist())[1])
    def rec(a,b,si,bi):
        s=b-a;ax=0 if s[0]>=s[1] else 1
        if s[ax]>300 and (len(si)>4 or len(bi)>8):
            mid=round((a[ax]+b[ax])/2/16)*16.;n=[0,0,0];n[ax]=1;pl=plane(n,mid);me=len(nodes);nodes.append(None);b1=b.copy();b1[ax]=mid;a1=a.copy();a1[ax]=mid
            c0=rec(a1,b,si[SB1[si][:,ax]>=mid-1],bi[BB1[bi][:,ax]>=mid-1]);c1=rec(a,b1,si[SB0[si][:,ax]<=mid+1],bi[BB0[bi][:,ax]<=mid+1]);nodes[me]=(pl,c0,c1,a,b);return me
        fs=len(lsf);lsf.extend(si.tolist());fb=len(lbr);lbr.extend(bi.tolist());leafs.append((0,0,a,b,fs,len(si),fb,len(bi)));return -len(leafs)
    rec(W0.copy(),W1.copy(),np.arange(len(sb)),np.arange(len(bbx)))
    # ---- light grid
    gs=np.array([64.,64.,96.]);gm=np.ceil(W0/gs)*gs;gM=np.floor(W1/gs)*gs;gn=((gM-gm)/gs).astype(int)+1;zz,yy,xx=np.meshgrid(np.arange(gn[2]),np.arange(gn[1]),np.arange(gn[0]),indexing='ij');Q=np.zeros((xx.size,6),np.float32);Q[:,0]=(gm[0]+xx.ravel()*64)/S;Q[:,1]=-(gm[1]+yy.ravel()*64)/S;Q[:,2]=(gm[2]+zz.ravel()*96)/S
    gl,_=lightp(Q,False,False);amb=np.clip(gl*150,30,200).astype(np.uint8);dr=np.clip(gl*120,30,220).astype(np.uint8);grid=np.concatenate([amb,dr,np.full((len(amb),1),40,np.uint8),np.full((len(amb),1),64,np.uint8)],1)
    # ---- entities
    P=m['P'];ex=m['ex'];q=lambda x,y,z,o:f"{x*S:.1f} {-y*S:.1f} {z*S+o:.1f}"
    en=['{\n"classname" "worldspawn"\n"message" "%s"\n"kind" "%s"\n"floor" "%d"\n"gridsize" "64 64 96"\n"zmin" "%.0f"\n}'%(th,m['key'],m['fl'],zmin*S)]
    en.append('{\n"classname" "info_player_start"\n"origin" "%s"\n"angle" "%.0f"\n}'%(q(P[0],P[1],P[2],26),-math.degrees(P[3])));en.append('{\n"classname" "arb_exit"\n"origin" "%s"\n}'%q(*ex,24))
    for c in m['CH']:en.append('{\n"classname" "arb_chest"\n"origin" "%s"\n}'%q(*c,0))
    for e in m['E']:
        en.append('{\n"classname" "arb_enemy"\n"origin" "%s"\n"n" "%s"\n"k" "%d"\n"shv" "%d"\n"hum" "%d"\n"ch" "%d"\n"hp" "%.1f"\n"spd" "%.3f"\n"dmg" "%.2f"\n"sc" "%.3f"\n"gun" "%s"\n"tr" "%s"\n"boss" "%d"\n"fly" "%d"\n"peace" "%d"\n"shd" "%.0f"\n"rev" "%d"\n}'%(q(e['x'],e['y'],e['z'],26),e['n'],e['k'],e['shv'],e['hum'],CH(e['spec']),e['hp'],e['spd'],e['dmg'],e['sc'],e['gun'],' '.join(e['tr']),e['boss'],e['fly'],e['peace'],e['shd'],e['rev']))
    ents=('\n'.join(en)+'\n').encode()+b'\0'
    # ---- write
    lum=[None]*17;lum[0]=ents;lum[1]=b''.join(struct.pack('<64s2i',n.encode(),s,c) for n,s,c in shlist);lum[2]=b''.join(struct.pack('<4f',*p) for p in planes)
    I=lambda a:[int(math.floor(x)) for x in a];J=lambda a:[int(math.ceil(x)) for x in a]
    lum[3]=b''.join(struct.pack('<9i',p,a,b,*I(x),*J(y)) for p,a,b,x,y in nodes);lum[4]=b''.join(struct.pack('<12i',c,ar,*I(x),*J(y),fs,ns,fb,nb) for c,ar,x,y,fs,ns,fb,nb in leafs)
    lum[5]=np.array(lsf,'<i4').tobytes();lum[6]=np.array(lbr,'<i4').tobytes();lum[7]=struct.pack('<6f4i',*W0,*W1,0,len(sf),0,len(br));lum[8]=b''.join(struct.pack('<3i',*b) for b in br);lum[9]=b''.join(struct.pack('<2i',*b) for b in bs)
    lum[10]=np.concatenate(allv).tobytes();lum[11]=np.concatenate(alli).tobytes();lum[12]=b''
    lum[13]=b''.join(struct.pack('<12i12f2i',s,-1,t,a,b,c,d,lm,*r,0,0,0,0,0,0,0,0,0,*n,0,0) for s,t,a,b,c,d,lm,r,n in sf)
    lum[14]=b''.join((np.clip(p['px'],0,1)*255).astype(np.uint8).tobytes() for p in pages);lum[15]=grid.tobytes();lum[16]=b''
    off=8+17*8;hd=b'IBSP'+struct.pack('<i',46);body=b''
    for l in lum:
        hd+=struct.pack('<2i',off+len(body),len(l));body+=l+b'\0'*(-len(l)%4)
    out='a_'+nm;open(O+'maps/'+out+'.bsp','wb').write(hd+body);print(out,th,'surfs',len(sf),'verts',fv,'brushes',len(br),'nodes',len(nodes),'leafs',len(leafs),'lm',len(pages),'size',(len(hd)+len(body))//1024,'KB');return m['key'],out
# ---- which character models to keep: 2 per floor theme and weapon, and everyone with a name or a boss tag
specs=json.load(open(D+'specs.json'));KEEP={};remap={}
seen={}
def pickchars(maps):
    for fn in maps:
        m=json.load(open(fn))
        for e in m['E']:
            if e['spec']<0 or e['spec'] in remap:continue
            k=(m['th'] if m['th'] in('Frontier Town','Noir','Circus','Bandit Hideout') else 'reg',e['gun']) if not e['boss'] else ('boss',e['n'])
            L=seen.setdefault(k,[]);lim=3 if k[0]!='reg' else 3
            if len(L)<lim:L.append(e['spec']);remap[e['spec']]=e['spec']
            else:remap[e['spec']]=L[e['spec']%lim]
def CH(s):
    if s<0:return -1
    r=remap[s]
    if r not in KEEP:KEEP[r]=len(KEEP)
    return KEEP[r]
def md3(path,skin,frames,ci,pal,idx,scale):
    # frames: list of (nv,6) x,y(up),z(fwd)+normal -> quake x=fwd y=left z=up
    pal_n=len(pal);tw=64;im=np.zeros((tw,tw,4),np.uint8);uvs=[]
    for i,c in enumerate(pal):
        x=(i%16)*4;y=(i//16)*4;im[y:y+4,x:x+4]=[*c[:3],255 if c[3] else 0];uvs.append(((x+2)/tw,(y+2)/tw))
    Image.fromarray(im).save(O+skin+'.png');idx=np.asarray(idx).reshape(-1,3);surf=[];cur=[];mp={}
    for t in idx:
        nw=[v for v in t if v not in mp]
        if len(mp)+len(nw)>990 or len(cur)>=1900:surf.append((cur,mp));cur=[];mp={};nw=list(t)
        for v in t:
            if v not in mp:mp[v]=len(mp)
        cur.append([mp[v] for v in t])
    if cur:surf.append((cur,mp))
    cv0=lambda F:np.stack([F[:,2],F[:,0]*-1,F[:,1]],1)
    F0=cv0(frames[0][:,:3]);N0=cv0(frames[0][:,3:6])
    for c_,mp_ in surf:
        vs=np.array(list(mp_.keys()));t=np.array(c_);a=vs[t];e=np.cross(F0[a[:,1]]-F0[a[:,0]],F0[a[:,2]]-F0[a[:,0]]);b=(e*N0[a].sum(1)).sum(1)>0
        for i in np.flatnonzero(b):c_[i]=[c_[i][0],c_[i][2],c_[i][1]]
    def conv(F):return np.stack([F[:,2],F[:,0]*-1,F[:,1]],1)
    nf=len(frames);fr=b'';
    for i,F in enumerate(frames):
        p=conv(F[:,:3])*scale;fr+=struct.pack('<10f16s',*p.min(0),*p.max(0),0,0,0,float(np.linalg.norm(p,axis=1).max()),b'f%d'%i)
    sb_=b''
    for si,(tr,mp) in enumerate(surf):
        vs=np.array(list(mp.keys()));h=108;t=np.array(tr,'<i4');st=np.array([uvs[ci[v]] for v in vs],'<f4');shd=struct.pack('<64si',skin.encode(),0);xy=b''
        for F in frames:
            p=np.clip(np.round(conv(F[vs,:3])*scale*64),-32767,32767).astype('<i2');n=conv(F[vs,3:6]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);lng=np.round(np.arctan2(n[:,1],n[:,0])*255/(2*np.pi)).astype(int)&255;lat=np.round(np.arccos(np.clip(n[:,2],-1,1))*255/(2*np.pi)).astype(int)&255;a=np.zeros((len(vs),4),'<i2');a[:,:3]=p;a[:,3]=((lng<<8)|lat).astype(np.uint16).astype('<i2') if False else np.array((lng<<0)<<8|lat,np.uint16).view(np.int16);xy+=a.tobytes()
        o1=h;o2=o1+len(t)*12;o3=o2+68;o4=o3+len(vs)*8;o5=o4+len(xy);sb_+=b'IDP3'+struct.pack('<64s10i',b's%d'%si,0,nf,1,len(vs),len(t),o1,o2,o3,o4,o5)+t.tobytes()+shd+st.tobytes()+xy
    hd=108;of=hd;ot=of+len(fr);os_=ot;oe=os_+len(sb_);open(O+path,'wb').write(b'IDP3'+struct.pack('<i64s9i',15,path.encode()[:63],0,nf,0,len(surf),0,of,ot,os_,oe)+fr+sb_)
def skins():
    for d,(c0,c1,c2,cl,cc) in {'day':((250,222,190),(96,160,235),(30,84,205),1,(255,214,220)),'dusk':((255,150,130),(120,84,170),(38,30,84),1,(250,170,160)),'night':((96,60,120),(44,30,84),(14,10,36),0,(90,70,130)),'noir':((58,58,62),(26,26,30),(8,8,10),1,(70,70,76)),'black':((14,10,22),(10,8,16),(6,5,10),0,(0,0,0))}.items():
        n=256;g=(np.arange(n)+.5)/n*2-1;a,b=np.meshgrid(g,g);o=np.ones_like(a)
        for sfx,v in {'rt':(a*0+1,0,0)}.items():pass
        dirs={'rt':(o,-a,-b),'bk':(a,o,-b),'lf':(-o,a,-b),'ft':(-a,-o,-b),'up':(-b*-1,-a,o),'dn':(-b,-a,-o)}
        for s,(x,y,z) in dirs.items():
            L=np.sqrt(x*x+y*y+z*z);x,y,z=x/L,y/L,z/L;t=np.clip(z,0,1)[...,None];c=np.where(t<.35,np.array(c0)*(1-t/.35)+np.array(c1)*(t/.35),np.array(c1)*(1-(t-.35)/.65)+np.array(c2)*((t-.35)/.65))
            if d in('day','dusk'):c=np.round(c/16)*16
            if cl:
                an=np.arctan2(y,x);w=.14+.07*np.sin(an*3+1)+.05*np.sin(an*7+2)+.03*np.sin(an*17);m1=(z>.03)&(z<w);m2=(z>.03)&(z<w-.035);c[m1]=np.array(cc)*.86;c[m2]=cc
            Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(O+f'env/{d}_{s}.jpg',quality=92)
        shaders['textures/a/sky_'+d]=f"textures/a/sky_{d}\n{{\n\tsurfaceparm sky\n\tskyparms env/{d} 512 -\n}}\n"
if __name__=='__main__':
    skins();maps=[f for f in sorted(glob.glob(D+'map_*.json')) if not(('noir' in f or 'circus' in f) and json.load(open(f))['th']=='Coliseum')];pickchars(maps);idx={}
    only=sys.argv[1:]
    if only==['chars']:
        idx=json.load(open(D+'index.json'))['maps']
        for fn in maps:
            for e in json.load(open(fn))['E']:CH(e['spec'])
    for fn in (maps if not only else [f for f in maps if only[0] in f]):
        k,o=build(fn)
        idx.setdefault(k,[]).append(o)
    if only:sys.exit()
    Image.new('RGB',(16,16),(150,140,150)).save(O+'textures/a/plain.jpg');shaders['textures/a/props']="textures/a/props\n{\n\tcull none\n\t{\n\t\tmap $whiteimage\n\t\trgbGen exactVertex\n\t}\n}\n";shaders['textures/a/clip']="textures/a/clip\n{\n\tsurfaceparm nodraw\n\t{\n\t\tmap $whiteimage\n\t}\n}\n"
    cs=[]
    for s,i in KEEP.items():
        c=json.load(open(D+f'ch/{s}.json'));fr=[A(f,np.float32).reshape(-1,6) for f in c['fr']];kn=c['e']['boss'];md3(f'models/ch/c{i}.md3',f'models/ch/c{i}',fr,c['ci'],c['pal'],c['idx'],1.25);cs.append(len(fr))
    json.dump({'maps':idx,'nch':len(KEEP),'frames':cs,'spec':list(KEEP),'seen':[[k[0],k[1],[KEEP[remap[x]] for x in v if remap[x] in KEEP]] for k,v in seen.items()]},open(D+'index.json','w'));only or open(O+'scripts/arberia_world.shader','w').write('\n'.join(shaders.values()));print('characters kept',len(KEEP),'textures',len(shaders))
