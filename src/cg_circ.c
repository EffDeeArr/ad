// The circus as you see it: the performers' jointed bodies, the clown car, the turning carousel. Included by cg_main.c. GPL v2 or later.
#include "arb_circ.h"
#define CI_KIND 63
#define CI_LIFT 52.f
static float circC[3];
enum{CIP_CORE,CIP_AL,CIP_AR,CIP_LL,CIP_LR,CIP_N};
static qhandle_t ciM[8][CIP_N],ciRs,ciFd,ciPin,ciBar,ciCar,ciCr[3],ciSL,ciSR;static float ciW[MAX_GENTITIES],ciPh[MAX_GENTITIES];static int ciDs[MAX_GENTITIES],ciMap=-1;
static struct{int on,t,k,fell;vec3_t o;float yaw,sc;}ciD[24];static int nciD;
static void CircMesh(void){static const char*const T[8]={"jug","knife","fire","strong","acro","stilt","clown","ring"},*const P[5]={"core","armL","armR","legL","legR"};int i,j;char m[64];trap_Cvar_VariableStringBuffer("mapname",m,64);ciMap=-1;for(i=0;i<3;i++)if(!Q_stricmp(m,CIMAP[i].m)){ciMap=i;circC[1]=CIMAP[i].c[0];circC[2]=CIMAP[i].c[1];}if(circC[0])ciMap=0;memset(ciD,0,sizeof ciD);if(ciMap<0)return;
	(void)j;(void)T;(void)P;for(i=CI_KIND+1;i<=CI_KIND+8;i++)HmBody(i);ciPin=trap_R_RegisterModel("models/p/ci_pin.md3");ciBar=trap_R_RegisterModel("models/p/ci_bar.md3");ciCar=trap_R_RegisterModel("models/p/ci_car.md3");ciCr[0]=trap_R_RegisterModel("models/p/ci_cr_poles.md3");ciCr[1]=trap_R_RegisterModel("models/p/ci_cr_horsesA.md3");ciCr[2]=trap_R_RegisterModel("models/p/ci_cr_horsesB.md3");ciSL=0;ciSR=0;}
static vec3_t ciO;static float ciYaw,ciSc,ciP,ciCy;static int ciFl;
static void CiPart(qhandle_t m,float side,float up,float x,float ang,int f){vec3_t o,a;float s=sin(ciP),c=cos(ciP),y=ciYaw*M_PI/180,X=(up-ciCy)*s+x*c,Z=(up-ciCy)*c-x*s+ciCy;if(!m)return;o[0]=ciO[0]+(cos(y)*X+sin(y)*side)*ciSc;o[1]=ciO[1]+(sin(y)*X-cos(y)*side)*ciSc;o[2]=ciO[2]+Z*ciSc;VectorSet(a,(ciP-ang)*57.29578f,ciYaw,0);Model(m,o,a,ciSc,f,f,0,0,ciFl?shFlash:0,shInk);}


static void CircDraw(cent_t*c,entityState_t*s,const vec3_t at,float mv){int n=s->number,k=s->modelindex-200,fl=s->legsAnim,act,i,w=-1,t=c->atkT?ctime_-c->atkT:99999;float sc=s->origin2[0],p=0,ph;vec3_t o,a;hms_t*h=&hms[n];hmin_t in;hmx_t x;if(k<1||k>8||!hmOk)return;VectorCopy(at,o);memset(&in,0,sizeof in);if(h->kind!=CI_KIND+k+1){memset(h,0,sizeof*h);h->kind=CI_KIND+k+1;h->head=HmHeadOf(CI_KIND+k,n*13);}HmMove(h,c->org,c->yaw,sc,&in);h->yaw=c->yaw;h->sc=sc;
	act=(t>=0&&t<350)||(fl&1);if(fl&4){float q;if(!ciDs[n])ciDs[n]=ctime_;q=MIN(1,(ctime_-ciDs[n])/320.f);p=q*360;o[2]+=sin(q*M_PI)*.45f*64;}else ciDs[n]=0;in.fem=HMB[CI_KIND+k][0];
	switch(k){case 1:in.hold=HH_CARRY;in.swing=-1;in.pitch=act?-32:-6+sin(ctime_*.012f)*5;break;case 2:in.hold=HH_DAGGERS;w=W_TWINDAGGERS;if(fl&1)in.swing=.34f;else if(t<450)in.swing=.36f+.64f*t/450.f;break;case 3:in.hold=HH_PISTOL;in.pitch=act?-8:6;break;case 4:in.hold=HH_CARRY;in.pitch=act?-62:-4;break;case 5:in.hold=t<500?HH_CARRY:HH_HANG;break;case 6:in.hold=HH_PISTOL;w=W_PISTOL;in.gsc=HMG[w].sc;if(!(fl&2))o[2]+=CI_LIFT*sc;break;case 7:in.hold=HH_PISTOL;w=W_PISTOL;in.gsc=HMG[w].sc;break;default:in.hold=HH_PISTOL;w=W_HANDCANNON;in.gsc=HMG[w].sc;break;}
	if(k!=1&&k!=4)in.recoil=t<600?exp(-t/90.f):0;if(k>=6){vec3_t d,q;VectorSubtract(vorg,o,d);d[2]-=44*sc/.66f;vectoangles(d,q);in.pitch=clampf(AngleNormalize180(q[PITCH]),-50,50);}
	HmGive(n,c->yaw,&in);HmPose(&in,&h->p);h->w=w;VectorSet(a,0,c->yaw,0);HmX(&x,o,a,sc,&h->p,s->frame);
	if(p){float cy=36*sc;vec3_t f;AngleVectors(a,f,NULL,NULL);a[PITCH]=p;AnglesToAxis(a,x.ax);x.o[2]+=cy;VectorMA(x.o,-cy,x.ax[2],x.o);}
	if(k==4){VectorScale(x.ax[0],1.16f,x.ax[0]);VectorScale(x.ax[1],1.2f,x.ax[1]);}
	HmPerson(&x,CI_KIND+k,h->head,DistanceSquared(o,vorg)>400.f*400);HmHeld(&x,&h->p,w,w>=0?mW[w]:0,x.over);if(w>=0&&w!=W_TWINDAGGERS)HmFlash(&x,&h->p,w,t);
	if(k==6&&!(fl&2))for(i=0;i<2;i++){hmx_t y=x;int j=i?HJ_FOOTR:HJ_FOOTL;float d[3],b[3],F[3][3];int q;if(!hmMk[6])hmMk[6]=trap_R_RegisterModel("models/hm/k6.iqm");hsub(h->p.p[j],h->p.p[j-1],d);d[0]*=.45f;hnorm(d);{float e[3];VectorCopy(h->p.p[j],e);for(q=0;q<3;q++)e[q]+=d[q]*(CI_LIFT+3);HmWorld(&x,e,y.o);}for(q=0;q<3;q++)d[q]=-d[q];V3(b,1,0,0);hframe(d,b,F);{vec3_t ax[3];for(q=0;q<3;q++){ax[2][q]=F[q][0];ax[0][q]=F[q][1];ax[1][q]=F[q][2];}HmTurn(&x,ax,y.ax);}y.mats=hmId;HmAdd(&y,hmMk[6],NULL,0,1);}
	if(k==3){hmx_t y=x;vec3_t ax[3],q;byte g[4]={255,150,50,255};if(!hmMk[5])hmMk[5]=trap_R_RegisterModel("models/hm/k5.iqm");HmWorld(&x,h->p.gp,y.o);y.mats=hmId;(void)ax;HmAdd(&y,hmMk[5],NULL,0,1);VectorCopy(y.o,q);q[2]+=14*sc;Bill(q,26+R1()*8,30+R1()*8,shGlow,g,0);trap_R_AddLightToScene(q,130,1,.6f,.25f);if(R1()<cft*.03f){vec3_t v={0,0,46};Part(q,v,0,.35f,9,shGlow,255,140,40,255);}}
	VectorCopy(o,ciO);ciYaw=c->yaw;ciSc=sc;ciP=0;ciCy=0;ciFl=s->frame;ph=fmod(ctime_*.0008f+n*.37f,1)*6.283f;
	if(k==4){float*L=h->p.p[HJ_HANDL],*R=h->p.p[HJ_HANDR];ciSc=sc*.95f;CiPart(ciBar,0,((L[2]+R[2])*.5f+(act?4:1.5f))*1.05f,((L[0]+R[0])*.5f+3)*1.18f,0,0);}
	if(k==1&&!act)for(i=0;i<3;i++){float q=ph+i*2.094f;CiPart(ciPin,cos(q)*8,46+fabs(sin(q))*24,17,q*2,0);}
	if(fl&1){vec3_t e;byte g[4]={255,210,120,255};VectorCopy(o,e);e[2]+=54*sc;Bill(e,14,14,shGlow,g,0);}}
static void CircDead(entityState_t*s,const vec3_t at){int k=s->modelindex-200;vec3_t o;VectorCopy(at,o);if(k==6&&!s->modelindex2)o[2]+=CI_LIFT*s->origin2[0];if(hmOk)RagSpawn(CI_KIND+k,-1,o,s->angles2[YAW],s->origin2[0],s->angles2[PITCH]*M_PI/180,s->generic1&7,s->legsAnim,s->otherEntityNum-1,s->frame*.025f,s->generic1&32);}
static void CircShots(entityState_t*s,const vec3_t o){int k=s->modelindex-10;if(R1()<cft*60*(k==2?.9f:.5f)){vec3_t v={0,0,0};if(k==2)v[2]=38;if(k==3)Part(o,v,0,.15f,22,shDust,150,140,130,200);else Part(o,v,0,k==2?.25f:.15f,k==2?14:5,shGlow,255,k==2?150:210,k==2?50:120,255);}}
static void CarDraw(cent_t*c,entityState_t*s){vec3_t o,a;VectorCopy(c->org,o);o[2]+=64*(s->modelindex?fabs(sin(ctime_*.014f))*.03f:fabs(sin(ctime_*.018f))*.012f);VectorSet(a,0,c->yaw,0);Model(ciCar,o,a,1,0,0,0,0,s->frame?shFlash:0,shInk);}
static void CircFrame(void){int i;if(ciMap<0)return;{vec3_t o,a;float b=sin(ctime_*.0022f)*5.76f;trace_t t;vec3_t e;static float gz=-1e6f;VectorSet(o,circC[1]*64,-circC[2]*64,0);VectorSet(a,0,ctime_*.5f*.05729578f,0);if(gz<-1e5f){VectorCopy(o,e);(void)t;gz=0;}o[2]=gz;Model(ciCr[0],o,a,1,0,0,0,0,0,shInk);o[2]=gz+b;Model(ciCr[1],o,a,1,0,0,0,0,0,shInk);o[2]=gz-b;Model(ciCr[2],o,a,1,0,0,0,0,0,shInk);}
}
