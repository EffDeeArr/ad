// Movement and text shared by the server and the client, so the client can predict. GPL v2 or later.
#include "arb.h"
const char*const SNDN[SN_COUNT]={"player_hurt","player_death","heal_pickup","chest_open","exit_opens","phase_step","chrono_bubble","shock_nova","blink_dash","turret_deploy","super_turret_deploy","turret_destroyed","medkit_drop","medkit_heal","gravity_well","za_warudo","messiah","nano_boost","shield_dispenser","aegis_block","phoenix_revive","frag_explosion","grenade_clink","smoke_grenade","enemy_pistol_shot","enemy_rifle_shot","enemy_shotgun_shot","acid_spit","enemy_dies","reload_start","reload_done","instaload","bullet_hits_wall","melee_hands","melee_sword","melee_quake_hammer","melee_twin_daggers","boss_footstep","boss_slam","boss_roar_phase_2_","boss_slam_shockwave","knight_cleave","vhaloru_gaze_charge","vhaloru_gaze_fires","vhaloru_plasma_volley","teleport","fall_into_pit","shield_break","loot_box_open","menu_tick","hit_marker","headshot_hit","checkpoint","vhaloru_awakens","note0","note1","note2","note3","fl_whoosh","fl_hit","fl_wall","fl_ground","gib_thud","kill_mark","kill_mark_head","die0","die1","die2","die3","die4","die5","die6","die7","landing_pad","bomb_plant","bomb_defuse",SX_NAMES};
const byte SNDV[SN_COUNT-SN_EXTRA]={SX_VAR},SNDR[SN_COUNT-SN_EXTRA]={SX_RNG};
const char*const ADJN[15]={"Standard","Heavy","Feeble","Rapid","Swift","Sluggish","Long","Short","Extended","Stubby","Quick","Clunky","Wild","Steady",""};
const char*const MINORN[5]={"","Keen","Swift","Siphon","Roomy"};
static const char*const PADJ[5]={"","Blazing","Frostbitten","Explosive","Vampiric"};
const char*const GSST[6]={"Damage","Fire rate","Magazine","Reload","Accuracy","Range"};
const gsx_t GSE[4]={{"Burn","Sets enemies on fire",3},{"Freeze","Chills enemies",3},{"Blast","Explosive hits",3},{"Leech","Heals you 8% of damage",3}};
const gsx_t GSX[GS_N]={{"Pierce","Shots go through one enemy",2,0},{"Scope","Right-click to aim down the sights",2,0},{"Sharpshooter","Headshots do 40% more damage",2,1<<GS_NOHS},{"Lucky","+10% chance to crit",2,1<<GS_NOCR},{"Brutal","Crits do x4 damage instead of x3",2,1<<GS_NOCR},{"Boss hunter","30% more damage to bosses",2,1<<GS_BSHY},{"Last word","The last round in the magazine does x3 damage",1,0},{"Scavenger","Kills put 2 rounds back in the magazine",2,0},{"Light","You move 8% faster holding it",1,1<<GS_HEAVY},
	{"Heavy","You move 12% slower holding it",-2,1<<GS_LIGHT},{"Painful reload","Each reload costs 4 HP",-2,0},{"Jams","1 shot in 14 fails",-2,0},{"Body shots","Headshots do no extra damage",-2,1<<GS_HS},{"Dull","It can never crit",-1,(1<<GS_LUCK)|(1<<GS_BRUT)},{"Boss-shy","30% less damage to bosses",-2,1<<GS_BOSS},{"Kick","Twice the recoil",-1,0},{"Glass","You take 15% more damage holding it",-2,0}};
int GsSpent(const gsb_t*b){int i,p=0;for(i=0;i<6;i++){int L=b->lv[i];p+=L>0?L*(L+1)/2:L;}if(b->efx)p+=3;for(i=0;i<GS_N;i++)if(b->fl&(1<<i))p+=GSX[i].c;return p;}
void GsBuild(const gsb_t*b,wpn_t*w){const wt_t*t=&WT[b->frame];const int*L=b->lv;memset(w,0,sizeof*w);w->kind=b->frame;w->dmg=(int)MAX(1,(t->d0+t->d1)/2*(1+.15f*L[0])+.5f);w->rate=(t->r0+t->r1)/2*(1+.15f*L[1]);w->pel=(int)((t->p0+t->p1)/2.f+.5f);w->mag=MAX(1,(int)(t->mag*(b->frame==W_SNIPER?1.5f:1)*(1+.3f*L[2])+.5f));w->rt=t->rt*(1-.13f*L[3]);w->spr=t->spr*(L[4]>0?1-.22f*L[4]:1-.3f*L[4]);w->rk=1+.22f*L[5];w->range=t->range;w->kb=t->kb;w->perk=b->efx;w->pi=(b->fl&1)?1:t->pi;w->cc=(b->fl&(1<<GS_LUCK))?.1f:0;w->gf=b->fl|(1<<30);w->look=b->look;w->tint=b->tint;memcpy(w->dz,b->dz,10);w->adj=14;Q_strncpyz(w->nm,b->nm[0]?b->nm:va("Custom %s",t->n),sizeof w->nm);}
const char*WpnName(const wpn_t*w){if(w->nm[0])return w->nm;{static char b[2][80];static int k;char*s=b[k^=1];const char*a=w->perk?PADJ[w->perk]:ADJN[w->adj%15];
	Com_sprintf(s,80,"%s %s",a,WT[w->kind].n);if(w->minor){Q_strcat(s,80," [");Q_strcat(s,80,MINORN[w->minor]);Q_strcat(s,80,"]");}return s;}}
void WpnDesc(const wpn_t*w,char*out,int n){const wt_t*t=&WT[w->kind];static const char*const pk[5]={"",", sets enemies on fire",", chills enemies",", hits explode",", heals you 8%"};
	static const char*const mn[5]={""," Minor: +15% crit chance."," Minor: +12% fire rate."," Minor: heals 4% of damage dealt.",""};
	if(w->kind==W_CHAINFLAIL)Com_sprintf(out,n,"%d damage, up to about 3x at full speed%s. Hold left click and swing to build up 60%% more, then let go to throw it. Loose, it does half. Blocking halves damage.%s%s",(int)(w->dmg+.5f),pk[w->perk],mn[w->minor],w->minor==MIN_ROOMY?" Minor: +20% reach and knockback.":"");
	else if(t->melee)Com_sprintf(out,n,"%d damage, %.1f swings/s%s. Reaches %.1f tiles. Hold right click to block half the damage.%s%s",(int)(w->dmg+.5f),w->rate,pk[w->perk],w->range,mn[w->minor],w->minor==MIN_ROOMY?" Minor: +20% reach and knockback.":"");
	else{char pp[24]="",pi[24]="",sh[32];if(w->pel>1)Com_sprintf(pp,24,"x%d",w->pel);if(w->pi)Com_sprintf(pi,24,", pierces %d",w->pi);Com_sprintf(sh,32,"%.1f",w->rate);
		Com_sprintf(out,n,"%d%s damage, %s shots/s, %d rounds, %.1fs reload%s%s. Damage falls off from %d tiles%s.%s%s",(int)(w->dmg+.5f),pp,sh,w->mag,w->rt,pi,pk[w->perk],(int)t->f0,t->f2<1?va(" to nothing at %d",(int)t->f1):"",mn[w->minor],w->minor==MIN_ROOMY?" Minor: +35% magazine, 15% faster reload.":"");}}
// what a power says where it differs from mode to mode: in a run alone, in a co-op run, in versus. the Encyclopedia tells all of it
int powMode;static const struct{int id;const char*t[3];}PMT[]={
	{PW_THORNS,{"Melee attackers take 100 damage.","Melee attackers take 100 damage.","Melee attackers take 50 damage."}},
	{PW_WALL,{"Ability: a barrier you can shoot through but enemies cannot. Breaks after 12 hits. 7s cooldown.","Ability: a barrier you can shoot through but enemies cannot. Breaks after 12 hits. 7s cooldown.","Ability: a barrier you can shoot through but enemies cannot. Breaks after 150 damage. 7s cooldown."}},
	{PW_MEDKIT,{"Ability: drop a medkit that heals you for 50 HP. 10s cooldown.","Ability: drop a medkit that heals you or a teammate for 50 HP. 10s cooldown.","Ability: drop a medkit that heals you or a teammate for 50 HP. 10s cooldown."}},
	{PW_DSPN,{"Ability: a pylon that gives you 10 shield every 6s (max 50). Enemies can break it. 30s cooldown (15s if broken).","Ability: a pylon that gives you and teammates 10 shield every 6s (max 50). Enemies can break it. 30s cooldown (15s if broken).","Ability: a pylon that gives you and teammates 10 shield every 6s (max 50). Enemies can break it. 30s cooldown (15s if broken)."}},
	{PW_FRAG,{"Grenade key: hold to cook, release to throw. Hurts you too. Up to 293 damage, doubled by a second copy. 14s cooldown.","Grenade key: hold to cook, release to throw. Hurts you too. Up to 195 damage. 14s cooldown.","Grenade key: hold to cook, release to throw. Hurts you too. Up to 195 damage. 14s cooldown."}},
	{PW_ESHIELD,{"Start each floor with 50 shield, draining 1 per second. +25 per extra copy.","Start each floor with 50 shield, draining 1 per second. +25 per extra copy.","Start each life with 50 shield, draining 1 per second. +25 per extra copy."}},
	{PW_DUO,{"Needs Second Weapon. Fire both guns: left click fires the second, right click the main. R reloads both. Guns only.",NULL,NULL}}};
static const char*PowText(int id){int i;if(powMode)for(i=0;i<(int)(sizeof PMT/sizeof*PMT);i++)if(PMT[i].id==id&&PMT[i].t[powMode-1])return PMT[i].t[powMode-1];return POW[id].d;}
const char*PowStack(int id,int have){const char*q=STKT[id][have>5?4:have<1?0:have-1];static char b[200];char*l;if(powMode!=1&&powMode!=2)return q;Q_strncpyz(b,q,sizeof b);l=strstr(b," each life");if(l){char r[100];Q_strncpyz(r,l+10,sizeof r);*l=0;Q_strcat(b,sizeof b," each floor");Q_strcat(b,sizeof b,r);}return b;}
void PowDesc(int id,int v,char*out,int n){const char*s=PowText(id);int i=0;while(*s&&i<n-6){if(*s=='#'){Com_sprintf(out+i,n-i,"%d",v);i+=strlen(out+i);s++;}else out[i++]=*s++;}out[i]=0;}

static void Clip(const vec3_t in,const vec3_t n,vec3_t out){float b=DotProduct(in,n);b=b<0?b*1.001f:b/1.001f;VectorMA(in,-b,n,out);}
static int Slide(vec3_t o,vec3_t v,const vec3_t mn,const vec3_t mx,float dt,int num,int mask,tracef_t tr,int ground){
	vec3_t pl[5],end,cv,dir;int np=0,i,j,k,b;float left=dt,d;trace_t t;if(ground){VectorSet(pl[0],0,0,1);np=1;}
	if(VectorNormalize2(v,dir)>0&&np<5)VectorCopy(dir,pl[np]),np++;
	for(b=0;b<4;b++){VectorMA(o,left,v,end);tr(&t,o,mn,mx,end,num,mask);if(t.allsolid){v[2]=0;return 1;}if(t.fraction>0)VectorCopy(t.endpos,o);if(t.fraction==1)break;left-=left*t.fraction;if(np>=5){VectorClear(v);return 1;}
		for(i=0;i<np;i++)if(DotProduct(t.plane.normal,pl[i])>.99f){VectorAdd(t.plane.normal,v,v);break;}if(i<np)continue;VectorCopy(t.plane.normal,pl[np]);np++;
		for(i=0;i<np;i++){if(DotProduct(v,pl[i])>=.1f)continue;Clip(v,pl[i],cv);for(j=0;j<np;j++){if(j==i||DotProduct(cv,pl[j])>=.1f)continue;Clip(cv,pl[j],cv);if(DotProduct(cv,pl[i])>=0)continue;CrossProduct(pl[i],pl[j],dir);VectorNormalize(dir);d=DotProduct(dir,v);VectorScale(dir,d,cv);for(k=0;k<np;k++){if(k==i||k==j)continue;if(DotProduct(cv,pl[k])>=.1f)continue;VectorClear(v);return 1;}}VectorCopy(cv,v);break;}}
	return b!=0;}
int StepSlide(vec3_t org,vec3_t vel,const vec3_t mn,const vec3_t mx,float dt,float step,int num,int mask,tracef_t tr,int ground){
	vec3_t so,sv,up,dn,o1,v1;trace_t t;VectorCopy(org,so);VectorCopy(vel,sv);if(!Slide(org,vel,mn,mx,dt,num,mask,tr,ground))return 0;
	if(step<=0)return 1;VectorCopy(so,dn);dn[2]-=step;tr(&t,so,mn,mx,dn,num,mask);if(vel[2]>0&&(t.fraction==1||t.plane.normal[2]<.7f))return 1;
	VectorCopy(org,o1);VectorCopy(vel,v1);VectorCopy(so,up);up[2]+=step;tr(&t,so,mn,mx,up,num,mask);if(t.allsolid)return 1;step=t.endpos[2]-so[2];VectorCopy(t.endpos,org);VectorCopy(sv,vel);Slide(org,vel,mn,mx,dt,num,mask,tr,ground);
	VectorCopy(org,dn);dn[2]-=step;tr(&t,org,mn,mx,dn,num,mask);if(!t.allsolid)VectorCopy(t.endpos,org);
	if(t.fraction<1&&t.plane.normal[2]<.7f){VectorCopy(o1,org);VectorCopy(v1,vel);return 1;}
	{float a=Square(org[0]-so[0])+Square(org[1]-so[1]),b=Square(o1[0]-so[0])+Square(o1[1]-so[1]);if(a<b){VectorCopy(o1,org);VectorCopy(v1,vel);return 1;}}
	if(t.fraction<1)Clip(vel,t.plane.normal,vel);return 1;}
void PlayerBox(const playerState_t*ps,vec3_t mn,vec3_t mx){VectorSet(mn,-14,-14,-FEET);VectorSet(mx,14,14,(ps->pm_flags&PMF_DUCK)||(ps->stats[ST_PF]&PF_DOWN)?10:30);}
static void Accel(playerState_t*ps,const vec3_t dir,float want,float a,float dt){float cur=DotProduct(ps->velocity,dir),add=want-cur,s;if(add<=0)return;s=a*dt*want;if(s>add)s=add;VectorMA(ps->velocity,s,dir,ps->velocity);}
static void PmSingle(playerState_t*ps,const usercmd_t*c,int msec,tracef_t tr){
	float dt=msec*.001f,sp=0,sc,drop,m;vec3_t mn,mx,f,r,w,dn;trace_t t;int ground,i,pf=ps->stats[ST_PF];vec3_t a;
	if(pf&PF_FREEZE){VectorClear(ps->velocity);return;}
	PM_UpdateViewAnglesArb(ps,c);
	if(ps->pm_type==1){VectorClear(ps->velocity);return;}
	if(ps->pm_time>0){ps->pm_time-=msec;if(ps->pm_time<=0){ps->pm_time=-350;ps->pm_flags&=~PMF_SLIDING;}}else if(ps->pm_time<0)ps->pm_time=MIN(0,ps->pm_time+msec);
	// Tactical Sprint: hold to run, double-tap for a two-second burst
	if(pf&PF_SPRINT){int sh=!!(c->buttons&BT_SPRINT),fw=c->forwardmove>0,run;if(ps->torsoTimer>0)ps->torsoTimer=MAX(0,ps->torsoTimer-msec);if(ps->weaponTime>0){ps->weaponTime-=msec;if(ps->weaponTime<=0)ps->weaponTime=-6000;}else if(ps->weaponTime<0)ps->weaponTime=MIN(0,ps->weaponTime+msec);if(sh&&!(ps->pm_flags&PMF_SHWAS)){if(ps->torsoTimer>0&&!ps->weaponTime&&fw)ps->weaponTime=2000;ps->torsoTimer=300;}if(sh)ps->pm_flags|=PMF_SHWAS;else ps->pm_flags&=~PMF_SHWAS;
		run=sh&&fw&&!(ps->pm_flags&(PMF_SLIDING|PMF_DUCK))&&!(c->buttons&BT_ATK)&&!((ps->stats[ST_FLAGS]&FL_ZOOM)&&ps->stats[ST_WPN]-1==W_SNIPER);if(run)ps->pm_flags|=PMF_RUN;else{ps->pm_flags&=~PMF_RUN;if(ps->weaponTime>0)ps->weaponTime=-6000-ps->weaponTime;}}else ps->pm_flags&=~(PMF_RUN|PMF_SHWAS);
	// crouch and slide
	if((c->upmove<0&&!(pf&PF_GIANT))||(pf&PF_DOWN)){if(!(ps->pm_flags&PMF_DUCK)){ps->pm_flags|=PMF_DUCK;m=sqrt(Square(ps->velocity[0])+Square(ps->velocity[1]));if((pf&PF_SLIDE)&&!(pf&PF_DOWN)&&m>.45f*PSPD&&!ps->pm_time&&ps->groundEntityNum!=ENTITYNUM_NONE){int out=(ps->pm_flags&PMF_RUN)!=0;ps->pm_flags|=PMF_SLIDING;ps->pm_time=out?950:800;ps->grapplePoint[2]=MAX(m*1.6f,PSPD*2.3f)*(out?-1.2f:1);}}}
	else if(ps->pm_flags&PMF_DUCK){playerState_t q=*ps;q.pm_flags&=~PMF_DUCK;PlayerBox(&q,mn,mx);tr(&t,ps->origin,mn,mx,ps->origin,ps->clientNum,MASK_MOVE_P);if(!t.allsolid&&!t.startsolid){if(ps->pm_flags&PMF_SLIDING)ps->pm_time=-350;ps->pm_flags&=~(PMF_DUCK|PMF_SLIDING);}}
	PlayerBox(ps,mn,mx);
	{int want=((ps->pm_flags&PMF_DUCK)?EYE_DUCK:EYE_STAND)+((pf&PF_TINY)?((ps->pm_flags&PMF_DUCK)?-4:-12):(pf&PF_GIANT)?7:0)+(TALLF(ps->stats[ST_KIND])?((ps->pm_flags&PMF_DUCK)?6:8):0),st=(int)(msec*.14f)+1;if(ps->viewheight<want)ps->viewheight=MIN(want,ps->viewheight+st);else if(ps->viewheight>want)ps->viewheight=MAX(want,ps->viewheight-st);}
	VectorCopy(ps->origin,dn);dn[2]-=.5f;tr(&t,ps->origin,mn,mx,dn,ps->clientNum,MASK_MOVE_P);ground=t.fraction<1&&t.plane.normal[2]>=.7f&&!(ps->velocity[2]>60&&DotProduct(ps->velocity,t.plane.normal)>10);
	if(t.allsolid){int x,y,z;for(z=0;z<=2&&t.allsolid;z++)for(x=-1;x<=1&&t.allsolid;x++)for(y=-1;y<=1&&t.allsolid;y++){VectorSet(w,ps->origin[0]+x*(1+z*4),ps->origin[1]+y*(1+z*4),ps->origin[2]+z*2);tr(&t,w,mn,mx,w,ps->clientNum,MASK_MOVE_P);if(!t.allsolid)VectorCopy(w,ps->origin);}ground=1;VectorSet(t.plane.normal,0,0,1);t.entityNum=ENTITYNUM_WORLD;}
	if(pf&PF_HOVER)ground=1;ps->groundEntityNum=ground?(t.fraction<1?t.entityNum:ENTITYNUM_WORLD):ENTITYNUM_NONE;
	if(c->upmove<10||!(pf&PF_Q3))ps->pm_flags&=~PMF_JUMPHELD;if(ground)ps->pm_flags&=~PMF_PAD;
	if(ground&&c->upmove>=10&&!(ps->pm_flags&PMF_JUMPHELD)&&!(pf&PF_DOWN)){ps->pm_flags|=PMF_JUMPHELD;ps->velocity[2]=ps->stats[ST_JUMP];ground=0;ps->groundEntityNum=ENTITYNUM_NONE;}
	VectorSet(a,0,ps->viewangles[YAW],0);AngleVectors(a,f,r,NULL);for(i=0;i<3;i++)w[i]=f[i]*c->forwardmove+r[i]*c->rightmove;w[2]=0;m=VectorNormalize(w);
	{float cr=(ps->pm_flags&PMF_DUCK)?1:0;if(!(pf&(PF_DOWN|PF_TINY|PF_GIANT))){int st=EYE_STAND+(TALLF(ps->stats[ST_KIND])?8:0),dk=EYE_DUCK+(TALLF(ps->stats[ST_KIND])?6:0);cr=(float)(st-ps->viewheight)/(st-dk);cr=cr<0?0:cr>1?1:cr;}
	sp=m>8?ps->speed:0;if(pf&PF_DOWN)sp*=.25f;else sp*=1-((pf&PF_CFOOT)?.25f:.5f)*cr;
	// a sprint builds up and lets go over a moment
	{int k=ps->bobCycle,to=(ps->pm_flags&PMF_RUN)?(ps->weaponTime>0?230:128):0,d=to-k,s=(int)(d*MIN(1,dt*(d>0?7:10)));if(!s&&d)s=d>0?1:-1;ps->bobCycle=k+s;sp*=1+(k+s)/256.f;}}
	if(ps->pm_flags&PMF_DASH);
	else if(pf&PF_Q3){if(ground){m=sqrt(Square(ps->velocity[0])+Square(ps->velocity[1]));if(m<1&&!(ps->pm_flags&PMF_SLIDING))ps->velocity[0]=ps->velocity[1]=0;else if(m>=1&&!(ps->pm_flags&PMF_SLIDING)){drop=MAX(m,100)*6*dt;sc=MAX(0,m-drop)/m;ps->velocity[0]*=sc;ps->velocity[1]*=sc;}}if(!(ps->pm_flags&PMF_SLIDING))Accel(ps,w,sp,ground?10:1,dt);}
	else if(ps->pm_flags&PMF_PAD)Accel(ps,w,sp,5,dt); // thrown by a launch pad
	else if(!(ps->pm_flags&PMF_SLIDING)){int on=sp>0;float k=1-exp(-dt*(ground?(on?30:24):(on?8:2.2f)));for(i=0;i<2;i++)ps->velocity[i]+=(w[i]*sp-ps->velocity[i])*k;if(!on&&Square(ps->velocity[0])+Square(ps->velocity[1])<Square(.04f*ps->speed))ps->velocity[0]=ps->velocity[1]=0;}
	// the slide: fast at first, easing off to a little under walking speed
	if(ps->pm_flags&PMF_SLIDING){float v0=fabs(ps->grapplePoint[2]),D=ps->grapplePoint[2]<0?950:800,u=1-ps->pm_time/D,v;u=u<0?0:u>1?1:u;v=.9f*PSPD+(v0-.9f*PSPD)*pow(1-u,1.3);m=sqrt(Square(ps->velocity[0])+Square(ps->velocity[1]));if(m<20||(!ground&&u*D>80)){ps->pm_flags&=~PMF_SLIDING;ps->pm_time=-350;}else{ps->velocity[0]*=v/m;ps->velocity[1]*=v/m;}}
	if(pf&PF_HOVER)ps->velocity[2]=c->upmove*.8f;else if(!ground)ps->velocity[2]-=ps->gravity*dt;
	else if(t.fraction<1){float v0=sqrt(Square(ps->velocity[0])+Square(ps->velocity[1]));if(t.plane.normal[2]<1){Clip(ps->velocity,t.plane.normal,ps->velocity);m=VectorLength(ps->velocity);if(m>1)VectorScale(ps->velocity,v0/m,ps->velocity);}else ps->velocity[2]=0;}
	{float oz=ps->origin[2];StepSlide(ps->origin,ps->velocity,mn,mx,dt,18,ps->clientNum,MASK_MOVE_P,tr,ground&&!(pf&PF_HOVER));
	// stay on the floor when walking down steps
	if(ground&&!(pf&PF_HOVER)&&ps->velocity[2]<=0){VectorCopy(ps->origin,dn);dn[2]-=18;tr(&t,ps->origin,mn,mx,dn,ps->clientNum,MASK_MOVE_P);if(!t.allsolid&&t.fraction<1&&t.plane.normal[2]>=.7f)VectorCopy(t.endpos,ps->origin);}(void)oz;}
	// a push carries you its whole distance, quickly at first
	{float*k=ps->grapplePoint,l=sqrt(k[0]*k[0]+k[1]*k[1]);if(l>.3f){vec3_t v,o;float g=MIN(l,MAX(l*MIN(1,dt*14),448*dt)),mv;VectorSet(v,k[0]/l*g/dt,k[1]/l*g/dt,0);VectorCopy(ps->origin,o);StepSlide(ps->origin,v,mn,mx,dt,18,ps->clientNum,MASK_MOVE_P,tr,0);mv=sqrt(Square(ps->origin[0]-o[0])+Square(ps->origin[1]-o[1]));k[0]-=k[0]/l*g;k[1]-=k[1]/l*g;if(mv<g*.3f)k[0]=k[1]=0;}else if(l)k[0]=k[1]=0;}
}
void PM_UpdateViewAnglesArb(playerState_t*ps,const usercmd_t*c){int i;ps->viewangles[ROLL]=0;for(i=0;i<2;i++){short t=c->angles[i]+ps->delta_angles[i];if(i==PITCH){if(t>16000){ps->delta_angles[i]=16000-c->angles[i];t=16000;}else if(t<-16000){ps->delta_angles[i]=-16000-c->angles[i];t=-16000;}}ps->viewangles[i]=SHORT2ANGLE(t);}}
void ArbPmove(playerState_t*ps,const usercmd_t*cmd,tracef_t tr){int fin=cmd->serverTime,ms;if(fin<ps->commandTime)return;if(fin>ps->commandTime+1000)ps->commandTime=fin-1000;
	if(ps->stats[ST_PF]&PF_FREEZE){ps->commandTime=fin;VectorClear(ps->velocity);return;}
	while(ps->commandTime!=fin){ms=fin-ps->commandTime;if(ms>33)ms=33;PmSingle(ps,cmd,ms,tr);ps->commandTime+=ms;}}
