// See mapc.h. This is conv3.py and lit.c, which made the maps before the game could, in one place. GPL v2 or later.
#include "mapc.h"
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <stdint.h>
typedef unsigned char u8;typedef double V3[3];
typedef struct{u8*d;int n,c;}buf_t;
static void*Put(buf_t*b,const void*p,int n){if(b->n+n>b->c){b->c=(b->n+n)*3/2+4096;b->d=realloc(b->d,b->c);if(!b->d)abort();}if(p)memcpy(b->d+b->n,p,n);else memset(b->d+b->n,0,n);b->n+=n;return b->d+b->n-n;}
#define PUT(b,v) Put(&(b),&(v),sizeof(v))
static double cl(double v,double a,double b){return v<a?a:v>b?b:v;}
static double ss(double x,double a,double b){double q=cl((x-a)/(b-a),0,1);return q*q*(3-2*q);}
#define AT(t,b) ((t*)(b).d)
// ------------------------------------------------------------------ light
typedef struct{float mn[3],mx[3];int p0,np;}lbr_t;
typedef struct{lbr_t*B;int nB;const float*PL;int*cell,*cn,*st,stn,GN,sunR;}lit_t;
#define CL(v) ((v)<0?0:(v)>=gn?gn-1:(int)(v))
static void LitSetup(lit_t*L,int n,const float*bb,const int*b0,const float*bp,int gn){int i,k,x,y,pass;memset(L,0,sizeof*L);L->nB=n;L->PL=bp;L->GN=gn;L->B=malloc(sizeof(lbr_t)*(n+1));L->st=calloc(n+1,4);L->cn=calloc(gn*gn+1,4);
	for(i=0;i<n;i++){for(k=0;k<3;k++){L->B[i].mn[k]=bb[i*6+k];L->B[i].mx[k]=bb[i*6+3+k];}L->B[i].p0=b0[i];L->B[i].np=b0[i+1]-b0[i];}
	for(pass=0;pass<2;pass++){int*w=NULL;if(pass){int s=0;for(i=0;i<=gn*gn;i++){int c=L->cn[i];L->cn[i]=s;s+=c;}L->cell=malloc(4*(s+1));w=malloc(4*(gn*gn+1));memcpy(w,L->cn,4*(gn*gn+1));}
		for(i=0;i<n;i++)for(y=CL(L->B[i].mn[1]);y<=CL(L->B[i].mx[1]);y++)for(x=CL(L->B[i].mn[0]);x<=CL(L->B[i].mx[0]);x++){if(!pass)L->cn[y*gn+x]++;else L->cell[w[y*gn+x]++]=i;}free(w);}}
static void LitFree(lit_t*L){free(L->B);free(L->st);free(L->cn);free(L->cell);}
static int Seg(const lit_t*L,const lbr_t*b,const float*o,const float*d){float t0=0.001f,t1=0.999f;const float*p=L->PL+b->p0*4;int i;for(i=0;i<b->np;i++,p+=4){float a=p[0]*o[0]+p[1]*o[1]+p[2]*o[2]-p[3],c=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];if(fabsf(c)<1e-9f){if(a>0)return 0;}else{float t=-a/c;if(c<0){if(t>t0)t0=t;}else if(t<t1)t1=t;}if(t0>=t1)return 0;}return 1;}
static int Solid(const lit_t*L,const float*o){int gn=L->GN,c=CL(o[1])*gn+CL(o[0]),k,i;for(k=L->cn[c];k<L->cn[c+1];k++){const lbr_t*b=&L->B[L->cell[k]];const float*p=L->PL+b->p0*4;int in=1;for(i=0;i<b->np;i++,p+=4)if(p[0]*o[0]+p[1]*o[1]+p[2]*o[2]-p[3]>-0.001f){in=0;break;}if(in)return 1;}return 0;}
// a lamp or brazier never shadows its own light
static int Own(const lbr_t*b,const float*e){int k;if(b->mx[0]-b->mn[0]>1.5f||b->mx[1]-b->mn[1]>1.5f)return 0;for(k=0;k<3;k++)if(e[k]<b->mn[k]-(k==2?.35f:.02f)||e[k]>b->mx[k]+(k==2?.35f:.02f))return 0;return 1;}
static int Sees(lit_t*L,const float*o,const float*e){float d[3]={e[0]-o[0],e[1]-o[1],e[2]-o[2]},len=sqrtf(d[0]*d[0]+d[1]*d[1]);int gn=L->GN,n=(int)(len*3)+1,last=-1,s,k;L->stn++;for(s=0;s<=n;s++){float t=(float)s/n;int c=CL(o[1]+d[1]*t)*gn+CL(o[0]+d[0]*t);if(c==last)continue;last=c;for(k=L->cn[c];k<L->cn[c+1];k++){int b=L->cell[k];if(L->st[b]==L->stn)continue;L->st[b]=L->stn;if(L->sunR&&L->B[b].mx[2]>20)continue;if(Seg(L,&L->B[b],o,d)&&!Own(&L->B[b],e))return 0;}}return 1;}
static void Light(lit_t*L,int n,const float*P,int nl,const float*Lg,const float*amb,int shadow,float*out,u8*bad){int i,l,k;for(i=0;i<n;i++){const float*p=P+i*6;float c[3]={amb[0],amb[1],amb[2]};int hasn=p[3]*p[3]+p[4]*p[4]+p[5]*p[5]>.1f;if(bad)bad[i]=Solid(L,p);
	if(!(bad&&bad[i]))for(l=0;l<nl;l++){const float*q=Lg+l*9;float e[3]={q[0]-p[0],q[1]-p[1],q[2]-p[2]},d=sqrtf(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]),nd,f,t[3];if(d>=q[3])continue;nd=hasn?(e[0]*p[3]+e[1]*p[4]+e[2]*p[5])/(d+1e-6f):.6f;if(nd<=.02f)continue;f=1-d/q[3];f=q[8]>0?nd:f*f*(.3f+.7f*nd);f*=q[7];if(f<.004f)continue;for(k=0;k<3;k++)t[k]=q[k];if(q[8]>0){float s=80/d;for(k=0;k<3;k++)t[k]=p[k]+e[k]*s;}
		L->sunR=q[8]>0;if(shadow&&!Sees(L,p,t))continue;for(k=0;k<3;k++)c[k]+=q[4+k]*f;}for(k=0;k<3;k++)out[i*3+k]=c[k];}}
// ------------------------------------------------------------------ colour
static void Grade(double*c){double l,g,q[3],sh,w;int k;static const double V[3]={.86,.85,1.16},A[3]={.012,0,.05},B[3]={.018,.006,-.03};for(k=0;k<3;k++)c[k]=cl(c[k],0,1);l=c[0]*.3+c[1]*.59+c[2]*.11;sh=(1-ss(l,.05,.5))*.75;w=ss(l,.62,.95);for(k=0;k<3;k++){g=cl(l+(c[k]-l)*1.2,0,1);g=g*g*(3-2*g)*.34+g*.66;q[k]=g+(g*V[k]+A[k]-g)*sh;c[k]=cl(q[k]+B[k]*w,0,1);}}
// a lamp's light lands in steps, the way the game draws it
static double Sm(double m,double c){double t=cl((m-c+.03)/.06,0,1);return t*t*(3-2*t);}
static void Toon(double*L,double b){double m=L[0]>L[1]?L[0]:L[1],q;int k;if(L[2]>m)m=L[2];if(m<=1e-4)return;q=Sm(m,.07)*.16+Sm(m,.26)*.26+Sm(m,.55)*.3+Sm(m,.9)*.2;for(k=0;k<3;k++)L[k]*=b*q/m;}
static double Md(double a,double b){double r=fmod(a,b);return r<0?r+b:r;}
static double Hs(double x,double y,double z){x=Md(x*.3183+.1,1)*17;y=Md(y*.3183+.1,1)*17;z=Md(z*.3183+.1,1)*17;return Md(x*y*z*(x+y+z),1);}
static double Ns(double x,double y,double z){double ix=floor(x),iy=floor(y),iz=floor(z),r=0;int a,b,c;x-=ix;y-=iy;z-=iz;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);for(a=0;a<2;a++)for(b=0;b<2;b++)for(c=0;c<2;c++)r+=Hs(ix+a,iy+b,iz+c)*(a?x:1-x)*(b?y:1-y)*(c?z:1-z);return r;}
// broad patches of lighter and darker paint that belong to the place
static void Wash(const float*p,double*o){double a=Ns(p[0]*.41+11.3,p[1]*.41+11.3,p[2]*.41+11.3),b=Ns(p[0]*1.37+3.7,p[1]*1.37+3.7,p[2]*1.37+3.7),t=floor(((a-.5)*.34+(b-.5)*.16)*8+.5)/8,s1=ss(a,.48,.22)*.6,s2=ss(a,.58,.84)*.6;static const double A[3]={.88,.91,1.1},B[3]={1.07,1.01,.92};int k;for(k=0;k<3;k++)o[k]=(1+t)*(1+(A[k]-1)*s1)*(1+(B[k]-1)*s2);}
// ------------------------------------------------------------------ bsp pieces
typedef struct{float p[3],t[2],l[2],n[3];u8 c[4];}dv_t;
typedef struct{int shader,fog,type,fv,nv,fi,ni,lm,lx,ly,lw,lh;float org[3],v[3][3];int pw,ph;}ds_t;
typedef struct{float n[3],d;}pl_t;typedef struct{int f,n,s;}br_t;typedef struct{int p,s;}bs_t;typedef struct{char n[64];int s,c;}sh_t;
typedef struct{int pl,c0,c1,mn[3],mx[3];}nd_t;typedef struct{int cl,ar,mn[3],mx[3],fs,ns,fb,nb;}lf_t;
typedef struct{float mn[3],mx[3];}bx_t;
typedef struct{buf_t sh,pl,nd,lf,lsf,lbr,br,bs,dv,di,sf,sb,bb,pg;double S;int*hash;}B_;
static int Shader(B_*b,const char*n,int s,int c){int i;sh_t q;for(i=0;i<b->sh.n/(int)sizeof q;i++)if(!strcmp(AT(sh_t,b->sh)[i].n,n)&&AT(sh_t,b->sh)[i].s==s&&AT(sh_t,b->sh)[i].c==c)return i;memset(&q,0,sizeof q);snprintf(q.n,64,"%s",n);q.s=s;q.c=c;PUT(b->sh,q);return i;}
#define HSZ 65536
static int Plane(B_*b,double x,double y,double z,double d){int i,h;pl_t p;long q[4]={lrint(x*1e4),lrint(y*1e4),lrint(z*1e4),lrint(d*1e2)};if(!b->hash){b->hash=malloc(4*HSZ);memset(b->hash,-1,4*HSZ);}h=(int)((unsigned long)(q[0]*73856093u^q[1]*19349663u^q[2]*83492791u^q[3]*2654435761u)&(HSZ-1));
	for(;(i=b->hash[h])>=0;h=(h+1)&(HSZ-1)){const pl_t*r=&AT(pl_t,b->pl)[i];if(lrint(r->n[0]*1e4)==q[0]&&lrint(r->n[1]*1e4)==q[1]&&lrint(r->n[2]*1e4)==q[2]&&fabs(r->d-d)<.0006)return i;}
	i=b->pl.n/sizeof(pl_t);if(i<HSZ*3/4)b->hash[h]=i;p.n[0]=x;p.n[1]=y;p.n[2]=z;p.d=d;PUT(b->pl,p);return i;}
static void Brush(B_*b,const double*mn,const double*mx,const float*ex,int nex,int sh){br_t r;bs_t s;bx_t q;int k,i;r.f=b->bs.n/sizeof s;s.s=sh;for(k=0;k<3;k++){double n[3]={0,0,0};n[k]=-1;s.p=Plane(b,n[0],n[1],n[2],-mn[k]);PUT(b->bs,s);n[k]=1;s.p=Plane(b,n[0],n[1],n[2],mx[k]);PUT(b->bs,s);q.mn[k]=mn[k];q.mx[k]=mx[k];}
	for(i=0;i<nex;i++){s.p=Plane(b,ex[i*4],ex[i*4+1],ex[i*4+2],ex[i*4+3]);PUT(b->bs,s);}r.n=b->bs.n/sizeof s-r.f;r.s=sh;PUT(b->br,r);PUT(b->bb,q);}
static void Emit(B_*b,int sh,int typ,const dv_t*v,int nv,const int*ix,int ni,int lm,const int*lr,const double*n,int cell){ds_t s;bx_t q;int i,k;memset(&s,0,sizeof s);s.shader=sh;s.fog=-1;s.type=typ;s.fv=b->dv.n/sizeof(dv_t);s.nv=nv;s.fi=b->di.n/4;s.ni=ni;s.lm=lm;if(lr){s.lx=lr[0];s.ly=lr[1];s.lw=lr[2];s.lh=lr[3];}s.v[2][0]=n[0];s.v[2][1]=-n[1];s.v[2][2]=n[2];s.pw=cell;for(k=0;k<3;k++){q.mn[k]=1e9f;q.mx[k]=-1e9f;}for(i=0;i<nv;i++)for(k=0;k<3;k++){if(v[i].p[k]<q.mn[k])q.mn[k]=v[i].p[k];if(v[i].p[k]>q.mx[k])q.mx[k]=v[i].p[k];}Put(&b->dv,v,nv*sizeof*v);Put(&b->di,ix,ni*4);PUT(b->sf,s);PUT(b->sb,q);}
static void VSet(dv_t*v,double S,const float*p,const double*n){v->p[0]=p[0]*S;v->p[1]=-p[1]*S;v->p[2]=p[2]*S;v->n[0]=n[0];v->n[1]=-n[1];v->n[2]=n[2];v->t[0]=v->t[1]=v->l[0]=v->l[1]=0;memset(v->c,255,4);}
static double Facing(const float*a,const float*b,const float*c,const double*n){double e[3]={b[0]-a[0],b[1]-a[1],b[2]-a[2]},f[3]={c[0]-a[0],c[1]-a[1],c[2]-a[2]};return(e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2];}
static int Tree(B_*b,const double*a,const double*z,int*si,int ns,int*bi,int nb){double sx=z[0]-a[0],sy=z[1]-a[1],s=sx>=sy?sx:sy;int ax=sx>=sy?0:1,i,k;const bx_t*SB=AT(bx_t,b->sb),*BB=AT(bx_t,b->bb);
	if(s>300&&(ns>4||nb>8)){double mid=rint((a[ax]+z[ax])/2/16)*16,n[3]={0,0,0},a1[3],z1[3];nd_t nd;int me=b->nd.n/sizeof nd,*s1=malloc(4*(ns+1)),*b1=malloc(4*(nb+1)),m1=0,m2=0;n[ax]=1;nd.pl=Plane(b,n[0],n[1],n[2],mid);for(k=0;k<3;k++){nd.mn[k]=(int)floor(a[k]);nd.mx[k]=(int)ceil(z[k]);a1[k]=a[k];z1[k]=z[k];}a1[ax]=z1[ax]=mid;nd.c0=nd.c1=0;PUT(b->nd,nd);
		for(i=0;i<ns;i++)if(SB[si[i]].mx[ax]>=mid-1)s1[m1++]=si[i];for(i=0;i<nb;i++)if(BB[bi[i]].mx[ax]>=mid-1)b1[m2++]=bi[i];k=Tree(b,a1,z,s1,m1,b1,m2);AT(nd_t,b->nd)[me].c0=k;m1=m2=0;for(i=0;i<ns;i++)if(SB[si[i]].mn[ax]<=mid+1)s1[m1++]=si[i];for(i=0;i<nb;i++)if(BB[bi[i]].mn[ax]<=mid+1)b1[m2++]=bi[i];k=Tree(b,a,z1,s1,m1,b1,m2);AT(nd_t,b->nd)[me].c1=k;free(s1);free(b1);return me;}
	{lf_t l;l.cl=l.ar=0;for(k=0;k<3;k++){l.mn[k]=(int)floor(a[k]);l.mx[k]=(int)ceil(z[k]);}l.fs=b->lsf.n/4;l.ns=ns;l.fb=b->lbr.n/4;l.nb=nb;Put(&b->lsf,si,ns*4);Put(&b->lbr,bi,nb*4);PUT(b->lf,l);return -(int)(b->lf.n/sizeof l);}}
// the corners of a block with slanted sides
static int Hull(const float*P,int n,double*mn,double*mx){int x,y,z,i,k,c=0;for(k=0;k<3;k++){mn[k]=1e9;mx[k]=-1e9;}for(x=0;x<n;x++)for(y=x+1;y<n;y++)for(z=y+1;z<n;z++){const float*a=P+x*4,*b=P+y*4,*d=P+z*4;double bc[3]={(double)b[1]*d[2]-(double)b[2]*d[1],(double)b[2]*d[0]-(double)b[0]*d[2],(double)b[0]*d[1]-(double)b[1]*d[0]},ca[3]={(double)d[1]*a[2]-(double)d[2]*a[1],(double)d[2]*a[0]-(double)d[0]*a[2],(double)d[0]*a[1]-(double)d[1]*a[0]},ab[3]={(double)a[1]*b[2]-(double)a[2]*b[1],(double)a[2]*b[0]-(double)a[0]*b[2],(double)a[0]*b[1]-(double)a[1]*b[0]},de=a[0]*bc[0]+a[1]*bc[1]+a[2]*bc[2],q[3];if(fabs(de)<1e-6)continue;for(k=0;k<3;k++)q[k]=(a[3]*bc[k]+b[3]*ca[k]+d[3]*ab[k])/de;for(i=0;i<n;i++)if(P[i*4]*q[0]+P[i*4+1]*q[1]+P[i*4+2]*q[2]-P[i*4+3]>1e-3)break;if(i<n)continue;c++;for(k=0;k<3;k++){if(q[k]<mn[k])mn[k]=q[k];if(q[k]>mx[k])mx[k]=q[k];}}return c;}
typedef struct{int h,i,f,t0,nt,w,ax,u,v,lx;double a0[2],ls;}blk_t;static int BlkC(const void*a,const void*b){const blk_t*p=a,*q=b;return q->h!=p->h?q->h-p->h:p->i-q->i;}
typedef struct{int k,i;}ki_t;static int KiC(const void*a,const void*b){const ki_t*p=a,*q=b;return p->k!=q->k?p->k-q->k:p->i-q->i;}
typedef struct{int y,n,h[128][3];float*px;}pg_t;
static void NavMake(const mapin_t*m,mapout_t*o){int N=m->N,i,j,k,x,y,c;u8*G=calloc(1,N*N);u8*oc=calloc(9,N*N);buf_t b={0};static const float OF[9][2]={{.5f,.5f},{.3f,.3f},{.7f,.3f},{.3f,.7f},{.7f,.7f},{.5f,.3f},{.5f,.7f},{.3f,.5f},{.7f,.5f}},DZ[3]={.42f,.65f,.85f};
	for(i=0;i<N*N;i++)G[i]=(m->G[i]>0)|((m->pit[i]>0)<<1);
	for(i=0;i<m->nBnav;i++){const float*P=m->BP+m->B0[i]*4;int np=m->B0[i+1]-m->B0[i],x0=0,x1=N-1,y0=0,y1=N-1,d;int ok[6]={0};
		for(k=0;k<np;k++){const float*p=P+k*4;for(d=0;d<3;d++){if(p[d]>1e-6f)ok[d]=1;if(-p[d]>1e-6f)ok[3+d]=1;}if(p[0]>.9999f&&p[3]<x1)x1=(int)floor(p[3]);if(p[0]<-.9999f&&-p[3]>x0)x0=(int)floor(-p[3]);if(p[1]>.9999f&&p[3]<y1)y1=(int)floor(p[3]);if(p[1]<-.9999f&&-p[3]>y0)y0=(int)floor(-p[3]);}
		for(d=0;d<6;d++)if(!ok[d])break;if(d<6)continue;if(x0<0)x0=0;if(y0<0)y0=0;
		for(y=y0;y<=y1&&y<N;y++)for(x=x0;x<=x1&&x<N;x++){c=y*N+x;if(G[c])continue;for(j=0;j<9;j++){if(oc[j*N*N+c])continue;for(d=0;d<3;d++){float q[3]={x+OF[j][0],y+OF[j][1],m->FH[c]+DZ[d]};for(k=0;k<np;k++)if(P[k*4]*q[0]+P[k*4+1]*q[1]+P[k*4+2]*q[2]-P[k*4+3]>=0)break;if(k==np){oc[j*N*N+c]=1;break;}}}}}
	for(i=0;i<m->nCbNav;i++){const float*q=m->cb+i*6;for(y=(int)q[1]-1;y<=(int)q[3]+1;y++)for(x=(int)q[0]-1;x<=(int)q[2]+1;x++){if(x<0||y<0||x>=N||y>=N)continue;c=y*N+x;if(!(q[5]>m->FH[c]+.38f&&q[4]<m->FH[c]+.85f))continue;for(j=0;j<9;j++){float X=x+OF[j][0],Y=y+OF[j][1];if(X>q[0]&&X<q[2]&&Y>q[1]&&Y<q[3])oc[j*N*N+c]=1;}}}
	for(c=0;c<N*N;c++){int s=0;if(G[c])continue;for(j=0;j<9;j++)s+=oc[j*N*N+c];if(oc[c]||s>=4)G[c]=4;}
	G[(int)m->P[1]*N+(int)m->P[0]]&=3;G[(int)m->ex[1]*N+(int)m->ex[0]]&=3;for(i=0;i<m->nSec;i++){const float*q=m->sec+i*4;for(y=(int)q[1];y<(int)(q[1]+q[3]);y++)for(x=(int)q[0];x<(int)(q[0]+q[2]);x++)if(x>=0&&y>=0&&x<N&&y<N)G[y*N+x]|=16;}
	{int*Q=malloc(4*N*N),h=0,t=0;u8*se=calloc(1,N*N);static const int D[4][2]={{0,1},{0,-1},{1,0},{-1,0}};c=(int)m->P[1]*N+(int)m->P[0];se[c]=1;Q[t++]=c;while(h<t){c=Q[h++];for(k=0;k<4;k++){x=c%N+D[k][0];y=c/N+D[k][1];if(x<0||y<0||x>=N||y>=N)continue;i=y*N+x;if(se[i]||(G[i]&7)||m->FH[i]-m->FH[c]>=.5f)continue;se[i]=1;Q[t++]=i;}}o->exitOk=se[(int)m->ex[1]*N+(int)m->ex[0]];free(Q);free(se);}
	Put(&b,&N,4);Put(&b,&m->S,4);Put(&b,G,N*N);Put(&b,m->FH,N*N*4);o->nav=b.d;o->navLen=b.n;free(G);free(oc);}
int MapCompile(const mapin_t*m,mapout_t*o){B_ b;double S=m->S;int i,k,j,N=m->N,nB=m->nB,nTri=m->nTri,nf=m->nf;float*bb=calloc(nB+1,24);u8*keep=calloc(1,nB+1);buf_t tr={0},tf={0},fs={0},fn={0},fm={0},fc={0},lb={0},lp={0},l0={0};lit_t L;double amb[3]={m->amb[0],m->amb[1],m->amb[2]};int*mats=malloc(4*(m->nMat+1));
	memset(&b,0,sizeof b);memset(o,0,sizeof*o);b.S=S;
	for(i=0;i<nB;i++){const float*P=m->BP+m->B0[i]*4;int np=m->B0[i+1]-m->B0[i],sl=0;double mn[3]={-1e5,-1e5,-1e5},mx[3]={1e5,1e5,1e5};for(j=0;j<np;j++){const float*p=P+j*4;double a=0;for(k=0;k<3;k++){if(fabs(p[k])>a)a=fabs(p[k]);if(p[k]>.9999f){if(p[3]<mx[k])mx[k]=p[3];}else if(p[k]<-.9999f)if(-p[3]>mn[k])mn[k]=-p[3];}if(a<.9999)sl=1;}
		if(sl||mn[0]<-1e4||mn[1]<-1e4||mn[2]<-1e4||mx[0]>1e4||mx[1]>1e4||mx[2]>1e4)if(Hull(P,np,mn,mx)<4)continue;for(k=0;k<3;k++)if(mx[k]-mn[k]<1e-4)break;if(k<3)continue;for(k=0;k<3;k++){bb[i*6+k]=mn[k];bb[i*6+3+k]=mx[k];}keep[i]=1;}
	Put(&tr,m->tris,nTri*60);Put(&tf,m->tf,nTri*4);Put(&fs,m->fsh,nf);Put(&fn,m->fn,nf*12);Put(&fm,m->fmat,nf*2);Put(&fc,NULL,nf*4);Put(&lb,bb,nB*24);Put(&lp,m->BP,m->B0[nB]*16);Put(&l0,m->B0,(nB+1)*4);
	// the walls that can be broken: their own faces, a pair per open side, the storey at the bottom and the rest above it
	if(m->vx){int x,y,d,q,np=m->B0[nB];float top=m->top,SPL=m->SPL;static const int D[4][2]={{1,0},{-1,0},{0,1},{0,-1}};
		for(y=0;y<N;y++)for(x=0;x<N;x++){int c=y*N+x;float B[6]={x,y,0,x+1,y+1,top},p[24]={-1,0,0,-x,1,0,0,x+1,0,-1,0,-y,0,1,0,y+1,0,0,-1,0,0,0,1,top};if(m->ctp[c]!=2)continue;Put(&lb,B,24);Put(&lp,p,96);np+=6;Put(&l0,&np,4);if(m->shaped)continue;
#define FACE(P4,U4,nx,ny,nz,mt,sv) {float n_[3]={nx,ny,nz};unsigned short mt_=mt;u8 sv_=sv;int f_=fn.n/12,c1=c+1;static const int I_[6]={0,1,2,0,2,3};for(q=0;q<6;q++){float v_[5]={P4[I_[q]][0],P4[I_[q]][1],P4[I_[q]][2],U4[I_[q]][0],U4[I_[q]][1]};Put(&tr,v_,20);}Put(&tf,&f_,4);Put(&tf,&f_,4);Put(&fn,n_,12);Put(&fs,&sv_,1);Put(&fm,&mt_,2);Put(&fc,&c1,4);}
			for(d=0;d<4;d++){int dx=D[d][0],dy=D[d][1],X=x+dx,Y=y+dy,h;if(X<0||Y<0||X>=N||Y>=N||m->ctp[Y*N+X])continue;for(h=0;h<2;h++){float z0=h?SPL:0,z1=h?top:SPL<top?SPL:top,t0=h?1-z0:(SPL-z0)/SPL,t1=h?1-z1:(SPL-z1)/SPL;int mt=m->vxMat0+(h?m->hi:m->lo)[c]-1;if(z1-z0<.01f)continue;
				if(dx){float f=dx>0?-1:1,xp=x+(dx>0),P4[4][3]={{xp,y,z0},{xp,y+1,z0},{xp,y+1,z1},{xp,y,z1}},U4[4][2]={{f*y,t0},{f*(y+1),t0},{f*(y+1),t1},{f*y,t1}};FACE(P4,U4,dx,dy,0,mt,255)}else{float f=dy<0?-1:1,yp=y+(dy>0),P4[4][3]={{x,yp,z0},{x+1,yp,z0},{x+1,yp,z1},{x,yp,z1}},U4[4][2]={{f*x,t0},{f*(x+1),t0},{f*(x+1),t1},{f*x,t1}};FACE(P4,U4,dx,dy,0,mt,184)}}}
			if(!m->ceil){float P4[4][3]={{x,y,top},{x+1,y,top},{x+1,y+1,top},{x,y+1,top}},U4[4][2]={{x,y},{x+1,y},{x+1,y+1},{x,y+1}};FACE(P4,U4,0,0,1,m->vxMat0+m->hi[c]-1,255)}}}
	nTri=tr.n/60;nf=fn.n/12;LitSetup(&L,l0.n/4-1,AT(float,lb),AT(int,l0),AT(float,lp),N);for(i=0;i<m->nMat;i++)mats[i]=-1;
	// ---- faces to planar surfaces with their own piece of lightmap
	{const float*T=AT(float,tr);const int*F=AT(int,tf);const float*FN=AT(float,fn);ki_t*od=malloc(sizeof(ki_t)*(nTri+1));buf_t bk={0},pt={0};int s=0,nlux=0,np=0;float*lit;u8*bad;pg_t*pg=NULL;double tb=m->sunny?1.1:1.32;
		for(i=0;i<nTri;i++){od[i].k=F[i];od[i].i=i;}qsort(od,nTri,sizeof*od,KiC);
		while(s<nTri){int e=s,z;while(e<nTri&&od[e].k==od[s].k)e++;if(e-s>300){for(i=s;i<e;i++){const float*t=T+od[i].i*15;od[i].k=(int)((t[0]+t[5]+t[10])/30)*1000+(int)((t[1]+t[6]+t[11])/30);}qsort(od+s,e-s,sizeof*od,KiC);}
			for(z=s;z<e;){blk_t q;int y=z;const float*n;double a1[2],st=.2*(64/S),d0,d1;memset(&q,0,sizeof q);if(e-s>300){while(y<e&&od[y].k==od[z].k&&y-z<300)y++;}else y=e;q.t0=z;q.nt=y-z;q.f=F[od[z].i];q.i=bk.n/sizeof q;n=FN+q.f*3;q.ax=0;for(k=1;k<3;k++)if(fabsf(n[k])>fabsf(n[q.ax]))q.ax=k;q.u=q.ax==0?1:0;q.v=q.ax==2?1:2;q.a0[0]=q.a0[1]=1e9;a1[0]=a1[1]=-1e9;
				for(i=z;i<y;i++)for(j=0;j<3;j++){const float*p=T+od[i].i*15+j*5;if(p[q.u]<q.a0[0])q.a0[0]=p[q.u];if(p[q.v]<q.a0[1])q.a0[1]=p[q.v];if(p[q.u]>a1[0])a1[0]=p[q.u];if(p[q.v]>a1[1])a1[1]=p[q.v];}
				d0=a1[0]-q.a0[0];d1=a1[1]-q.a0[1];q.ls=(d0>d1?d0:d1)/120;if(q.ls<st)q.ls=st;q.w=(int)ceil(d0/q.ls-1e-6)+2;q.h=(int)ceil(d1/q.ls-1e-6)+2;if(q.w>126)q.w=126;if(q.h>126)q.h=126;PUT(bk,q);z=y;}s=e;}
		qsort(bk.d,bk.n/sizeof(blk_t),sizeof(blk_t),BlkC);
		for(s=0;s<bk.n/(int)sizeof(blk_t);s++){blk_t*q=&AT(blk_t,bk)[s];const float*n=FN+q->f*3,*T0=T+od[q->t0].i*15;double d=n[0]*T0[0]+n[1]*T0[1]+n[2]*T0[2],mu=-1e9,mv=-1e9;for(i=q->t0;i<q->t0+q->nt;i++)for(j=0;j<3;j++){const float*p=T+od[i].i*15+j*5;if(p[q->u]>mu)mu=p[q->u];if(p[q->v]>mv)mv=p[q->v];}q->lx=nlux;nlux+=q->w*q->h;
			for(j=0;j<q->h;j++)for(i=0;i<q->w;i++){float P[6];double U=q->a0[0]+(i-.5)*q->ls,V=q->a0[1]+(j-.5)*q->ls,W;if(U<q->a0[0]+.02)U=q->a0[0]+.02;if(U>mu-.02)U=mu-.02;if(V<q->a0[1]+.02)V=q->a0[1]+.02;if(V>mv-.02)V=mv-.02;W=(d-n[q->u]*U-n[q->v]*V)/n[q->ax];P[q->u]=U;P[q->v]=V;P[q->ax]=W;for(k=0;k<3;k++){P[k]+=n[k]*.03f;P[3+k]=n[k];}Put(&pt,P,24);}}
		lit=malloc(12*(nlux+1));bad=calloc(1,nlux+1);
		{const float*P=AT(float,pt);if(!m->insW)Light(&L,nlux,P,m->nL,m->LT,m->amb,1,lit,bad);else for(i=0;i<nlux;i++){int in=P[i*6]>m->insX;Light(&L,1,P+i*6,m->nL,m->LT,m->amb,!in,lit+i*3,in?NULL:bad+i);}}
		for(s=0;s<bk.n/(int)sizeof(blk_t);s++){blk_t*q=&AT(blk_t,bk)[s];const float*n=FN+q->f*3,*P=AT(float,pt)+q->lx*6;int w=q->w,h=q->h,pi,x=0,y=0,mi=AT(unsigned short,fm)[q->f],r,any=0,all=1,ni=0,rc[4],*ix;double sh=AT(u8,fs)[q->f]/255.,dn[3]={n[0],n[1],n[2]};const float*tm;double*c=malloc(sizeof(double)*3*w*h);u8*bd=malloc(w*h);dv_t*v;pg_t*g;
			if(mi>=m->nMat)mi=0;tm=m->tmean+mi*3;
			for(i=0;i<w*h;i++){float*l=lit+(q->lx+i)*3;double t[3],ws[3];const float*p=P+i*6;for(k=0;k<3;k++)t[k]=l[k]-amb[k]>0?l[k]-amb[k]:0;
				if(m->insW&&p[0]>m->insX){double ia[3]={.74,.725,.68};if(m->noir)ia[0]=ia[1]=ia[2]=.5;Toon(t,.8);for(k=0;k<3;k++)c[i*3+k]=ia[k]+t[k];if(p[5]<-.5f){static const double UP[3]={1.13,1.11,1.03};for(k=0;k<3;k++)c[i*3+k]=m->noir?1.1:UP[k];for(j=0;j<m->nL;j++){const float*g_=m->LT+j*9;if(g_[0]>m->insX&&fabsf(g_[3]-4.4f)<.001f&&fabsf(p[0]-g_[0])<.2f&&fabsf(p[1]-g_[1])<.2f)for(k=0;k<3;k++)c[i*3+k]=2;}}ws[0]=ws[1]=ws[2]=1;}
				else{Toon(t,tb);if(m->insW)Wash(p,ws);else ws[0]=ws[1]=ws[2]=1;for(k=0;k<3;k++)c[i*3+k]=amb[k]+t[k];}
				bd[i]=bad[q->lx+i];any|=bd[i];all&=bd[i];(void)ws;}
			if(any&&!all)for(r=0;r<6&&any;r++){u8*b2=malloc(w*h);memcpy(b2,bd,w*h);any=0;for(j=0;j<h;j++)for(i=0;i<w;i++){double a[3]={0,0,0};int cn=0;if(!bd[j*w+i])continue;
#define NB(I,J) if((I)>=0&&(J)>=0&&(I)<w&&(J)<h&&!bd[(J)*w+(I)]){for(k=0;k<3;k++)a[k]+=c[((J)*w+(I))*3+k];cn++;}
				NB(i-1,j)NB(i+1,j)NB(i,j-1)NB(i,j+1)if(cn){for(k=0;k<3;k++)c[(j*w+i)*3+k]=a[k]/cn;b2[j*w+i]=0;}else any=1;}memcpy(bd,b2,w*h);free(b2);}
			for(pi=0;pi<np;pi++){g=&pg[pi];for(j=0;j<g->n;j++)if(g->h[j][1]>=h&&g->h[j][1]<=h*1.6+2&&g->h[j][2]+w<=128)break;if(j<g->n){x=g->h[j][2];y=g->h[j][0];g->h[j][2]+=w;break;}if(g->y+h<=128&&g->n<128){x=0;y=g->y;g->h[g->n][0]=y;g->h[g->n][1]=h;g->h[g->n][2]=w;g->n++;g->y+=h;break;}}
			if(pi==np){pg=realloc(pg,sizeof(pg_t)*(np+1));g=&pg[np++];memset(g,0,sizeof*g);g->px=calloc(128*128*3,4);g->y=h;g->n=1;g->h[0][1]=h;g->h[0][2]=w;x=y=0;}g=&pg[pi];
			for(j=0;j<h;j++)for(i=0;i<w;i++){double e[3],ws[3]={1,1,1};const float*p=P+(j*w+i)*6;if(m->insW&&p[0]<=m->insX){Wash(p,ws);if(m->noir)ws[0]=ws[1]=ws[2]=(ws[0]+ws[1]+ws[2])/3;}for(k=0;k<3;k++){double a=c[(j*w+i)*3+k]-amb[k];e[k]=(amb[k]*(.35+.65*sh)+(a>0?a:0))*ws[k];}if(!m->noir){for(k=0;k<3;k++)e[k]*=tm[k];Grade(e);for(k=0;k<3;k++)e[k]=cl(e[k]/tm[k],0,2);}for(k=0;k<3;k++)g->px[((y+j)*128+x+i)*3+k]=e[k];}
			v=malloc(sizeof(dv_t)*q->nt*3);ix=malloc(4*q->nt*3);{int nv=0,id[3];for(i=q->t0;i<q->t0+q->nt;i++){const float*t=T+od[i].i*15;for(j=0;j<3;j++){dv_t a;VSet(&a,S,t+j*5,dn);a.t[0]=t[j*5+3];a.t[1]=t[j*5+4];a.l[0]=(x+1+(t[j*5+q->u]-q->a0[0])/q->ls)/128;a.l[1]=(y+1+(t[j*5+q->v]-q->a0[1])/q->ls)/128;for(k=nv-1;k>=0&&k>nv-9;k--)if(!memcmp(&v[k],&a,sizeof a))break;if(k<0||k<=nv-9){v[nv]=a;k=nv++;}id[j]=k;}
				if(Facing(t,t+5,t+10,dn)>0){ix[ni++]=id[0];ix[ni++]=id[1];ix[ni++]=id[2];}else{ix[ni++]=id[0];ix[ni++]=id[2];ix[ni++]=id[1];}}
				if(mats[mi]<0)mats[mi]=Shader(&b,m->mat[mi],0,1);rc[0]=x;rc[1]=y;rc[2]=w;rc[3]=h;Emit(&b,mats[mi],1,v,nv,ix,ni,pi,rc,dn,AT(int,fc)[q->f]);}free(v);free(ix);free(c);free(bd);}
		for(i=0;i<np;i++){u8*px=Put(&b.pg,NULL,128*128*3);for(j=0;j<128*128*3;j++)px[j]=(u8)(cl(pg[i].px[j],0,2)*127.5);free(pg[i].px);}free(pg);free(lit);free(bad);free(bk.d);free(pt.d);free(od);}
	// ---- things standing about: coloured triangles, lit at the corners
	if(m->nSoup){int n=m->nSoup,s=0,ps=Shader(&b,"textures/a/props",0,1);ki_t*od=malloc(sizeof(ki_t)*n);float*P=malloc(n*3*24),*li=malloc(n*36);double up[3]={0,0,1};for(i=0;i<n;i++){const float*q=m->soup+i*16;od[i].i=i;od[i].k=m->spp&&m->spp[i]?100000000+m->spp[i]:(int)((q[1]+q[4]+q[7])/18)*1000+(int)((q[0]+q[3]+q[6])/18);for(j=0;j<3;j++)for(k=0;k<3;k++){P[(i*3+j)*6+k]=q[j*3+k]+q[9+k]*.03f;P[(i*3+j)*6+3+k]=q[9+k];}}Light(&L,n*3,P,m->nL,m->LT,m->amb,0,li,NULL);qsort(od,n,sizeof*od,KiC);
		while(s<n){int e=s,nv=0,ni=0,cell=od[s].k>100000000?40000+od[s].k-100000000:0;dv_t v[990];int ix[990];while(e<n&&od[e].k==od[s].k&&e-s<330)e++;for(;s<e;s++){const float*q=m->soup+od[s].i*16;double nn[3]={q[9],q[10],q[11]};int id[3];
			for(j=0;j<3;j++){dv_t a;double c[3],t[3];VSet(&a,S,q+j*3,nn);if(q[15]>0){for(k=0;k<3;k++)a.c[k]=(u8)cl(q[12+k],0,255);}else{const float*l=li+(od[s].i*3+j)*3;double z=.8+.2*q[11];for(k=0;k<3;k++)t[k]=l[k]-amb[k]>0?l[k]-amb[k]:0;Toon(t,1.32);for(k=0;k<3;k++)t[k]=cl(amb[k]*z+t[k],0,1.7);
				if(m->noir){double f[3]={q[12]/255,q[13]/255,q[14]/255},y=f[0]*.3+f[1]*.59+f[2]*.11,g=cl(y*1.32-.05,0,1)*255,r=cl(4*f[0]-6*f[1]-1.5*f[2]-.6,0,1);static const double R[3]={1.1,.7,.7};for(k=0;k<3;k++)a.c[k]=(u8)cl((q[12+k]*R[k]*r+g*(1-r))*t[k],0,255);}
				else{double y=q[12]*.3+q[13]*.59+q[14]*.11;for(k=0;k<3;k++)c[k]=(q[12+k]*.82+y*.18)*t[k]*.74/255;Grade(c);for(k=0;k<3;k++)a.c[k]=(u8)cl(c[k]*255,0,255);}}
				for(k=nv-1;k>=0&&k>nv-7;k--)if(!memcmp(&v[k],&a,sizeof a))break;if(k<0||k<=nv-7){v[nv]=a;k=nv++;}id[j]=k;}
			if(Facing(q,q+3,q+6,nn)>0){ix[ni++]=id[0];ix[ni++]=id[1];ix[ni++]=id[2];}else{ix[ni++]=id[0];ix[ni++]=id[2];ix[ni++]=id[1];}}Emit(&b,ps,3,v,nv,ix,ni,-3,NULL,up,cell);}free(od);free(P);free(li);}
	// ---- sky, the limits of the world, blocks, the tree
	{const float*T=AT(float,tr);double zn=1e9,zx=-1e9,lo[3]={-4,-4,0},hi[3]={N+4,N+4,0},W0[3],W1[3];int ss_,cl_,a,*si,*bi,ns,nb;for(i=0;i<nTri*3;i++){if(T[i*5+2]<zn)zn=T[i*5+2];if(T[i*5+2]>zx)zx=T[i*5+2];}lo[2]=zn-3<-9?zn-3:-9;hi[2]=zx+6>14?zx+6:14;if(m->insW)hi[0]=m->insW;ss_=Shader(&b,m->sky,20,1);
		for(a=0;a<3;a++)for(k=0;k<2;k++){int u=a?0:1,w=a==2?1:2,ix[6]={0,1,2,0,2,3};float q[4][3];double n[3]={0,0,0};dv_t v[4];for(i=0;i<4;i++){q[i][a]=k?hi[a]:lo[a];q[i][u]=i==1||i==2?hi[u]:lo[u];q[i][w]=i>1?hi[w]:lo[w];}n[a]=k?-1:1;if(Facing(q[0],q[1],q[2],n)<=0){ix[1]=2;ix[2]=1;ix[4]=3;ix[5]=2;}for(i=0;i<4;i++)VSet(&v[i],S,q[i],n);Emit(&b,ss_,1,v,4,ix,6,-1,NULL,n,0);}
		cl_=Shader(&b,"textures/a/clip",0,1);
#define FB(A,Z) {double t_[2]={(A)[1],(Z)[1]};mn[0]=(A)[0]*S;mn[1]=-t_[1]*S;mn[2]=(A)[2]*S;mx[0]=(Z)[0]*S;mx[1]=-t_[0]*S;mx[2]=(Z)[2]*S;}
		for(i=0;i<nB;i++){double A[3],Z[3],mn[3],mx[3];float ex[128];int ne=0;const float*P=m->BP+m->B0[i]*4;if(!keep[i])continue;for(k=0;k<3;k++){A[k]=bb[i*6+k];Z[k]=bb[i*6+3+k];}FB(A,Z)for(j=0;j<m->B0[i+1]-m->B0[i]&&ne<32;j++){const float*p=P+j*4;if(fabsf(p[0])<.9999f&&fabsf(p[1])<.9999f&&fabsf(p[2])<.9999f){ex[ne*4]=p[0];ex[ne*4+1]=-p[1];ex[ne*4+2]=p[2];ex[ne*4+3]=p[3]*S;ne++;}}Brush(&b,mn,mx,ex,ne,m->bbp&&m->bbp[i]?Shader(&b,"textures/a/clip",m->bbp[i]<<20,1):cl_);}
		for(i=0;i<m->nCb;i++){const float*q=m->cb+i*6;double A[3]={q[0],q[1],q[4]-.02},Z[3]={q[2],q[3],q[5]},mn[3],mx[3];FB(A,Z)Brush(&b,mn,mx,NULL,0,m->cbp&&m->cbp[i]?Shader(&b,"textures/a/clip",m->cbp[i]<<20,1):cl_);} /* the flags tell a shot which piece it met */
		for(a=0;a<3;a++)for(j=0;j<2;j++){double A[3],Z[3],mn[3],mx[3];for(k=0;k<3;k++){A[k]=lo[k]-1;Z[k]=hi[k]+1;}if(!j)Z[a]=lo[a];else A[a]=hi[a];FB(A,Z)Brush(&b,mn,mx,NULL,0,ss_);}
		{double A[3],Z[3],mn[3],mx[3];for(k=0;k<3;k++){A[k]=lo[k]-1;Z[k]=hi[k]+1;}FB(A,Z)for(k=0;k<3;k++){W0[k]=mn[k];W1[k]=mx[k];}}
		ns=b.sb.n/sizeof(bx_t);nb=b.bb.n/sizeof(bx_t);si=malloc(4*(ns+1));bi=malloc(4*(nb+1));for(i=0;i<ns;i++)si[i]=i;for(i=0;i<nb;i++)bi[i]=i;Tree(&b,W0,W1,si,ns,bi,nb);free(si);free(bi);
		// ---- the light things move through, and the file
		{static const double gs[3]={64,64,96};double gm[3];int gn[3],x,y,z,off=8+17*8;buf_t gr={0},f={0},md={0};buf_t*LU[17]={0};float mf[6];int mi_[4]={0,ns,0,nb};float*P,*li;for(k=0;k<3;k++){gm[k]=ceil(W0[k]/gs[k])*gs[k];gn[k]=(int)((floor(W1[k]/gs[k])*gs[k]-gm[k])/gs[k]+.5)+1;mf[k]=W0[k];mf[3+k]=W1[k];}
			P=calloc(gn[0]*gn[1]*gn[2],24);li=malloc(gn[0]*gn[1]*gn[2]*12);i=0;for(z=0;z<gn[2];z++)for(y=0;y<gn[1];y++)for(x=0;x<gn[0];x++,i++){P[i*6]=(gm[0]+x*64)/S;P[i*6+1]=-(gm[1]+y*64)/S;P[i*6+2]=(gm[2]+z*96)/S;}Light(&L,i,P,m->nL,m->LT,m->amb,0,li,NULL);for(j=0;j<i;j++){u8 g[8];for(k=0;k<3;k++){double q=li[j*3+k]+amb[k]*.5;g[k]=(u8)cl(q*150,30,200);g[3+k]=(u8)cl(q*120,30,220);}g[6]=40;g[7]=64;Put(&gr,g,8);}free(P);free(li);
			Put(&md,mf,24);Put(&md,mi_,16);{buf_t en={0};Put(&en,m->ents,(int)strlen(m->ents)+1);LU[0]=&en;LU[1]=&b.sh;LU[2]=&b.pl;LU[3]=&b.nd;LU[4]=&b.lf;LU[5]=&b.lsf;LU[6]=&b.lbr;LU[7]=&md;LU[8]=&b.br;LU[9]=&b.bs;LU[10]=&b.dv;LU[11]=&b.di;LU[13]=&b.sf;LU[14]=&b.pg;LU[15]=&gr;Put(&f,"IBSP",4);i=46;Put(&f,&i,4);for(i=0;i<17;i++){int n=LU[i]?LU[i]->n:0;Put(&f,&off,4);Put(&f,&n,4);off+=(n+3)&~3;}for(i=0;i<17;i++)if(LU[i]&&LU[i]->n){Put(&f,LU[i]->d,LU[i]->n);if(LU[i]->n&3)Put(&f,NULL,4-(LU[i]->n&3));free(LU[i]->d);}}o->bsp=f.d;o->bspLen=f.n;}}
	LitFree(&L);free(bb);free(keep);free(mats);free(b.sb.d);free(b.bb.d);free(b.hash);free(tr.d);free(tf.d);free(fs.d);free(fn.d);free(fm.d);free(fc.d);free(lb.d);free(lp.d);free(l0.d);NavMake(m,o);return 1;}
