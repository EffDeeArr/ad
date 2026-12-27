#include <math.h>
// toon raster: n·l is interpolated per pixel and stepped, like the engine's ramp texture
void cel(int W,int H,float*zb,unsigned char*fb,int nt,const int*T,const float*P,const float*UV,const float*ND,const unsigned char*tx,int tw,int th,const float*col,int side){
 for(int i=0;i<nt;i++){const float*a=P+3*T[3*i],*b=P+3*T[3*i+1],*c=P+3*T[3*i+2];float ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(ar==0)continue;if(side&&ar*side<0)continue;
 int x0=fmaxf(0,floorf(fminf(a[0],fminf(b[0],c[0])))),x1=fminf(W-1,ceilf(fmaxf(a[0],fmaxf(b[0],c[0])))),y0=fmaxf(0,floorf(fminf(a[1],fminf(b[1],c[1])))),y1=fminf(H-1,ceilf(fmaxf(a[1],fmaxf(b[1],c[1]))));
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f,w0=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar,w1=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;float z=w0*a[2]+w1*b[2]+w2*c[2];int q=y*W+x;if(z>=zb[q])continue;
  float r=1,g=1,bl=1,s=1;if(tx){const float*ua=UV+2*T[3*i],*ub=UV+2*T[3*i+1],*uc=UV+2*T[3*i+2];float u=w0*ua[0]+w1*ub[0]+w2*uc[0],v=w0*ua[1]+w1*ub[1]+w2*uc[1];int X=(int)(u*tw)%tw,Y=(int)(v*th)%th;if(X<0)X+=tw;if(Y<0)Y+=th;const unsigned char*p=tx+3*(Y*tw+X);r=p[0]/255.f;g=p[1]/255.f;bl=p[2]/255.f;
   float n=w0*ND[T[3*i]]+w1*ND[T[3*i+1]]+w2*ND[T[3*i+2]];s=(n-.02f)*30;s=s<0?0:s>1?1:s;r*=.60f+.40f*s;g*=.55f+.45f*s;bl*=.70f+.30f*s;}
  zb[q]=z;fb[3*q]=fminf(255,r*col[0]*255);fb[3*q+1]=fminf(255,g*col[1]*255);fb[3*q+2]=fminf(255,bl*col[2]*255);}}}
