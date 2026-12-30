// Server side of Arberia Deathmatch. GPL v2 or later.
#ifndef G_LOCAL_H
#define G_LOCAL_H
#define ARB_PROPS_DATA
#include "arb.h"
#include "../ioq3/code/game/g_public.h"
typedef struct gentity_s gentity_t;
typedef struct gclient_s gclient_t;
#include "g_traps.h"
#define MAXP 20
void TraceV( trace_t *results, const vec3_t start, const vec3_t mins, const vec3_t maxs, const vec3_t end, int passEntityNum, int contentmask );
#define trap_Trace TraceV
#define EF_TELEPORT_BIT 4
enum{T_SWIFT=1,T_ARMOR=2,T_SPLIT=4,T_PHASER=8,T_REGEN=16,T_VOLATILE=32,T_SHOOTER=64,T_CHARGER=128,T_FRENZY=256,T_DASH=512,T_SHIELD=1024,T_PHOENIX=2048,T_LEECH=4096,T_NOVA=8192,T_TURRET=16384,T_MINI=32768};
enum{BS_NONE,BS_KNIGHT,BS_SUMMON,BS_BANDIT,BS_CINDER,BS_VHAL,BS_WARD,BS_VESP,BS_LORD};
enum{LD_THORN,LD_WYRM,LD_COLOSSUS,LD_BOG,LD_SCARE,LD_CINDER};
enum{HG_NONE=-1,HG_PISTOL,HG_SHOTGUN,HG_SMG,HG_RIFLE,HG_AXE,HG_HAMMER,HG_SWORD,HG_DAGGER};
typedef struct{ // kept from floor to floor
	int started,nw,cur,ammo[2],money,kills,slots[4],nade,dead,relc,ext;unsigned aug[2],amD;int rr,loop,amF,res,amS,ally,loyal;float secs,dealt,best;int sf,sh;char bestw[24];wpn_t w[2];float stp[PW_COUNT],hp,mhp,dm,rf,sp,rl,mm,cdr,jm,ar,luck,oh,ss;unsigned char pw[PW_COUNT],pwf[PW_COUNT],whk[8],whf[8],whn;char whs[8][36];char name[32];float spd,msw;}keep_t;
typedef struct{unsigned char pn,p[120],f[120],wn,wk[24],wf[24];char ws[24][48];}plog_t; // every power and weapon in the order it was taken, for the run picture
typedef struct{int type,val,cost,sold;wpn_t w;}opt_t;
enum{MN_NONE,MN_WEAPON,MN_POWER,MN_NEXT,MN_CHEST,MN_SHOP,MN_WEAPON2,MN_OVER,MN_SCRATCH,MN_DSHOP,MN_GUNSMITH,MN_PRIZE,MN_LOAD,MN_AUG,MN_HOCK,MN_BOOK,MN_DLG,MN_RACE,MN_HACK,MN_CURSE};
struct gclient_s{playerState_t ps;int tixP,tixW,tixC;int fo;float fk,ft,dvT,dvd[2];int conn,watch,wb,back,swN,swL;usercmd_t cmd;int oldb;keep_t k;
	int menu,mid,nopt,spec;opt_t opt[8];
	float acT,esd,cd[2],rel[2],relmax[2],spin[2],abcd[4],nadecd,adr,mom[1],psp,prf,ldE,ag,ifr,inv,hurtT,chrono,nano,mes,zoom,block,blockcd,dfOn,arch,archcd,copyT,down,revive,heat,zk,mvk,safeT,regen,fall,flashT,oshT;int copy;
	float stuckx,stucky;vec3_t safe;vec3_t miss[40];int nmiss;int swing;float swingT;int swingW;int menuq,twin2,lastr2;int vxp,thrw,carry,dshp,nd;opt_t dopt[4];int wsd,lastr;float wsT;int dogF,dogN;/* hot dogs: the floor they were bought on, how many */int hockF,tixN,hockT,dlg,tixK,rlH,rlH2;float cine,saidT,burnT,burnD,burnK;int shT,stT0,stT,ndN,ndS;int q3mv,noded,cp,pad,own_dummy;};
struct gentity_s{entityState_t s;entityShared_t r;gclient_t*client;int inuse,freeT,et;
	float hp,mhp,dmg,spd,cd,t0,sc,rad,h,life;vec3_t org,vel;
	int hitC;int lw,lwT,lzn,lsw;float ldx,ldy,limp;int kind,var,hum,gun,tr,boss,shv,aggro,dead,own,fly,tur,mini,peace,cw;
	float stun,tch,fa_,eo,eod;int rev_,mv_,ls_inv;float stw_,stray,burn,slow,snz,flash,shd,rwd,windT,hitT,tp,pz,pzT,chT,chX,chY,bs,bt,stk,rab,seenT,hitAgo,sgc,fade,nadeT,lossT,strafe,strafeT,stepT;int cig,rev,ls,rabT,ak,s2,nshots,burnown;float at,gcd,pcd,scd,fa;vec3_t aim;int target,amL,amT,amSB,amMed,amMd,amFI,amHT,amRT,mart,kid,pup,pin[4];float stg,blT,tnT,amH;int zomb,dorm,kdFT,kdfd;float rise,z0,kdt,kdn,kdM,kdMT,kdF,kdImm,kdA,kdZ;gentity_t*cof;int rb,fx,ift,ift0,iftT,hskB,swl,gro,tkB,arc,acid;int circ,cfell,lcn;vec3_t lgo;int lgk;float csum,cwu,ccd,cdash,cdv[2],cstun,q[4],kbk,dv,burn2,b2,bst;int tk_;float bkT,dtT,dtL,flwT;int dtS;int var2;int owk,owr,owt,owi,owq,owg,th;float hx,hy,wx,wy,ww,tk,fcd,stk2;char name[40];};
extern gentity_t ge[MAX_GENTITIES];
extern gclient_t gc[MAX_CLIENTS];
#endif
