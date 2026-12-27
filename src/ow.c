// The open world's ground and walls, for both sides. GPL v2 or later.
#include "arb.h"
#include "arb_ow.h"
#include "vx.h"
ow_t OW;
void SlabV(trace_t*t,const float*lo,const float*hi,const float*a,const float*mn,const float*mx,const float*b);
void OwLink(int i){owprop_t*p=&OW.p[i];int c=OWI(p->x,p->y);p->next=OW.cellp[c];OW.cellp[c]=i;}
void OwUnlink(int i){int*q=&OW.cellp[OWI(OW.p[i].x,OW.p[i].y)];while(*q>=0&&*q!=i)q=&OW.p[*q].next;if(*q==i)*q=OW.p[i].next;}
void OwLoad(const char*map,int(*open)(const char*,fileHandle_t*,fsMode_t),void(*rd)(void*,int,fileHandle_t),void(*cl)(fileHandle_t)){fileHandle_t f=0;int h[8],i,N=OWN*OWN;OW.on=0;if(Q_strncmp(map,"a_ow_",5))return;if(open(va("maps/%s.owd",map),&f,FS_READ)<=0||!f)return;rd(h,32,f);if(h[1]!=OWN||h[2]>4000||h[3]>4600||h[5]>400||h[6]>80){cl(f);return;}
	OW.ntd=h[2];OW.ntex=h[3];OW.nprop=MIN(h[4],OWPROPS-200);OW.ndoor=h[5];OW.ngeo=h[6];rd(OW.g,N*2,f);rd(OW.ct,N,f);rd(OW.cm,N,f);rd(OW.blk,N,f);rd(OW.rfh,N,f);rd(OW.whm,N*2,f);rd(OW.off,N,f);rd(OW.vh,(OWN+1)*(OWN+1)*2,f);rd(OW.wet,N,f);rd(OW.cave,N,f);rd(OW.rg,sizeof OW.rg,f);
	rd(OW.ctt,64,f);rd(OW.ext,16,f);rd(OW.td,OW.ntd*10,f);rd(OW.tex,OW.ntex*16,f);for(i=0;i<N;i++)OW.cellp[i]=-1;
	for(i=0;i<h[4];i++){float q[8];rd(q,32,f);if(i>=OW.nprop)continue;OW.p[i].m=(int)q[0];OW.p[i].x=q[1];OW.p[i].y=q[2];OW.p[i].z=q[3];OW.p[i].yaw=q[4];OW.p[i].h=q[5];OW.p[i].pr=q[6];OW.p[i].nb=q[7]>0;if(OW.p[i].x<1||OW.p[i].y<1||OW.p[i].x>OWN-1||OW.p[i].y>OWN-1){OW.p[i].x=OW.p[i].y=1;}OwLink(i);}
	rd(OW.door,OW.ndoor*16,f);rd(OW.geo,OW.ngeo*40,f);cl(f);OW.k=map[5]-'0';OW.on=1;}
float OwZ(float x,float y){int cx=(int)x,cy=(int)y,o;float u,v,a,b,c,d,z;if(cx<0)cx=0;if(cy<0)cy=0;if(cx>OWN-1)cx=OWN-1;if(cy>OWN-1)cy=OWN-1;u=x-cx;v=y-cy;o=cy*(OWN+1)+cx;a=OW.vh[o];b=OW.vh[o+1];c=OW.vh[o+OWN+1];d=OW.vh[o+OWN+2];z=(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v;if(!OW.g[cy*OWN+cx])z+=OW.off[cy*OWN+cx];return z*.01f;}
float OwGnd(float X,float Y){float x=X/64,y=-Y/64;if(x<1||y<1||x>=OWN-1||y>=OWN-1)return-400;if(OW.g[OWI(x,y)])return-400;return OwZ(x,y)*64;}
static int bz(const float*a,const float*b,const float*mn,const float*mx,float lo,float hi){return MIN(a[2],b[2])+mn[2]-1<hi&&MAX(a[2],b[2])+mx[2]+1>lo;}
void OwTrace(trace_t*t,const float*a,const float*mn,const float*mx,const float*b){float lo[2],hi[2],p[3],q[3],d[3];int k,x,y,x0,x1,st=1,i;float f0=t->fraction;for(k=0;k<3;k++)d[k]=b[k]-a[k];for(k=0;k<2;k++){lo[k]=MIN(a[k],b[k])+mn[k]-1;hi[k]=MAX(a[k],b[k])+mx[k]+1;}
	x0=(int)floor((lo[0]-28)/64);x1=(int)floor((hi[0]+28)/64);if(x0<0)x0=0;if(x1>OWN-1)x1=OWN-1;if(x0>x1)return;if(d[0]<0){int z=x0;x0=x1;x1=z;st=-1;}
	for(x=x0;;x+=st){float u0=0,u1=1,ya,yb;int y0,y1;if(fabs(d[0])>1e-3f){float A=(x*64-28-mx[0]-1-a[0])/d[0],B=(x*64+92-mn[0]+1-a[0])/d[0];if(A>B){float z=A;A=B;B=z;}u0=MAX(0,A);u1=MIN(1,B);}if(u0>t->fraction+.01f){if(st>0?x>=x1:x<=x1)break;if(u0>t->fraction+.2f)break;continue;}
		if(u0<=u1){u1=MIN(u1,t->fraction+.02f);ya=a[1]+d[1]*u0;yb=a[1]+d[1]*u1;if(ya>yb){float z=ya;ya=yb;yb=z;}y0=(int)floor(-(yb+mx[1]+29)/64);y1=(int)floor(-(ya+mn[1]-29)/64);if(y0<0)y0=0;if(y1>OWN-1)y1=OWN-1;
			for(y=y0;y<=y1;y++){int c=y*OWN+x;p[0]=x*64;p[1]=-(y+1)*64;q[0]=p[0]+64;q[1]=p[1]+64;
				if(OW.g[c]){p[2]=-400;q[2]=OW.whm[c]*.64f;if(mx[0]>2&&q[2]<OwZ(x+.5f,y+.5f)*64+90)q[2]+=60;if(bz(a,b,mn,mx,p[2],q[2]))SlabV(t,p,q,a,mn,mx,b);continue;}
				if(OW.cm[c]){p[2]=OW.cm[c]==2?OWDH*64:OW.rfh[c]*3.2f;q[2]=OW.whm[c]*.64f;if(q[2]<p[2]+4)q[2]=p[2]+4;if(bz(a,b,mn,mx,p[2],q[2]))SlabV(t,p,q,a,mn,mx,b);}
				for(i=OW.cellp[c];i>=0;i=OW.p[i].next){owprop_t*o=&OW.p[i];float r=MIN(.45f,o->pr)*54;if(o->nb||o->h<.12f)continue;p[2]=o->z*64-4;q[2]=o->z*64+MIN(4,o->h*1.05f)*64;if(!bz(a,b,mn,mx,p[2],q[2]))continue;p[0]=o->x*64-r;q[0]=o->x*64+r;p[1]=-o->y*64-r;q[1]=-o->y*64+r;SlabV(t,p,q,a,mn,mx,b);}}}
		if(x==x1)break;}
	if(t->fraction!=f0||t->allsolid)for(k=0;k<3;k++)t->endpos[k]=a[k]+t->fraction*d[k];}
