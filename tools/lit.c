// light tracing for the map converter: luxels/verts lit by lamps, shadowed by the floor's own blocks
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float mn[3],mx[3];int p0,np;}BR;static BR*B;static int nB;static const float*PL;static int*cell,*cn;static int GN;static float GO[2];static int*st,stn;
void setup(int n,const float*bb,const int*b0,const float*bp,int gn){free(B);free(cell);free(cn);free(st);nB=n;PL=bp;GN=gn;B=malloc(sizeof(BR)*n);st=calloc(n,4);stn=0;cn=calloc(gn*gn+1,4);
 for(int i=0;i<n;i++){for(int k=0;k<3;k++){B[i].mn[k]=bb[i*6+k];B[i].mx[k]=bb[i*6+3+k];}B[i].p0=b0[i];B[i].np=b0[i+1]-b0[i];}
#define CL(v) ((v)<0?0:(v)>=gn?gn-1:(int)(v))
 for(int pass=0;pass<2;pass++){if(pass){int s=0;for(int i=0;i<=gn*gn;i++){int c=cn[i];cn[i]=s;s+=c;}cell=malloc(4*(s+1));}
  int*w=pass?malloc(4*(gn*gn+1)):0;if(pass)memcpy(w,cn,4*(gn*gn+1));
  for(int i=0;i<n;i++)for(int y=CL(B[i].mn[1]);y<=CL(B[i].mx[1]);y++)for(int x=CL(B[i].mn[0]);x<=CL(B[i].mx[0]);x++){if(!pass)cn[y*gn+x]++;else cell[w[y*gn+x]++]=i;}free(w);}}
static int seg(const BR*b,const float*o,const float*d){float t0=0.001f,t1=0.999f;const float*p=PL+b->p0*4;for(int i=0;i<b->np;i++,p+=4){float a=p[0]*o[0]+p[1]*o[1]+p[2]*o[2]-p[3],c=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];if(fabsf(c)<1e-9f){if(a>0)return 0;}else{float t=-a/c;if(c<0){if(t>t0)t0=t;}else if(t<t1)t1=t;}if(t0>=t1)return 0;}return 1;}
static int solid(const float*o){int gn=GN,c=CL(o[1])*gn+CL(o[0]);for(int k=cn[c];k<cn[c+1];k++){const BR*b=&B[cell[k]];const float*p=PL+b->p0*4;int in=1;for(int i=0;i<b->np;i++,p+=4)if(p[0]*o[0]+p[1]*o[1]+p[2]*o[2]-p[3]>-0.001f){in=0;break;}if(in)return 1;}return 0;}
static int sunR;   // the tall walls that close the map off don't block the sun
// a lamp or brazier never shadows its own light
static int own(const BR*b,const float*e){if(b->mx[0]-b->mn[0]>1.5f||b->mx[1]-b->mn[1]>1.5f)return 0;for(int k=0;k<3;k++)if(e[k]<b->mn[k]-(k==2?.35f:.02f)||e[k]>b->mx[k]+(k==2?.35f:.02f))return 0;return 1;}
static int vis(const float*o,const float*e){float d[3]={e[0]-o[0],e[1]-o[1],e[2]-o[2]};int gn=GN;stn++;float L=hypotf(d[0],d[1]);int n=(int)(L*3)+1;int last=-1;for(int s=0;s<=n;s++){float t=(float)s/n;int c=CL(o[1]+d[1]*t)*gn+CL(o[0]+d[0]*t);if(c==last)continue;last=c;for(int k=cn[c];k<cn[c+1];k++){int b=cell[k];if(st[b]==stn)continue;st[b]=stn;if(sunR&&B[b].mx[2]>20)continue;if(seg(&B[b],o,d)&&!own(&B[b],e))return 0;}}return 1;}
// lights: x y z r cr cg cb k sun ; pts: x y z nx ny nz ; out rgb (0..), returns
void light(int n,const float*P,int nl,const float*Lg,const float*amb,int shadow,float*out,unsigned char*bad){for(int i=0;i<n;i++){const float*p=P+i*6;float c[3]={amb[0],amb[1],amb[2]};int hasn=p[3]*p[3]+p[4]*p[4]+p[5]*p[5]>.1f;
  if(bad)bad[i]=solid(p);if(!(bad&&bad[i]))for(int l=0;l<nl;l++){const float*q=Lg+l*9;float e[3]={q[0]-p[0],q[1]-p[1],q[2]-p[2]},d=sqrtf(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]);if(d>=q[3])continue;float nd=hasn?(e[0]*p[3]+e[1]*p[4]+e[2]*p[5])/(d+1e-6f):.6f;if(nd<=.02f)continue;float f=1-d/q[3];f=q[8]>0?nd:f*f*(.3f+.7f*nd);f*=q[7];if(f<.004f)continue;float t[3]={q[0],q[1],q[2]};if(q[8]>0){float s=80/d;for(int k=0;k<3;k++)t[k]=p[k]+e[k]*s;}
   sunR=q[8]>0;if(shadow&&!vis(p,t))continue;for(int k=0;k<3;k++)c[k]+=q[4+k]*f;}for(int k=0;k<3;k++)out[i*3+k]=c[k];}}
