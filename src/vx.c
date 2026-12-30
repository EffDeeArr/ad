// Breakable walls, shared by the server and the clients. GPL v2 or later.
#include "arb.h"
#include "vx.h"
#include "arb_ow.h"
vx_t VX;
static const char B64C[]="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";static byte dec[256];static int decOk;
int VxLoad(const char*map,int(*open)(const char*,fileHandle_t*,fsMode_t),void(*rd)(void*,int,fileHandle_t),void(*cl)(fileHandle_t)){fileHandle_t f=0;int h[12],i,n,x,y,z,m;VX.n=0;VX.anyDirty=0;if(open(va("maps/%s.vx",map),&f,FS_READ)<=0||!f)return 0;rd(h,48,f);n=h[1];
	if(h[0]!=0x31415856&&memcmp(h,"VXA1",4)){cl(f);return 0;}if(n>VXN||h[2]>VXZ||h[4]>VXM){cl(f);return 0;}memset(VX.dmg,0,sizeof VX.dmg);memset(VX.keep,0,sizeof VX.keep);memset(VX.dirty,0,sizeof VX.dirty);
	VX.NZ=h[2];VX.ceil=h[3];VX.nm=h[4];VX.shaped=h[5];memcpy(&VX.VZ,&h[9],4);memcpy(&VX.SPL,&h[10],4);memcpy(&VX.S,&h[11],4);VX.W=n*4;VX.q=VX.S/4;VX.vz=VX.VZ*VX.S;rd(VX.ctp,n*n,f);rd(VX.lo,n*n,f);rd(VX.hi,n*n,f);for(i=0;i<VX.nm;i++){rd(VX.mat[i],48,f);rd(VX.col[i],4,f);}cl(f);VX.n=n;
	memset(VX.d,0,VX.W*VX.W*VX.NZ);for(i=0;i<n*n;i++){VX.cnt[i]=0;if(VX.ctp[i]!=2)continue;x=i%n*4;y=i/n*4;for(z=0;z<VX.NZ;z++){m=(z+.5f)*VX.VZ<VX.SPL?VX.lo[i]:VX.hi[i];if(!m)m=1;{int a,b;for(b=0;b<4;b++)for(a=0;a<4;a++)VXD(x+a,y+b,z)=m;}}VX.cnt[i]=16*VX.NZ;}
	if(!decOk){for(i=0;i<64;i++)dec[(byte)B64C[i]]=i;decOk=1;}if(VX.shaped)for(i=0;i<n*n;i++)if(VX.ctp[i]==2)VxShape(i%n,i/n);return 1;} // the map leaves the hall pillars out: they are drawn from the blocks, on every client
void VxShape(int x,int y){int c=y*VX.n+x,z,a,b;if(!VX.n||VX.ctp[c]!=2)return;for(z=2;z<VX.NZ-2;z++)for(b=0;b<4;b+=3)for(a=0;a<4;a+=3)if(VXD(x*4+a,y*4+b,z)){VXD(x*4+a,y*4+b,z)=0;VX.cnt[c]--;}VX.dmg[c]=1;VX.dirty[c]=1;VX.anyDirty=1;}
int VxGet(int X,int Y,int Z){if(Z<0||Z>=VX.NZ||X<0||Y<0||X>=VX.W||Y>=VX.W||VX.ctp[(Y>>2)*VX.n+(X>>2)]!=2)return 0;return VXD(X,Y,Z);}
int VxFill(int X,int Y,int Z){int t;if(Z<0)return 1;if(Z>=VX.NZ)return VX.ceil;if(X<0||Y<0||X>=VX.W||Y>=VX.W)return 1;t=VX.ctp[(Y>>2)*VX.n+(X>>2)];return t==1?1:t==0?0:VXD(X,Y,Z)!=0;}
// one solid box against a moving box, the way the engine does its brushes
static void Slab(trace_t*t,const float*lo,const float*hi,const float*a,const float*mn,const float*mx,const float*b){float en=-1,lv=1;int k,s,so=0,go=0,ek=0,es=0;
	for(k=0;k<3;k++)for(s=0;s<2;s++){float d1,d2,f;if(s){d1=a[k]+mn[k]-hi[k];d2=b[k]+mn[k]-hi[k];}else{d1=lo[k]-a[k]-mx[k];d2=lo[k]-b[k]-mx[k];}if(d2>0)go=1;if(d1>0)so=1;if(d1>0&&(d2>=.125f||d2>=d1))return;if(d1<=0&&d2<=0)continue;if(d1>d2){f=(d1-.125f)/(d1-d2);if(f<0)f=0;if(f>en){en=f;ek=k;es=s;}}else{f=(d1+.125f)/(d1-d2);if(f>1)f=1;if(f<lv)lv=f;}}
	if(!so){t->startsolid=qtrue;if(!go){t->allsolid=qtrue;t->fraction=0;t->entityNum=ENTITYNUM_WORLD;t->contents=1;}return;}
	if(en<lv&&en>-1&&en<t->fraction){t->fraction=en<0?0:en;VectorClear(t->plane.normal);t->plane.normal[ek]=es?1:-1;t->plane.type=ek;t->plane.signbits=es?0:1<<ek;t->plane.dist=es?hi[ek]:-lo[ek];t->surfaceFlags=0;t->contents=1;t->entityNum=ENTITYNUM_WORLD;}}
void SlabV(trace_t*t,const float*lo,const float*hi,const float*a,const float*mn,const float*mx,const float*b){Slab(t,lo,hi,a,mn,mx,b);}
static void CellTrace(trace_t*t,int cx,int cy,const float*a,const float*mn,const float*mx,const float*b,const float*lo,const float*hi){int c=cy*VX.n+cx,i,j,z,z0;float p[3],q[3],S=VX.S;if(!VX.cnt[c])return;
	if(!VX.dmg[c]){p[0]=cx*S;p[1]=-(cy+1)*S;p[2]=0;q[0]=p[0]+S;q[1]=p[1]+S;q[2]=VX.NZ*VX.vz;Slab(t,p,q,a,mn,mx,b);return;}
	for(j=0;j<4;j++){p[1]=-(cy*4+j+1)*VX.q;q[1]=p[1]+VX.q;if(p[1]>hi[1]||q[1]<lo[1])continue;for(i=0;i<4;i++){p[0]=(cx*4+i)*VX.q;q[0]=p[0]+VX.q;if(p[0]>hi[0]||q[0]<lo[0])continue;for(z=0;z<VX.NZ;){if(!VXD(cx*4+i,cy*4+j,z)){z++;continue;}z0=z;while(z<VX.NZ&&VXD(cx*4+i,cy*4+j,z))z++;p[2]=z0*VX.vz;q[2]=z*VX.vz;if(p[2]>hi[2]||q[2]<lo[2])continue;Slab(t,p,q,a,mn,mx,b);}}}}
ter_t TER;
// the hills of the Wilds: a height for every corner of the grid, and flat floors under the houses
static float TerH(float X,float Y){if(OW.on)return OwGnd(X,Y);{float x=X/TER.S,y=-Y/TER.S,u,v,f;int cx=(int)floor(x),cy=(int)floor(y),n=TER.n,i;if(cx<0)cx=0;if(cy<0)cy=0;if(cx>=n)cx=n-1;if(cy>=n)cy=n-1;f=TER.SF[cy*n+cx];if(f<=-90){u=x-cx;v=y-cy;u=u<0?0:u>1?1:u;v=v<0?0:v>1?1:v;i=cy*(n+1)+cx;f=TER.VH[i]*(1-u)*(1-v)+TER.VH[i+1]*u*(1-v)+TER.VH[i+n+1]*(1-u)*v+TER.VH[i+n+2]*u*v;}if(f<TER.low)f=TER.low;return f*TER.S;}}
float TerAt(float X,float Y){return OW.on?OwGnd(X,Y):TER.n?TerH(X,Y):-1e9f;}
static float TerF(const vec3_t p,const float*mn,const float*mx){float h=TerH(p[0],p[1]);if(mx[0]>1){int i;for(i=0;i<4;i++){float q=TerH(p[0]+(i&1?mx[0]:mn[0])*.8f,p[1]+(i&2?mx[1]:mn[1])*.8f);if(q>h&&q-h<32)h=q;}}return p[2]+mn[2]-h;}
static void TerTrace(trace_t*t,const vec3_t a,const float*mn,const float*mx,const vec3_t b){float d[3],f0=TerF(a,mn,mx),f1,L,k0=0,k,len;int i,n;vec3_t p;for(i=0;i<3;i++)d[i]=b[i]-a[i];L=sqrt(d[0]*d[0]+d[1]*d[1]);len=sqrt(L*L+d[2]*d[2]);if(f0<-2){f1=TerF(b,mn,mx);t->startsolid=1;if(f1<-1){t->allsolid=1;t->fraction=0;VectorCopy(a,t->endpos);t->entityNum=ENTITYNUM_WORLD;t->plane.normal[0]=t->plane.normal[1]=0;t->plane.normal[2]=1;}return;}if(len<.001f)return;if(f0<0)f0=0;
	n=L<1?1:(int)(L/(mx[0]>1?6:14))+1;for(i=1;i<=n;i++){k=(float)i/n;if(k0>t->fraction)return;p[0]=a[0]+d[0]*k;p[1]=a[1]+d[1]*k;p[2]=a[2]+d[2]*k;f1=TerF(p,mn,mx);if(f1<0&&f1<f0-1e-4f){float hk=k0+(k-k0)*f0/(f0-f1),x,y,g=4,nx,ny,l;hk-=.06f/len;if(hk<0)hk=0;if(hk>=t->fraction)return;t->fraction=hk;for(i=0;i<3;i++)t->endpos[i]=a[i]+d[i]*hk;x=t->endpos[0];y=t->endpos[1];nx=(TerH(x-g,y)-TerH(x+g,y))/(2*g);ny=(TerH(x,y-g)-TerH(x,y+g))/(2*g);l=sqrt(nx*nx+ny*ny+1);t->plane.normal[0]=nx/l;t->plane.normal[1]=ny/l;t->plane.normal[2]=1/l;t->entityNum=ENTITYNUM_WORLD;t->contents=1;t->surfaceFlags=0;return;}f0=f1<0?0:f1;k0=k;}}
void VxTrace(trace_t*t,const vec3_t a,const vec3_t mn_,const vec3_t mx_,const vec3_t b){static const vec3_t zz={0,0,0};const float*mn=mn_?mn_:zz,*mx=mx_?mx_:zz;float lo[3],hi[3],S=VX.S,f0=t->fraction,d[3];int k,n=VX.n,x,y,x0,x1,st;if(TER.n||OW.on)TerTrace(t,a,mn,mx,b);if(OW.on){OwTrace(t,a,mn,mx,b);return;}f0=t->fraction;if(!n)return;
	for(k=0;k<3;k++){lo[k]=MIN(a[k],b[k])+mn[k]-1;hi[k]=MAX(a[k],b[k])+mx[k]+1;d[k]=b[k]-a[k];}if(lo[2]>VX.NZ*VX.vz||hi[2]<0)return;
	x0=(int)floor(lo[0]/S);x1=(int)floor(hi[0]/S);if(x0<0)x0=0;if(x1>=n)x1=n-1;if(x0>x1)return;st=1;if(d[0]<0){int q=x0;x0=x1;x1=q;st=-1;}
	for(x=x0;;x+=st){float u0=0,u1=1,ya,yb;int y0,y1;if(d[0]>1e-3f||d[0]<-1e-3f){float A=(x*S-mx[0]-1-a[0])/d[0],B=((x+1)*S-mn[0]+1-a[0])/d[0];if(A>B){float q=A;A=B;B=q;}u0=MAX(0,A);u1=MIN(1,B);}
		if(u0>t->fraction+.001f)break;if(u0<=u1){u1=MIN(u1,t->fraction+.01f);ya=a[1]+d[1]*u0;yb=a[1]+d[1]*u1;if(ya>yb){float q=ya;ya=yb;yb=q;}y0=(int)floor(-(yb+mx[1]+1)/S);y1=(int)floor(-(ya+mn[1]-1)/S);if(y0<0)y0=0;if(y1>=n)y1=n-1;
			for(y=y0;y<=y1;y++)if(VX.ctp[y*n+x]==2)CellTrace(t,x,y,a,mn,mx,b,lo,hi);}
		if(x==x1)break;}
	if(t->fraction!=f0||t->allsolid)for(k=0;k<3;k++)t->endpos[k]=a[k]+t->fraction*d[k];}
int VxSolidAt(float x,float y,float z,float r,float h){trace_t t;vec3_t a,mn,mx;memset(&t,0,sizeof t);t.fraction=1;VectorSet(a,x,y,z);VectorSet(mn,-r,-r,0);VectorSet(mx,r,r,h);VxTrace(&t,a,mn,mx,a);return t.startsolid;}
void VxPack(float x,float y,float z,float r,char*o){int X=(int)(x*32+.5f),Y=(int)(y*32+.5f),Z=(int)(z*32+.5f),R=(int)(r*32+.5f);X=X<0?0:X>4095?4095:X;Y=Y<0?0:Y>4095?4095:Y;Z=Z<0?0:Z>4095?4095:Z;R=R<1?1:R>63?63:R;o[0]=B64C[X>>6];o[1]=B64C[X&63];o[2]=B64C[Y>>6];o[3]=B64C[Y&63];o[4]=B64C[Z>>6];o[5]=B64C[Z&63];o[6]=B64C[R];o[7]=0;}
static void Dirty(int c){int n=VX.n,x=c%n,y=c/n;VX.dmg[c]=1;VX.dirty[c]=1;if(x)VX.dirty[c-1]=1;if(y)VX.dirty[c-n]=1;if(x<n-1)VX.dirty[c+1]=1;if(y<n-1)VX.dirty[c+n]=1;VX.anyDirty=1;}
static void Off(int X,int Y,int Z,vxgone_t*g){int c=(Y>>2)*VX.n+(X>>2),m=VXD(X,Y,Z);VXD(X,Y,Z)=0;VX.cnt[c]--;Dirty(c);if(g){if(g->n<900){g->v[g->n][0]=X;g->v[g->n][1]=Y;g->v[g->n][2]=Z;g->m[g->n]=m;}g->n++;}}
#define RMX 72
static byte seen[RMX*RMX*VXZ];static int qu[RMX*RMX*VXZ];
int VxCarve(const byte*s,vxgone_t*g){int n=VX.n,W=VX.W,NZ=VX.NZ,X,Y,Z,X0,X1,Y0,Y1,Z0,Z1,got=0,R,cx,cy,x0,x1,y0,y1,RW,RH,h=0,t=0,k;float x,y,z,r;static const int D6[6][3]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};if(g)g->n=g->fall=0;if(!n)return 0;
	x=(dec[s[0]]*64+dec[s[1]])/32.f;y=(dec[s[2]]*64+dec[s[3]])/32.f;z=(dec[s[4]]*64+dec[s[5]])/32.f;r=dec[s[6]]/32.f;
	X0=MAX(0,(int)floor((x-r)*4));X1=MIN(W-1,(int)floor((x+r)*4));Y0=MAX(0,(int)floor((y-r)*4));Y1=MIN(W-1,(int)floor((y+r)*4));Z0=MAX(0,(int)floor((z-r)/VX.VZ));Z1=MIN(NZ-1,(int)floor((z+r)/VX.VZ));
	for(Z=Z0;Z<=Z1;Z++)for(Y=Y0;Y<=Y1;Y++)for(X=X0;X<=X1;X++){int c=(Y>>2)*n+(X>>2);float a,b,e;if(VX.ctp[c]!=2||VX.keep[c]||!VXD(X,Y,Z))continue;a=(X+.5f)/4-x;b=(Y+.5f)/4-y;e=(Z+.5f)*VX.VZ-z;if(a*a+b*b+e*e>r*r+.004f)continue;Off(X,Y,Z,g);got++;}
	if(!got)return 0;
	// what is left hanging comes down
	R=(int)ceil(r)+3;cx=(int)x;cy=(int)y;x0=MAX(0,cx-R)*4;x1=MIN(n-1,cx+R)*4+3;y0=MAX(0,cy-R)*4;y1=MIN(n-1,cy+R)*4+3;RW=x1-x0+1;RH=y1-y0+1;if(RW>RMX||RH>RMX)return got;memset(seen,0,RW*RH*NZ);
#define LI(X,Y,Z) (((Z)*RH+(Y)-y0)*RW+(X)-x0)
	for(Z=0;Z<NZ;Z++)for(Y=y0;Y<=y1;Y++)for(X=x0;X<=x1;X++){int held;if(!VxGet(X,Y,Z))continue;held=Z==0;for(k=0;k<4&&!held;k++){int A=X+D6[k][0],B=Y+D6[k][1];if(A<0||B<0||A>=W||B>=W)continue;if(VX.ctp[(B>>2)*n+(A>>2)]==1||((A<x0||A>x1||B<y0||B>y1)&&VxGet(A,B,Z)))held=1;}if(held){seen[LI(X,Y,Z)]=1;qu[t++]=(Z*W+Y)*W+X;}}
	while(h<t){int o=qu[h++];X=o%W;Y=o/W%W;Z=o/W/W;for(k=0;k<6;k++){int A=X+D6[k][0],B=Y+D6[k][1],C=Z+D6[k][2];if(A<x0||A>x1||B<y0||B>y1||C<0||C>=NZ||seen[LI(A,B,C)]||!VxGet(A,B,C))continue;seen[LI(A,B,C)]=1;qu[t++]=(C*W+B)*W+A;}}
	{int n0=g?g->n:0;for(Z=0;Z<NZ;Z++)for(Y=y0;Y<=y1;Y++)for(X=x0;X<=x1;X++)if(VxGet(X,Y,Z)&&!seen[LI(X,Y,Z)]&&!VX.keep[(Y>>2)*n+(X>>2)])Off(X,Y,Z,g);if(g)g->fall=g->n-n0;}
	return got;}
int VxCellOpen(int c){int x=c%VX.n*4,y=c/VX.n*4,a,b,z,clr=0,L=MIN(VX.NZ,(int)ceil(1.25f/VX.VZ));if(VX.ctp[c]!=2)return 0;for(b=0;b<4;b++)for(a=0;a<4;a++){for(z=0;z<L;z++)if(VXD(x+a,y+b,z))break;clr+=z==L;}return clr>=7;}

void TerLoad(const char*map,int(*open)(const char*,fileHandle_t*,fsMode_t),void(*rd)(void*,int,fileHandle_t),void(*cl)(fileHandle_t)){char q[80];fileHandle_t f;int n;TER.n=0;OwLoad(map,open,rd,cl);if(OW.on)return;Com_sprintf(q,80,"maps/%s.ter",map);n=open(q,&f,FS_READ);if(n<=12||!f)return;rd(&n,4,f);if(n>256){cl(f);return;}rd(&TER.low,4,f);rd(&TER.water,4,f);rd(TER.VH,(n+1)*(n+1)*4,f);rd(TER.SF,n*n*4,f);cl(f);TER.S=64;TER.n=n;}
