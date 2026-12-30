// The Crimson and Ashen Knights, the summoners and the Bandit Leader, fighting the way they do in the original. Included by g_main.c. GPL v2 or later.
static struct{gentity_t*e[5];}rkP; // the coliseum's loose rocks
static gentity_t*Prop(int m,const vec3_t o,float yaw);static gentity_t*Haz(int k,const vec3_t at,float r,float life,float dmg,int col);static void Rock(const vec3_t from,const vec3_t to,float life,float s,float dm,int col,int pool,int fire,int straight);

static int KnV(int k,float t,int rs){
	if(k==1)return t<.75f?1+MIN(3,(int)(t/.75f*4)):t<1?5+MIN(2,(int)((t-.75f)/.25f*3)):8;
	if(k==2)return t<.55f?9+MIN(2,(int)(t/.55f*3)):t<.85f?12+MIN(3,(int)((t-.55f)/.3f*4)):16;
	if(k==3)return t<.6f?17+(t>.3f):19+((int)(t*7)&1);if(k==4)return rs==1?21:rs==2?22:rs==3?23:0;if(k==5)return t<.9f?1+MIN(3,(int)(t/.9f*4)):4;return 0;}
static void KnHit(gentity_t*e,int i,float dm,float dx,float dy,float k){vec3_t o;Center(e,o);HurtP(i,dm,e,1,o);Push(i,dx,dy,k);}
static int KnVis(int i,const vec3_t at){vec3_t p;PMid(i,p);return Dist2(p,at)<10||Vis(at,p,CT_SOLID);}
#define KEACH for(i=0;i<MAXP;i++)if(ALIVE(i)&&fabs(gc[i].ps.origin[2]-FEET-e->org[2])<90)
// ak: 1 overhead slam, 2 sweep, 3 charge, 4 throws a rock, 5 second phase (the Ashen Knight only). mv_ is set while that fight has a second phase
static void KnightThink(gentity_t*e,int cn,float d,int lof,float dt,const vec3_t w){vec3_t o,p,f;int i,low=e->hp<e->mhp*.5f,s2=e->rev_,k=e->ak;float ang=atan2(w[1],w[0]),*P_=gc[cn].ps.origin,slow=(e->slow>0||e->snz>0)?.5f:1,sp=MIN(3,e->spd*(s2?1.25f:low?1.3f:1)*slow)*gS,t;Center(e,o);e->at+=dt;t=e->at;e->s.torsoAnim=KnV(k,t,(int)e->q[0]);if(s2)e->s.eFlags|=EF_RAGE;
	if(low&&!e->s2&&!e->mv_){e->s2=1;Snd(SQ_KNPH,o);MUS2;}
	if(!k){if(e->mv_&&!s2&&low){e->rev_=0;e->ak=5;e->at=0;e->nshots=0;Snd(SQ_KNRISE,o);return;}if(e->gcd>0&&s2)e->gcd-=dt;e->fa=ang*57.29578f;if(d>1.9f){EMove(e,w[0]*sp,w[1]*sp,dt);e->stepT-=dt*sp/gS;if(e->stepT<0){e->stepT=1.3f;Snd(SN_BSTEP,e->org);}}else EMove(e,0,0,dt);
		if(s2&&e->gcd<=0){int b=-1;float bd=1e9f;for(i=0;i<5;i++)if(rkP.e[i]&&rkP.e[i]->inuse){float q=Dist2(rkP.e[i]->org,e->org);if(q<bd){bd=q;b=i;}}if(b>=0){e->ak=4;e->q[0]=0;e->q[1]=b;e->at=0;e->nshots=0;return;}e->gcd=99;}
		if(e->cd<=0&&lof){float q=R();int n=0;if(d<3.4f)n=q<.55f?2:1;else if(d<5.4f)n=q<.6f?1:0;else if(d<14)n=q<.5f?3:0;if(n){e->ak=n;e->at=0;e->nshots=0;VectorCopy(w,e->aim);Snd(SQ_KNWIND,o);}else e->cd=.25f;}return;}
	EMove(e,0,0,dt);
	if(k==5){e->fa=ang*57.29578f;if(!e->nshots&&t>=.9f){e->nshots=1;e->rev_=1;e->dmg*=1.1f;Snd(SQ_KNPH,o);MUS2;Boom(o,3.2f);KEACH if(Dist2(gc[i].ps.origin,e->org)<4.5f*gS&&KnVis(i,o))KnHit(e,i,e->dmg*.4f,gc[i].ps.origin[0]-e->org[0],gc[i].ps.origin[1]-e->org[1],3.2f);}if(t>=1.9f){e->ak=0;e->cd=.5f;e->gcd=2.4f;}return;}
	if(k==4){gentity_t*rk=rkP.e[(int)e->q[1]];int rs=(int)e->q[0];
		if(rs==0){vec3_t v;float l;if(!rk||!rk->inuse||t>7){e->ak=0;e->gcd=3;return;}VectorSubtract(rk->org,e->org,v);v[2]=0;l=VectorNormalize(v);e->fa=vectoyaw_(v);if(l>1.15f*gS)EMove(e,v[0]*sp*1.15f,v[1]*sp*1.15f,dt);else{e->q[0]=1;e->at=0;}return;}
		if(rs==1){if(rk&&rk->inuse)e->fa=Yaw2(e->org,rk->org);if(t>=.7f){if(rk){Snd(SQ_KNLIFT,rk->org);Free(rk);rkP.e[(int)e->q[1]]=NULL;}e->q[0]=2;e->at=0;}return;}
		if(rs==2){e->fa=ang*57.29578f;if(t>=1){e->q[0]=3;e->at=0;e->nshots=0;}return;}
		e->fa=ang*57.29578f;if(!e->nshots&&t>=.18f){e->nshots=1;AngleVectors((vec3_t){0,e->fa,0},f,NULL,NULL);VectorMA(e->org,.6f*gS,f,p);p[2]+=1.5f*gS;VectorCopy(P_,f);f[2]-=FEET;Rock(p,f,1.8f,.75f,e->dmg*1.25f,RGBC(122,116,104),0,2,0);Snd(SQ_KNTHROW,o);}if(t>=.7f){e->ak=0;e->cd=1.2f;e->gcd=8+R()*3;}return;}
	if(k==1){if(t<.5f)e->fa=ang*57.29578f;if(t<.78f)e->s.eFlags|=EF_WARN;
		if(!e->nshots&&t>=.78f){int n=low?7:5,j;float a=e->fa*M_PI/180;vec3_t im;e->nshots=1;if(s2)n=(int)(n*1.5f+.5f);VectorSet(im,e->org[0]+cos(a)*1.5f*gS,e->org[1]+sin(a)*1.5f*gS,e->org[2]+24);Snd(SQ_KNSLAM,im);Boom(im,1.6f);Ev(EV_STOMP,im,2);
			KEACH if(Dist2(gc[i].ps.origin,im)<2.3f*gS&&KnVis(i,o))KnHit(e,i,e->dmg*1.3f,cos(a),sin(a),2.6f);
			for(j=0;j<n;j++){float b=a+(j-(n-1)/2.f)*(low?.2f:.24f);gentity_t*g;VectorSet(f,cos(b),sin(b),0);VectorSet(p,im[0],im[1],e->org[2]+30);g=Proj(e,-1,p,f,9.75f*(s2?2:1),e->dmg*.5f,s2?.9f:1.3f,s2?3:1);if(g)g->kbk=1.5f;}}
		if(t>=1.5f){e->ak=0;e->cd=(low?.7f:1.3f)*(s2?.5f:1);}return;}
	if(k==2){if(t<.35f)e->fa=ang*57.29578f;if(t<.62f)e->s.eFlags|=EF_WARN;if(!e->nshots&&t>=.62f){float a=e->fa*M_PI/180;e->nshots=1;Snd(SQ_KNSWEEP,o);KEACH{float x=gc[i].ps.origin[0]-e->org[0],y=gc[i].ps.origin[1]-e->org[1],l=MAX(1,sqrt(x*x+y*y));if(l<3.3f*gS&&(cos(a)*x+sin(a)*y)/l>-.2f&&KnVis(i,o))KnHit(e,i,e->dmg,x,y,2.4f);}}if(t>=1.25f){e->ak=0;e->cd=low?.6f:1.1f;}return;}
	if(t<.6f){e->s.eFlags|=EF_WARN;if(t<.35f){e->fa=ang*57.29578f;VectorCopy(w,e->aim);}return;}
	e->fa=atan2(e->aim[1],e->aim[0])*57.29578f;{float s9=13.5f*gS*slow*(low?1.1f:1),mv;VectorCopy(e->org,p);EMove(e,e->aim[0]*s9,e->aim[1]*s9,dt);mv=Dist2(p,e->org);
		if(!e->nshots)KEACH if(Dist2(gc[i].ps.origin,e->org)<1.25f*gS+20){e->nshots=1;KnHit(e,i,e->dmg*1.15f,e->aim[0],e->aim[1],3.2f);Snd(SQ_KNRAM,o);e->at=MAX(e->at,1.49f);break;}
		if(mv<s9*dt*.4f&&dt>0){VectorMA(e->org,.6f*gS,e->aim,p);p[2]+=40;Boom(p,1.2f);Snd(SQ_KNWALL,o);e->ak=0;e->cd=2;return;}
		if(e->at>1.64f){e->ak=0;e->cd=low?.8f:1.4f;}}}
// the big monster that keeps calling for help
static void SummonThink(gentity_t*e,int cn,float d,float dt,const vec3_t u,const vec3_t w,int zok){int i,n=0,low=e->hp<e->mhp*.5f;vec3_t o,p,q;float sp;Center(e,o);
	if((e->pcd-=0)<=0){float ph=now*.001f;e->pcd=low?1.5f:2.2f;if(low)e->spd=2;Snd(SQ_SUMSH2,o);for(i=0;i<14;i++){gentity_t*g;float a=i/14.f*6.28f+ph;VectorSet(q,cos(a),sin(a),0);VectorCopy(o,p);p[2]=e->org[2]+34;g=Proj(e,-1,p,q,4,e->dmg*.5f,4,1);if(g&&e->var2)g->kbk=1.5f;}for(i=-1;i<=1;i++)Shot_(e,cn,6,i*.15f,e->dmg*.6f,4,1);e->s.time=now;}
	for(i=MAX_CLIENTS;i<nents;i++)if(ge[i].inuse&&ge[i].et==ET_ENEMY&&!ge[i].dead)n++;
	if(e->scd<=0&&n<30){e->scd=6;for(i=0;i<3;i++){gentity_t*m;VectorCopy(e->org,p);p[0]+=rr(-64,64);p[1]+=rr(-64,64);if(!DropTo(p,14,12))continue;m=MkAny(p,MAX(1,flr-1));if(m){m->aggro=1;m->mini=2;Center(m,p);Ev(EV_TELE,p,0);}}}
	sp=MIN(3,e->spd*((e->tr&T_FRENZY)?2-e->hp/e->mhp:1)*((e->slow>0||e->snz>0)?.5f:1))*gS;if(d>.55f)EMove(e,w[0]*sp,w[1]*sp,dt);else EMove(e,0,0,dt);
	if(e->hitT>0){e->hitT-=dt;e->s.eFlags|=EF_WARN;if(e->hitT<=0&&d<1.2f+e->rad/gS*.4f&&zok){HurtP(cn,e->dmg,e,1,o);if(e->var2)Push(cn,u[0],u[1],2);}}
	else if(d<.75f+e->rad/gS*.4f&&zok&&e->cd<=0){e->cd=.8f;e->hitT=.3f;Snd(SQ_TELLM,o);}}
// the Bandit Leader: steps in and out, strafes, and leans on the trigger
static void BanditThink(gentity_t*e,int cn,float d,int lof,float dt,const vec3_t w){vec3_t o;int i;float sp,dir=d>8?1:d<5?-1:0;Center(e,o);if(!e->rev_&&e->hp<e->mhp*.5f){e->rev_=1;e->spd*=1.25f;Snd(SQ_PAPH,o);}
	if((e->tp-=dt)<=0){e->tp=rr(1.4f,3);e->strafe=-e->strafe;}sp=MIN(3*gS,e->spd*gS*((e->slow>0||e->snz>0)?.5f:1));
	if(e->nshots>0){if((e->stk-=dt)<=0){e->stk=.11f;e->nshots--;Shot_(e,cn,12.5f,rr(-.035f,.035f),e->dmg*.85f,3,0);Snd(SQ_PASH,o);e->s.time=now;}EMove(e,w[0]*sp*dir*.4f,w[1]*sp*dir*.4f,dt);return;}
	EMove(e,w[0]*sp*dir-w[1]*sp*.7f*e->strafe,w[1]*sp*dir+w[0]*sp*.7f*e->strafe,dt);if(lof&&e->cd<=0){e->cd=e->rev_?.96f:1.44f;e->nshots=e->rev_?6:4;e->stk=0;Snd(SQ_PASHG,o);}
	if(e->rev_&&lof&&e->gcd<=0){e->gcd=3.6f;for(i=-3;i<=3;i++)Shot_(e,cn,7.5f,i*.16f,e->dmg*.5f,2.5f,0);Snd(SQ_PAROCK,o);}}
// five loose rocks on the sand, never close to the gate or to where you start
static void RocksPut(void){int n=0,k,i;for(k=0;k<300&&n<5;k++){float a=rr(0,6.283f),r=3+R()*8,x=20.5f+cos(a)*r,y=20.5f+sin(a)*r;int cx=(int)x,cy=(int)y,bad=0,dx,dy;for(dy=-1;dy<=1;dy++)for(dx=-1;dx<=1;dx++)if(!GOpen(cx+dx,cy+dy))bad=1;if(bad||(fabs(x-20.5f)<2.5f&&y<15)||(x-20.5f)*(x-20.5f)+(y-31.5f)*(y-31.5f)<36)continue;for(i=0;i<n;i++)if(Dist2(rkP.e[i]->org,(vec3_t){x*gS,-y*gS,0})<3*gS)bad=1;if(bad)continue;
		{vec3_t p;VectorSet(p,(cx+.5f)*gS,-(cy+.5f)*gS,20);DropTo(p,12,12);rkP.e[n]=Spr(5,p);SolidBox(rkP.e[n],16,16,36);n++;}}}
