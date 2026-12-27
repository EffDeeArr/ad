import json,base64,glob,struct,os,numpy as np
A=lambda s,t:np.frombuffer(base64.b64decode(s),t)
for fn in (__import__('sys').argv[1:] or glob.glob('/home/claude/q3/exp3/map_*.json')):
    m=json.load(open(fn));N=m['N'];S=44.8/m['EYE'];g=A(m['G'],np.uint8)[:N*N].reshape(N,N);fh=A(m['FH'],np.float32)[:N*N].reshape(N,N);pit=A(m['pit'],np.uint8)[:N*N].reshape(N,N)
    G=((g>0)|(pit>0)*2).astype(np.uint8);k=0
    if m['key'] not in('s15',):
        BP=A(m['BP'],np.float32).reshape(-1,4);B0=A(m['B0'],np.int32);off=[(.5,.5),(.3,.3),(.7,.3),(.3,.7),(.7,.7),(.5,.3),(.5,.7),(.3,.5),(.7,.5)]
        ax=np.concatenate([np.eye(3),-np.eye(3)]).astype(np.float32);BRM=m['key']=='royale';rec=np.zeros(1,bool) if BRM else np.logical_and.reduceat(BP[:,:3]@ax.T<=1e-6,B0[:-1][:m['nB']],axis=0).any(1)
        yy,xx=np.mgrid[0:N,0:N];oc=np.zeros((9,N,N),bool)
        for j,(a,b) in enumerate(off):
            for dz in(.42,.65,.85):
                
                if BRM:break
                Q=np.stack([xx+a,yy+b,fh+dz],-1).reshape(-1,3).astype(np.float32);D=Q@BP[:,:3].T-BP[:,3];ins=np.logical_and.reduceat(D<0,B0[:-1][:m['nB']],axis=1)[:,~rec].any(1);oc[j]|=ins.reshape(N,N)
            for x0,y0,x1,y1,z,t in m['cb']:
                Y0,Y1,X0,X1=max(0,int(y0)-1),int(y1)+2,max(0,int(x0)-1),int(x1)+2;X=xx[Y0:Y1,X0:X1]+a;Y=yy[Y0:Y1,X0:X1]+b;f=fh[Y0:Y1,X0:X1];oc[j][Y0:Y1,X0:X1]|=(X>x0)&(X<x1)&(Y>y0)&(Y<y1)&(t>f+.38)&(z<f+.85)
        bl=(oc[0]|(oc.sum(0)>=4))&(G==0);G[bl]=4;k=int(bl.sum())
        for q in('P','ex'):
            x,y=int(m[q][0]),int(m[q][1])
            if G[y,x]&4:print('blocked',fn[-14:],q)
            G[y,x]&=3
    for x,y,w,h in m.get('sec',[]):G[y:y+h,x:x+w]|=16
    open('/home/claude/q3/pk2/maps/a_'+(os.path.basename(fn)[4:-5] if 'map_' in fn else os.path.basename(fn)[:-5])+'.nav','wb').write(struct.pack('<if',N,S)+G.tobytes()+fh.tobytes())
    from collections import deque
    p=(int(m['P'][1]),int(m['P'][0]));seen=np.zeros((N,N),bool);seen[p]=1;q=deque([p])
    while q:
        y,x=q.popleft()
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
            a,b=y+dy,x+dx
            if 0<=a<N and 0<=b<N and not seen[a,b] and not G[a,b] and fh[a,b]-fh[y,x]<.5:seen[a,b]=1;q.append((a,b))
    ex=seen[int(m['ex'][1]),int(m['ex'][0])];un=[(round(e['x'],1),round(e['y'],1)) for e in m['E'] if not seen[int(e['y']),int(e['x'])]]
    if m['key']=='royale':print('open',int(seen.sum()),'of',int((G==0).sum()),'chests ok',sum(bool(seen[int(c[1]),int(c[0])]) for c in m['CH']),len(m['CH']))
    if (not ex or un) and m['key'] not in('s15','s30'):print(fn[-16:-5],'exit reachable',ex,'enemies cut off',len(un),'of',len(m['E']))
    if m['v']==0:print(m['key'],'blocked by things',k,'of',int((G==0).sum()))
