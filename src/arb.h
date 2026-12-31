// Arberia Deathmatch on ioquake3: things the game, the client and the menus share. GPL v2 or later.
#ifndef ARB_H
#define ARB_H
#include "../ioq3/code/qcommon/q_shared.h"
#include "arb_tables.h"
#include "arb_pvp.h"
#include "arb_mods.h"
#include "arb_props.h"
#define TILE 64.0f
#define ARB_VERSION "1.0.13"
enum{BT_ATK=1,BT_USE=4,BT_RELOAD=8,BT_AB1=32,BT_AB2=64,BT_AB3=128,BT_AB4=256,BT_NADE=512,BT_SPRINT=1024,BT_PUNCH=2048,BT_SWAP=4096,BT_ALT=8192};
#define CT_SOLID 1
#define CT_BOX 0x2000000 // the engine marks every box-shaped thing with this one, so masks that should meet things need it
#define CT_PLAYER 0x1000000
#define CT_ENEMY 0x4000000
#define CT_BARRIER 0x10000
#define MASK_MOVE_P (CT_SOLID|CT_BOX)
#define MASK_MOVE_E (CT_SOLID|CT_BARRIER|CT_BOX)
#define MASK_SHOT_P (CT_SOLID|CT_ENEMY|CT_BOX)
#define MASK_SHOT_E (CT_SOLID|CT_PLAYER|CT_BARRIER|CT_BOX)
#define FEET 24
#define EYE_STAND 21
#define PSPD 230.1f // walking speed (3.5952 tiles a second); runs on your own are 10% faster
#define TALLF(k) ((k)==K_S15||(k)==K_S25||(k)==K_S30)
#define EYE_DUCK 6
// player numbers sent to the client
enum{ST_HP,ST_MHP,ST_SHIELD,ST_AMMO,ST_MAG,ST_LEFT,ST_MONEY,ST_WPN,ST_FLOOR,ST_KIND,ST_FLAGS,ST_PROMPT,ST_BOSS,ST_BOSSHP,ST_JUMP,ST_PF};
enum{PE_HITS,PE_HITKIND,PE_KILLS,PE_HURTS,PE_HURTYAW,PE_AB1,PE_AB2,PE_AB3,PE_AB4,PE_WPN2,PE_PERK,PE_REL,PE_SHOTS,PE_SWING,PE_NAME,PE_OPEN};
enum{PT_AB1,PT_AB2,PT_AB3,PT_AB4,PT_CHRONO,PT_ZAWA,PT_NANO,PT_MESSIAH,PT_SMOKED,PT_REL0,PT_REL1,PT_GATE};
enum{FL_OPEN=1,FL_DOWN=2,FL_DEAD=4,FL_FROZEN=8,FL_ZOOM=16,FL_BLOCK=32,FL_HOUND=64,FL_COOP=128,FL_SPIN=256,FL_PVP=512,FL_ZOMBIE=1024,FL_FIST=2048,FL_FREE=4096};
enum{PF_CFOOT=1,PF_SLIDE=2,PF_SPRINT=4,PF_HOVER=8,PF_FREEZE=16,PF_DOWN=32,PF_Q3=64,PF_TINY=128,PF_GIANT=256,PF_DUO=512,PF_BULW=1024,PF_HOT=2048,PF_PHX=4096};
enum{PMF_DUCK=1,PMF_JUMPHELD=2,PMF_SLIDING=4,PMF_RUN=8,PMF_SHWAS=16,PMF_PAD=32,PMF_DASH=64};
// entity kinds
enum{ET_NONE,ET_PLAYER,ET_ENEMY,ET_PROJ,ET_HEART,ET_CHEST,ET_EXIT,ET_TURRET,ET_WALL,ET_MED,ET_WELL,ET_SHOP,ET_NADE,ET_SMOKE,ET_DSP,ET_VESP,ET_BEAM,ET_WARN,ET_PROP,ET_SPR,ET_CRATE,ET_HAZ,ET_HAND,ET_FLAG,ET_ITEM,ET_HOCK,ET_CLONE,ET_CHG,ET_GHOST,ET_MAG,ET_RACE,ET_FRIEND,ET_OWI,ET_FOX,ET_FLAIL,ET_CAR,ET_EVENTS=64};
// one-off effects (entity type ET_EVENTS + n)
enum{EV_NONE,EV_TRACER,EV_BLOOD,EV_BOOM,EV_EDIE,EV_HDIE,EV_NUM,EV_SND,EV_NOVA,EV_CHAIN,EV_STOMP,EV_SWING,EV_FLAME,EV_TELE,EV_HEAL,EV_MSG,EV_SHOT,EV_CRATE};
enum{GF_SPIN=1,GF_BOB=2,GF_SOLID=4,GF_FULL=8};
// enemy looks in s.eFlags
enum{EF_BURN=1,EF_SLOW=2,EF_WARN=4,EF_FADE=8,EF_BOSS=16,EF_SHIELD=32,EF_RAGE=64,EF_FLY=128,EF_ALLY=256,EF_DOWN=512,EF_DUCK=1024,EF_BLOCK=2048,EF_SUPER=4096,EF_GONE=8192,EF_UNDER=16384,EF_KD=65536,EF_TELL=131072,EF_BLEED=1<<18,EF_HURT=262144};
enum{H_WARN,H_SPIKE,H_RING,H_POOL,H_ROCK,H_SLAM,H_BEAM,H_ORB,H_PIPE,H_ZAP,H_GRAV,H_FLOOD};
#include "arb_snd.h"
enum{SN_HURT,SN_DEATH,SN_PICK,SN_CHEST,SN_EXIT,SN_PHASE,SN_CHRONO,SN_NOVA,SN_BLINK,SN_TURRET,SN_STURRET,SN_TURDIE,SN_MEDDROP,SN_MEDHEAL,SN_WELL,SN_ZAWA,SN_MESSIAH,SN_NANO,SN_DSP,SN_AEGIS,SN_PHOENIX,SN_BOOM,SN_CLINK,SN_SMOKE,SN_EPISTOL,SN_ERIFLE,SN_ESHOT,SN_SPIT,SN_EDIE,SN_RELOAD,SN_RELOADED,SN_INSTA,SN_WALLHIT,SN_AXE,SN_SWORD,SN_HAMMER,SN_DAGGER,SN_BSTEP,SN_BSLAM,SN_BROAR,SN_BWAVE,SN_BCLEAVE,SN_GAZE,SN_GAZEF,SN_VOLLEY,SN_TELE,SN_FALL,SN_SHIELD,SN_COIN,SN_TICK,SN_HIT,SN_HEAD,SN_DOOR,SN_AWAKE,SN_NOTE0,SN_NOTE1,SN_NOTE2,SN_NOTE3,SN_FLWH,SN_FLHIT,SN_FLWALL,SN_FLGND,SN_THUD_,SN_KILL,SN_KILLH,SN_KD0,SN_KD7=SN_KD0+7,SN_PAD,SN_PLANT,SN_DEFUSE,SN_EXTRA,SN_XPREV=SN_EXTRA-1,SX_ENUM,SN_COUNT};
extern const byte SNDV[SN_COUNT-SN_EXTRA],SNDR[SN_COUNT-SN_EXTRA]; // how many takes, and how far it carries (0 = everywhere)
extern const char*const SNDN[SN_COUNT];
typedef struct{int kind,perk,minor,adj,pel,mag,pi;float dmg,rate,spr,rt,range,kb,cc,ls;int gf,look,tint,hue;float rk;signed char dz[10];char nm[36];}wpn_t;
// Create a Gun: the frame, eight points, extras and drawbacks
enum{GS_PIERCE,GS_ADS,GS_HS,GS_LUCK,GS_BRUT,GS_BOSS,GS_LAST,GS_FEED,GS_LIGHT,GS_HEAVY,GS_PAIN,GS_JAM,GS_NOHS,GS_NOCR,GS_BSHY,GS_KICK,GS_GLASS,GS_N};
typedef struct{int frame,lv[6],efx,fl,look,tint;signed char dz[10];char nm[28];}gsb_t;
typedef struct{const char*n,*d;int c,ex;}gsx_t;extern const gsx_t GSX[GS_N];extern const char*const GSST[6];extern const gsx_t GSE[4];
int GsSpent(const gsb_t*b);void GsBuild(const gsb_t*b,wpn_t*w);
#define GF(w,f) (((w)->gf>>(GS_##f))&1)
enum{PERK_NONE,PERK_BURN,PERK_FREEZE,PERK_BLAST,PERK_LEECH};
enum{MIN_NONE,MIN_KEEN,MIN_SWIFT,MIN_SIPHON,MIN_ROOMY};
extern const char*const ADJN[15];
extern const char*const MINORN[5];
const char*WpnName(const wpn_t*w);
void WpnDesc(const wpn_t*w,char*out,int n);
extern int powMode;const char*PowStack(int id,int have);
void PowDesc(int id,int v,char*out,int n);
typedef void (*tracef_t)(trace_t*,const vec3_t,const vec3_t,const vec3_t,const vec3_t,int,int);
void PM_UpdateViewAnglesArb(playerState_t*ps,const usercmd_t*c);
void ArbPmove(playerState_t*ps,const usercmd_t*cmd,tracef_t tr);
void PlayerBox(const playerState_t*ps,vec3_t mn,vec3_t mx);
// slide along walls and up steps; returns 1 when something was hit
int StepSlide(vec3_t org,vec3_t vel,const vec3_t mn,const vec3_t mx,float dt,float step,int num,int mask,tracef_t tr,int ground);
#endif
