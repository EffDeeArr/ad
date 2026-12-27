def rd(f):return open('/home/claude/q3/src/'+f).read()
def wr(f,s):open('/home/claude/q3/src/'+f,'w').write(s)
def ed(fn,L):
    s=rd(fn)
    for a,b in L:
        if a not in s:print('MISSING',fn,a[:100]);continue
        s=s.replace(a,b,1)
    wr(fn,s)
wr('g_extra.c','''// The walking dead of the crypt, people knocked off their feet, the escape pod, the cutscenes, the teleporter. Included by g_play.c. GPL v2 or later.
// ------------------------------------------------------------------ crypt zombies: shut in their coffins until you come near
static int zdorm;
static gentity_t*MkZombie(const vec3_t at,int f){static const char*const A[8]={"Rotting","Shambling","Hollow","Grave-Born","Moldering","Gaunt","Pallid","Withered"},*const B[5]={"Corpse","Ghoul","Revenant","Dead","Cadaver"};gentity_t*e=NewE(at);if(!e)return NULL;e->hum=1;e->gun=HG_DAGGER;e->kind=KW_PEOPLE+18;e->hp=ri(55,90)*(1+.3f*f)*fHp(f)*F6(f);e->spd=rr(.95f,1.25f);e->dmg=ri(12,20)*(1+.15f*f)*fScl(f);e->sc=.83f;e->bt=.8f;e->zomb=1;Com_sprintf(e->name,40,"%s %s",A[ri(0,7)],B[ri(0,4)]);EFin(e);
	if(zdorm){vec3_t o;e->dorm=1;e->fa=ri(0,3)*90+rr(-8,8);VectorCopy(e->org,o);DropTo(o,8,10);VectorCopy(o,e->org);e->cof=Prop(PM_coffin0,o,e->fa);e->r.maxs[2]=22;e->r.svFlags|=SVF_NOCLIENT;Place(e);}return e;}
static void ZWake(gentity_t*e){vec3_t o;float a;if(!e->dorm)return;e->dorm=0;e->rise=1.1f;e->aggro=1;e->r.maxs[2]=e->h;e->r.svFlags&=~SVF_NOCLIENT;if(e->cof){e->cof->s.modelindex=PM_coffin1;Place(e->cof);}a=(e->fa+(R()<.5f?90:-90))*M_PI/180;VectorCopy(e->org,o);o[0]+=cos(a)*40;o[1]+=sin(a)*40;if(Vis(e->org,o,CT_SOLID)){DropTo(o,4,10);Prop(PM_coffin2,o,e->fa+rr(-23,23));}VectorCopy(e->org,o);o[2]+=14;Ev(EV_BOOM,o,2);Snd(SN_BSTEP,o);Snd(SN_SPIT,o);e->z0=e->org[2];Place(e);}
static int ZombThink(gentity_t*e,float dt){int i;if(e->dorm){int alone=1;for(i=0;i<MAXP;i++)if(ALIVE(i)&&Distance(gc[i].ps.origin,e->org)<5.5f*gS){vec3_t a,b;PEye(i,a);VectorCopy(e->org,b);b[2]+=24;if(Vis(a,b,CT_SOLID)){ZWake(e);return 1;}}for(i=MAX_CLIENTS;i<nents;i++)if(ge[i].inuse&&ge[i].et==ET_ENEMY&&!ge[i].dead&&!ge[i].dorm&&!ge[i].peace)alone=0;if(alone&&stage==SG_PLAY)ZWake(e);return 1;}
	if(e->rise>0){e->rise-=dt;e->org[2]=e->z0-MAX(0,e->rise/1.1f)*40;e->s.eFlags=0;if(e->rise<=0)e->org[2]=e->z0;e->s.angles2[YAW]=e->fa;Place(e);return 1;}return 0;}
// ------------------------------------------------------------------ knockdowns: one big hit, or steady fire, puts a person on the floor for two seconds
static void KdHit(gentity_t*e,float a,int melee,const vec3_t from){float s,t=now*.001f;if(!e->hum||e->boss||e->dead||e->peace||e->dorm||e->rise>0||e->kdt>0||t<e->kdImm||e->tur||pv.on)return;s=MIN(2.4f,a/34)*(melee?1.25f:1);e->kdM=MAX(0,e->kdM-(t-e->kdMT)*1.2f);e->kdMT=t;if(e->kdFT!=now){e->kdFT=now;e->kdF=0;}e->kdM+=s;e->kdF+=s;if(e->kdF<1.8f&&e->kdM<3)return;
	{float k=.45f+.2f*MIN(2.4f,MAX(e->kdF,1)),yaw=from?atan2(e->org[1]-from[1],e->org[0]-from[0]):R()*6.28f;e->kdn=1.5f+MIN(.6f,e->kdF*.25f)+R()*.4f;e->kdt=.001f;e->kdM=0;e->kdZ=e->org[2];e->kdA=yaw*57.29578f;e->vel[0]+=cos(yaw)*k*460;e->vel[1]+=sin(yaw)*k*460;e->hitT=0;e->nshots=0;e->stg=0;e->s.time2=now;e->s.angles[0]=e->kdA;e->s.angles[1]=e->kdn;Snd(SN_BSTEP,e->org);}}
static int KdThink(gentity_t*e,float dt){int c;if(e->kdt<=0)return 0;e->kdt+=dt;e->s.eFlags=EF_KD;e->flash-=dt;e->s.frame=e->flash>0;e->s.otherEntityNum2=(int)clampf(e->hp/e->mhp*1000,1,1000);EMove(e,0,0,dt);c=CellOf(e->org);if(c>=0&&(gG[c]&2)&&e->org[2]<gH[c]*gS-20){KillE(e,-1);return 1;}
	if(!e->kdfd&&e->kdZ-e->org[2]>.45f*gS){e->kdfd=1;DamageE(e,e->mhp*.25f*MIN(2,(e->kdZ-e->org[2])/(.8f*gS)),-1,NULL,2,NULL,1);if(!e->inuse)return 1;}if(e->kdt>=.38f+e->kdn+.7f){e->kdt=0;e->kdfd=0;e->kdImm=now*.001f+1.5f;e->cd=MAX(e->cd,.4f);e->fa=e->s.angles2[YAW];}Place(e);return 1;}
// ------------------------------------------------------------------ the filmed cutscenes
enum{CN_CRASH,CN_DOOM,CN_ENDING,CN_ALIEN,CN_ELEV,CN_N};
static const char*const CNN[CN_N]={"crash","doom","ending","alien","elev"};static const float CNL[CN_N]={31,8.2f,21.4f,26,CUT_ELEV};
static int cinOn,cinK,cinSkip;static float cinT;
static void FilmStart(int k){int i;cinOn=1;cinK=k;cinT=CNL[k]+.4f;cinSkip=0;for(i=0;i<MAXP;i++)if(ACTIVE(i)){gc[i].inv=99;gc[i].ps.velocity[0]=gc[i].ps.velocity[1]=0;}trap_SendServerCommand(-1,va("film %s %d",CNN[k],(int)(CNL[k]*1000)));}
static void LeaveFloor(void);
static void FilmEnd(void){int i,k=cinK;cinOn=0;for(i=0;i<MAXP;i++)gc[i].inv=1.2f;trap_SendServerCommand(-1,"film -");if(k==CN_CRASH||k==CN_ALIEN)LeaveFloor();else if(k==CN_DOOM){for(i=0;i<MAXP;i++)if(ALIVE(i)){gc[i].inv=0;gc[i].k.pw[PW_PHOENIX]=gc[i].k.pw[PW_DOWNED]=0;gc[i].k.hp=0;Die(i);}}else if(k==CN_ENDING){trap_SendServerCommand(-1,"cos 47");for(i=0;i<MAXP;i++)if(ACTIVE(i)){LedSend(i,1);trap_SendServerCommand(i,va("over %d %d %d 1",flr,gc[i].k.kills,gc[i].k.money));}stage=SG_OVER;overT=now;}}
static int FilmStep(float dt){if(!cinOn)return 0;cinT-=dt;if(cinT<=0||(cinSkip&&cinT<CNL[cinK]-1))FilmEnd();return 1;}
// ------------------------------------------------------------------ the station falls apart: twenty seconds to reach the pod; or the button, for a loyal supporter
static struct{int on,peace,in;float t,al,pt,hold;gentity_t*pod,*tbl,*b;vec3_t o,to;}sp15;
static void PodStart(void){vec3_t o;int i;sp15.on=1;sp15.t=20;VectorSet(o,50*gS,-43*gS,12.6f*gS+20);DropTo(o,10,10);VectorCopy(o,sp15.o);sp15.pod=Prop(PM_pod,o,-90);sp15.pod->r.svFlags=SVF_BROADCAST;Glow(sp15.pod,60,255,150,300);Say(-1,"GET TO THE ESCAPE POD!");for(i=0;i<MAXP;i++)if(ACTIVE(i))SndTo(i,SN_BROAR);trap_SendServerCommand(-1,va("pod 20000 %d %d",(int)o[0],(int)o[1]));}
static void PodStep(float dt){int i;if(sp15.peace){sp15.pt+=dt;if(sp15.b&&(!sp15.b->inuse||!sp15.b->peace)){sp15.peace=0;if(sp15.tbl)Free(sp15.tbl);sp15.tbl=NULL;Say(-1,"HOW DARE YOU");trap_SendServerCommand(-1,"vsay 0");}else if(sp15.tbl){float r=clampf((sp15.pt-10)/2,0,1);sp15.tbl->org[2]=sp15.to[2]-70*(1-r);Place(sp15.tbl);}return;}
	if(!sp15.on||cinOn)return;sp15.t-=dt;if((sp15.al-=dt)<=0){sp15.al=.5f;Snd(sp15.t<8?SN_NOTE3:SN_NOTE2,sp15.o);}if(sp15.in){if((sp15.hold-=dt)<=0)FilmStart(CN_CRASH);return;}for(i=0;i<MAXP;i++)if(ALIVE(i)&&Dist2(gc[i].ps.origin,sp15.o)<1.5f*gS&&fabs(gc[i].ps.origin[2]-FEET-sp15.o[2])<100){sp15.in=1;sp15.hold=1.1f;Snd(SN_DOOR,sp15.o);trap_SendServerCommand(-1,"pod 0 0 0");return;}if(sp15.t<=0){trap_SendServerCommand(-1,"pod 0 0 0");FilmStart(CN_DOOM);}}
static void PeaceStart(gentity_t*b){vec3_t o;if(coop>1||!gc[0].k.loyal)return;sp15.peace=1;sp15.b=b;b->peace=2;b->aggro=0;VectorSet(o,46.5f*gS,-53*gS,12.6f*gS+20);DropTo(o,10,10);VectorCopy(o,sp15.to);o[2]-=70;sp15.tbl=Prop(PM_sptable,o,0);Glow(sp15.tbl,255,60,70,200);trap_SendServerCommand(-1,"vsay 1");}
static int PeaceNear(int cn){return sp15.peace&&sp15.pt>12&&Dist2(gc[cn].ps.origin,sp15.to)<2.6f*gS;}
static void PeacePress(void){sp15.peace=0;trap_SendServerCommand(-1,"vsay 0");FilmStart(CN_ENDING);}
// ------------------------------------------------------------------ the coliseum's doors
static struct{int on;float t;gentity_t*b,*g;vec3_t o;}ci;
static void ColiStart(gentity_t*b){vec3_t o;if(!b||pv.on)return;ci.on=1;ci.t=0;ci.b=b;VectorSet(o,20.5f*gS,-4.4f*gS,30);DropTo(o,20,10);VectorCopy(o,b->org);b->fa=-90;b->s.angles2[YAW]=-90;Place(b);VectorSet(o,20.5f*gS,-3.4f*gS,0);VectorCopy(o,ci.o);ci.g=Prop(PM_coligate,o,-90);Cine(5,7,va("%d %d %d",(int)(20.5f*gS),(int)(-20.5f*gS),(int)(b->org[2]+45)));}
static void ColiStep(float dt){gentity_t*b=ci.b;float t;int i;if(!ci.on)return;t=ci.t+=dt;if(!b||!b->inuse||b->dead||cineT<=0||t>=9){ci.on=0;cineT=0;for(i=0;i<MAXP;i++)if(gc[i].cine>0){gc[i].cine=0;trap_SendServerCommand(i,"cine 0 0");}if(ci.g){ci.g->org[2]=ci.o[2]+170;Place(ci.g);}if(b&&b->inuse){b->org[1]=MIN(b->org[1],-11*gS);b->cd=1.4f;Place(b);}return;}
	{float u=clampf((t-1)/2.2f,0,1),z=u*u*(3-2*u)*170;if(ci.g){ci.g->org[2]=ci.o[2]+z;Place(ci.g);}}if(t>.5f&&t<3.3f&&(int)(t*4)!=(int)((t-dt)*4))Snd(SN_BSTEP,ci.o);if(t>=3.2f&&t-dt<3.2f)Snd(SN_BSLAM,ci.o);if(t>=3.4f){b->org[1]=MAX(-13*gS,b->org[1]-1.5f*gS*dt);if((int)(t*1.7f)!=(int)((t-dt)*1.7f))Snd(SN_BSTEP,b->org);b->s.angles2[YAW]=-90;Place(b);if(b->org[1]<=-13*gS+1&&t>6.4f)cineT=0;}}
// ------------------------------------------------------------------ floor 29's teleporter
static gentity_t*tpOff;static float tpT;
static void TeleStart(void){vec3_t o;if(flr!=29||pv.on)return;VectorCopy(exitP,o);o[2]-=24;DropTo(o,8,20);tpOff=Prop(PM_tpoff,o,0);}
static int LeaveHook(void){int i;if(flr==29){tpT=1.9f;for(i=0;i<MAXP;i++)if(ACTIVE(i)){gc[i].inv=99;trap_SendServerCommand(i,"tele 1900");SndTo(i,SN_CHRONO);}return 1;}if(kindF==K_S25){FilmStart(CN_ALIEN);return 1;}return 0;}
static void ExtraReset(void){cinOn=0;cinT=0;memset(&sp15,0,sizeof sp15);memset(&ci,0,sizeof ci);tpOff=NULL;tpT=0;zdorm=0;}
static void ExtraStart(void){if(kindF==K_S15&&!pv.on)FilmStart(CN_ELEV);TeleStart();}
static void ExtraStep(float dt){if(tpOff&&openX){Free(tpOff);tpOff=NULL;}if(kindF==K_S15)PodStep(dt);ColiStep(dt);if(tpT>0){int i;for(i=0;i<MAXP;i++)if(ALIVE(i)){vec3_t d;VectorSubtract(exitP,gc[i].ps.origin,d);d[2]=0;if(VectorLength(d)<200)VectorMA(gc[i].ps.origin,MIN(1,dt*8),d,gc[i].ps.origin);VectorClear(gc[i].ps.velocity);}if((tpT-=dt)<=0)LeaveFloor();}}
''')
s=rd('g_play.c')
a='if(b)break;stage=SG_NEXT;';i=s.index(a);j=s.index('MenuNext(k);}break;}break;',i)
body=s[i+len('if(b)break;'):j+len('MenuNext(k);}')]
s=s[:i]+'if(b||tpT>0||cinOn)break;if(!LeaveHook())LeaveFloor();break;}break;'+s[j+len('MenuNext(k);}break;}break;'):]
body=body.replace('Snd(SN_PHASE,e->org);','{int q;for(q=0;q<MAXP;q++)if(ACTIVE(q))SndTo(q,SN_PHASE);}')
wr('g_play.c',s)
x=rd('g_extra.c').replace('static void LeaveFloor(void);\nstatic void FilmEnd','static void LeaveFloor(void){int k;'+body+'}\nstatic void FilmEnd',1);wr('g_extra.c',x)
ed('g_play.c',[('#include "g_west.c"','#include "g_west.c"\n#include "g_extra.c"'),
('if(wave&&bossEnt==-2){OpenExit();VectorSet(exitP,50*gS,-50*gS,12.5f*gS+24);}return;','if(wave&&bossEnt==-2&&!sp15.on)PodStart();return;'),
('Snd(SN_AWAKE,c->ps.origin);Say(-1,"VHALORU, THE UNBLINKING");','Snd(SN_AWAKE,c->ps.origin);Say(-1,"VHALORU, THE UNBLINKING");if(b)PeaceStart(b);'),
('MkBoss(p,flr,BS_KNIGHT);return;}\n	if(kindF==K_S30)','ColiStart(MkBoss(p,flr,BS_KNIGHT));return;}\n	if(kindF==K_S30)'),
('WestStart();','WestStart();ExtraStart();'),('WestReset();','WestReset();ExtraReset();'),
('stage=SG_PLAY;Fill();','stage=SG_PLAY;zdorm=1;Fill();zdorm=0;'),
('frozen=stage!=SG_PLAY||(coop==1&&menu);','frozen=stage!=SG_PLAY||(coop==1&&menu)||FilmStep(dt)||tpT>0;if(!frozen||tpT>0)ExtraStep(dt);'),
('else if(!Q_stricmp(a,"swap"))','else if(!Q_stricmp(a,"filmskip")&&cinOn){if(cn==0||coop<2)cinSkip=1;}\n	else if(!Q_stricmp(a,"swap"))'),
('if(WestUse(cn))return;','if(PeaceNear(cn)){PeacePress();return;}if(WestUse(cn))return;'),('g=WestPrompt(cn);if(g)return g;','if(PeaceNear(cn))return 42;g=WestPrompt(cn);if(g)return g;'),
('||frozen||!ALIVE(cn))return;PEye(cn,eye);','||frozen||!ALIVE(cn))return;PEye(cn,eye);'),
])
ed('g_local.h',[('ally;float secs','ally,loyal;float secs'),('amH;char name[40];','amH;int zomb,dorm,kdFT,kdfd;float rise,z0,kdt,kdn,kdM,kdMT,kdF,kdImm,kdA,kdZ;gentity_t*cof;char name[40];')])
ed('arb.h',[('EF_UNDER=16384','EF_UNDER=16384,EF_KD=65536')])
ed('g_main.c',[('static gentity_t*MkAny(const vec3_t at,int f){','static gentity_t*MkZombie(const vec3_t at,int f);static void ZWake(gentity_t*e);static int ZombThink(gentity_t*e,float dt);static void KdHit(gentity_t*e,float a,int melee,const vec3_t from);static int KdThink(gentity_t*e,float dt);static gentity_t*MkAny(const vec3_t at,int f){if(kindF==K_T3&&!pv.on&&R()<.35f)return MkZombie(at,f);'),
('if((e->peace||e==wf.oe)&&WestHit(e,cn))return;','if(e->peace==2){e->peace=0;e->aggro=1;return;}if((e->peace||e==wf.oe)&&WestHit(e,cn))return;if(e->dorm){ZWake(e);return;}if(e->kdt>0)a*=1.5f;'),
('	e->hp-=a;if(dir&&!e->boss','	XX'),
('if(e->peace&&wf.on){','if(e->peace==2){e->fa=20*0;e->s.eFlags=EF_BOSS;for(i=0;i<MAXP;i++)if(ALIVE(i))e->fa=Yaw2(e->org,gc[i].ps.origin);e->s.angles2[YAW]=e->fa;Place(e);return;}if(e->zomb&&ZombThink(e,rdt))return;if(e->kdt>0&&KdThink(e,rdt))return;if(e->peace&&wf.on){'),
('else if(!foe&&d<reach+.35f&&see&&zok)HurtP(cn,e->dmg,e,1,c);','else if(!foe&&d<reach+.35f&&see&&zok){HurtP(cn,e->dmg,e,1,c);if(e->zomb&&ALIVE(cn)&&!cvGod.integer){if(g->burnT<=0)Say(cn,"ROTTING");g->burnT=3;g->burnD=e->dmg*.25f;}}'),
])
s=rd('g_main.c')
if '	XX' in s:s=s.replace('	XX','	e->hp-=a;if(dir&&!e->boss',1)
s=s.replace('if(c)c->k.dealt+=MIN(a,MAX(0,e->hp));e->hp-=a;','if(c)c->k.dealt+=MIN(a,MAX(0,e->hp));e->hp-=a;if(e->hum&&e->hp>0)KdHit(e,a,w&&WT[w->kind].melee,c?c->ps.origin:NULL);',1);wr('g_main.c',s)
s=rd('g_shop.c')
s=s.replace('if(p==26){if(c->tixN>>8==flr){Say(cn,"Empty");return 1;}c->tixN=flr<<8;AddMoney(cn,5);SndTo(cn,SN_COIN);Say(cn,"Tribute for the Unblinking: +$5");return 1;}','if(p==26){TribUse(cn);return 1;}',1)
s=s.replace('static int WsUse(int cn){','static void TribUse(int cn);static int WsUse(int cn){',1);wr('g_shop.c',s)
s=rd('g_west.c')
s=s.replace('DLG_RACE};','DLG_RACE};')
s=s.replace('static int WBuy(int cn,int cost)','static void TribUse(int cn){gclient_t*c=&gc[cn];int tk=c->tixN>>8!=flr,late=flr>15&&!c->k.loyal;Dlg(cn,DLG_TRIB,"Tribute for the Unblinking",va("A small plaque reads: \'All who give are remembered.\' There is a coin slot, and a single pink eye that never closes.%s",c->k.loyal?" Your name is already on the list.":""),va("%s|%s|Walk away~",tk?"Take the $5~A note is tucked inside the lid.":"Empty~Somebody has already taken the tribute.",late?"The slot is rusted shut~":c->k.loyal?"You have already given~":va("Donate $200~%s",c->k.money>=200?"You have enough.":"You need $200.")));}\nstatic int WBuy(int cn,int cost)',1)
s=s.replace('	else if(k==DLG_RACE){','	else if(k==DLG_TRIB){if(i==0&&c->tixN>>8!=flr){c->tixN=flr<<8;AddMoney(cn,5);SndTo(cn,SN_COIN);Say(cn,flr>15?"You took the $5. Vhaloru would not be pleased.":"You took the $5. Vhaloru will not be pleased.");}else if(i==1&&!c->k.loyal&&flr<=15&&c->k.money>=200){c->k.money-=200;c->k.loyal=1;SndTo(cn,SN_CHRONO);Say(cn,"Your tribute has been recorded. The Unblinking sees all.");}}\n	else if(k==DLG_RACE){',1)
wr('g_west.c',s)
s=rd('g_west.h').replace('DLG_HIRE,DLG_RACE}','DLG_HIRE,DLG_RACE,DLG_TRIB}');wr('g_west.h',s)
