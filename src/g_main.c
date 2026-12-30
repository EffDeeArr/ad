// Arberia Deathmatch: the run, the floors, the monsters, the guns and the powers, run by the server so co-op agrees. GPL v2 or later.
#include "g_local.h"
#include "vx.h"
#undef trap_Trace
// every trace also meets the breakable walls
void TraceV(trace_t*t,const vec3_t a,const vec3_t mn,const vec3_t mx,const vec3_t b,int pass,int mask){if(mask&CT_SOLID)mask|=CT_BOX;trap_Trace(t,a,mn,mx,b,pass,mask);if((mask&CT_SOLID)&&VXON)VxTrace(t,a,mn,mx,b);}
#define trap_Trace TraceV
static float cineT;
static struct{int on,mode,ph;}pv;static int rmods;
#define RMON(x) (rmods&RM_##x)
#define COST(v) (RMON(FREE)&&!RMON(THIN)?0:(v))
static void PvDie(int cn);static void PvSplash(const vec3_t at,float rad,float dm,int cn,gentity_t*skip,int fall);static void PvCards(int cn,int powers);static void PvPicked(int cn);static float PvSlow(int cn);static void PlayerTick(int cn,float dt);static void PushStats(int cn);static void Ability(int cn,int sl);
gentity_t ge[MAX_GENTITIES];gclient_t gc[MAX_CLIENTS];
static int now,nents,frozen,stage,flr,kindF,nleft,openX,overT,nextT,newRun,bossEnt,coop,wave,waveQ,vic;static float dt_,waveT,scaleP;static vec3_t startP,exitP;static float startA,zminW;static unsigned rs;
static vmCvar_t cvNew,cvFloor,cvBot,cvGod,cvKind,cvFox;
enum{SG_START,SG_PLAY,SG_NEXT,SG_OVER};
static int knT[MAX_GENTITIES];// thrown by a hit or a blast: only then can a monster go over an edge. Crowding never pushes one in
#define KNOCK(e) (knT[(e)->s.number]=now+900)
// ------------------------------------------------------------------ little helpers
static float R(void){rs=rs*1664525u+1013904223u;return((rs>>8)&0xffffff)/16777216.0f;}
static float rr(float a,float b){return a+(b-a)*R();}
static int ri(int a,int b){return a+(int)(R()*(b-a+1));}
static float clampf(float v,float a,float b){return v<a?a:v>b?b:v;}
void Com_Error(int l,const char*e,...){va_list a;char t[1024];va_start(a,e);Q_vsnprintf(t,sizeof t,e,a);va_end(a);trap_Error(t);}
void Com_Printf(const char*e,...){va_list a;char t[1024];va_start(a,e);Q_vsnprintf(t,sizeof t,e,a);va_end(a);trap_Print(t);}
#define ACTIVE(i) (gc[i].conn==2)
#define ALIVE(i) (gc[i].conn==2&&gc[i].k.started&&!gc[i].k.dead)
#define PW(c,p) ((c)->k.pw[PW_##p])
static gentity_t*Spawn(int et){int i;gentity_t*e;for(i=MAX_CLIENTS;i<ENTITYNUM_MAX_NORMAL;i++){e=&ge[i];if(e->inuse||(e->freeT&&now-e->freeT<400&&now-e->freeT>=0&&i<900))continue;break;}if(i>=ENTITYNUM_MAX_NORMAL-1)return NULL;
	memset(e,0,sizeof*e);e->inuse=1;e->s.number=i;e->et=e->s.eType=et;e->own=-1;e->r.ownerNum=ENTITYNUM_NONE;e->target=-1;if(i>=nents){nents=i+1;trap_LocateGameData(ge,nents,sizeof(gentity_t),&gc[0].ps,sizeof(gclient_t));}return e;}
static void LookTo(int to,int cn,int s){wpn_t*w=&gc[cn].k.w[s];signed char*d=w->dz;trap_SendServerCommand(to,va("wo %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d \"%s\" %d",cn,s,w->kind,w->look,w->tint,w->gf,d[0],d[1],d[2],d[3],d[4],d[5],d[6],d[7],d[8],d[9],w->nm,w->hue));}
// what everybody else carries, for somebody who watches them
static void LooksTo(int to){int i,s;for(i=0;i<MAXP;i++)if(i!=to&&ACTIVE(i)&&i<8)for(s=0;s<gc[i].k.nw;s++)LookTo(to,i,s);}
static void ChestOff(gentity_t*e);static void Free(gentity_t*e){if(e->et==ET_CHEST)ChestOff(e);trap_UnlinkEntity(e);{int n=e->s.number;memset(e,0,sizeof*e);e->s.number=n;e->freeT=now?now:1;}}
static void Place(gentity_t*e){VectorCopy(e->org,e->r.currentOrigin);VectorCopy(e->org,e->s.origin);VectorCopy(e->org,e->s.pos.trBase);e->s.pos.trType=TR_INTERPOLATE;trap_LinkEntity(e);}
static gentity_t*Ev(int ev,const vec3_t at,int parm){gentity_t*e;if(nents>980)return NULL;e=Spawn(ET_EVENTS+ev);if(!e)return NULL;e->life=.25f;e->s.eventParm=parm;e->s.time=now;VectorCopy(at,e->org);e->r.svFlags=SVF_BROADCAST;Place(e);return e;}
static void Snd(int n,const vec3_t at){gentity_t*e=Ev(EV_SND,at,0);if(e)e->s.otherEntityNum2=n;}
static void SndTo(int c,int n){trap_SendServerCommand(c,va("snd %d",n));}
static void Say(int c,const char*t){trap_SendServerCommand(c,va("msg \"%s\"",t));}
static int Vis(const vec3_t a,const vec3_t b,int mask){trace_t t;trap_Trace(&t,a,NULL,NULL,b,ENTITYNUM_NONE,mask);return t.fraction==1;}
static void Center(const gentity_t*e,vec3_t o){VectorCopy(e->org,o);o[2]+=e->h*.55f;}
static float owEyeUp;static void PEye(int i,vec3_t o){VectorCopy(gc[i].ps.origin,o);o[2]+=gc[i].ps.viewheight+owEyeUp;}
static void PMid(int i,vec3_t o){VectorCopy(gc[i].ps.origin,o);o[2]+=2;}
static float vectoyaw_(const vec3_t d){return atan2(d[1],d[0])*57.29578f;}
static float Dist2(const vec3_t a,const vec3_t b){return sqrt(Square(a[0]-b[0])+Square(a[1]-b[1]));}
static float fScl(int f){return pow(1.05,MIN(f,50)-1)*pow(1.06,MAX(0,f-50))*(pv.on?1:1+.33f*(MAX(1,coop)-1));}
static float fHp(int f){return fScl(f)*(f>25&&coop<2?1+.01f*(f-25):1);}
static float F6(int f){return f>=6?1.05f:1;}
// ------------------------------------------------------------------ the floor's grid, and the way to each player
#define MAXN 1024
static int gN;static float gS;static byte gG[MAXN*MAXN],gG0[300*300],gGs[300*300];static float gH[MAXN*MAXN];static short fl_[MAXP][MAXN*MAXN];static int flc[MAXP],flt[MAXP],quB[MAXN*MAXN];
static int CX(float x){return(int)floor(x/gS);}static int CY(float y){return(int)floor(-y/gS);}
static int CellOf(const vec3_t o){int x=CX(o[0]),y=CY(o[1]);return x<0||y<0||x>=gN||y>=gN?-1:y*gN+x;}
static int GOpen(int x,int y){return x>=0&&y>=0&&x<gN&&y<gN&&!gG[y*gN+x];}
static void OwNav(void){int i,x,y;gN=OWN;gS=64;for(i=0;i<OWN*OWN;i++){x=i%OWN;y=i/OWN;gG[i]=OW.g[i]||!x||!y||x==OWN-1||y==OWN-1?1:OW.blk[i]?4:0;gH[i]=gG[i]&1?9:OwZ(x+.5f,y+.5f);}}
static void NavLoad(const char*map){fileHandle_t f;int n=trap_FS_FOpenFile(va("maps/%s.nav",map),&f,FS_READ);gN=0;gS=64;if(n<=0||!f)return;trap_FS_Read(&gN,4,f);trap_FS_Read(&gS,4,f);if(gN>MAXN)gN=MAXN;trap_FS_Read(gG,gN*gN,f);{int i;for(i=0;i<gN*gN;i++)gG[i]&=7;if(gN<=300)memcpy(gG0,gG,gN*gN);}trap_FS_Read(gH,gN*gN*4,f);trap_FS_FCloseFile(f);}
static void FlowFrom(int p,const vec3_t src,int every){int c,h=0,t=0,i,x,y,nx,ny,n;static const int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};if(p>=MAXP||!gN)return;c=CellOf(src);if(c<0||(c==flc[p]&&now-flt[p]<900)||now-flt[p]<every)return;if(gG[c]){for(i=0;i<4;i++)if(GOpen(c%gN+dx[i],c/gN+dy[i])){c+=dx[i]+dy[i]*gN;break;}if(gG[c])return;}
	flc[p]=c;flt[p]=now;memset(fl_[p],-1,gN*gN*sizeof(short));fl_[p][c]=0;quB[t++]=c;while(h<t){c=quB[h++];x=c%gN;y=c/gN;for(i=0;i<4;i++){nx=x+dx[i];ny=y+dy[i];if(!GOpen(nx,ny))continue;n=ny*gN+nx;if(fl_[p][n]>=0||(gH[c]-gH[n]>.5f))continue;if(gN>300&&fl_[p][c]>44)continue;fl_[p][n]=fl_[p][c]+1;quB[t++]=n;}}}
static void Flow(int p){FlowFrom(p,gc[p].ps.origin,150);}
static int FlowDirO(int p,const vec3_t org,vec3_t d);
static int FlowDir(int p,const gentity_t*e,vec3_t d){return FlowDirO(p,e->org,d);}
static int FlowDirO(int p,const vec3_t org,vec3_t d){int c=CellOf(org),x,y,i,b=9999,bx=0,by=0,nx,ny,v;static const int dx[8]={1,-1,0,0,1,1,-1,-1},dy[8]={0,0,1,-1,1,-1,1,-1};if(p>=MAXP||c<0)return 0;x=c%gN;y=c/gN;if(fl_[p][c]>=0)b=fl_[p][c];
	for(i=0;i<8;i++){nx=x+dx[i];ny=y+dy[i];if(!GOpen(nx,ny))continue;if(i>3&&(!GOpen(nx,y)||!GOpen(x,ny)))continue;v=fl_[p][ny*gN+nx];if(v<0||v>=b)continue;b=v;bx=nx;by=ny;}
	if(b==9999||(!bx&&!by))return 0;d[0]=(bx+.5f)*gS-org[0];d[1]=-(by+.5f)*gS-org[1];d[2]=0;return VectorNormalize(d)>0;}
// the floor under a spot, even one that is up against a wall or inside it
static int Floor(vec3_t o){int i,a,c,h;static const float R[6]={0,8,16,26,38,52},U[3]={14,3,40};for(i=0;i<6;i++)for(a=0;a<(i?12:1);a++)for(h=0;h<3;h++){trace_t t;vec3_t p,e,mn={-3,-3,0},mx={3,3,4};int k,sk=ENTITYNUM_NONE;VectorCopy(o,p);p[0]+=cos(a*.5236f)*R[i];p[1]+=sin(a*.5236f)*R[i];c=CellOf(p);if(c>=0&&(gG[c]&3))continue;p[2]+=U[h];VectorCopy(p,e);e[2]-=600;
	for(k=0;k<3;k++){trap_Trace(&t,p,mn,mx,e,sk,CT_SOLID);if(t.entityNum>=ENTITYNUM_WORLD)break;sk=t.entityNum;}if(t.startsolid||t.allsolid||t.fraction==1||t.plane.normal[2]<.6f)continue;VectorCopy(t.endpos,o);return 1;}return 0;}
static int DropTo(vec3_t o,float r,float up){trace_t t;vec3_t a,b,mn,mx;VectorSet(mn,-r,-r,0);VectorSet(mx,r,r,40);VectorCopy(o,a);a[2]+=up;VectorCopy(o,b);b[2]-=400;trap_Trace(&t,a,mn,mx,b,ENTITYNUM_NONE,CT_SOLID);if(t.startsolid||t.allsolid||t.fraction==1)return 0;VectorCopy(t.endpos,o);return 1;}
static int RandSpot(vec3_t o,const vec3_t away,float mind){int i,x,y;for(i=0;i<400;i++){x=ri(1,gN-2);y=ri(1,gN-2);if(!GOpen(x,y)||!GOpen(x+1,y)||!GOpen(x,y+1)||!GOpen(x-1,y)||!GOpen(x,y-1))continue;VectorSet(o,(x+.5f)*gS,-(y+.5f)*gS,gH[y*gN+x]*gS+2);if(Dist2(o,away)<mind)continue;if(fl_[0][y*gN+x]<0&&flc[0]>=0)continue;if(DropTo(o,16,8))return 1;}return 0;}
// ------------------------------------------------------------------ weapons
static int OwOnF(void);
static void MakeAdj(wpn_t*w){const wt_t*b=&WT[w->kind];float best=.3f,v;int a=0;
#define POS(v,lo,hi) ((hi)>(lo)?((v)-(lo))/((hi)-(lo)):.5f)
#define TRY(x,up,dn) v=(x)-.5f;if(fabs(v)>=best){best=fabs(v);a=v>0?up:dn;}
	TRY(POS(w->dmg,b->d0,b->d1),1,2)if(w->kind!=W_CHAINFLAIL){TRY(POS(w->rate,b->r0,b->r1),b->melee?4:3,5)}
	if(b->melee){TRY(POS(w->range,b->range*.9f,b->range*1.1f),6,7)}else{TRY(POS(w->mag,b->mag*.8f,b->mag*1.25f),8,9)TRY(1-POS(w->rt,b->rt*.85f,b->rt*1.2f),10,11)if(b->spr>0){TRY(POS(w->spr,b->spr*.85f,b->spr*1.15f),12,13)}}w->adj=a;}
static void GenW(wpn_t*w,int k){const wt_t*t=&WT[k];memset(w,0,sizeof*w);w->kind=k;w->hue=ri(0,359);w->dmg=rr(t->d0,t->d1);w->rate=rr(t->r0,t->r1);w->pel=ri(t->p0,t->p1);w->spr=t->spr*rr(.85f,1.15f);w->mag=(int)(t->mag*rr(.8f,1.25f)+.5f);w->rt=t->rt*rr(.85f,1.2f);w->range=t->range*rr(.9f,1.1f);w->kb=t->kb;w->pi=t->pi;
	w->kb*=rr(.85f,1.15f);if(!pv.on){if(k==W_SNIPER&&coop<2){w->mag=3;w->rate*=1.25f;}if(k==W_TWINDAGGERS)w->dmg*=1.25f;if(k==W_FANGUN)w->dmg*=1.05f;}w->dmg=(int)(w->dmg+.5f);if(!t->melee&&w->mag<1)w->mag=1;w->perk=t->perk?t->perk:ri(0,4);MakeAdj(w);
	if(R()<.22f){do w->minor=ri(1,4);while(k==W_CHAINFLAIL&&w->minor==MIN_SWIFT);if(w->minor==MIN_KEEN)w->cc=.15f;if(w->minor==MIN_SWIFT)w->rate*=1.12f;if(w->minor==MIN_SIPHON)w->ls=.04f;if(w->minor==MIN_ROOMY){if(t->melee){w->range*=1.2f;w->kb*=1.2f;}else{w->mag=(int)(w->mag*1.35f+.5f);w->rt*=.85f;}}}}
static int MagOf(gclient_t*c,int s){return WT[c->k.w[s].kind].melee?0:MAX(1,(int)(c->k.w[s].mag*c->k.mm+.5f));}
static int IsMelee(gclient_t*c){return c->k.nw>0&&WT[c->k.w[c->k.cur].kind].melee;}
// ------------------------------------------------------------------ powers
// does this power do anything for this weapon?
static int WpUse(gclient_t*c,const wpn_t*w,int p){int k=w->kind,ml=WT[k].melee,fl=k==W_CHAINFLAIL,gl=k==W_GRENADELAUNCHER;switch(p){case PW_PIERCE:case PW_RECALL:return!ml&&!gl;case PW_RL:case PW_MM:case PW_LOADER:return!ml;
	case PW_QDRAW:case PW_ADREN:case PW_ROF:case PW_PRF:case PW_CFURY:case PW_INSTL:return!fl;// the flail has no swing rate
	case PW_AIMBOT:case PW_RANGI:return!gl;case PW_BMESS:return!gl&&(!ml||fl||c->k.pw[PW_CRIT]>0||w->cc>0);}return 1;}
static int OwCarried(const wpn_t**w);
static int Carried(gclient_t*c,const wpn_t**w){int n=0,i;if(OwOnF())return OwCarried(w);for(i=0;i<c->k.nw&&i<2;i++)w[n++]=&c->k.w[i];return n;}
static int WpOk(gclient_t*c,int p){const wpn_t*w[8];int i,n=Carried(c,w);if(p==PW_DEFLECT||p==PW_OSHIELD){for(i=0;i<n;i++)if(!WT[w[i]->kind].melee)return 0;return n>0;}for(i=0;i<n;i++)if(WpUse(c,w[i],p))return 1;return!n;}
// how many you can hold: fire builds up on a Flamethrower, and co-op allows one frag grenade
static int PwMax(gclient_t*c,int p){if(p==PW_EMBER)return c->k.nw&&c->k.w[c->k.cur].kind==W_FLAMETHROWER?5:1;if(p==PW_FRAG&&(coop>1||pv.on))return 1;return POW[p].max;}
static int PowOk(gclient_t*c,int p){const pow_t*q=&POW[p];int n=c->k.pw[p];if(q->shop)return 0;if(PwMax(c,p)&&n>=PwMax(c,p))return 0;if(q->mp&&coop<2)return 0;if(!WpOk(c,p))return 0;
	switch(p){case PW_DUO:return c->k.nw==2&&!WT[c->k.w[0].kind].melee&&!WT[c->k.w[1].kind].melee&&coop<2;case PW_DOWNED:return coop>1;case PW_TURRET:return!c->k.pw[PW_STURRET];case PW_CDR:return c->k.cdr<2.999f;
	case PW_HOOKS:case PW_MESSIAH:return kindF!=K_S15;}return 1;}
static int StatRoll(int p){return POW[p].stat?ri(POW[p].lo,POW[p].hi):0;}
static int Sample(gclient_t*c,opt_t*o,int n,int rare,int stats){int i,j,t,got=0,ab=0,p;for(t=0;t<900&&got<n;t++){p=ri(0,PW_COUNT-1);if(!!POW[p].rare!=rare||(POW[p].stat&&!stats)||!PowOk(c,p))continue;for(j=0;j<got;j++)if(o[j].val==p)break;if(j<got)continue;if(POW[p].act&&!c->k.pw[p]){int u=0;for(i=0;i<4;i++)if(c->k.slots[i])u++;if(ab>=2||u>=4)continue;ab++;}
	memset(&o[got],0,sizeof(opt_t));o[got].type='p';o[got].val=p;o[got].w.mag=StatRoll(p);got++;}return got;}
static void GenThree(gclient_t*c,opt_t*o,int nomelee){int i,j,t,ok,m;for(t=0;t<40;t++){m=0;for(i=0;i<3;i++){do{ok=1;j=ri(0,W_COUNT-1);if(nomelee&&WT[j].melee)ok=0;for(int q=0;q<i;q++)if(o[q].w.kind==j)ok=0;}while(!ok);memset(&o[i],0,sizeof(opt_t));o[i].type='w';GenW(&o[i].w,j);m+=WT[j].melee;}if(m||nomelee||R()<.4f)break;}}
// a fresh Energy Shield on top of whatever another power gives
static void EShield(gclient_t*c){float es=50+25*(PW(c,ESHIELD)-1);if(!PW(c,ESHIELD))return;c->k.ss=MAX(0,c->k.ss)-MIN(c->esd,MAX(0,c->k.ss))+es;c->esd=es;}
static plog_t plg[MAXP];static void Give(int cn,int p,int v){gclient_t*c=&gc[cn];int i;if(p<0||p>=PW_COUNT)return;if(p==PW_STURRET&&PW(c,TURRET)){c->k.pw[PW_TURRET]=0;for(i=0;i<4;i++)if(c->k.slots[i]==PW_TURRET+1)c->k.slots[i]=0;}
	if(POW[p].act&&!c->k.pw[p])for(i=0;i<4;i++)if(!c->k.slots[i]){c->k.slots[i]=p+1;c->abcd[i]=0;break;}c->k.pw[p]++;if(POW[p].rare)c->k.pw[p]=1;if(plg[cn].pn<120){plg[cn].p[plg[cn].pn]=p;plg[cn].f[plg[cn].pn++]=flr;}
	if(POW[p].stat){float t=c->k.stp[p];c->k.stp[p]=p==PW_HP||p==PW_SPD||p==PW_LUCK||p==PW_MM?t+v:p==PW_ARMOR?(1-(1-t/100)*(1-v/100.f))*100:((1+t/100)*(1+v/100.f)-1)*100;}
	switch(p){case PW_DMG:c->k.dm*=1+v/100.f;break;case PW_ROF:c->k.rf*=1+v/100.f;break;case PW_HP:c->k.mhp+=v;c->k.hp=c->k.mhp;break;case PW_SPD:c->k.sp=1+c->k.stp[p]/100+c->k.spd;break;case PW_ARMOR:c->k.ar*=1-v/100.f;break;case PW_LUCK:c->k.luck+=v/100.f;break;case PW_RL:c->k.rl*=1+v/100.f;break;case PW_MM:c->k.mm=1+c->k.stp[p]/100;for(i=0;i<c->k.nw;i++){c->k.ammo[i]=MagOf(c,i);c->rel[i]=0;}break;case PW_CDR:c->k.cdr=MIN(3,c->k.cdr*(1+v/100.f));break;case PW_JUMP:c->k.jm*=1+v/100.f;break;
	case PW_QDRAW:c->k.rf*=1.2f;break;case PW_GLASS:c->k.dm*=1.5f;c->k.mhp*=.7f;c->k.hp=MIN(c->k.hp,c->k.mhp);break;case PW_SSHIELD:c->k.ss=50;break;case PW_ESHIELD:if(!pv.on)EShield(c);break;case PW_DUAL:c->menuq=MN_WEAPON2;break;}
	{static const char q[]="";(void)q;}}
// ------------------------------------------------------------------ cards
// a stat's running total with one more roll added, worked out the way the original does
static int StatNow(gclient_t*c,int p){float t=c->k.stp[p];return p==PW_ARMOR?(int)((1-(1-t/100))*100+.5f):(int)(t+.5f);}
static int StatTot(gclient_t*c,int p,int v){float t=c->k.stp[p];if(!POW[p].stat||!c->k.pw[p])return 0;switch(p){case PW_HP:case PW_SPD:case PW_LUCK:case PW_MM:return(int)(t+v+.5f);case PW_ARMOR:return(int)((1-(1-t/100)*(1-v/100.f))*100+.5f);default:return(int)(((1+t/100)*(1+v/100.f)-1)*100+.5f);}}
static const char*nxtM_(void){static char m[64];trap_Cvar_VariableStringBuffer("mapname",m,64);return m;}
static void SendMenu(int cn,const char*title,const char*sub,const char*none){
#ifdef ARB_TEST
	Com_Printf("MENUOPEN cn %d t %d flr %d stage %d kind %d mid %d map %s: %s\n",cn,now/1000,flr,stage,gc[cn].menu,gc[cn].mid+1,nxtM_(),title);
#endif
	gclient_t*c=&gc[cn];char b[1000];int i;wpn_t*w;Com_sprintf(b,sizeof b,"cards %d %d \"%s\" \"%s\" \"%s\" %d",++c->mid,c->menu,title,sub,none,c->nopt);
	for(i=0;i<c->nopt;i++){opt_t*o=&c->opt[i];if(o->type=='w'){w=&o->w;Q_strcat(b,sizeof b,va(" w %d %d %d %d %d %d %d %d %d %d %d %d \"%s\"",o->cost,w->kind,w->perk,w->minor,w->adj,w->pel,w->mag,w->pi,(int)(w->dmg*10),(int)(w->rate*100),(int)(w->rt*100),(int)(w->range*100),w->nm));}
		else Q_strcat(b,sizeof b,va(" %c %d %d %d %d %d",o->type,o->sold?-1:o->cost,o->val,o->w.mag,o->type=='p'?c->k.pw[o->val]:0,o->type=='p'?StatTot(c,o->val,o->w.mag):0));}
 {int has=0;for(i=0;i<c->nopt;i++)if(c->opt[i].type=='w')has=1;if(has&&!pv.on&&c->k.nw&&c->menu!=MN_WEAPON){w=&c->k.w[c->k.cur];Q_strcat(b,sizeof b,va(" v %d %d %d %d %d %d %d %d %d \"%s\"",w->kind,w->pel,w->mag,(int)(w->dmg*10),(int)(w->rate*100),(int)(w->rt*100),(int)(w->range*100),(int)((c->k.mm>0?c->k.mm:1)*100),w->perk,w->nm));}}
	trap_SendServerCommand(cn,b);}
static void MenuWeapon(int cn){gclient_t*c=&gc[cn];c->menu=MN_WEAPON;c->nopt=3;if(RMON(ARSENAL)&&!pv.on){c->nopt=0;trap_SendServerCommand(cn,"ldt 4 0 0 0 -1");return;}GenThree(c,c->opt,0);if(R()<.15f||cvKind.integer==99){memset(&c->opt[2],0,sizeof(opt_t));c->opt[2].type='g';}SendMenu(cn,"Roll your weapon","Three rolled for this run.","");}
static void MenuPower(int cn){gclient_t*c=&gc[cn];c->menu=MN_POWER;c->nopt=Sample(c,c->opt,3,0,0);SendMenu(cn,"Roll your power","This is the first piece of your build.","");}
static void MenuNext(int cn){gclient_t*c=&gc[cn];int b=flr%5==0||bossEnt==-2;c->menu=MN_NEXT;c->nopt=Sample(c,c->opt,(b?4:3)+PW(c,OPT),b,1);if(!b&&R()<.01f&&c->nopt)Sample(c,c->opt,1,1,0);SendMenu(cn,b?"Boss down":va("Floor %d cleared",flr),b?"Boss reward: pick one of four RARE powers, or none.":"Take one upgrade.","Take none");}
static void MenuChest(int cn){gclient_t*c=&gc[cn];c->menu=MN_CHEST;c->nopt=Sample(c,c->opt,3+PW(c,OPT),0,0);SendMenu(cn,"Hidden chest","A power was stashed here.","Take none");}
// what a cursed chest offers: three copies of a power, and what they cost you
static const char CBOON[13][2]={{PW_VAMP,0},{PW_BOOM,1},{PW_CRIT,2},{PW_REGEN,1},{PW_PIERCE,3},{PW_THORNS,4},{PW_BOUNTY,2},{PW_ZERK,0},{PW_CHAIN,5},{PW_EXEC,2},{PW_CORPSE,4},{PW_MOMENTUM,1},{PW_LOADER,3}};
static int CurN(gclient_t*c,int p){int m=PwMax(c,p);return m>0?MAX(0,MIN(3,m-c->k.pw[p])):3;}
static void MenuCurse(int cn){gclient_t*c=&gc[cn];int o[13],i,j,n=0,t;for(i=0;i<13;i++)o[i]=i;for(i=12;i>0;i--){j=ri(0,i);t=o[i];o[i]=o[j];o[j]=t;}c->menu=MN_CURSE;for(i=0;i<13&&n<3+PW(c,OPT);i++){int p=CBOON[o[i]][0];if(!PowOk(c,p)||CurN(c,p)<1)continue;memset(&c->opt[n],0,sizeof(opt_t));c->opt[n].type='p';c->opt[n].val=p;c->opt[n].w.mag=1000+CurN(c,p)*10+CBOON[o[i]][1];n++;}c->nopt=n;SendMenu(cn,"Cursed chest","Great power, terrible price. Choose carefully.","Walk away");}
static void Curse(gclient_t*c,int k){switch(k){case 0:c->k.ar*=1.2f;break;case 1:c->k.mhp=(int)(c->k.mhp*.8f+.5f);c->k.hp=MIN(c->k.hp,c->k.mhp);break;case 2:c->k.dm*=.85f;break;case 3:c->k.rf*=.85f;break;case 4:c->k.spd-=.1f;c->k.sp=1+c->k.stp[PW_SPD]/100+c->k.spd;break;case 5:c->k.rl*=.8f;c->k.msw=(c->k.msw>0?c->k.msw:1)*.8f;break;}}
static void MenuWeapon2(int cn){gclient_t*c=&gc[cn];c->menu=MN_WEAPON2;c->nopt=3;GenThree(c,c->opt,PW(c,DUO));SendMenu(cn,"Pick your second weapon","Swap with the scroll wheel or 1 and 2.","");}
static void MenuShop(int cn,int again){gclient_t*c=&gc[cn];int i;c->menu=MN_SHOP;if(!again&&!c->noded){c->noded=1;c->nopt=Sample(c,c->opt,3,0,1);if(c->nopt==3&&R()<.25f&&Sample(c,&c->opt[2],1,1,0))c->opt[2].cost=150+5*ri(0,2);
		if(kindF==K_NOIR&&!PW(c,CIGAR)){c->opt[0].val=PW_CIGAR;c->opt[0].w.mag=0;c->opt[0].cost=30;}
		for(i=0;i<c->nopt;i++)if(!c->opt[i].cost)c->opt[i].cost=40+5*ri(0,8);for(i=0;i<c->nopt;i++)c->opt[i].cost=COST(c->opt[i].cost);memset(&c->opt[c->nopt],0,2*sizeof(opt_t));c->opt[c->nopt].type='h';c->opt[c->nopt++].cost=COST(5);c->opt[c->nopt].type='s';c->opt[c->nopt++].cost=COST(10);}
	SendMenu(cn,"Shop",PW(c,BLOOD)?va("You have $%d. Short on money? Pay the rest in HP.",c->k.money):va("You have $%d.",c->k.money),"Leave");}
static void MenuPrize(int cn,int k){static const signed char T[6][5]={{W_NINJASWORD,-1},{W_HANDCANNON,W_SCATTERGUN,W_LANCE,-1},{W_SNIPER,W_MARKSMAN,W_QUAKEHAMMER,-1},{W_NEEDLER,W_TWINDAGGERS,W_RATTLER,-1},{W_REAPERAXE,W_FANGUN,W_FLAMETHROWER,-1},{W_GRENADELAUNCHER,W_MINIGUN,W_REAPERAXE,W_HANDCANNON,-1}};static const char*const PRE[6][7]={{"Verdant","Oakheart","Briarbound","Mossblood","Wildroot","Thornsworn","Elderbark"},{"Wyrmbone","Sandfang","Dunecaller","Sunscour"},{"Rimeheart","Glacier","Frostbite","Avalanche"},{"Mirefang","Bogmother's","Leechkiss","Swampsong"},{"Harvest","Strawman's","Crowcaller","Last Sheaf"},{"Cinderborn","Ashen","Emberheart","Molten"}};
	static const char*const LN[6]={"The Thornwarden","The Dune Wyrm","The Frost Colossus","The Bog Mother","The Straw King","The Cinder Lord"};static const int PK[6]={0,0,PERK_FREEZE,PERK_LEECH,PERK_BURN,PERK_BURN};static const char*const NO[W_COUNT]={[W_NINJASWORD]="Greatsword",[W_HANDCANNON]="Hand Cannon",[W_SNIPER]="Longrifle",[W_MARKSMAN]="Rifle",[W_QUAKEHAMMER]="Maul",[W_NEEDLER]="Stinger",[W_TWINDAGGERS]="Fangs",[W_REAPERAXE]="Reaper",[W_FANGUN]="Fan",[W_FLAMETHROWER]="Torch",[W_GRENADELAUNCHER]="Mortar",[W_MINIGUN]="Gatling"};
	gclient_t*c=&gc[cn];int n=0,t;wpn_t*w=&c->opt[0].w;while(T[k][n]>=0)n++;t=T[k][ri(0,n-1)];memset(&c->opt[0],0,sizeof(opt_t));GenW(w,t);w->dmg*=rr(2,2.45f)*(1+flr*.03f);w->rate*=rr(.95f,1.2f);if(!k){w->dmg*=2.1f;w->rate*=rr(.58f,.68f);w->range=rr(2.4f,2.75f);w->kb=rr(.8f,1.1f);}if(PK[k]&&R()<.6f)w->perk=PK[k];Com_sprintf(w->nm,36,"%s %s%s",PRE[k][ri(0,k?3:6)],NO[t]?NO[t]:WT[t].n,R()<.4f?va(" %s",ri(0,1)?"of Ruin":"of Kings"):"");
	c->opt[0].type='w';c->nopt=1;c->menu=MN_PRIZE;SendMenu(cn,va("%s falls",LN[k]),"Its prize, made for no one else:",va("Keep your %s",WT[c->k.w[c->k.cur].kind].n));}
static void CloseMenu(int cn){gc[cn].menu=0;trap_SendServerCommand(cn,"nocards");}
static void NewKeep(keep_t*k){char n[32];{int i;for(i=0;i<MAXP;i++)if(k==&gc[i].k)memset(&plg[i],0,sizeof plg[i]);}Q_strncpyz(n,k->name,32);memset(k,0,sizeof*k);Q_strncpyz(k->name,n,32);k->rr=2;k->hp=k->mhp=100;k->dm=k->rf=k->sp=k->rl=k->mm=k->cdr=k->jm=k->ar=1;}
static void NextMap(void);static void PlacePlayer(int cn);
static void SendLook(int cn,int s){{int i;for(i=0;i<8&&i<MAXP;i++)if(i!=cn&&cn<8&&ACTIVE(i))LookTo(i,cn,s);}wpn_t*w=&gc[cn].k.w[s];signed char*d=w->dz;trap_SendServerCommand(cn,va("wl %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d \"%s\" %d",s,w->kind,w->look,w->tint,w->gf,d[0],d[1],d[2],d[3],d[4],d[5],d[6],d[7],d[8],d[9],w->nm,w->hue));}
static int owOn;static float ldX=19,ldY=19,ldR=13.1f,ldP[8];static int ldNP;static void OwKill(gentity_t*e);static int OwHit(gentity_t*e,int cn);static void OwPeace(gentity_t*e,float dt);static void OwDeath(void);static float OwArmor(void);static float OwSpeed(void);static int OwOnF(void);static int MoneyCap(void){if(OwOnF())return PW(&gc[0],RICH)?5000:2500;int i;for(i=0;i<MAXP;i++)if(ACTIVE(i)&&PW(&gc[i],RICH))return coop>1&&!pv.on?800:500;return coop>1&&!pv.on?400:200;}
static void AddMoney(int cn,int v){gclient_t*c=&gc[cn];if(RMON(THIN))return;if(RMON(BOUNTY))v*=2;c->k.money=MIN(MoneyCap(),c->k.money+v);}
static void MenuAug(int cn,int t,const int*ex,int nex);static void AugPick(int cn,int i);static float ModsHurt(int cn,float d,gentity_t*src,float hp0);static void ModsHurtAfter(int cn,float d,gentity_t*src);static int ModsDie(int cn);static void ModsKill(gentity_t*e,int cn);static float ModsHit(gentity_t*e,float a,int cn,const wpn_t*w,int zone);static void ModsAfter(gentity_t*e,float a,int cn,const wpn_t*w,float hp0,const vec3_t eo);static void ModsEnemy(gentity_t*e);static void ModsProj(gentity_t*b);static void ModsE(gentity_t*e,float dt,int cn,float d,int see);static float ModsSpd(gentity_t*e);static float ModsDmg(gentity_t*e);
static void Pick(int cn,int i){gclient_t*c=&gc[cn];int m=c->menu;opt_t*o=i>=0&&i<c->nopt?&c->opt[i]:NULL;if(!m)return;
	if(m==MN_AUG){AugPick(cn,i);return;}
	switch(m){case MN_WEAPON:if(!o)return;if(o->type=='g'){c->menu=MN_GUNSMITH;trap_SendServerCommand(cn,"gunsmith");return;}c->k.w[0]=o->w;SendLook(cn,0);c->k.nw=1;c->k.cur=0;c->k.ammo[0]=MagOf(c,0);if(pv.on)PvCards(cn,1);else MenuPower(cn);return;
	case MN_POWER:if(!o&&c->nopt)return;if(o)Give(cn,o->val,o->w.mag);if(pv.on){CloseMenu(cn);PvPicked(cn);return;}c->k.started=1;CloseMenu(cn);if(!c->ps.stats[ST_HP])PlacePlayer(cn);break;
	case MN_WEAPON2:if(!o)return;c->k.w[1]=o->w;SendLook(cn,1);c->k.nw=2;c->k.ammo[1]=MagOf(c,1);CloseMenu(cn);if(stage==SG_NEXT)c->menuq=-1;break;
	case MN_NEXT:if(o)Give(cn,o->val,o->w.mag);if(RMON(TWIN)&&!c->twin2){c->twin2=1;if(c->menuq!=MN_WEAPON2){c->nopt=Sample(c,c->opt,3,0,0);SendMenu(cn,"Twin powers","Your second upgrade for this floor.","Take none");return;}}if(c->menuq==MN_WEAPON2){c->menuq=0;MenuWeapon2(cn);return;}CloseMenu(cn);c->menuq=-1;break;
	case MN_CURSE:if(o){int n=(o->w.mag-1000)/10,q=o->w.mag%10,p=o->val;while(n-->0)Give(cn,p,0);Curse(c,q);SndTo(cn,SQ_CURSED);}CloseMenu(cn);break;
	case MN_CHEST:if(o)Give(cn,o->val,o->w.mag);if(c->menuq==MN_WEAPON2){c->menuq=0;MenuWeapon2(cn);return;}CloseMenu(cn);break;
	case MN_SHOP:if(!o){CloseMenu(cn);break;}if(o->sold)return;if(o->type=='p'&&PwMax(c,o->val)&&c->k.pw[o->val]>=PwMax(c,o->val))return;
		{int sh=o->cost-c->k.money;if(sh>0){if(!PW(c,BLOOD)||c->k.hp<=sh+1){SndTo(cn,SQ_NOPE);return;}c->k.hp-=sh;c->k.money=0;SndTo(cn,SQ_BLOODPAY);}else c->k.money-=o->cost;SndTo(cn,SQ_BUY);}
		if(o->type=='p'){o->sold=1;Give(cn,o->val,o->w.mag);}else if(o->type=='h'){c->k.hp=MIN(c->k.mhp,c->k.hp+20);SndTo(cn,SN_PICK);}else{float r=R();if(r<.02f){opt_t q;if(Sample(c,&q,1,1,0)){Give(cn,q.val,0);Say(cn,va("Scratch-off: %s",POW[q.val].n));}}else if(r<.08f){AddMoney(cn,100);Say(cn,"Scratch-off: you won $100");}else if(r<.28f){AddMoney(cn,20);Say(cn,"Scratch-off: you won $20");}else Say(cn,"Scratch-off: nothing");}
		if(c->menuq==MN_WEAPON2){c->menuq=0;MenuWeapon2(cn);return;}MenuShop(cn,1);return;
	case MN_PRIZE:if(o){c->k.w[c->k.cur]=o->w;c->k.ammo[c->k.cur]=MagOf(c,c->k.cur);c->rel[c->k.cur]=0;SendLook(cn,c->k.cur);SndTo(cn,SQ_TAKEW);}CloseMenu(cn);return;
	case MN_DSHOP:if(!o){CloseMenu(cn);break;}if(o->sold)return;{int sh=o->cost-c->k.money,bl=0;if(sh>0){if(!PW(c,BLOOD)||c->k.hp<=sh+1){SndTo(cn,SQ_NOPE);Say(cn,"Not enough money.");CloseMenu(cn);return;}c->k.hp-=sh;c->k.money=0;bl=sh;}else c->k.money-=o->cost;c->dopt[i].sold=o->sold=1;SndTo(cn,SQ_BUY);CloseMenu(cn);Give(cn,o->val,0);Say(cn,bl?va("Paid in blood: %d HP",bl):"It's dangerous to go alone! Take this");if(c->menuq==MN_WEAPON2){c->menuq=0;MenuWeapon2(cn);}}return;
	case MN_OVER:break;}}
// ------------------------------------------------------------------ hurting players
static void Dir(int cn,const vec3_t from){vec3_t d;VectorSubtract(from,gc[cn].ps.origin,d);gc[cn].ps.persistant[PE_HURTYAW]=(int)vectoyaw_(d);gc[cn].ps.persistant[PE_HURTS]++;}
static void VxBlast(const vec3_t at,float r);
static void Boom(const vec3_t at,float r){VxBlast(at,r);Ev(EV_BOOM,at,(int)(r*10));Snd(SN_BOOM,at);}
enum{VS_INTRO,VS_IDLE,VS_SLAM,VS_BEAM,VS_ORBS,VS_PIPES,VS_GRAV,VS_ROAR,VS_STUN,VS_DIE};
static struct{int on,st,ph,broken[2],last,done,charge,tg,ns,sk[2],flood,ev;float tm,cd,fa,lift,tilt,lean,eye,core,jaw,curl[2],hsp[2],hhp[2],sumT,ltT,t;vec3_t hand[2],ht[2],sp[2],C;gentity_t*e,*px[5];}vb;
static float VhalDmg(gentity_t*e,float a);static float VbMult(int k);static void VbHurt(gentity_t*part,float a);
#include "g_west.h"
static void DamageE(gentity_t*e,float a,int cn,const wpn_t*w,int zone,const vec3_t dir,int flags);static void CircDie(gentity_t*e);static void KillE(gentity_t*e,int cn);static void MonHit(gentity_t*e,int zone,int cn);static void MonDie(gentity_t*e,int cn);static void MonHurt(gentity_t*v,gentity_t*a,float d);static int KindThink(gentity_t*e,int cn,float d,int see,float dt,const vec3_t u,const vec3_t w,gentity_t*foe,float cap,int zok);static void OpenExit(void);static void CrHurt(gentity_t*c,float a,const vec3_t d);static void ArShove(gentity_t*e,float x,float y,int big);
// monsters made of meat burst; people, machines, knights and aliens do not
static int GoreOk(const gentity_t*e){return!(e->hum||e->tur||e->rb||e->acid||e->boss==BS_WARD||e->boss==BS_VHAL||e->boss==BS_KNIGHT||e->boss==BS_VESP);}
static float splK;static const wpn_t*splW;static void Splash(const vec3_t at,float rad,float dm,int cn,gentity_t*skip,int fall){int i;vec3_t c;float d;if(pv.on)PvSplash(at,rad,dm,cn,skip,fall);else WestBlast(at,rad,dm,cn);for(i=MAX_CLIENTS;i<nents;i++){gentity_t*e=&ge[i];if(!e->inuse||(e->et!=ET_ENEMY&&e->et!=ET_HAND&&e->et!=ET_CRATE)||e->dead||e==skip||!e->r.contents)continue;Center(e,c);if(e->et==ET_CRATE){if(Distance(c,at)<rad*TILE){vec3_t v;VectorSubtract(c,at,v);VectorNormalize(v);CrHurt(e,dm*.6f,v);}continue;}{int q;d=0;for(q=0;q<3;q++){float z=MAX(0,fabs(at[q]-(e->org[q]+(e->r.mins[q]+e->r.maxs[q])/2))-(e->r.maxs[q]-e->r.mins[q])*.35f);d+=z*z;}d=sqrt(d);}if(d>rad*TILE)continue;if(e->boss!=BS_VESP&&!Vis(at,c,CT_SOLID))continue;DamageE(e,dm*(fall?1-splK*MAX(0,d)/(rad*TILE):1),cn,splW,2,NULL,splW?2:1);}}
// remembers the floor each power and weapon first turned up on
static void KeepLog(int cn){keep_t*k=&gc[cn].k;int i,j;{plog_t*l=&plg[cn];for(i=0;i<k->nw;i++){const char*n=WpnName(&k->w[i]);for(j=0;j<l->wn;j++)if(!Q_stricmpn(l->ws[j],n,47))break;if(j<l->wn||l->wn==24)continue;l->wn++;l->wk[j]=k->w[i].kind;l->wf[j]=flr;Q_strncpyz(l->ws[j],n,48);}}for(i=0;i<PW_COUNT;i++)if(k->pw[i]&&!k->pwf[i])k->pwf[i]=flr;for(i=0;i<k->nw;i++){const char*n=WpnName(&k->w[i]);for(j=0;j<k->whn;j++)if(k->whk[j]==k->w[i].kind&&!Q_stricmpn(k->whs[j],n,35))break;if(j<k->whn)continue;if(k->whn==8){for(j=1;j<8;j++){k->whk[j-1]=k->whk[j];k->whf[j-1]=k->whf[j];memcpy(k->whs[j-1],k->whs[j],36);}k->whn=7;}j=k->whn++;k->whk[j]=k->w[i].kind;k->whf[j]=flr;Q_strncpyz(k->whs[j],n,36);}}
static void LedSend(int cn,int res){gclient_t*c=&gc[cn];char w[200]="",p[700]="";int i;KeepLog(cn);{char q[900]="",z[300]="";for(i=0;i<c->k.whn;i++)Q_strcat(q,900,va("%d|%d|%s;",c->k.whk[i],c->k.whf[i],c->k.whs[i]));for(i=0;i<PW_COUNT;i++)if(c->k.pw[i]&&strlen(z)<290)Q_strcat(z,300,va("%d ",c->k.pwf[i]));trap_SendServerCommand(cn,va("ledx \"%s\" \"%s\"",q,z));}
	{plog_t*l=&plg[cn];char q[900]="";int n[PW_COUNT],j;memset(n,0,sizeof n);for(i=0;i<l->pn;i++){n[l->p[i]]++;Q_strcat(q,900,va("%d %d ",l->p[i],l->f[i]));}for(i=0;i<PW_COUNT;i++)for(j=n[i];j<c->k.pw[i]&&strlen(q)<880;j++)Q_strcat(q,900,va("%d %d ",i,c->k.pwf[i]));trap_SendServerCommand(cn,va("ledp \"%s\"",q));for(i=0;i<l->wn;i++)trap_SendServerCommand(cn,va("ledw %d %d \"%s\"",l->wk[i],l->wf[i],l->ws[i]));}
	for(i=0;i<c->k.nw;i++)Q_strcat(w,200,va(i?", %s":"%s",WpnName(&c->k.w[i])));for(i=0;i<PW_COUNT;i++)if(c->k.pw[i])Q_strcat(p,250,va(c->k.pw[i]>1?"%s%s x%d":"%s%s",p[0]?", ":"",POW[i].n,c->k.pw[i]));trap_SendServerCommand(cn,va("led %d %d %d %d %d \"%s\" \"%s\" %d \"%s\" %d %d",res,flr,c->k.kills,(int)c->k.secs,(int)c->k.dealt,w,p,(int)(c->k.best+.5f),c->k.bestw,c->k.sf,c->k.sh));}
static int noDown;static void Die(int cn){gclient_t*c=&gc[cn];int i,al=0;vec3_t o;if(c->k.dead)return;PMid(cn,o);if(!pv.on&&ModsDie(cn))return;
	if(PW(c,PHOENIX)){c->k.pw[PW_PHOENIX]=0;c->k.hp=c->k.mhp*.5f;c->inv=2.5f;Boom(o,5);if(pv.on)Splash(o,3,120*c->k.dm,cn,NULL,1);else for(i=MAX_CLIENTS;i<nents;i++){gentity_t*e=&ge[i];vec3_t q;float l;if(!e->inuse||e->et!=ET_ENEMY||e->dead||e->peace)continue;Center(e,q);l=Dist2(q,o);if(l>5*gS)continue;l=MAX(1,l);KNOCK(e);e->vel[0]+=(q[0]-o[0])/l*(e->boss?.3f:2.5f)*448;e->vel[1]+=(q[1]-o[1])/l*(e->boss?.3f:2.5f)*448;DamageE(e,60,cn,NULL,2,NULL,1);}Snd(SN_PHOENIX,o);Say(cn,"Phoenix Heart");return;}
	if(pv.on){PvDie(cn);return;}
	if(PW(c,DOWNED)&&coop>1&&c->down<=0&&!noDown){for(i=0;i<MAXP;i++)if(i!=cn&&ALIVE(i)&&gc[i].down<=0)al=1;if(al){c->down=1;c->inv=2;c->k.hp=1;c->revive=0;SndTo(cn,SQ_DOWNED);Say(-1,va("%s is down",c->k.name));return;}}
	c->k.dead=1;c->k.hp=0;c->down=0;Snd(SN_DEATH,o);{gentity_t*e=Ev(EV_HDIE,c->ps.origin,3);if(e){e->s.modelindex=0;e->org[2]-=FEET;Place(e);}}
	if(c->menu){CloseMenu(cn);}
	if(OwOnF()){OwDeath();return;}for(al=i=0;i<MAXP;i++)if(ALIVE(i))al=1;if(!al&&stage==SG_PLAY){for(i=0;i<MAXP;i++)if(ACTIVE(i))LedSend(i,coop>1?2:0);stage=SG_OVER;overT=now;for(i=0;i<MAXP;i++)if(ACTIVE(i)){int k=0,j;for(j=0;j<MAXP;j++)if(ACTIVE(j))k+=gc[j].k.kills;trap_SendServerCommand(i,va("over %d %d %d",flr,k,gc[i].k.money));}}
	else if(coop>1)Say(-1,va("%s died. Clear the floor to bring them back.",c->k.name));}
static void HurtP(int cn,float d,gentity_t*src,int melee,const vec3_t from){gclient_t*c=&gc[cn];float a;if(!ALIVE(cn)||stage!=SG_PLAY||c->menu||c->inv>0||c->ifr>0||c->fall>0||d<=0||cvGod.integer||c->down>0)return;
	if(PW(c,AEGIS)&&c->ag<=0){c->ag=10;c->inv=MAX(c->inv,.4f);SndTo(cn,SN_AEGIS);return;}if(c->block>0&&d<999){if(PW(c,OSHIELD)){SndTo(cn,SQ_SHBLOCK);return;}d*=.5f;}if(c->ps.pm_flags&PMF_SLIDING)d*=.5f;
	d*=c->k.ar;if(OwOnF())d*=OwArmor();if(c->k.nw&&c->k.w[c->k.cur].gf&&GF(&c->k.w[c->k.cur],GLASS))d*=1.15f;if(c->copy&T_ARMOR)d*=.6f;if(!pv.on)d=ModsHurt(cn,d,src,c->k.hp);
	if(c->k.oh>0){a=MIN(c->k.oh,d);c->k.oh-=a;d-=a;}if(c->k.ss>0){a=MIN(c->k.ss,d);c->k.ss-=a;d-=a;if(c->k.ss<=0)SndTo(cn,SN_SHIELD);}
	c->k.hp-=d;if(!pv.on)ModsHurtAfter(cn,d,src);c->hurtT=0;if(PW(c,IFR)&&!pv.on)c->ifr=1;else if(!pv.on)c->ifr=.1f;/* .2 s in the original; half of it for twice the enemies at half the damage */if(from)Dir(cn,from);else c->ps.persistant[PE_HURTS]++;SndTo(cn,SN_HURT);
	if(melee>0&&src){if(PW(c,PSP))c->psp=3;if(PW(c,PRF))c->prf=3;if(PW(c,THORNS))DamageE(src,100*PW(c,THORNS),cn,NULL,2,NULL,1);if(src->ls)src->hp=MIN(src->mhp,src->hp+d*.5f);}
	if(c->k.hp<=0)Die(cn);}
// ------------------------------------------------------------------ monsters
static const float KIND[8][5]={{1,1,1.1f,.75f,1.05f},{.9f,1.1f,.9f,.65f,1},{1.55f,.8f,1,.9f,1.12f},{1.2f,.85f,1.1f,.9f,1.08f},{.8f,1,1,.75f,1.05f},{.6f,1.12f,.8f,.5f,.62f},{.6f,1,.75f,.55f,.7f},{.35f,1.2f,.55f,.42f,.52f}};
static const char*const NOUN[8]={"Mawling","Wretch","Husk","Gorger","Shade","Crawler","Imp","Drone"},*const ADJ[]={"Rotten","Feral","Hungry","Pale","Bloated","Gloomy","Twitchy","Screaming","Hollow","Withered","Gilded","Ravenous"},*const RANK[]={"Grunt","Raider","Trooper","Sharpshooter","Enforcer","Scav","Mercenary","Gunner"};
// runs have twice the enemies, each with a third less health and half the damage; bosses, versus and the open world keep their own numbers
static int OwOnF(void);
#define CROWD (!pv.on&&!OwOnF())
static const char*efName;static void EFin(gentity_t*e){float k=1;if(efName)Q_strncpyz(e->name,efName,40);ModsEnemy(e);if(!e->boss){if(e->spd>1.75f)k=MAX(.55f,pow(1.75f/e->spd,.6f));else if(e->spd<1.35f)k=MIN(1.25f,pow(1.35f/e->spd,.5f));}e->hp*=k*(pv.on?1:e->boss?1.1f:1+.01f*MAX(0,flr-10));if(!e->boss&&CROWD){e->hp*=.67f;e->shd*=.67f;e->dmg*=.5f;}e->mhp=e->hp;e->cd=1.1f;e->tp=rr(2,4);e->strafe=R()<.5f?-1:1;if(e->hum&&!e->boss)e->sc*=.8f;if((kindF==K_S15||kindF==K_S25)&&e->boss!=BS_VESP){e->sc*=gS/64*1.031f;if(e->boss==BS_VHAL)e->h*=gS/64*1.031f;}if(e->h<=0)e->h=(e->hum?72:58)*e->sc;
	if(e->rad<=0)e->rad=clampf((e->hum?e->boss?15:23:24)*e->sc,10,60);VectorSet(e->r.mins,-e->rad,-e->rad,0);VectorSet(e->r.maxs,e->rad,e->rad,e->h);e->r.contents=CT_ENEMY;e->s.origin2[0]=e->sc;e->s.origin2[1]=e->h;e->s.solid=0;e->s.modelindex=e->kind;e->s.modelindex2=e->var;e->s.weapon=e->hum;e->s.powerups=e->tr;e->s.generic1=e->boss?100+e->boss:e->shv?1:e->tur?2:0;e->s.otherEntityNum=e->gun+1;Place(e);trap_SetConfigstring(700+(e->s.number&255),e->name);e->s.clientNum=e->s.number&255;nleft++;}
static int Traits(int f,int kd){int t=0,n,i;float mk=f<=2?0:f<=4?.5f:f==6?.75f:1;static const int T[9]={T_SWIFT,T_ARMOR,T_SPLIT,T_PHASER,T_REGEN,T_VOLATILE,T_SHOOTER,T_CHARGER,T_FRENZY};if(R()>=mk)return 0;n=R()<.25f?0:R()<.6f?1:R()<.85f?2:3;for(i=0;i<n;){int q=T[ri(0,8)];if(!(t&q)){t|=q;i++;}}if(f>3&&R()<.4f)t|=T_SWIFT;if(kd>=5)t&=~T_SHOOTER;if(kd==2||kd==7)t&=~T_SPLIT;if(kd==7)t&=~T_ARMOR;return t;}
static gentity_t*NewE(const vec3_t at){gentity_t*e=Spawn(ET_ENEMY);if(!e)return NULL;VectorCopy(at,e->org);return e;}
static gentity_t*MkMonster(const vec3_t at,int f,int kd,int tr){gentity_t*e=NewE(at);const float*K;if(!e)return NULL;if(kd<0){kd=ri(0,7);e->swl=kd==7;}K=KIND[kd];e->kind=kd;e->var=ri(0,2);e->tr=tr<0?Traits(f,kd):tr;e->hp=ri(45,85)*(1+.3f*f)*((e->tr&T_ARMOR)?1.8f:1)*fHp(f)*K[0]*F6(f);e->spd=rr(1.2f,2.3f)*((e->tr&T_SWIFT)?1.6f:1)*K[1];e->dmg=ri(12,22)*(1+.15f*f)*fScl(f)*K[2];e->sc=rr(K[3],K[4]);e->fly=kd==7;e->pzT=rr(1,2.5f);if(kd==5)e->h=30*e->sc*1.4f;if(kd==2||kd==3)e->h=42*e->sc;Com_sprintf(e->name,40,"%s %s",ADJ[ri(0,11)],NOUN[kd]);EFin(e);return e;}
static gentity_t*MkShover(const vec3_t at,int f){gentity_t*e=NewE(at);static const char*const a[]={"Hulking","Brutish","Lumbering"};if(!e)return NULL;e->kind=8;e->shv=1;e->hp=ri(70,110)*(1+.3f*f)*fHp(f)*F6(f);e->spd=rr(1.05f,1.4f);e->dmg=ri(14,20)*(1+.15f*f)*fScl(f);e->sc=1.05f;e->stk=rr(2.5f,4.5f);Com_sprintf(e->name,40,"%s Shover",a[ri(0,2)]);EFin(e);return e;}
static int Theme(void){return kindF==K_OW?4:kindF==K_CIRCUS?1:kindF==K_NOIR?2:kindF==K_S20?3:kindF==K_WEST?4:0;}
static gentity_t*MkHuman(const vec3_t at,int f,int gun){gentity_t*e=NewE(at);int m,i,n;static const int H[7]={T_DASH,T_PHASER,T_SHIELD,T_PHOENIX,T_LEECH,T_NOVA,T_TURRET};static const float ml[4]={.95f,1.05f,.9f,.72f};if(!e)return NULL;if(gun<0)gun=R()<.24f?ri(4,7):ri(0,3);m=gun>=4;e->hum=1;e->gun=gun;e->kind=CHM[Theme()][gun][ri(0,2)];
	e->hp=ri(45,80)*(1+.28f*f)*fHp(f);e->spd=rr(1.1f,1.9f)*(m?1.18f:1);e->dmg=ri(9,14)*(1+.14f*f)*fScl(f)*(m?1.2f:1);e->sc=rr(.815f,.845f);if(m)e->bt=ml[gun-4];n=f<=2?0:f==3?(R()<.06f):R()<.3f?0:R()<.65f?1:2;for(i=0;i<n;){int q=H[ri(0,6)];if(!(e->tr&q)){e->tr|=q;i++;}}e->nadeT=4;e->lossT=5;e->strafeT=3;if(e->tr&T_SHIELD)e->shd=e->hp*.6f;e->rev=!!(e->tr&T_PHOENIX);e->ls=!!(e->tr&T_LEECH);
	if(kindF==K_S20)Com_sprintf(e->name,40,"Bandit %s",RANK[ri(0,7)]);else Com_sprintf(e->name,40,"%s %s",ADJ[ri(0,11)],RANK[ri(0,7)]);EFin(e);return e;}
static gentity_t*MkBot(const vec3_t at,int f);static gentity_t*MkZombie(const vec3_t at,int f);static void ZWake(gentity_t*e);static int ZombThink(gentity_t*e,float dt);static void KdHit(gentity_t*e,float a,int melee,const vec3_t from);static int KdThink(gentity_t*e,float dt);static gentity_t*MkAny(const vec3_t at,int f){if(kindF==K_T3&&!pv.on&&R()<.35f)return MkZombie(at,f);float h=kindF==K_WEST?1:kindF==K_CIRCUS?.7f:kindF==K_NOIR?.65f:MIN(.5f,.22f+.03f*f);if(kindF==K_T2&&!pv.on&&R()<.32f)return MkBot(at,f);if((flr<26||flr>29||kindF==K_WEST)&&R()<h)return MkHuman(at,f,-1);if(f>=2&&R()<.11f)return MkShover(at,f);return MkMonster(at,f,-1,-1);}
static void VbInit(gentity_t*e);
static gentity_t*MkBoss(const vec3_t at,int f,int type){gentity_t*e=NewE(at);float x5=(f==5||f==10)?1.2f:1,cm=(1+.33f*(MAX(1,coop)-1))*1.05f;static const char*const a[]={"Hexed","Ravenous","Colossal","Undying"};if(!e)return NULL;e->boss=type;e->aggro=1;e->cd=1.5f;e->scd=4;e->pcd=3;e->gcd=5;
	switch(type){case BS_KNIGHT:e->hum=1;e->tr=T_ARMOR;e->kind=CH_KNIGHT;e->hp=(850+170*f)*x5*cm*(f==10&&kindF==K_S10?1.25f:1);e->mv_=kindF==K_S10;e->dmg=26+3.2f*f;e->spd=2.21f;e->sc=2.15f*.8f;Q_strncpyz(e->name,kindF==K_S10?"Ashen Knight":"Crimson Knight",40);break;
	case BS_SUMMON:e->kind=ri(0,7);e->var=ri(0,2);e->tr=Traits(f,8)&~(T_SPLIT|T_PHASER|T_SHOOTER);e->var2=R()<.5f;if(e->var2)e->tr|=T_MINI;e->hp=(700+150*f)*fHp(f)*x5*1.05f;e->dmg=(20+3*f)*fScl(f);e->spd=1.5f;e->sc=1.6f;e->h=90;Com_sprintf(e->name,40,"%s %s",a[ri(0,3)],NOUN[e->kind]);break;
	case BS_BANDIT:e->hum=1;e->tr=T_ARMOR;e->kind=CH_BANDIT;e->hp=(800+160*f)*fHp(f)*1.155f;e->dmg=(22+3*f)*fScl(f);e->spd=1.3f;e->sc=1.04f*.8f;e->gun=HG_SHOTGUN;Q_strncpyz(e->name,"Bandit Leader",40);break;
	case BS_CINDER:e->hum=1;e->kind=CH_CINDER;e->hp=(850+170*f)*1.15f*cm*fScl(f);e->dmg=22+3*f;e->spd=1.7f;e->sc=2.6f*.62f*.8f;Q_strncpyz(e->name,"The Cinder Lord",40);break;
	case BS_VHAL:e->kind=0;e->hp=5581/1.05f*cm;e->dmg=69;e->spd=1.35f;e->sc=3.2f*.8f;e->h=62*1.25f*e->sc;e->rad=40;Q_strncpyz(e->name,"Vhaloru, the Unblinking",40);break;
	case BS_WARD:e->kind=1;e->hp=7*65*(1+.3f*f)*fHp(f)*1.05f;e->dmg=17*(1+.15f*f)*fScl(f);e->spd=7;e->sc=7*.8f;e->h=245;e->rad=100;e->fly=1;e->strafe=1;e->bt=3.2f;Q_strncpyz(e->name,"Skyfall Warden",40);break;
	case BS_VESP:e->kind=2;e->hp=7*65*(1+.3f*f)*fHp(f)*1.05f*3.4f;e->dmg=17*(1+.15f*f)*fScl(f);e->spd=0;e->sc=1;e->h=26*gS;e->rad=8.5f*gS;e->fly=1;Q_strncpyz(e->name,"Vesperax",40);break;}
	EFin(e);if(type<=BS_CINDER){e->cd=type==BS_BANDIT?2:type==BS_KNIGHT?1.2f:1;e->pcd=2;e->scd=5;e->gcd=type==BS_BANDIT?4:2.4f;e->tp=2;if(type==BS_BANDIT)e->aggro=0;}if(type==BS_VESP)VbInit(e);if(type==BS_WARD){e->gcd=6;e->pcd=12;e->scd=2;e->bt=2.7f;e->r.mins[2]=100;}if(bossEnt<=0)bossEnt=e->s.number;return e;}
static gentity_t*Proj(gentity_t*src,int own,const vec3_t from,const vec3_t dir,float sp,float dm,float life,int look){gentity_t*b=Spawn(ET_PROJ);if(!b)return NULL;VectorCopy(from,b->org);VectorScale(dir,sp*gS,b->vel);b->dmg=dm;b->life=life;b->own=own;b->target=src?src->s.number:-1;b->s.modelindex=look;b->s.origin2[0]=look==2?26:look==3?20:look==1?14:12;if(own<0)ModsProj(b);Place(b);return b;}
static void AimDir(const vec3_t from,int cn,vec3_t d,float yaw,float pit){vec3_t t,a;PMid(cn,t);t[2]+=rr(-9,14);VectorSubtract(t,from,d);vectoangles(d,a);a[YAW]+=yaw*57.3f;a[PITCH]+=pit*57.3f;AngleVectors(a,d,NULL,NULL);}
static void KillE(gentity_t*e,int cn);
static void Heart(const vec3_t at){gentity_t*h=Spawn(ET_HEART);if(!h)return;VectorCopy(at,h->org);h->org[2]+=6;DropTo(h->org,4,10);Place(h);}
static void Num(const gentity_t*e,float a,int k){vec3_t o;gentity_t*n;Center(e,o);o[2]+=e->h*.4f;n=Ev(EV_NUM,o,k);if(n)n->s.modelindex=(int)(a+.5f),n->s.modelindex2=e->s.number;}
static void Num2(int v,float a,int k){vec3_t o;gentity_t*n;VectorCopy(gc[v].ps.origin,o);o[2]+=34;n=Ev(EV_NUM,o,k);if(n)n->s.modelindex=(int)(a+.5f),n->s.modelindex2=v;}
static int Theme(void);
static int flHead; // the flail landed high up
// flags: 1 = not a direct hit (no on-hit powers), 2 = a launched grenade (its damage was worked out when it was fired)
static void DamageE(gentity_t*e,float a,int cn,const wpn_t*w,int zone,const vec3_t dir,int flags){gclient_t*c=cn>=0?&gc[cn]:NULL;float crit=0,d,hp0_=0;int i;vec3_t o,p,eo_;gentity_t*part=NULL;if(e->et==ET_HAND){if(!vb.on||!vb.e)return;part=e;e=vb.e;}if(!e->inuse||e->dead||a<=0)return;if(e->peace==2){e->peace=0;e->aggro=1;return;}if((e->peace||e==wf.oe)&&WestHit(e,cn))return;if(e->peace&&e->owr)OwHit(e,cn);if(e->dorm){ZWake(e);return;}if(e->kdt>0)a*=1.5f;if(e->ls_inv||(e->boss==BS_LORD+LD_WYRM&&e->s2)||(e->s.eFlags&EF_GONE&&e->boss>=BS_LORD))return;Center(e,o);if(part){Center(part,o);zone=part->kind==1?3:2;a*=VbMult(part->kind)/(part->kind==1?2.5f:1);}else if(e->boss==BS_VESP)a*=.35f;if(e->boss==BS_VHAL)a=VhalDmg(e,a);
	if(c&&(flags&2)&&PW(c,PBK)&&Dist2(e->org,c->ps.origin)<2*gS+e->rad)a*=pow(1.25,PW(c,PBK));if(c&&!(flags&3)){if(PW(c,AIMBOT)&&e->hum&&!e->boss){if(WT[w->kind].melee)a*=1.5f;else zone=3;}if(zone==3)a*=2.5f;else if(zone==1)a*=.6f;if(w&&w->gf){if(zone==3)a*=GF(w,HS)?1.4f:GF(w,NOHS)?.4f:1;if(e->boss)a*=GF(w,BOSS)?1.3f:GF(w,BSHY)?.7f:1;if(c->lastr)a*=3;}if(w&&w->kind==W_SNIPER&&zone!=3)a*=.7225f;a*=c->k.dm;if(PW(c,ZERK)&&c->k.hp<c->k.mhp/2)a*=1+.4f*PW(c,ZERK);if(c->nano>0)a*=2;
		if(!(w&&w->gf&&GF(w,NOCR))&&R()<.15f*PW(c,CRIT)+(w?w->cc:0)){a*=w&&w->gf&&GF(w,BRUT)?4:3;crit=1;}if((crit||zone==3||flHead)&&PW(c,BMESS))a*=1.2f;if(PW(c,PBK)&&Dist2(e->org,c->ps.origin)<2*gS+e->rad)a*=pow(1.25,PW(c,PBK));if(c->copy&T_FRENZY)a*=1.3f;}
	if(e->pup&&e->rab>0)return;if(c&&RMON(ARAM))a=ModsHit(e,a,cn,w,zone);{hp0_=e->hp;VectorCopy(e->org,eo_);}
	if(e->kind==2&&!e->hum&&!e->boss&&!e->shv&&!e->hskB&&!e->mini)a*=.75f;if(!(flags&1)){MonHit(e,zone,cn);if(!e->inuse||e->dead)return;}
	e->aggro=1;e->flash=.09f;e->hitAgo=0;if(e->shd>0){d=MIN(e->shd,a);e->shd-=d;a-=d;if(e->shd<=0)(void)0;}
	if(c&&!(flags&1)){c->ps.persistant[PE_HITS]++;c->ps.persistant[PE_HITKIND]=(zone==3?1:crit?2:0)|(zone==1?8:0)|(e->hum?0:16);Num(e,a,(zone==3?1:crit?2:0)|(e->hp-a<=0&&!e->rev?4:0));
		if(w->perk==PERK_BURN){e->burn=MAX(e->burn,w->kind==W_FLAMETHROWER?3.5f:3);e->burnown=cn;if(w->kind==W_FLAMETHROWER)e->bst=MIN(10,e->bst+.25f);}if(PW(c,EMBER)){e->burn2=3;e->b2=w->kind==W_FLAMETHROWER?MIN(5,PW(c,EMBER)):1;e->burnown=cn;}if(w->perk==PERK_FREEZE)e->slow=2.5f;if(PW(c,SNOOZE))e->snz=3;if(PW(c,CIGAR))e->cig=1;
		d=a*(.1f*PW(c,VAMP)+(w->perk==PERK_LEECH?.08f:0)+w->ls+((c->copy&T_LEECH)?.1f:0));if(d>0&&c->k.hp<c->k.mhp){c->k.hp=MIN(c->k.mhp,c->k.hp+d);}if(PW(c,OVH)&&c->k.hp>=c->k.mhp-.01f)c->k.oh=MIN(PW(c,OVFH)?40:20,c->k.oh+2);
		i=PW(c,BOOM)+(w->perk==PERK_BLAST);if(i){const wpn_t*q=splW;splW=NULL;Ev(EV_BOOM,o,8);Splash(o,1.5f,a*.25f*i,cn,e,0);splW=q;}
		if(PW(c,CHAIN)){int n,j,ns=1;static int sn[12];gentity_t*cu=e;vec3_t co;sn[0]=e->s.number;for(n=0;n<1+PW(c,CHAIN)&&n<10;n++){gentity_t*nb=NULL;float bd=4.47f*gS;VectorCopy(n?cu->org:e->org,co);for(j=MAX_CLIENTS;j<nents;j++){gentity_t*q=&ge[j];int k,sk=0;float l;if(!q->inuse||q->et!=ET_ENEMY||q->dead||q->peace||q->dorm)continue;for(k=0;k<ns;k++)sk|=sn[k]==j;l=Dist2(q->org,co);if(sk||l>=bd)continue;bd=l;nb=q;}if(!nb)break;sn[ns++]=nb->s.number;{gentity_t*v;Center(cu,co);Center(nb,p);v=Ev(EV_CHAIN,co,0);if(v)VectorCopy(p,v->s.origin2);}cu=nb;DamageE(nb,a*.4f*PW(c,CHAIN),cn,NULL,2,NULL,1);if(!nb->inuse)break;}}
		if(!e->boss&&PW(c,RABBLE)&&R()<.05f){e->rab=6;Snd(SQ_RABBLE,e->org);}if(!e->boss&&PW(c,RWD)&&R()<.05f*PW(c,RWD))e->rwd=1;
		if(PW(c,EXEC)&&!e->boss&&e->hp-a<e->mhp*.15f*PW(c,EXEC))a=e->hp+1;}
	else if(c)c->ps.persistant[PE_HITS]++;
	if(part)VbHurt(part,a);if(e->boss==BS_VESP&&e->hp-a<=0){if(vb.st!=VS_DIE){vb.st=VS_DIE;vb.tm=0;Snd(SQ_CTROAR,vb.C);e->hp=1;VectorClear(e->vel);{int z;for(z=MAX_CLIENTS;z<nents;z++)if(ge[z].inuse&&ge[z].et==ET_HAZ)Free(&ge[z]);}Say(-1,"THE CANTOR FALLS SILENT");}return;}
	if(dir){e->ldx=dir[0];e->ldy=dir[1];}else{e->ldx=o[0]-(c?c->ps.origin[0]:0);e->ldy=o[1]-(c?c->ps.origin[1]:0);}e->lw=w&&!(flags&1)?w->kind:(flags&1)&&dir?-2:-1;e->lwT=now;e->lzn=zone;e->lsw=c?c->swN:0;if(c&&a>c->k.best){c->k.best=a;Q_strncpyz(c->k.bestw,w&&!(flags&1)?w->nm[0]?w->nm:WT[w->kind].n:"a power",24);}if(c)c->k.dealt+=MIN(a,MAX(0,e->hp));e->hp-=a;if(e->hum&&e->hp>0)KdHit(e,a,w&&WT[w->kind].melee,c?c->ps.origin:NULL);if(dir&&!e->boss&&!e->tur){float k=(w&&WT[w->kind].melee)?w->kb*3:e->sgc>0?0:.5f;if(k>0){if(e->sgc<=0)e->stg=MAX(e->stg,.2f);e->sgc=.65f;if(k>.4f)KNOCK(e);e->vel[0]+=dir[0]*k*150;e->vel[1]+=dir[1]*k*150;}}
	{gentity_t*b=Ev(EV_BLOOD,o,(e->tur||(e->boss==BS_WARD))?1:GoreOk(e)?5:0);if(b&&dir)VectorCopy(dir,b->s.origin2);if(b&&e->hum&&!e->boss&&e->hp>0){float q=MAX(.25f,MIN(2.4f,a/34));if(!dir)VectorSet(b->s.origin2,e->ldx,e->ldy,0);b->s.otherEntityNum=e->s.number;b->s.legsAnim=zone;b->s.frame=(int)MIN(200,a);if(zone==1&&!(flags&1))e->limp=MAX(e->limp,.45f+q*.35f);if(zone==3&&q>.6f)e->stg=MAX(e->stg,.12f+q*.08f);}}
	if(c)e->lcn=cn+1;if(e->hp<=0){if(c)c->ps.persistant[PE_HITKIND]|=4;KillE(e,cn);}if(c&&w&&!(flags&1)&&RMON(ARAM))ModsAfter(e,a,cn,w,hp0_,eo_);}
static void Splitter(gentity_t*e){int i;for(i=0;i<2;i++){vec3_t p;gentity_t*m;VectorCopy(e->org,p);p[0]+=rr(-20,20);p[1]+=rr(-20,20);if(!DropTo(p,10,8))VectorCopy(e->org,p);m=MkMonster(p,flr,e->kind,0);if(!m)return;m->hp=m->mhp=e->mhp*.3f;m->sc=e->sc*.6f;m->rad*=.6f;m->h*=.6f;m->s.origin2[0]=m->sc;m->s.origin2[1]=m->h;VectorSet(m->r.mins,-m->rad,-m->rad,0);VectorSet(m->r.maxs,m->rad,m->rad,m->h);m->aggro=1;m->mini=1;}}
static void Shot_(gentity_t*e,int cn,float sp,float yaw,float dm,float life,int look);
static void KillE(gentity_t*e,int cn){vec3_t o;int i;gclient_t*c=cn>=0?&gc[cn]:NULL;gentity_t*v;if(e->dead)return;if(e->boss==BS_VESP&&vb.on){if(vb.st!=VS_DIE){vb.st=VS_DIE;vb.tm=0;Snd(SQ_CTROAR,vb.C);e->hp=1;Say(-1,"THE CANTOR FALLS SILENT");}return;}Center(e,o);if(e->rev&&!e->boss){e->rev=0;e->hp=e->mhp*.5f;e->shd=0;Boom(o,1.6f);Snd(SQ_KREV,o);return;}
	e->dead=1;nleft--;ModsKill(e,cn);WestKill(e,cn);OwKill(e);Snd(!e->hum&&!e->boss&&!e->tur&&e->kind>=0&&e->kind<8?SN_KD0+e->kind:SN_EDIE,o);v=Ev(e->hum?EV_HDIE:EV_EDIE,e->org,e->boss?2:0);if(v){v->s.modelindex=e->circ?200+e->circ:e->kind;v->s.modelindex2=e->circ?e->cfell:e->var;v->s.origin2[0]=e->sc;v->s.origin2[1]=e->h;v->s.angles2[YAW]=e->fa;v->s.weapon=e->boss;{float ov=MAX(0,-e->hp)/MAX(1,e->mhp);int rec=now-e->lwT<200,k=e->lw,st=0,bl=k==W_TWINDAGGERS||k==W_REAPERAXE||k==W_NINJASWORD;if(e->burn>0&&(!rec||k<0||k==W_FLAMETHROWER))st=1;else if((rec&&k==-2)||ov>1.1f||k==W_GRENADELAUNCHER||k==W_QUAKEHAMMER||(k==W_CHAINFLAIL&&ov>.35f))st=2;else if(bl)st=4;else if(rec&&k>=0&&e->lzn==3)st=3;else if(k==W_SCATTERGUN||k==W_FANGUN)st=5;else if(k==W_HANDCANNON||k==W_SNIPER||k==W_MARKSMAN||k==W_LANCE)st=6;else if(ov<.05f)st=7;
		v->s.generic1=st|((!GoreOk(e))<<3)|(e->fx?64:0)|((!e->hum&&!e->boss&&!e->tur&&(k==W_NINJASWORD||k==W_REAPERAXE||k==W_QUAKEHAMMER)&&rec)?16:0);v->s.angles2[PITCH]=atan2(e->ldy,e->ldx)*57.29578f;v->s.otherEntityNum=MAX(0,k+1);v->s.otherEntityNum2=e->lsw;v->s.legsAnim=rec?e->lzn:0;v->s.frame=MIN(200,(int)(ov*40));if(c&&PW(c,BMESS))v->s.generic1|=32;}}
	if(e->tr&T_VOLATILE){Boom(o,2);Splash(o,2,30,-1,e,0);for(i=0;i<MAXP;i++)if(ALIVE(i)&&Distance(gc[i].ps.origin,o)<2*TILE)HurtP(i,CROWD?9:18,e,0,o);}
	if(e->tr&T_SPLIT)Splitter(e);
	if(c){int m=e->boss?5:1;c->k.kills++;for(i=0;i<MAXP;i++)if(ACTIVE(i))AddMoney(i,e->tur?0:m+PW(&gc[i],PCHG));if(PW(c,MOMENTUM))c->mom[0]=3;{wpn_t*w=&c->k.w[c->k.cur];if(w->gf&&GF(w,FEED))c->k.ammo[c->k.cur]=MIN(MagOf(c,c->k.cur),c->k.ammo[c->k.cur]+2);}if(PW(c,LOADER))c->ldE=4;if(PW(c,ADREN))c->adr=1.5f;if(PW(c,BOUNTY))c->k.hp=MIN(c->k.mhp,c->k.hp+5*PW(c,BOUNTY));
		if(PW(c,CORPSE)){Ev(EV_BOOM,o,20);Splash(o,2,e->mhp*.25f*PW(c,CORPSE),cn,e,0);}if(PW(c,COPY)&&(e->tr&~T_MINI)){c->copy=e->tr;c->copyT=5;SndTo(cn,SQ_COPY);}}
	if(e->boss>=BS_LORD){int p;for(p=0;p<MAXP;p++)if(!OwOnF()&&ALIVE(p)&&!gc[p].menu)MenuPrize(p,e->boss-BS_LORD);{int z;for(z=MAX_CLIENTS;z<nents;z++)if(ge[z].inuse&&ge[z].et==ET_HAZ)Free(&ge[z]);}}
	if(e->boss){for(i=0;i<3;i++){vec3_t p;VectorCopy(e->org,p);p[0]+=rr(-40,40);p[1]+=rr(-40,40);if(e->boss==BS_VESP)continue;Heart(p);}Snd((kindF==K_ARENA||e->boss>=BS_LORD?SQ_BDEAD:SN_EDIE),o);if(bossEnt==e->s.number)bossEnt=-2;if(e->boss!=BS_KNIGHT||flr>=15)for(i=MAX_CLIENTS;i<nents;i++)if(ge[i].inuse&&ge[i].et==ET_ENEMY&&!ge[i].dead&&ge[i].mini==2)KillE(&ge[i],-1);
		if(e->boss==BS_KNIGHT&&flr==10)trap_SendServerCommand(-1,"cos 20");if(e->boss==BS_VESP){trap_SendServerCommand(-1,"cos 43");trap_SendServerCommand(-1,"cos 42");for(i=0;i<10;i++){VectorCopy(o,ge[0].s.origin);o[0]+=rr(-200,200);o[1]+=rr(-200,200);o[2]+=rr(-200,200);Boom(o,8);VectorCopy(ge[0].s.origin,o);}for(i=0;i<MAXP;i++)if(ACTIVE(i))Say(i,"The Cathedral of Static is silent. You made it.");for(i=0;i<MAXP;i++)if(ACTIVE(i))LedSend(i,1);vic=1;}}
	if(e->circ)CircDie(e);MonDie(e,cn);{float lk=0;for(i=0;i<MAXP;i++)if(ACTIVE(i))lk=MAX(lk,gc[i].k.luck);if(!e->tur&&R()<.25f+lk)Heart(e->org);}Free(e);}
// ---- what a monster does each frame
static void Shot_(gentity_t*e,int cn,float sp,float yaw,float dm,float life,int look){vec3_t o,d;VectorCopy(e->org,o);o[2]+=e->hum?e->h*.72f:e->h*.6f;AimDir(o,cn,d,yaw,rr(-.02f,.02f));if(cn<0)return;Proj(e,-1,o,d,sp,dm,life,look);}
static void ShotAt(gentity_t*e,const vec3_t to,float sp,float yaw,float dm,float life,int look){vec3_t o,d,a;Center(e,o);VectorSubtract(to,o,d);vectoangles(d,a);a[YAW]+=yaw*57.3f;AngleVectors(a,d,NULL,NULL);Proj(e,-1,o,d,sp,dm,life,look);}
static float circBT[2];
#include "arb_circ.h"
#include "g_circ.c"
static void HumanFire(gentity_t*e,int cn){int i;if(e->circ&&CircFire(e,cn,Dist2(e->org,gc[cn].ps.origin)/gS))return;switch(e->gun){case HG_PISTOL:e->cd=.9f;Shot_(e,cn,7,rr(-.04f,.04f),e->dmg*.9f,3,0);Snd(SN_EPISTOL,e->org);break;case HG_SHOTGUN:{vec3_t o;Center(e,o);if(Distance(o,gc[cn].ps.origin)>8*gS)return;}e->cd=1.7f;for(i=-2;i<=2;i++)Shot_(e,cn,6.5f,i*.12f+rr(-.025f,.025f),e->dmg*.4f,.7f,0);Snd(SN_ESHOT,e->org);break;case HG_SMG:e->cd=1.5f;e->nshots=4;e->stk=0;break;default:e->cd=2.1f;Shot_(e,cn,13,0,e->dmg*1.5f,3,0);Snd(SN_ERIFLE,e->org);}e->windT=now*.001f;e->s.time=now;}
static int edgeB; // the last move stopped at a ledge
// something put them inside a wall or a prop: the nearest free spot takes them
static void Unstick(gentity_t*e,const vec3_t mn,const vec3_t mx){int r,a,k,c;trace_t t;vec3_t p;for(r=0;r<=104;r+=8)for(a=0;a<(r?12:1);a++)for(k=0;k<3;k++){p[0]=e->org[0]+cos(a*.5236f)*r;p[1]=e->org[1]+sin(a*.5236f)*r;c=CellOf(p);if(c>=0&&(gG[c]&3))continue;p[2]=e->org[2]+k*11;if(c>=0&&p[2]<gH[c]*gS+1&&gH[c]*gS-p[2]<70)p[2]=gH[c]*gS+1;trap_Trace(&t,p,mn,mx,p,e->s.number,MASK_MOVE_E);if(!t.allsolid&&!t.startsolid){VectorCopy(p,e->org);return;}}}
static int PitCell(const vec3_t o){int c=CellOf(o);return c>=0&&(gG[c]&2)&&gH[c]<=-.3f;}
// a hop or a pounce of their own never carries them out over a drop
static int DropAt(gentity_t*e,float x,float y){vec3_t a,b;trace_t t;VectorSet(a,x,y,e->org[2]+10);if(PitCell(a))return 1;VectorCopy(a,b);b[2]-=190;trap_Trace(&t,a,NULL,NULL,b,e->s.number,MASK_MOVE_E);return t.fraction==1;}
static void EMove__(gentity_t*e,float vx,float vy,float dt);
static void EMove_(gentity_t*e,float vx,float vy,float dt){vec3_t o;int own,n=e->s.number;own=!e->boss&&!e->fly&&(now>=knT[n]||now<knT[n]-900);VectorCopy(e->org,o);if(own&&e->vel[2]!=0&&(vx||vy)){float s=sqrt(vx*vx+vy*vy),r=MIN(e->rad,18)+6;if(DropAt(e,o[0]+vx/s*r,o[1]+vy/s*r))vx=vy=0;}EMove__(e,vx,vy,dt);if(own&&PitCell(e->org)&&!PitCell(o)){e->org[0]=o[0];e->org[1]=o[1];e->vel[0]=e->vel[1]=0;edgeB=1;}}
static void EMove__(gentity_t*e,float vx,float vy,float dt){vec3_t mn,mx,v,o;trace_t t;float r=MIN(e->rad,e->boss?26:18),h=MIN(e->h,e->boss?70:46);if(e->boss==BS_VESP)return;if(e->limp>0){e->limp-=dt;vx*=.5f;vy*=.5f;}VectorSet(mn,-r,-r,0);VectorSet(mx,r,r,h);
	if(fabs(e->vel[0])+fabs(e->vel[1])>4){float k=exp(-7*dt);vx+=e->vel[0];vy+=e->vel[1];e->vel[0]*=k;e->vel[1]*=k;}else e->vel[0]=e->vel[1]=0;
	if(e->fly){VectorSet(v,vx,vy,e->vel[2]);trap_Trace(&t,e->org,mn,mx,e->org,e->s.number,MASK_MOVE_E);if(t.allsolid||t.startsolid){Unstick(e,mn,mx);return;}StepSlide(e->org,v,mn,mx,dt,22,e->s.number,MASK_MOVE_E,trap_Trace,0);return;}
	VectorCopy(e->org,o);o[2]-=1;trap_Trace(&t,e->org,mn,mx,o,e->s.number,MASK_MOVE_E);if(t.allsolid){Unstick(e,mn,mx);return;}
	if(t.fraction<1&&e->vel[2]<=0){vec3_t a;e->vel[2]=0;
		// ordinary monsters do not walk off ledges or into pits
		if((vx||vy)&&!e->boss){float s=sqrt(vx*vx+vy*vy);VectorSet(a,e->org[0]+vx/s*(r+6),e->org[1]+vy/s*(r+6),e->org[2]+20);VectorCopy(a,o);o[2]-=130;trap_Trace(&t,a,NULL,NULL,o,e->s.number,MASK_MOVE_E);{int cl=CellOf(a);if(t.fraction==1||(cl>=0&&(gG[cl]&2))){vx=vy=0;e->vel[0]=e->vel[1]=0;edgeB=1;}}}
		VectorSet(v,vx,vy,0);StepSlide(e->org,v,mn,mx,dt,22,e->s.number,MASK_MOVE_E,trap_Trace,1);VectorCopy(e->org,o);o[2]-=22;trap_Trace(&t,e->org,mn,mx,o,e->s.number,MASK_MOVE_E);if(!t.allsolid&&t.fraction<1)VectorCopy(t.endpos,e->org);}
	else{e->vel[2]-=570*dt;VectorSet(v,vx,vy,e->vel[2]);StepSlide(e->org,v,mn,mx,dt,0,e->s.number,MASK_MOVE_E,trap_Trace,0);e->vel[2]=v[2];}}
// blocked by a lamp post, a prop or a corner: take the path around it, and step sideways when that is blocked too
static void EMove(gentity_t*e,float vx,float vy,float dt){float s=sqrt(vx*vx+vy*vy),x=e->org[0],y=e->org[1],m;if(e->boss||s<20||s>6*gS||dt<=0){EMove_(e,vx,vy,dt);return;}
	if(e->flwT>0)e->flwT-=dt;if(e->dtT>0){float a=e->dtS*1.35f,c=cos(a),n=sin(a),q=vx*c-vy*n;vy=vx*n+vy*c;vx=q;e->dtT-=dt;}edgeB=0;EMove_(e,vx,vy,dt);if(edgeB){int i,q=CellOf(e->org);for(i=0;i<MAXP;i++)if(q>=0&&fl_[i][q]>0)break;if(i==MAXP){e->bkT=e->dtT=0;return;}}m=sqrt(Square(e->org[0]-x)+Square(e->org[1]-y));
	if(m<s*dt*(e->limp>0?.2f:.4f)){e->bkT+=dt;if(e->bkT>.2f){e->bkT=0;if(e->flwT<=0&&e->dtT<=0){e->flwT=1.6f;e->dtL=.3f;}else{e->flwT=1.6f;e->dtS=e->dtS>0?-1:1;e->dtT=e->dtL;e->dtL=MIN(1.2f,e->dtL*1.5f);}}}else e->bkT=MAX(0,e->bkT-dt*.5f);}
static void Stomp(gentity_t*e,float rad,float dm){int i;gentity_t*v=Ev(EV_STOMP,e->org,(int)rad);Snd(SQ_SHVSTOMP,e->org);(void)v;for(i=0;i<MAXP;i++)if(ALIVE(i)&&gc[i].ps.groundEntityNum!=ENTITYNUM_NONE&&Dist2(gc[i].ps.origin,e->org)<rad*gS&&fabs(gc[i].ps.origin[2]-FEET-e->org[2])<40)HurtP(i,dm,e,1,e->org);}
static void Teleport(gentity_t*e,int cn){int i;vec3_t p,o;for(i=0;i<20;i++){float a=rr(0,6.283f),r=2.5f*gS;VectorCopy(gc[cn].ps.origin,p);p[0]+=cos(a)*r;p[1]+=sin(a)*r;i=i;{int c=CellOf(p);if(c<0||gG[c])continue;}if(!DropTo(p,16,10)||fabs(p[2]-gc[cn].ps.origin[2]+FEET)>70)continue;Center(e,o);Ev(EV_TELE,o,0);VectorCopy(p,e->org);Center(e,o);Ev(EV_TELE,o,0);Snd(SN_TELE,o);return;}}
static float Yaw2(const vec3_t a,const vec3_t b){return atan2(b[1]-a[1],b[0]-a[0])*57.29578f;}
static void Cine(int id,float secs,const char*args);
#define MUS2 trap_SendServerCommand(-1,"mus2") /* the second half of the fight has its own music */
#include "g_boss.c"
static gentity_t*Spr(int n,const vec3_t at);static void SolidBox(gentity_t*e,float hx,float hy,float hz);
#include "g_kn.c"
static int poseV=-1,poseR;static void BossThink(gentity_t*e,int cn,float d,int see,float dt,const vec3_t u){if(poseV>=0&&e->boss!=BS_VESP){e->s.torsoAnim=poseV;e->s.eFlags|=EF_BOSS|(poseR?EF_RAGE:0);EMove(e,0,0,dt);return;}vec3_t o,p;int i,ph2=e->hp<e->mhp*.5f;Center(e,o);e->at+=dt;e->gcd-=dt;e->pcd-=dt;e->scd-=dt;
	if(e->boss==BS_VESP){VesThink(e,dt);return;}if(e->boss>=BS_LORD){e->gcd+=dt;e->pcd+=dt;e->scd+=dt;e->at-=dt;LordThink(e,cn,dt);return;}if(e->boss==BS_VHAL){e->at-=dt;e->gcd+=dt;e->pcd+=dt;e->scd+=dt;e->s.eFlags|=EF_BOSS;VhalThink(e,cn,d,see,dt,u);return;}if(e->boss==BS_WARD){e->at-=dt;e->s.eFlags|=EF_BOSS;e->s.torsoAnim=0;WardThink(e,cn,d,see,dt);return;}
	e->s.eFlags|=EF_BOSS;{vec3_t w;int lof,zok=fabs(gc[cn].ps.origin[2]-FEET-e->org[2])<80;e->eo=see?e->eo+dt:0;lof=see&&e->eo>=.3f;VectorCopy(u,w);if(!see)FlowDir(cn,e,w);(void)p;(void)i;(void)ph2;
	if(e->boss==BS_KNIGHT||e->boss==BS_CINDER)KnightThink(e,cn,d,lof,dt,w);else if(e->boss==BS_SUMMON)SummonThink(e,cn,d,dt,u,w,zok);else if(e->boss==BS_BANDIT)BanditThink(e,cn,d,lof,dt,w);}
}
static gentity_t*Prop(int m,const vec3_t o,float yaw);static void SolidBox(gentity_t*e,float hx,float hy,float hz);
#include "g_mon.c"
static void EThink_(gentity_t*e,float rdt);static int clampi(int a,int b,int c){return a<b?b:a>c?c:a;}static int NTur(void){int i,n=0;for(i=MAX_CLIENTS;i<nents;i++)if(ge[i].inuse&&ge[i].et==ET_ENEMY&&ge[i].tur)n++;return n;}
// pits kill. Fliers go back to where they last hovered, bosses to where they last stood
static int PitFall(gentity_t*e){int c=CellOf(e->org),i,cn;if(e->tur||e->peace||e->dorm||e->boss==BS_VESP||e->boss>=BS_LORD||e->rise>0)return 0;if(c<0||!(gG[c]&2)||gH[c]>-.3f){VectorCopy(e->org,e->lgo);e->lgk=1;return 0;}
	if(e->fly&&e->lgk){if(e->org[2]<e->lgo[2]-.2f*gS){VectorCopy(e->lgo,e->org);e->vel[2]=0;Place(e);}return 0;}if(e->org[2]>(gH[c]+.35f)*gS)return 0;if(e->boss){if(e->lgk){VectorCopy(e->lgo,e->org);VectorClear(e->vel);Place(e);}return 0;}
	cn=e->lcn-1;if(cn<0||!ALIVE(cn))for(cn=-1,i=0;i<MAXP&&cn<0;i++)if(ALIVE(i))cn=i;
#ifdef ARB_TEST
	Com_Printf("PITFALL %s kind %d hum %d vel %.0f %.0f %.0f\n",e->name,e->kind,e->hum,e->vel[0],e->vel[1],e->vel[2]);
#endif
	e->rev=e->rb=0;e->tr&=~(T_SPLIT|T_VOLATILE);e->hp=0;KillE(e,cn);return 1;}
static void EThink(gentity_t*e,float dt){
#ifdef ARB_TEST
	static vec3_t po[MAX_GENTITIES];{int n=e->s.number;if(!e->fly&&PitCell(e->org)&&!PitCell(po[n]))Com_Printf("INTOPIT %d %s k%d %.0f %.0f %.0f -> %.0f %.0f %.0f v %.0f %.0f %.0f kn %d\n",n,e->name,e->kind,po[n][0],po[n][1],po[n][2],e->org[0],e->org[1],e->org[2],e->vel[0],e->vel[1],e->vel[2],now-knT[n]);VectorCopy(e->org,po[n]);}
#endif
	if(PitFall(e))return;if(e->circ&&CircThink(e,dt))return;if(!e->inuse)return;float k=ModsDmg(e);if(e->stg>0&&!e->boss){e->stg-=dt;dt*=.25f;}if(e->rab<=0)e->pup=0;e->dmg*=k;EThink_(e,dt);if(e->inuse&&e->et==ET_ENEMY)e->dmg/=k;}
static int dronT;static void EThink_(gentity_t*e,float rdt){if(dronT>now)dronT=0;int i,cn=-1,see=0,j;float d=1e9f,ts=1,dt,sp,cap;vec3_t u,c,p,w;gentity_t*foe=NULL;gclient_t*g;if(e->peace==2){e->fa=20*0;e->s.eFlags=EF_BOSS;for(i=0;i<MAXP;i++)if(ALIVE(i))e->fa=Yaw2(e->org,gc[i].ps.origin);e->s.angles2[YAW]=e->fa;Place(e);return;}if(e->zomb&&ZombThink(e,rdt))return;if(e->kdt>0&&KdThink(e,rdt))return;if(e->peace&&e->owr){OwPeace(e,rdt);return;}if(e->peace&&wf.on){WestPeace(e,rdt);return;}if(wf.on&&(wd.st||WestIdle(e)))return;
	for(i=0;i<MAXP;i++)if(ALIVE(i)){if(gc[i].ps.powerups[PT_ZAWA]>now)ts=0;else if(gc[i].chrono>0)ts=MIN(ts,.25f);}
	e->s.eFlags=(e->hp<e->mhp*.5f&&(e->hum||GoreOk(e)))?EF_BLEED:0;e->flash-=rdt;if(e->fly)e->s.eFlags|=EF_FLY;if(e->shd>0)e->s.eFlags|=EF_SHIELD;if(e->burn>0||e->burn2>0)e->s.eFlags|=EF_BURN;if(e->slow>0||e->snz>0||e->cig)e->s.eFlags|=EF_SLOW;if(e->rab>0)e->s.eFlags|=EF_ALLY;
	e->s.frame=e->flash>0;e->s.otherEntityNum2=(int)clampf(e->hp/e->mhp*1000,1,1000);e->s.angles[0]=(int)(clampf(e->spd,0,99)*10+.5f)+1000*(int)clampf(e->dmg+.5f,0,9999);e->s.angles[1]=(int)e->mhp;dt=rdt*ts;e->hitAgo+=rdt;
	if(e->burn>0){e->burn-=rdt;e->hp-=(e->bst>0?5+3*e->bst:6)*rdt;if(e->burn<=0)e->bst=0;if(e->hp<=0){KillE(e,e->burnown);return;}}if(e->burn2>0){e->burn2-=rdt;e->hp-=6*e->b2*rdt;if(e->hp<=0){KillE(e,e->burnown);return;}}if(e->org[2]<zminW-300&&e->boss!=BS_VESP){KillE(e,-1);return;}
	if(dt<=0)return;
	e->slow-=dt;e->snz-=dt;e->sgc-=dt;e->rab-=dt;e->rwd-=dt;e->cd-=dt*(e->snz>0?.7f:1);if((e->tr&T_REGEN)&&e->hp<e->mhp)e->hp=MIN(e->mhp,e->hp+2*dt);
	Center(e,c);for(i=0;i<MAXP;i++)if(ALIVE(i)&&gc[i].down<=0){float q=Distance(gc[i].ps.origin,e->org)/gS;if(q<d){d=q;cn=i;}}if(cn<0){e->fa+=20*dt;EMove(e,0,0,dt);Place(e);return;}g=&gc[cn];PMid(cn,p);see=Vis(c,p,MASK_MOVE_E);
	for(i=MAX_CLIENTS;i<nents&&see;i++)if(ge[i].inuse&&ge[i].et==ET_SMOKE&&(Distance(ge[i].org,p)<2.6f*TILE||Distance(ge[i].org,c)<2.6f*TILE))see=0;
	if(RMON(ARAM))ModsE(e,dt,cn,d,see);
#ifdef ARB_TEST
	if(trap_Cvar_VariableIntegerValue("arb_bot")==3&&!g->menu)e->aggro=1;
#endif
	if(!e->aggro){if(see&&d<14&&!g->menu){e->seenT=0;e->aggro=1;}EMove(e,0,0,dt);e->s.angles2[YAW]=e->fa;Place(e);return;}
	e->seenT=see?e->seenT+dt:0;VectorSubtract(g->ps.origin,e->org,u);u[2]=0;VectorNormalize(u);d=Dist2(g->ps.origin,e->org)/gS;
	if(e->boss){if(e->stun>0){e->stun-=dt;e->s.eFlags|=EF_BOSS|EF_DUCK;Place(e);return;}if(e->boss!=BS_VESP&&e->boss!=BS_WARD&&e->boss<BS_LORD)e->fa=Yaw2(e->org,g->ps.origin);BossThink(e,cn,d,see,dt,u);if(!e->inuse)return;e->s.angles2[YAW]=e->fa;Place(e);return;}
	// turned on another monster by Rabble Rouser
	if(e->rab>0){float b=8*gS;for(j=MAX_CLIENTS;j<nents;j++)if(ge[j].inuse&&ge[j].et==ET_ENEMY&&!ge[j].dead&&&ge[j]!=e){float q=Distance(ge[j].org,e->org);if(q<b){b=q;foe=&ge[j];}}if(foe){VectorSubtract(foe->org,e->org,u);u[2]=0;d=VectorNormalize(u)/gS;see=1;}}
	else if(e->ift){foe=&ge[e->ift];if(!foe->inuse||foe->et!=ET_ENEMY||foe->dead||!CanFight(e)||now-e->ift0>25000||now-e->iftT>9000||Dist2(foe->org,e->org)>18*gS){e->ift=0;foe=NULL;}else{Center(foe,p);see=Vis(c,p,CT_SOLID);VectorSubtract(foe->org,e->org,u);u[2]=0;d=VectorNormalize(u)/gS;}}
	if(!foe&&e->rab<=0)for(j=MAX_CLIENTS;j<nents;j++)if(ge[j].inuse&&(ge[j].et==ET_TURRET||ge[j].et==ET_DSP||ge[j].et==ET_CLONE||ge[j].et==ET_FRIEND)&&ge[j].own>=0&&Distance(ge[j].org,e->org)<(ge[j].et==ET_CLONE&&ge[j].kind?12*gS:d*gS*.8f)&&Vis(c,ge[j].org,CT_SOLID)){foe=&ge[j];VectorSubtract(foe->org,e->org,u);u[2]=0;d=VectorNormalize(u)/gS;see=1;break;}
	sp=e->spd;if(e->tr&T_FRENZY)sp*=2-e->hp/e->mhp;if(e->slow>0)sp*=.5f;if(e->snz>0)sp*=.5f;if(e->cig)sp*=.6f;for(i=0;i<MAXP;i++)if(ALIVE(i)&&PW(&gc[i],COLD)&&Distance(gc[i].ps.origin,e->org)<3.5f*gS){sp*=.5f;break;}if(e->hskB==0&&e->kind==0&&e->q[1]>0&&!e->hum)sp*=.35f;if(e->kind==5&&!e->hum&&!e->shv&&!e->rb){if(!e->ak){e->ak=1;if(e->chX>=0)e->chX=rr(1,3);}e->chX-=dt;if(e->chX<-.6f)e->chX=rr(2,3.5f);if(e->chX<0){sp*=2.3f;if(!e->tk_){e->tk_=1;Snd(SQ_CRAWL,e->org);}}else e->tk_=0;}if(e->kind==7&&!e->hum&&!e->boss&&!e->shv&&!e->tur&&!e->rb&&!e->fx&&now-dronT>450&&d<12){dronT=now;Snd(SQ_BUZZ,e->org);}sp*=ModsSpd(e);cap=MIN(RMON(FREE)?9:3,sp);
	if(e->tr&T_CHARGER){e->chT-=dt;if(e->chT<-3)e->chT=.7f;if(e->chT>0)cap=MIN(3,sp*2.6f);}
	VectorCopy(u,w);if(!see||(e->flwT>0&&!foe)||(fabs(g->ps.origin[2]-FEET-e->org[2])>40&&!e->fly&&!foe))if(!FlowDir(cn,e,w))VectorCopy(u,w);
	if(e->fly){float want=g->ps.origin[2]+4+sin(now*.003f+e->s.number)*6;{int q=CellOf(e->org);if(q>=0&&!(gG[q]&3))want=MAX(want,gH[q]*gS+e->h*.5f+9+sin(now*.003f+e->s.number)*3);}e->vel[2]=clampf((want-e->org[2]-e->h*.5f)*3,-160,160);}
	e->fa=Yaw2(vec3_origin,w);if(see)e->fa=Yaw2(vec3_origin,u);
	if(e->rwd>0){EMove(e,-u[0]*cap*gS,-u[1]*cap*gS,dt);goto end;}
	if(((e->tr&T_PHASER))&&(e->tp-=dt)<=0&&d>3){e->tp=rr(3,5);Teleport(e,cn);}
	if((e->tr&T_NOVA)&&(e->nadeT-=dt)<=0&&d<3.8f){e->nadeT=6;{gentity_t*v=Ev(EV_NOVA,c,30);(void)v;}Boom(c,2);Snd(SQ_HNOVA,c);HurtP(cn,e->dmg*.9f,e,0,c);Push(cn,u[0],u[1],2.2f);}
	if((e->tr&T_TURRET)&&!e->tur&&(e->lossT-=dt)<=0&&see&&d<12&&NTur()<5){gentity_t*t;vec3_t q;e->lossT=14;VectorMA(e->org,.7f*gS,u,q);if(CellOf(q)<0||gG[CellOf(q)])VectorCopy(e->org,q);Snd(SQ_HTURP,c);t=NewE(q);if(t){t->tur=1;t->aggro=1;t->hum=0;t->kind=0;t->hp=30+3*flr;t->dmg=7+.8f*flr;t->sc=1;t->h=44;t->rad=13;t->life=9;Q_strncpyz(t->name,"Hostile turret",40);EFin(t);nleft--;t->mini=3;}}
	if(e->tr&T_DASH){if(e->dv>0){e->dv-=dt;EMove(e,e->aim[0]*13*gS,e->aim[1]*13*gS,dt);}else if((e->strafeT-=dt)<=0&&d<12){float s=R()<.5f?1:-1;e->strafeT=rr(3.5f,6);e->dv=.22f;VectorSet(e->aim,-u[1]*s,u[0]*s,0);Snd(SQ_HDODGE,c);}}
	if(e->tur){e->life-=dt;if(e->life<=0){e->dead=1;Free(e);return;}if(see&&d<13&&e->cd<=0&&e->seenT>=.3f){e->cd=.8f;Shot_(e,cn,6.5f,0,e->dmg,3,0);Snd(SQ_HTUR,c);e->s.time=now;}goto end;}
	if(e->hum&&e->gun<4){float k=!see?1:d>5?1:d<3?-1:0;if(foe&&see&&e->cd<=0){vec3_t q;Center(foe,q);if(foe->et!=ET_ENEMY){VectorCopy(foe->org,q);q[2]+=20;}ShotAt(e,q,9,rr(-.05f,.05f),e->dmg,3,0);e->cd=1.1f;if(foe->et!=ET_ENEMY)foe->hp-=e->dmg;Snd(SN_EPISTOL,c);e->s.time=now;}
		else if(see&&d<14&&e->cd<=0&&e->seenT>=.3f&&!g->menu)HumanFire(e,cn);else if(see&&d<14&&e->cd>.12f&&e->cd<.38f){if(!e->tk_){e->tk_=1;Snd(SQ_TELLG,c);}e->s.eFlags|=EF_TELL;}else e->tk_=0;if(e->nshots>0&&(e->stk-=dt)<=0){e->nshots--;e->stk=.09f;Shot_(e,cn,8,rr(-.06f,.06f),e->dmg*.4f,3,0);Snd(SQ_HSMG,c);e->s.time=now;}
		EMove(e,w[0]*k*cap*gS,w[1]*k*cap*gS,dt);goto end;}
	// melee
	{static const float SW_[4]={.6f,.65f,.38f,.24f};float reach=(e->hum?e->bt:.75f)+e->rad/gS*.3f,wt=e->hum?SW_[clampi(e->gun-4,0,3)]*.5f:.3f;int zok=foe||fabs(g->ps.origin[2]-FEET-e->org[2])<(e->fly?80:62);
		if(e->hitT>0){e->hitT-=dt;e->s.eFlags|=EF_WARN;if(d>.55f+e->rad/gS*.3f)EMove(e,u[0]*cap*gS,u[1]*cap*gS,dt);else EMove(e,0,0,dt);if(e->hitT<=0){e->windT=now*.001f;if(foe&&d<reach+.6f){if(foe->et==ET_ENEMY)MonHurt(foe,e,e->dmg);else{foe->hp-=e->dmg;foe->flash=.1f;}}else if(!foe&&d<reach+(e->hum?.4f:.45f)&&zok){HurtP(cn,e->dmg,e,1,c);if(e->shv)Push(cn,u[0],u[1],2);if(e->zomb&&ALIVE(cn)&&!cvGod.integer){if(g->burnT<=0)Say(cn,"ROTTING");g->burnT=3;g->burnD=e->dmg*.25f;}}if(!e->inuse)return;}goto end;}
		if(e->shv){e->stk-=dt;if(e->stw_>0){e->stw_-=dt;e->s.eFlags|=EF_WARN;if(e->stw_<=0)Stomp(e,3,e->dmg*.45f);goto end;}if(e->stk<=0&&see&&d<2.8f&&!foe){e->stk=rr(4.5f,6.5f);e->stw_=.5f;Snd(SQ_SHVWIND,c);goto end;}}
		if(!e->hum&&!e->tur&&KindThink(e,cn,d,see,dt,u,w,foe,cap,zok))goto end;
		if(d<reach&&zok&&e->cd<=0){e->hitT=wt;e->cd=e->hum?MAX(.9f,wt*2+.4f):.8f;Snd(SQ_TELLM,c);if(e->hum)Snd(SQ_MONSWING,c);e->s.time=now;goto end;}
		{float k=d<.55f+e->rad/gS*.3f?0:1;float wv=!e->hum&&!e->shv&&e->kind==7?tan(sin(now*.0026f+e->s.number)*.75f):0;EMove(e,(w[0]*k-w[1]*wv)*cap*gS,(w[1]*k+w[0]*wv)*cap*gS,dt);}}
end:if(!e->inuse)return;
#ifdef ARB_TEST
	if(trap_Cvar_VariableIntegerValue("arb_bot")==3){static vec3_t po[MAX_GENTITIES];static int pt[MAX_GENTITIES];int n=e->s.number;e->hp=e->mhp;if(now<pt[n]||Distance(po[n],e->org)>14||d<2.2f||(e->hum&&e->gun<4&&see&&d<=5)||e->tur||now-pt[n]>100000){VectorCopy(e->org,po[n]);pt[n]=now;}else if(now-pt[n]>2500){trace_t t;vec3_t mn,mx;float r=MIN(e->rad,18);VectorSet(mn,-r,-r,0);VectorSet(mx,r,r,MIN(e->h,46));trap_Trace(&t,e->org,mn,mx,e->org,n,MASK_MOVE_E);pt[n]=now;Com_Printf("STUCK %d t%d kind %d hum %d gun %d shv %d fly %d r %.0f h %.0f in %d by %d see %d d %.1f fl %d at %.2f %.2f %.0f gh %.0f pl %.2f %.2f %.0f\n",n,now/1000,e->kind,e->hum,e->gun,e->shv,e->fly,e->rad,e->h,t.allsolid,t.contents,see,d,CellOf(e->org)>=0?fl_[cn][CellOf(e->org)]:-2,e->org[0]/gS,-e->org[1]/gS,e->org[2],CellOf(e->org)>=0?gH[CellOf(e->org)]*gS:-1,g->ps.origin[0]/gS,-g->ps.origin[1]/gS,g->ps.origin[2]-FEET);}}
#endif
	// keep them from standing inside each other
	for(j=e->s.number+1;j<nents;j++){gentity_t*q=&ge[j];float l,m;if(!q->inuse||q->et!=ET_ENEMY||q->fly!=e->fly||q->boss)continue;l=Dist2(q->org,e->org);m=(q->rad+e->rad)*.8f;if(l<m&&l>.1f&&fabs(q->org[2]-e->org[2])<40){float k=(m-l)*2.2f/l;e->vel[0]+=(e->org[0]-q->org[0])*k*.2f;e->vel[1]+=(e->org[1]-q->org[1])*k*.2f;q->vel[0]-=(e->org[0]-q->org[0])*k*.2f;q->vel[1]-=(e->org[1]-q->org[1])*k*.2f;}}
	if(e->kind==4&&!e->hum&&!e->shv&&e->hitAgo>1.5f&&e->burn<=0)e->s.eFlags|=EF_FADE;
	e->s.angles2[YAW]=e->fa;Place(e);}
#include "g_play.c"
