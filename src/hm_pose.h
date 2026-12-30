// People: poses built live. Mocap legs, a spine that aims, hands placed on the weapon, all out as skinning matrices. Pure maths, shared by cgame and the menus. GPL v2 or later.
#ifndef HM_POSE_H
#define HM_POSE_H
enum{HJ_PELVIS,HJ_SPINE,HJ_CHEST,HJ_NECK,HJ_HEAD,HJ_CLAVL,HJ_UARML,HJ_LARML,HJ_HANDL,HJ_FINAL,HJ_FINBL,HJ_IDXAL,HJ_IDXBL,HJ_THMAL,HJ_THMBL,HJ_CLAVR,HJ_UARMR,HJ_LARMR,HJ_HANDR,HJ_FINAR,HJ_FINBR,HJ_IDXAR,HJ_IDXBR,HJ_THMAR,HJ_THMBR,HJ_ULEGL,HJ_LLEGL,HJ_FOOTL,HJ_TOEL,HJ_ULEGR,HJ_LLEGR,HJ_FOOTR,HJ_TOER,HJ_N};
enum{HH_NONE,HH_PISTOL,HH_LONG,HH_SMG,HH_POLE,HH_SWORD,HH_DAGGERS,HH_ZOMBIE,HH_CARRY,HH_HANG,HH_DART,HH_FLAIL};
typedef struct{int fem,hold,stl/*swing style*/;float phase,walk,run/*0..1 weights*/,move/*degrees, left +*/,pitch,recoil,swing/*0..1, <0 none*/,crouch,air,time,sit,ready,reload,fg/*where the other hand goes, along the gun*/,gsc;float fl[5][2];float tg[3];/*where the end of a flail's handle should be; all 0: at rest*/}hmin_t;
typedef struct{float m[HJ_N][3][3],p[HJ_N][3];float gun[3][3],gp[3],gun2[3][3],gp2[3];float mats[HJ_N*12];}hmout_t;
#define HM_NF 16
typedef struct{float per,sp,h[HM_NF],q[HM_NF][HJ_N][4];}hmclip_t;
static struct{int nj,nc,nf;int par[HJ_N];struct{float n[HJ_N][3],e[HJ_N][3];}b[2];hmclip_t c[3];int ok;}HM;
static int HmLoad(const char*d,int len){int need=12+4*HJ_N+2*24*HJ_N+3*(int)sizeof(hmclip_t);HM.ok=0;if(len<need)return 0;memcpy(&HM,d,need);HM.ok=HM.nj==HJ_N;return HM.ok;}
#define V3(a,x,y,z) ((a)[0]=(x),(a)[1]=(y),(a)[2]=(z))
static float hdot(const float*a,const float*b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static void hcross(const float*a,const float*b,float*c){float x=a[1]*b[2]-a[2]*b[1],y=a[2]*b[0]-a[0]*b[2],z=a[0]*b[1]-a[1]*b[0];V3(c,x,y,z);}
static float hnorm(float*a){float l=sqrt(hdot(a,a));if(l>1e-6f){a[0]/=l;a[1]/=l;a[2]/=l;}return l;}
static void hmul(float a[3][3],float b[3][3],float o[3][3]){float r[3][3];int i,j;for(i=0;i<3;i++)for(j=0;j<3;j++)r[i][j]=a[i][0]*b[0][j]+a[i][1]*b[1][j]+a[i][2]*b[2][j];memcpy(o,r,sizeof r);}
static void hmulT(float a[3][3],float b[3][3],float o[3][3]){float r[3][3];int i,j;for(i=0;i<3;i++)for(j=0;j<3;j++)r[i][j]=a[i][0]*b[j][0]+a[i][1]*b[j][1]+a[i][2]*b[j][2];memcpy(o,r,sizeof r);}// a b^T
static void hTmul(float a[3][3],float b[3][3],float o[3][3]){float r[3][3];int i,j;for(i=0;i<3;i++)for(j=0;j<3;j++)r[i][j]=a[0][i]*b[0][j]+a[1][i]*b[1][j]+a[2][i]*b[2][j];memcpy(o,r,sizeof r);}// a^T b
static void happly(float m[3][3],const float*v,float*o){float x=hdot(m[0],v),y=hdot(m[1],v),z=hdot(m[2],v);V3(o,x,y,z);}
static void haxis(const float*ax,float a,float m[3][3]){float u[3],c=cos(a),s=sin(a),k=1-c;u[0]=ax[0];u[1]=ax[1];u[2]=ax[2];hnorm(u);m[0][0]=c+u[0]*u[0]*k;m[0][1]=u[0]*u[1]*k-u[2]*s;m[0][2]=u[0]*u[2]*k+u[1]*s;m[1][0]=u[0]*u[1]*k+u[2]*s;m[1][1]=c+u[1]*u[1]*k;m[1][2]=u[1]*u[2]*k-u[0]*s;m[2][0]=u[0]*u[2]*k-u[1]*s;m[2][1]=u[1]*u[2]*k+u[0]*s;m[2][2]=c+u[2]*u[2]*k;}
static void hrot(int ax,float deg,float m[3][3]){float u[3]={0,0,0};u[ax]=1;haxis(u,deg*.0174533f,m);}
static void hq2m(const float*q,float m[3][3]){float x=q[0],y=q[1],z=q[2],w=q[3];m[0][0]=1-2*(y*y+z*z);m[0][1]=2*(x*y-z*w);m[0][2]=2*(x*z+y*w);m[1][0]=2*(x*y+z*w);m[1][1]=1-2*(x*x+z*z);m[1][2]=2*(y*z-x*w);m[2][0]=2*(x*z-y*w);m[2][1]=2*(y*z+x*w);m[2][2]=1-2*(x*x+y*y);}
static void hm2q(float m[3][3],float*q){float t=1+m[0][0]+m[1][1]+m[2][2];if(t>.01f){float w=sqrt(t)*.5f;q[3]=w;q[0]=(m[2][1]-m[1][2])/(4*w);q[1]=(m[0][2]-m[2][0])/(4*w);q[2]=(m[1][0]-m[0][1])/(4*w);}else{int i=m[1][1]>m[0][0]?1:0,j,k;float s;if(m[2][2]>m[i][i])i=2;j=(i+1)%3;k=(i+2)%3;s=sqrt(1+m[i][i]-m[j][j]-m[k][k])*.5f;if(s<1e-4f)s=1e-4f;q[i]=s;q[j]=(m[j][i]+m[i][j])/(4*s);q[k]=(m[k][i]+m[i][k])/(4*s);q[3]=(m[k][j]-m[j][k])/(4*s);}}
static void hlerp(float a[3][3],float b[3][3],float t,float o[3][3]){float p[4],q[4],r[4],l=0;int i;if(t<=0){if(o!=a)memcpy(o,a,36);return;}if(t>=1){if(o!=b)memcpy(o,b,36);return;}hm2q(a,p);hm2q(b,q);if(p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3]<0)for(i=0;i<4;i++)q[i]=-q[i];for(i=0;i<4;i++){r[i]=p[i]*(1-t)+q[i]*t;l+=r[i]*r[i];}l=1/sqrt(l);for(i=0;i<4;i++)r[i]*=l;hq2m(r,o);}
// columns a, b (made square to a), a x b
static void hframe(const float*a,const float*b,float o[3][3]){float x[3],y[3],z[3];int i;for(i=0;i<3;i++)x[i]=a[i];hnorm(x);for(i=0;i<3;i++)y[i]=b[i]-x[i]*hdot(x,b);if(hnorm(y)<1e-4f){V3(y,-x[1],x[0],.01f);hnorm(y);}hcross(x,y,z);for(i=0;i<3;i++){o[i][0]=x[i];o[i][1]=y[i];o[i][2]=z[i];}}
static void hsub(const float*a,const float*b,float*o){V3(o,a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
static void HmFK(hmout_t*o,int f,int j){float d[3],r[3];int p=HM.par[j];hsub(HM.b[f].n[j],HM.b[f].n[p],d);happly(o->m[p],d,r);V3(o->p[j],o->p[p][0]+r[0],o->p[p][1]+r[1],o->p[p][2]+r[2]);}
// two bones to a target; pole says which way the middle joint points
static void HmIK(hmout_t*o,int f,int a,const float*tg,const float*pole,const float*nb){int b=a+1,c=a+2,i;float ub[3],fb[3],A,B,d[3],D,e[3],x,h,pp[3],n[3],F[3][3],G[3][3],S[3],T[3],nbn[3];hsub(HM.b[f].n[b],HM.b[f].n[a],ub);hsub(HM.b[f].n[c],HM.b[f].n[b],fb);A=sqrt(hdot(ub,ub));B=sqrt(hdot(fb,fb));V3(S,o->p[a][0],o->p[a][1],o->p[a][2]);hsub(tg,S,d);D=hnorm(d);if(D>(A+B)*.995f)D=(A+B)*.995f;if(D<fabs(A-B)*1.05f+.5f)D=fabs(A-B)*1.05f+.5f;for(i=0;i<3;i++)T[i]=S[i]+d[i]*D;x=(A*A-B*B+D*D)/(2*D);h=A*A-x*x;h=h>0?sqrt(h):0;for(i=0;i<3;i++)pp[i]=pole[i]-d[i]*hdot(pole,d);hnorm(pp);for(i=0;i<3;i++)e[i]=S[i]+d[i]*x+pp[i]*h;
	hcross(d,pp,n);hnorm(n);V3(nbn,nb[0],nb[1],nb[2]);{float u[3];hsub(e,S,u);hframe(u,n,F);hframe(ub,nbn,G);hmulT(F,G,o->m[a]);hsub(T,e,u);hframe(u,n,F);hframe(fb,nbn,G);hmulT(F,G,o->m[b]);}V3(o->p[b],e[0],e[1],e[2]);V3(o->p[c],T[0],T[1],T[2]);}
static void HmHand(int f,int s,float hb[3][3],float*palm,float*grip){int k=s?10:0,i;float x[3],t[3],n[3];const float*h=HM.b[f].n[HJ_HANDL+k];hsub(HM.b[f].e[HJ_HANDL+k],h,x);hsub(HM.b[f].e[HJ_THMBL+k],h,t);hframe(x,t,hb);for(i=0;i<3;i++)n[i]=hb[i][2]*(s?-1:1);V3(palm,n[0],n[1],n[2]);for(i=0;i<3;i++)grip[i]=x[i]*1.05f+n[i]*1.25f;}
// put a fist where the grip is: xd = knuckles, td = thumb side
static void HmFist(hmout_t*o,int f,int s,const float*at,const float*xd,const float*td,const float*pole,float curl){int k=s?10:0,i;float hb[3][3],palm[3],g[3],F[3][3],R[3][3],w[3],gg[3],nb[3]={0,0,0},ub[3],fb[3];HmHand(f,s,hb,palm,g);hframe(xd,td,F);hmulT(F,hb,R);happly(R,g,gg);hsub(at,gg,w);hsub(HM.b[f].n[HJ_LARML+k],HM.b[f].n[HJ_UARML+k],ub);hsub(HM.b[f].n[HJ_HANDL+k],HM.b[f].n[HJ_LARML+k],fb);
	// the elbow's hinge in the bind pose: the arm bends forward
	{float fw[3]={1,0,0};float e[3];hcross(ub,fw,nb);hcross(ub,fb,e);if(hnorm(e)>4)V3(nb,-e[0],-e[1],-e[2]);hnorm(nb);nb[0]*=1;}
	HmIK(o,f,HJ_UARML+k,w,pole,nb);memcpy(o->m[HJ_HANDL+k],R,36);
	{// half the wrist's turn goes into the forearm
		float L[3][3],a[3],q[4],tw,Q[3][3];hTmul(o->m[HJ_LARML+k],R,L);hm2q(L,q);V3(a,fb[0],fb[1],fb[2]);hnorm(a);tw=2*atan2(q[0]*a[0]+q[1]*a[1]+q[2]*a[2],q[3]);if(tw>3.14159f)tw-=6.28318f;if(tw<-3.14159f)tw+=6.28318f;haxis(a,tw*.5f,Q);hmul(o->m[HJ_LARML+k],Q,o->m[HJ_LARML+k]);}
	{float ax[3],r[3][3],hx[3];static const float C[6]={72,88,50,80,20,30};hsub(HM.b[f].e[HJ_HANDL+k],HM.b[f].n[HJ_HANDL+k],hx);hcross(hx,palm,ax);for(i=0;i<6;i++){int j=HJ_FINAL+k+i;haxis(ax,C[i]*curl*.0174533f,r);hmul(o->m[HM.par[j]],r,o->m[j]);HmFK(o,f,j);}}}
static float hsm(float x){x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
typedef struct{float t,p[3],d[3];}hkey_t;
static void HmKey(const hkey_t*K,int n,float t,float*p,float*d){int i,k;float u;for(i=0;i<n-2&&t>K[i+1].t;i++);u=hsm((t-K[i].t)/(K[i+1].t-K[i].t));for(k=0;k<3;k++){p[k]=K[i].p[k]+(K[i+1].p[k]-K[i].p[k])*u;d[k]=K[i].d[k]+(K[i+1].d[k]-K[i].d[k])*u;}hnorm(d);}
static void HmPose(const hmin_t*in,hmout_t*o){int f=in->fem?1:0,j,i,k;float loc[3][3],M[3][3],Q[3][3],aim[3][3],mv=in->move,ph,w=in->walk,r=in->run,back=0,br=sin(in->time*1.9f),hip=HM.b[f].n[0][2],leg=HM.b[f].n[HJ_ULEGL][2]-HM.b[f].n[HJ_FOOTL][2],lt=w+r>1?1:w+r,zb=in->hold==HH_ZOMBIE;
	if(mv>95||mv<-95){back=1;mv=mv>0?mv-180:mv+180;}ph=in->phase-floor(in->phase);if(back)ph=1-ph;ph*=HM_NF;i=(int)ph;ph-=i;i%=HM_NF;
	// bodies from the clips, as turns of the whole joint
	for(j=0;j<HJ_N;j++){float q[2][3][3];int c;for(c=0;c<2;c++){hmclip_t*C=&HM.c[c?0:zb?2:1];float a[4],l=0,s;const float*x=C->q[i][j],*y=C->q[(i+1)%HM_NF][j];s=x[0]*y[0]+x[1]*y[1]+x[2]*y[2]+x[3]*y[3]<0?-1:1;for(k=0;k<4;k++){a[k]=x[k]*(1-ph)+s*y[k]*ph;l+=a[k]*a[k];}l=1/sqrt(l);for(k=0;k<4;k++)a[k]*=l;hq2m(a,q[c]);}hlerp(q[0],q[1],w+r>0?r/(w+r):0,o->m[j]);}
	{// standing: feet apart, knees soft
		static const float I3[3][3]={{1,0,0},{0,1,0},{0,0,1}};float idle[3][3];for(j=0;j<HJ_N;j++){memcpy(idle,I3,36);if(j==HJ_ULEGL||j==HJ_ULEGR){hrot(1,j==HJ_ULEGL?-13:4,idle);hrot(2,j==HJ_ULEGL?6:-26,M);hmul(M,idle,idle);}if(j==HJ_LLEGL||j==HJ_LLEGR){hrot(1,j==HJ_LLEGL?7:14,idle);hrot(2,j==HJ_LLEGL?6:-26,M);hmul(M,idle,idle);}if(j==HJ_FOOTL||j==HJ_TOEL||j==HJ_FOOTR||j==HJ_TOER){hrot(2,j<HJ_ULEGR?6:-30,idle);}hlerp(idle,o->m[j],lt,o->m[j]);}}
	{float h=0,H;for(k=0;k<2;k++){hmclip_t*C=&HM.c[k?0:zb?2:1];float x=C->h[i]*(1-ph)+C->h[(i+1)%HM_NF]*ph,m=0;int q;for(q=0;q<HM_NF;q++)m+=C->h[q]/HM_NF;h+=(k?r:w)*(x-m);}H=hip+h*leg-(1-lt)*.018f*leg-r*.045f*leg-w*.01f*leg+br*.12f*(1-lt);V3(o->p[0],0,0,H);}
	// legs turn towards the way they are going
	{float t=mv*.72f*lt;if(t>62)t=62;if(t<-62)t=-62;hrot(2,t,Q);for(j=0;j<HJ_N;j++)if(j==0||j>=HJ_ULEGL)hmul(Q,o->m[j],o->m[j]);}
	if(back){hrot(1,-6*lt,Q);}
	// the upper body
	{float lean=(zb?16:4+9*r*(back?-.4f:1)),st=in->hold==HH_LONG||in->hold==HH_SMG?-34:in->hold==HH_PISTOL?-14:in->hold==HH_POLE||in->hold==HH_SWORD?-22:in->hold==HH_FLAIL?10:0,sway=in->hold==HH_HANG||in->hold==HH_NONE||in->hold==HH_DART?.9f:.35f,p=in->pitch,sw=in->swing>=0?sin(hsm(in->swing<.42f?in->swing/.42f:1)*1.57f)*(in->swing<.42f?-1:1)*0:0,tw=0,hp=p;
		if(in->swing>=0&&in->hold!=HH_DART){float t=in->swing;static const hkey_t T[5]={{0,{0}},{.40f,{-38}},{.56f,{44}},{.72f,{50}},{1,{0}}};float a[3],b[3];HmKey(T,5,t,a,b);tw=a[0]*(in->hold==HH_DAGGERS?.6f:1);lean+=t>.4f&&t<.85f?14*sin((t-.4f)/.45f*3.14159f):0;}
		hrot(2,st+tw,M);hrot(1,p*.55f+lean+br*.6f,Q);hmul(Q,M,aim);{float res[3][3];static float I_[3][3]={{1,0,0},{0,1,0},{0,0,1}};hlerp(I_,o->m[HJ_CHEST],sway,res);hmul(res,aim,o->m[HJ_CHEST]);}
		for(k=0;k<2;k++)if(in->fl[1][k]){}
		hlerp(o->m[HJ_PELVIS],o->m[HJ_CHEST],.45f,o->m[HJ_SPINE]);hrot(1,hp*.85f+(zb?8:0)+(in->hold==HH_LONG?4:0),M);if(in->hold==HH_LONG){hrot(0,9,Q);hmul(M,Q,M);}if(zb){hrot(0,14*sin(in->time*.9f),Q);hmul(M,Q,M);}memcpy(o->m[HJ_HEAD],M,36);hlerp(o->m[HJ_CHEST],M,.55f,o->m[HJ_NECK]);
		// hits: the spring's lean, x forward y left
		{static const int B[3]={HJ_SPINE,HJ_CHEST,HJ_HEAD};for(j=0;j<3;j++){float a=in->fl[j][0],b=in->fl[j][1],l=sqrt(a*a+b*b);if(l>.004f){float u[3];V3(u,-b,a,0);haxis(u,l,Q);for(k=B[j];k<=HJ_HEAD;k++)hmul(Q,o->m[k],o->m[k]);}}}}
	if(in->sit>0){hrot(1,-86,M);hrot(2,9,Q);hmul(Q,M,Q);memcpy(o->m[HJ_ULEGL],Q,36);hrot(2,-9,Q);hmul(Q,M,Q);memcpy(o->m[HJ_ULEGR],Q,36);for(j=0;j<2;j++){k=j?HJ_LLEGR:HJ_LLEGL;hrot(1,in->sit>1?16:-4,o->m[k]);hrot(1,0,o->m[k+1]);memcpy(o->m[k+2],o->m[k+1],36);}hrot(1,0,o->m[0]);o->p[0][2]=hip*.56f;o->p[0][0]=in->sit>1?0:-3;}
	if(in->air>0&&in->sit<=0){float a=in->air;static const float U[2]={-52,-6},L[2]={34,52};for(j=0;j<2;j++){k=j?HJ_ULEGR:HJ_ULEGL;hrot(1,U[j],M);hlerp(o->m[k],M,a*.8f,o->m[k]);hrot(1,L[j],M);hlerp(o->m[k+1],M,a*.8f,o->m[k+1]);hrot(1,30,M);hlerp(o->m[k+2],M,a*.8f,o->m[k+2]);memcpy(o->m[k+3],o->m[k+2],36);}}
	for(j=1;j<HJ_N;j++)HmFK(o,f,j);
	if(in->crouch>0&&in->sit<=0&&in->air<.5f){float c=in->crouch,an[2][3],fr[2][3][3],d=leg*.44f*c;for(j=0;j<2;j++){k=j?HJ_ULEGR:HJ_ULEGL;memcpy(an[j],o->p[k+2],12);memcpy(fr[j],o->m[k+2],36);an[j][0]+=(j?-7:8)*c*(1-lt*.7f);an[j][1]+=(j?-2.5f:2)*c;}o->p[0][2]-=d;o->p[0][0]-=2.5f*c;hrot(1,10*c,M);hmul(M,o->m[0],o->m[0]);hrot(1,12*c,M);for(j=HJ_SPINE;j<=HJ_CHEST;j++)hmul(M,o->m[j],o->m[j]);for(j=1;j<HJ_N;j++)HmFK(o,f,j);
		for(j=0;j<2;j++){float pole[3],nb[3]={0,1,0};k=j?HJ_ULEGR:HJ_ULEGL;V3(pole,1,j?-.35f:.35f,.1f);HmIK(o,f,k,an[j],pole,nb);memcpy(o->m[k+2],fr[j],36);HmFK(o,f,k+3);}}
	{// nothing sinks into the floor
		float lo=0;for(j=0;j<2;j++){k=j?HJ_FOOTR:HJ_FOOTL;for(i=0;i<2;i++){float z=o->p[k+i][2]-HM.b[f].n[k+i][2];if(z<lo)lo=z;}}if(lo<0||(in->air<=0&&in->sit<=0)){float hi=1e9f;for(j=0;j<2;j++){float z;k=j?HJ_FOOTR:HJ_FOOTL;z=o->p[k][2]-HM.b[f].n[k][2];if(o->p[k+1][2]-HM.b[f].n[k+1][2]<z)z=o->p[k+1][2]-HM.b[f].n[k+1][2];if(z<hi)hi=z;}if(lo<0||r<.5f)for(j=0;j<HJ_N;j++)o->p[j][2]-=hi*(lo<0?1:1-r*2);}}
	{// arms. everything is placed in the aim's own frame, from between the shoulders
		float c[3],A[3][3],at[3],at2[3],x[3],t[3],pole[3],gx[3],gz[3],s=f?.93f:1,rc=in->recoil,rd=1-in->ready;int h=in->hold;for(k=0;k<3;k++)c[k]=(o->p[HJ_UARML][k]+o->p[HJ_UARMR][k])*.5f;c[0]-=0;hrot(1,in->pitch-rc*7+rd*(h==HH_PISTOL?42:34),A);
#define AT(X,Y,Z,O) {float v_[3];int q_;V3(v_,(X)*s,(Y)*s,(Z)*s);happly(A,v_,v_);for(q_=0;q_<3;q_++)(O)[q_]=c[q_]+v_[q_];}
#define DR(X,Y,Z,O) {float v_[3];V3(v_,X,Y,Z);happly(A,v_,O);hnorm(O);}
		memset(o->gun,0,36);o->gun[0][0]=o->gun[1][1]=o->gun[2][2]=1;V3(o->gp,0,0,0);
		if(h==HH_PISTOL||h==HH_LONG||h==HH_SMG){float gs=in->gsc,rl=in->reload>0?sin(in->reload*3.14159f):0;
			if(h==HH_PISTOL)AT(16.5f-rc*2.2f-rd*3,-1.6f,-1.2f-rl*3,at) else if(h==HH_LONG)AT(8.2f-rc*2-rd,-5.6f,-3.4f-rl*2,at) else AT(10.5f-rc*1.5f-rd,-4.6f,-4.2f-rl*2,at);
			if(rl>0||h==HH_LONG){hrot(1,-22*rl,M);hmul(A,M,A);hrot(2,h==HH_LONG?3:0,M);hmul(A,M,A);hrot(0,rl*28,M);hmul(A,M,A);}
			DR(.96f,.04f,-.26f,x);DR(.24f,.05f,.97f,t);V3(pole,-.25f,-.85f,-.75f);if(h==HH_PISTOL)V3(pole,-.1f,-.55f,-.85f);HmFist(o,f,1,at,x,t,pole,1);memcpy(o->gun,A,36);V3(o->gp,at[0],at[1],at[2]);
			if(h==HH_PISTOL){float v[3];V3(v,1.1f,1.0f,-1.7f);happly(A,v,v);for(k=0;k<3;k++)at2[k]=at[k]+v[k];DR(.86f,-.46f,-.20f,x);DR(.30f,.22f,.93f,t);}else{float v[3];V3(v,in->fg*gs,.15f,-1.1f);happly(A,v,v);for(k=0;k<3;k++)at2[k]=at[k]+v[k];DR(.62f,-.62f,.48f,x);DR(.62f,.78f,.1f,t);}
			if(rl>0){float b[3];V3(b,o->p[0][0]+5,o->p[0][1]+6,o->p[0][2]+4);for(k=0;k<3;k++)at2[k]+=(b[k]-at2[k])*rl;}V3(pole,.05f,.75f,-.85f);HmFist(o,f,0,at2,x,t,pole,h==HH_PISTOL?.95f:.8f);}
		else if(h==HH_POLE||h==HH_SWORD){static const hkey_t K[2][6]={{{0,{9,-4.5f,-7},{.42f,-.38f,.82f}},{.40f,{1,-8.5f,5.5f},{-.62f,-.25f,.75f}},{.54f,{15,1,1},{.80f,.35f,.30f}},{.66f,{12,8,-7},{.55f,.80f,-.28f}},{.78f,{10,8,-8},{.45f,.80f,-.2f}},{1,{9,-4.5f,-7},{.42f,-.38f,.82f}}},{{0,{12,-3,-8},{.55f,-.12f,.83f}},{.40f,{3,-8,5},{-.55f,-.42f,.72f}},{.52f,{16,0,2},{.92f,.18f,.30f}},{.64f,{12,8,-7},{.45f,.86f,-.25f}},{.78f,{10,8,-7},{.4f,.86f,-.1f}},{1,{12,-3,-8},{.55f,-.12f,.83f}}}};float p[3],d[3],u[3],v[3],q[3];int sd=h==HH_SWORD;HmKey(K[sd],6,in->swing>=0?in->swing:0,p,d);if(in->swing<0){p[2]+=br*.25f;}AT(p[0],p[1],p[2],at);DR(d[0],d[1],d[2],u);
			// handle along u; knuckles point away from the body
			for(k=0;k<3;k++)v[k]=at[k]-c[k];v[2]-=4;for(k=0;k<3;k++)x[k]=v[k]-u[k]*hdot(u,v);hnorm(x);V3(pole,-.35f,-.8f,-.6f);HmFist(o,f,1,at,x,u,pole,1);for(k=0;k<3;k++)at2[k]=at[k]-u[k]*(sd?4.6f:h==HH_POLE&&in->stl==1?9.5f:11)*s;for(k=0;k<3;k++)v[k]=at2[k]-c[k];v[2]-=4;for(k=0;k<3;k++)x[k]=v[k]-u[k]*hdot(u,v);hnorm(x);V3(pole,-.25f,.85f,-.6f);HmFist(o,f,0,at2,x,u,pole,1);
			for(k=0;k<3;k++)q[k]=v[k];V3(gx,x[0],x[1],x[2]);for(k=0;k<3;k++){o->gun[k][0]=x[k];o->gun[k][2]=u[k];}V3(gx,x[0],x[1],x[2]);V3(gz,u[0],u[1],u[2]);hcross(gz,gx,v);for(k=0;k<3;k++)o->gun[k][1]=v[k];V3(o->gp,at[0],at[1],at[2]);}
		else if(h==HH_DAGGERS){for(j=0;j<2;j++){static const hkey_t K[6]={{0,{9.5f,5.5f,-6},{.6f,-.25f,.75f}},{.34f,{4,8.5f,1},{.2f,.1f,.95f}},{.50f,{18.5f,1,-1},{.98f,-.15f,.1f}},{.62f,{17,-3,-3},{.8f,-.6f,-.1f}},{.8f,{12,2,-6},{.7f,-.4f,.4f}},{1,{9.5f,5.5f,-6},{.6f,-.25f,.75f}}};float p[3],d[3],u[3],v[3],sg=j?-1:1,tt=in->swing>=0?in->swing:0;if(!j&&in->swing>=0)tt=in->swing<.18f?0:(in->swing-.18f)/.82f;HmKey(K,6,tt,p,d);p[2]+=br*.2f*(j?1:-1);AT(p[0],p[1]*sg,p[2],at);DR(d[0],d[1]*sg,d[2],u);for(k=0;k<3;k++)v[k]=at[k]-c[k];v[2]-=5;for(k=0;k<3;k++)x[k]=v[k]-u[k]*hdot(u,v);hnorm(x);V3(pole,-.35f,.8f*sg,-.6f);HmFist(o,f,j,at,x,u,pole,1);V3(gz,u[0],u[1],u[2]);V3(gx,x[0],x[1],x[2]);hcross(gz,gx,v);{float(*G)[3]=j?o->gun:o->gun2;float*gp=j?o->gp:o->gp2;for(k=0;k<3;k++){G[k][0]=x[k];G[k][1]=v[k];G[k][2]=u[k];}V3(gp,at[0],at[1],at[2]);}}}
		else if(h==HH_ZOMBIE||h==HH_CARRY){for(j=0;j<2;j++){float sg=j?-1:1,e=in->swing>=0?sin(hsm(in->swing)*3.14159f):0,wv=sin(in->time*1.3f+j*2);if(h==HH_CARRY){AT(13,6*sg,-9,at);DR(.9f,-.35f*sg,.1f,x);DR(.1f,.8f*sg,.6f,t);}else{AT(15+e*3+wv,(4.8f+wv*.5f)*sg,(j?-1.5f:-4)+e*6-wv,at);DR(.93f,-.06f*sg,.12f+.3f*wv,x);DR(.1f,-.75f*sg,.65f,t);}V3(pole,-.1f,.7f*sg,-.8f);HmFist(o,f,j,at,x,t,pole,.32f);}}
		else{// arms at rest, swinging against the legs
			for(j=0;j<2;j++){float sg=j?-1:1,ang,e[3],b[3];if(j&&h==HH_DART){/* a dart by the ear, then the arm snaps out */static const hkey_t K[5]={{0,{9,-6,2},{.35f,.1f,.93f}},{.2f,{5,-7,5},{-.35f,-.1f,.93f}},{.36f,{18,-3,4},{.95f,.1f,.2f}},{.6f,{17,-3,0},{.95f,.1f,-.3f}},{1,{9,-6,2},{.35f,.1f,.93f}}};float p[3],d[3];HmKey(K,5,in->swing>=0?in->swing:0,p,d);AT(p[0],p[1],p[2],at);DR(d[0],d[1],d[2],x);DR(-d[2],0,d[0],t);V3(pole,.1f,-.45f,-.9f);HmFist(o,f,1,at,x,t,pole,.7f);continue;}if(j&&h==HH_FLAIL){/* one arm holds the handle out to where it is being swung */
				float S[3],u[3],v[3],D,rs=in->tg[0]==0&&in->tg[1]==0&&in->tg[2]==0;int q;V3(S,o->p[HJ_UARMR][0],o->p[HJ_UARMR][1],o->p[HJ_UARMR][2]);if(rs){AT(23,-9,-2,u);hsub(u,S,u);}else hsub(in->tg,S,u);D=hnorm(u);D-=14;if(D>19.5f)D=19.5f;if(D<11)D=11;
				/* never through the chest */if(u[0]<.15f){u[0]=.15f;hnorm(u);}
				for(q=0;q<3;q++)at[q]=S[q]+u[q]*D*s;/* the handle leans up from the forearm a little */{float w_[3];V3(w_,u[0],u[1],u[2]+.45f);hnorm(w_);if(!rs){hsub(in->tg,at,w_);hnorm(w_);if(hdot(w_,u)<.5f)V3(w_,u[0],u[1],u[2]);}V3(v,w_[0],w_[1],w_[2]);}
				for(q=0;q<3;q++)x[q]=u[q]-v[q]*hdot(u,v);if(hnorm(x)<.05f||rs){V3(x,.3f,0,-1);D=hdot(x,v);for(q=0;q<3;q++)x[q]-=v[q]*D;hnorm(x);}V3(pole,-.35f,-.75f,-.7f);HmFist(o,f,1,at,x,v,pole,1);
				hcross(v,x,t);for(q=0;q<3;q++){o->gun[q][0]=x[q];o->gun[q][1]=t[q];o->gun[q][2]=v[q];}V3(o->gp,at[0],at[1],at[2]);continue;}
			k=j?HJ_ULEGL:HJ_ULEGR;ang=atan2(-o->m[k][0][2],o->m[k][2][2])*lt*.75f;V3(b,o->p[HJ_UARML+j*10][0],o->p[HJ_UARML+j*10][1],o->p[HJ_UARML+j*10][2]);e[0]=b[0]+sin(ang)*16*s+1.6f+7*r;e[1]=b[1]+1.7f*sg;e[2]=b[2]-(cos(ang)*21.6f-8.5f*r)*s;V3(x,sin(ang)+.10f+.9f*r,-.06f*sg,-1);V3(t,1,-.45f*sg,.2f+.5f*r);V3(pole,-1,.12f*sg,-.1f);HmFist(o,f,j,e,x,t,pole,.38f+.5f*r);}}
	}
	// severed or not, the skinning matrices
	for(j=0;j<HJ_N;j++){float d[3],*m=o->mats+j*12;happly(o->m[j],HM.b[f].n[j],d);for(i=0;i<3;i++){m[i*4]=o->m[j][i][0];m[i*4+1]=o->m[j][i][1];m[i*4+2]=o->m[j][i][2];m[i*4+3]=o->p[j][i]-d[i];}}}
#endif
