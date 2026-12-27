// The versus modes, shared by the server, the client and the menus. GPL v2 or later.
#ifndef ARB_PVP_H
#define ARB_PVP_H
enum{PV_DM,PV_TDM,PV_CLASSIC,PV_TEAM,PV_BRIGHTON,PV_CTF,PV_CASH,PV_DEFUSE,PV_GUNGAME,PV_ARMS,PV_INFECTION,PV_OITC,PV_AIRHOCKEY,PV_ROYALE,PV_N};
typedef struct{const char*id,*n,*d;int team,lim[5],def;}pvm_t;
static const pvm_t PVM[PV_N]={
{"dm","Deathmatch","Pick any gun and two powers. Most kills wins.",0,{10,20,30,50},20},
{"tdm","Team Deathmatch","Pick any gun and two powers. Red against Blue.",1,{10,20,30,50},30},
{"classic","Arberia Deathmatch","Roll a weapon and a power. While you are dead, press R once for a new weapon.",0,{10,20,30,50},20},
{"team","Arberia Team Deathmatch","Roll a weapon and a power. Red against Blue.",1,{10,20,30,50},30},
{"brighton","Brighton Deathmatch","New loadout after every death. A kill is worth 3 points with a weapon nobody else has, 2 if one other player has it, 1 if more do.",0,{10,20,30,50},30},
{"ctf","Capture the Flag","Grab the enemy flag and bring it to your base.",1,{1,2,3,5,10},3},
{"cash","Cash Deathmatch","Start with $500. Kills pay $100. Buy weapons and powers.",0,{10,20,30,50},20},
{"defuse","Bomb Defusal","Plant the bomb or stop it. First to 3 rounds.",1,{3},3},
{"gungame","Gun Game","Every kill gives you the next weapon. The last one is a blade.",0,{15},15},
{"arms","Arms Race","Gun Game in rounds. Dead until the round ends.",0,{15},15},
{"infection","Infection","One of you turns. Last three minutes, or infect everyone.",0,{1},1},
{"oitc","One in the Chamber","One bullet, three lives. A hit kills, a kill earns a bullet. V punches.",0,{3},3},
{"airhockey","Air Hockey (1v1)","Move the mouse to slide your paddle.",0,{3,5,7,10,20},5},
{"royale","Battle Royale","Start with your fists. Open chests. Stay out of the storm.",0,{1},1}};
// which powers can be taken against other players; two of them only help a team
static int PvPow(int p,int team){static const signed char no[]={PW_HOOKS,PW_THIN,PW_OPT,PW_OVFH,PW_CORPSE,PW_RABBLE,PW_RECALL,PW_COPY,PW_ARCH,PW_BLOOD,PW_HOUND,PW_RWD,PW_PCHG,PW_EXEC,PW_ISTM,PW_RICH,PW_LUCK,PW_DUO,PW_DUAL,PW_DOWNED,PW_BMESS,PW_CIGAR,PW_QDRAW,PW_AIMBOT};int i;if(POW[p].rare||POW[p].shop)return 0;for(i=0;i<(int)sizeof no;i++)if(no[i]==p)return 0;if(POW[p].mp&&!team)return 0;return 1;}
static const short PVWC[19]={140,490,270,190,320,250,330,280,220,250,240,330,320,200,190,170,140,80,260};
static int PvPowCost(int p){static const short C[][2]={{PW_DASH,140},{PW_CHRONO,300},{PW_NOVA,260},{PW_VAMP,110},{PW_BOOM,170},{PW_CRIT,120},{PW_REGEN,90},{PW_PIERCE,130},{PW_THORNS,70},{PW_GLASS,100},{PW_BOUNTY,80},{PW_ADREN,120},{PW_COLD,110},{PW_EMBER,140},{PW_ZERK,150},{PW_DEFLECT,150},{PW_AEGIS,180},{PW_CHAIN,230},{PW_WALL,200},{PW_BLINK,170},{PW_TURRET,280},{PW_MEDKIT,150},{PW_WELL,300},{PW_PHOENIX,350},{PW_DSPN,130},{PW_FRAG,160},{PW_SMOKE,110},{PW_MOMENTUM,100},{PW_LOADER,90},{PW_DMG,115},{PW_ROF,100},{PW_HP,130},{PW_SPD,100},{PW_ARMOR,90},{PW_RL,130},{PW_MM,155},{PW_CDR,115}};int i;for(i=0;i<(int)ARRAY_LEN(C);i++)if(C[i][0]==p)return C[i][1];return 150;}
enum{PH_OFF,PH_WAIT,PH_FREEZE,PH_LIVE,PH_OVER,PH_END};
#endif
