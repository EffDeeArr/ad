// The circus: its performers and the clown car. Included by g_main.c. GPL v2 or later.
enum{CI_NONE,CI_JUG,CI_KNIFE,CI_FIRE,CI_STRONG,CI_ACRO,CI_STILT,CI_CLOWN,CI_RING};
static const char*const CIT[9]={"","Juggler","Knife Thrower","Fire Breather","Strongman","Acrobat","Stilt Walker","Clown","Ringmaster"};
static const char*const CIN[9][5]={{0},{"Pippo","Zaza","Bobo","Lulu","Tico"},{"Vesna","Dario","Mira","Kasimir"},{"Ignazio","Pyra","Salamander","Brasa"},{"Bruno","Olaf","Tank","Big Lou"},{"Flip","Nadia","Rook","Swallow"},{"Longshanks","Hightower","Stretch"},{"Sniffles","Giggles","Patches","Noodle"},{"Maestro Vex","Signor Grimaldi","Baron Calliope"}};
static const byte CINN[9]={1,5,4,4,4,4,3,4,3};
static void EMove(gentity_t*e,float vx,float vy,float dt);static void Push(int cn,float x,float y,float k);
static struct{int on,st,n,loop,dir,drops,ent;float x[1024],y[1024],i,t,next,bump[MAXP],hp,yaw,px,py;int mine[8],nm;}cc;
static void CircBox(gentity_t*e,float r){e->h=(e->circ==CI_STILT&&!e->cfell?124:72)*e->sc;e->rad=clampf(24*e->sc*r,10,60);VectorSet(e->r.mins,-e->rad,-e->rad,0);VectorSet(e->r.maxs,e->rad,e->rad,e->h);e->s.origin2[0]=e->sc;e->s.origin2[1]=e->h;e->s.modelindex=200+e->circ;Place(e);}
static gentity_t*CircMake(const vec3_t at,int t){gentity_t*e;float hp=1,dm=1,sc=1,sp=1,r=1;e=MkHuman(at,flr,t==CI_STILT?HG_RIFLE:HG_PISTOL);if(!e)return NULL;e->circ=t;
	switch(t){case CI_JUG:hp=.9f;break;case CI_KNIFE:dm=1.1f;break;case CI_FIRE:hp=1.1f;break;case CI_STRONG:sc=1.12f;r=1.2f;hp=2.6f;sp=.8f;dm=1.3f;break;case CI_ACRO:sp=1.35f;hp=.7f;break;case CI_STILT:hp=1.6f;sp=.85f;break;case CI_CLOWN:sc=.95f;hp=.5f;break;case CI_RING:sc=1.12f;hp=3.6f;dm=1.45f;sp=.9f;e->csum=8;break;}
	e->hp*=hp;e->mhp=e->hp;e->dmg*=dm;e->sc*=sc;e->spd*=sp;Com_sprintf(e->name,40,"%s %s",CIT[t],CIN[t][ri(0,CINN[t]-1)]);trap_SetConfigstring(700+(e->s.number&255),e->name);CircBox(e,r);return e;}
// everyone on the grounds is a performer; the Ringmaster waits by the ring in the big top
static void CircStart(void){static const byte K[9]={CI_JUG,CI_JUG,CI_KNIFE,CI_FIRE,CI_ACRO,CI_ACRO,CI_STILT,CI_STRONG,CI_CLOWN};static vec3_t at[64];int i,n=0,c=0,w,L=3,H,k,bs=0,bn=0,cu=0,st=0;static byte ok[1024];vec3_t p;memset(&cc,0,sizeof cc);if(kindF!=K_CIRCUS||pv.on)return;
	for(i=MAX_CLIENTS;i<nents&&n<64;i++)if(ge[i].inuse&&ge[i].et==ET_ENEMY&&!ge[i].dead&&!ge[i].boss){VectorCopy(ge[i].org,at[n]);n++;ge[i].dead=1;nleft--;Free(&ge[i]);}
	w=MIN(n,(9+(int)(flr*.6f))*2);for(i=0;i<w;i++)if(CircMake(at[i],i<18?K[i%9]:K[ri(0,8)]))c++;
	if(circBT[0]||circBT[1]){VectorSet(p,(circBT[0]+1.2f)*gS,-(circBT[1]+1.2f)*gS,8);if(!DropTo(p,16,12)){VectorSet(p,circBT[0]*gS,-(circBT[1]+2)*gS,8);DropTo(p,16,12);}CircMake(p,CI_RING);}
	// the road round the grounds, for the car
	H=gN-3;{float q;n=0;
#define ADD(X,Y) if(n<1024){cc.x[n]=X;cc.y[n]=Y;n++;}
	for(q=L;q<H;q+=.25f)ADD(q,L);for(q=L;q<H;q+=.25f)ADD(H,q);for(q=H;q>L;q-=.25f)ADD(q,H);for(q=H;q>L;q-=.25f)ADD(L,q);}
	for(i=0;i<n;i++){static const float D[5][2]={{0,0},{.3f,0},{-.3f,0},{0,.3f},{0,-.3f}};ok[i]=1;for(k=0;k<5;k++){int cx=(int)(cc.x[i]+D[k][0]),cy=(int)(cc.y[i]+D[k][1]);if(cx<0||cy<0||cx>=gN||cy>=gN||(gG[cy*gN+cx]&1))ok[i]=0;}}
	for(i=0;i<n*2;i++){if(ok[i%n]){if(!cu)st=i;cu++;if(cu>bn&&cu<=n){bs=st;bn=cu;}}else cu=0;}
	if(bn<24)return;{static float tx[1024],ty[1024];for(i=0;i<bn;i++){tx[i]=cc.x[(bs+i)%n];ty[i]=cc.y[(bs+i)%n];}memcpy(cc.x,tx,sizeof tx);memcpy(cc.y,ty,sizeof ty);}
	cc.loop=bn>=n;cc.n=bn;cc.dir=1;cc.hp=140;cc.next=rr(14,20);cc.px=cc.x[0];cc.py=cc.y[0];{gentity_t*e=Spawn(ET_CAR);if(!e)return;cc.ent=e->s.number;cc.on=1;VectorSet(e->org,cc.px*gS,-cc.py*gS,gS);Place(e);}(void)c;}
static void CShot(gentity_t*e,int cn,float a,float v,float dm,float life,int k){Shot_(e,cn,v,a,dm,life,10+k);}
static int CircFire(gentity_t*e,int cn,float d){int k;switch(e->circ){
	case CI_JUG:case CI_CLOWN:e->cd=e->circ==CI_CLOWN?1.8f:2.3f;if(e->circ==CI_CLOWN)CShot(e,cn,0,5.6f,e->dmg*.55f,2.6f,0);else for(k=-1;k<=1;k++)CShot(e,cn,k*.22f,5.6f,e->dmg*.55f,2.6f,0);Snd(SQ_CIJUG,e->org);break;
	case CI_KNIFE:if(e->cwu>0)return 1;e->cd=2.6f;e->cwu=.5f;Snd(SQ_CIWIND,e->org);break;
	case CI_FIRE:if(d>4.8f){e->cd=.25f;return 1;}e->cd=1.5f;for(k=0;k<9;k++)CShot(e,cn,rr(-.4f,.4f),4.6f+R()*1.6f,e->dmg*.24f,.45f,2);Snd(SQ_CIFIRE,e->org);break;
	case CI_STRONG:if(d<2.2f){e->cd=.4f;return 1;}e->cd=3.2f;CShot(e,cn,0,4.4f,e->dmg*1.9f,3,3);Snd(SQ_CIBARREL,e->org);break;
	case CI_RING:if(d<5){e->cd=1.3f;for(k=-1;k<=1;k++)CShot(e,cn,k*.24f,9,e->dmg*.8f,.5f,4);Snd(SQ_CIWHIP,e->org);}else{e->cd=1.6f;CShot(e,cn,0,10,e->dmg*1.1f,3,5);}break;
	default:return 0;}e->s.time=now;return 1;}
static int CNear(const vec3_t o,float*bd){int i,b=-1;*bd=1e9f;for(i=0;i<MAXP;i++)if(ALIVE(i)&&gc[i].down<=0){float d=Dist2(gc[i].ps.origin,o)/gS;if(d<*bd){*bd=d;b=i;}}return b;}
// returns 1 while it can't do anything else
static int CircThink(gentity_t*e,float dt){float d;int k,cn=CNear(e->org,&d);vec3_t c;Center(e,c);
	if(e->cwu>0){e->cwu-=dt;if(e->cwu<=0&&cn>=0){for(k=-1;k<=1;k++)CShot(e,cn,k*.14f,11,e->dmg*.7f,2,1);Snd(SQ_CIKNIFE,e->org);e->s.time=now;}}
	if(e->circ==CI_ACRO){e->ccd-=dt;if(e->cdash>0){e->cdash-=dt;EMove(e,e->cdv[0]*gS,e->cdv[1]*gS,dt);}}
	if(e->circ==CI_STILT&&!e->cfell&&e->hp<e->mhp*.55f){e->cfell=1;e->sc/=1.3f;e->cstun=2.4f;Q_strcat(e->name,40," (fallen)");trap_SetConfigstring(700+(e->s.number&255),e->name);CircBox(e,1);Snd(SQ_CIFALL,e->org);Ev(EV_STOMP,e->org,1);}
	if(e->circ==CI_STRONG&&cn>=0){e->csum-=dt;if(d<1.9f&&e->csum<=0){vec3_t u;e->csum=4;VectorSubtract(gc[cn].ps.origin,e->org,u);u[2]=0;VectorNormalize(u);HurtP(cn,e->dmg*1.2f,e,0,c);Push(cn,u[0],u[1],2);Snd(SQ_CICHG,e->org);Ev(EV_STOMP,e->org,2);e->s.time=now;}}
	if(e->circ==CI_RING&&cn>=0){int n=0;e->csum-=dt;for(k=MAX_CLIENTS;k<nents;k++)if(ge[k].inuse&&ge[k].et==ET_ENEMY&&ge[k].circ==CI_CLOWN&&ge[k].mini==2&&!ge[k].dead)n++;if(e->csum<=0&&d<14&&n<5){e->csum=14;for(k=0;k<2;k++){float a=R()*6.2832f;vec3_t p;gentity_t*q;int cl;VectorCopy(e->org,p);p[0]+=cos(a)*1.4f*gS;p[1]+=sin(a)*1.4f*gS;cl=CellOf(p);if(cl<0||(gG[cl]&5)||!DropTo(p,14,10))continue;q=CircMake(p,CI_CLOWN);if(!q)continue;q->mini=2;q->aggro=1;p[2]+=26;Ev(EV_TELE,p,0);}Snd(SQ_CIBALL,e->org);}}
	e->s.legsAnim=(e->cwu>0?1:0)|(e->cfell?2:0)|(e->cdash>0?4:0);if(e->cstun>0){e->cstun-=dt;e->flash-=dt;e->s.frame=e->flash>0;Place(e);return 1;}return 0;}
static void CircDie(gentity_t*e){int i;vec3_t o;if(e->circ!=CI_FIRE)return;Center(e,o);Boom(o,1.4f);for(i=0;i<MAXP;i++)if(ALIVE(i)){float d=Dist2(gc[i].ps.origin,e->org)/gS;if(d<1.9f)HurtP(i,15*(1-d/1.9f),NULL,0,o);}}
// a player fired or swung: acrobats flip aside, and the car can be hit
static void CircShot(int cn,int melee){int i;gclient_t*c=&gc[cn];if(kindF!=K_CIRCUS||pv.on)return;if(!melee)for(i=MAX_CLIENTS;i<nents;i++){gentity_t*e=&ge[i];if(!e->inuse||e->et!=ET_ENEMY||e->dead||e->circ!=CI_ACRO||e->ccd>0||Dist2(e->org,c->ps.origin)>14*gS||R()>=.5f)continue;{float a=atan2(e->org[1]-c->ps.origin[1],e->org[0]-c->ps.origin[0])+(R()<.5f?1.57f:-1.57f);e->cdv[0]=cos(a)*6;e->cdv[1]=sin(a)*6;e->cdash=.32f;e->ccd=1.6f;Ev(EV_STOMP,e->org,0);}}
	if(cc.on){gentity_t*k=&ge[cc.ent];vec3_t v,e,p;float d,df;PEye(cn,e);VectorCopy(k->org,p);p[2]+=.45f*gS;VectorSubtract(p,e,v);d=sqrt(v[0]*v[0]+v[1]*v[1])/gS;df=atan2(v[1],v[0])-c->ps.viewangles[YAW]*M_PI/180;while(df>M_PI)df-=2*M_PI;while(df<-M_PI)df+=2*M_PI;
		if(melee?d<1.8f&&fabs(df)<.7f:fabs(df)<atan2(.5f,d)&&d<28&&(d<2.2f||Vis(e,p,CT_SOLID))){cc.hp-=melee?30:16;k->flash=.08f;if(cc.hp<=0){vec3_t o;VectorCopy(k->org,o);o[2]+=24;Boom(o,1.1f);Snd(SQ_CCWRECK,o);for(i=0;i<MAXP;i++)if(ACTIVE(i))AddMoney(i,8);Say(-1,"THE CLOWN CAR IS WRECKED  +$8");cc.on=0;Free(k);}}}}
static void CircStep(float dt){gentity_t*k;float d,z,nx,ny,u;int i,cn,a,b;if(!cc.on)return;k=&ge[cc.ent];cn=CNear(k->org,&d);for(i=a=0;i<cc.nm;i++)if(ge[cc.mine[i]].inuse&&ge[cc.mine[i]].circ==CI_CLOWN&&!ge[cc.mine[i]].dead)cc.mine[a++]=cc.mine[i];cc.nm=a;
	if(!cc.st){cc.next-=dt;cc.i+=2.2f*dt/.25f*cc.dir;if(cc.loop){if(cc.i>=cc.n)cc.i-=cc.n;}else if(cc.i>=cc.n-1||cc.i<=0){cc.dir*=-1;cc.i=clampf(cc.i,0,cc.n-1);}
		a=(int)cc.i%cc.n;b=(a+1)%cc.n;if(!cc.loop&&b<a)b=a;u=cc.i-(int)cc.i;nx=cc.x[a]+(cc.x[b]-cc.x[a])*u;ny=cc.y[a]+(cc.y[b]-cc.y[a])*u;if(fabs(nx-cc.px)+fabs(ny-cc.py)>1e-4f)cc.yaw=atan2(-(ny-cc.py),nx-cc.px)*57.29578f;cc.px=nx;cc.py=ny;
		if(cn>=0&&cc.next<=0&&d<13&&cc.drops<3&&cc.nm<4){cc.st=1;cc.t=0;Snd(SQ_CCHORN,k->org);}
		for(i=0;i<MAXP;i++){if(cc.bump[i]>0)cc.bump[i]-=dt;if(ALIVE(i)&&cc.bump[i]<=0&&Dist2(gc[i].ps.origin,k->org)<.55f*gS+8&&gc[i].ps.origin[2]-FEET<k->org[2]+.4f*gS){vec3_t v;VectorSubtract(gc[i].ps.origin,k->org,v);v[2]=0;VectorNormalize(v);HurtP(i,10,NULL,0,k->org);Push(i,v[0],v[1],2.4f);cc.bump[i]=1;Snd(SQ_CCHIT,k->org);}}}
	else{float t0=cc.t;cc.t+=dt;if(cc.t>.6f&&t0<=.6f){for(i=0;i<3;i++){float q=(cc.yaw+90*(i-1)+90)*M_PI/180;vec3_t p;gentity_t*e;int c_;VectorCopy(k->org,p);p[0]+=cos(q)*.8f*gS;p[1]+=sin(q)*.8f*gS;p[2]+=8;c_=CellOf(p);if(c_<0||(gG[c_]&1)||!DropTo(p,14,10))continue;e=CircMake(p,CI_CLOWN);if(e){e->aggro=1;if(cc.nm<8)cc.mine[cc.nm++]=e->s.number;}}cc.drops++;}if(cc.t>1.6f){cc.st=0;cc.next=rr(18,26);}}
	z=k->org[2];{vec3_t p;VectorSet(p,cc.px*gS,-cc.py*gS,z+20);DropTo(p,4,4);if(fabs(p[2]-z)<40||z==gS)z=p[2];}VectorSet(k->org,cc.px*gS,-cc.py*gS,z);k->s.angles2[YAW]=cc.yaw;k->flash-=dt;k->s.frame=k->flash>0;k->s.modelindex=cc.st;k->s.generic1=kindF==K_CIRCUS;Place(k);}
