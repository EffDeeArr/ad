// Frontier Town's state. GPL v2 or later.
#include "arb_west.h"
enum{WR_SIT,WR_PIANO,WR_BAR,WR_JACK,WR_DARTS,WR_RIDER,WR_SMITH,WR_STORE};
enum{DS_OFF,DS_FADE,DS_WAIT,DS_CUE,DS_DRAW,DS_WON,DS_LOST,DS_FOUL,DS_OUT};
enum{DLG_SMITH=1,DLG_STORE,DLG_HIRE,DLG_RACE,DLG_TRIB};
typedef struct{vec3_t o;float yaw,z;int i,sit,r,gun;char n[40];gentity_t*e;}wpac_t;
typedef struct{gentity_t*e;vec3_t o;float hp,max,yaw;int kind,cell,num;}wbrk_t;
typedef struct{vec3_t o,d;int k,fired;float fuse,yaw,dyaw;gentity_t*w,*dy;}wtrap_t;
typedef struct{int on;vec3_t o;float v,vy,r,ph,b,burn,life,fx,tk;gentity_t*e;}wtw_t;
static struct{int on,np,nb,ng,nt,nh,rw;wpac_t p[20];wbrk_t b[6];vec3_t g[8];float gy[8];gentity_t*gb[8];wtrap_t t[8];gentity_t*horse[2];vec3_t horg[2];float hyaw[2];
	vec3_t out,smithC,storeC,ledC,poster,roul,dboard,jackb;float outYaw;char outN[40],town[32];gentity_t*oe;float sal[4],smi[4],sto[4],bank[4],lane,rox;
	int robbed,outFree,btyDone,pmSold,qdSold,raceWon,duelDone,hw,wind;float twT,ht,hbt;wtw_t tw[16];}wf;
static struct{int st;float t,wait,x,v;int hit;gentity_t*c,*h[2],*box;}wc;
static struct{int on;float t,next,len;}wst;
static struct{int st,cn,toll,shots;float t,cue,rt,shT;vec3_t home;float hy;}wd;
static struct{int st,n,k,by;float a,v,bA,bW,bR,t,acc;int bets[MAXP][RL_BETS],chip[MAXP];gentity_t*wh,*ball;}wr;
static struct{int st,cn,lap,res;float t,cdn,v,wh,whT,stum,ps,rs,rv,rl,rwT,rwCd,fr,rfr,hoof,exp,shk;vec3_t home,o;float hyaw;gentity_t*a,*b;}rc;
static gentity_t*al[MAXP];static float alT[MAXP],alCd[MAXP],alSt[MAXP];static int alTg[MAXP],brkT[MAXP],brkI[MAXP];
static int WestHit(gentity_t*e,int cn);static void WestKill(gentity_t*e,int cn);static void WestPeace(gentity_t*e,float dt);static int WestIdle(gentity_t*e);static void WestFire(int cn);static int WestPropHit(gentity_t*e,float dm,int cn);static void WestBlast(const vec3_t at,float rad,float dm,int cn);
