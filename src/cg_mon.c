// The acid bots, the foxes, what the monsters' traits look like, and the Lab terminal's little game. GPL v2 or later.
static qhandle_t shTr[5][8][6],shKb[2][3][6],shFadeK[3][6],shRune;
static void MonReg(void){int i,j,k;for(i=0;i<5;i++)for(j=0;j<8;j++)for(k=0;k<6;k++)shTr[i][j][k]=trap_R_RegisterShader(va("spr/t%d_%d_%d",i,j,k));for(i=0;i<2;i++)for(j=0;j<3;j++)for(k=0;k<6;k++)shKb[i][j][k]=trap_R_RegisterShader(va("spr/kb_%d_%d%s",j,k,i?"_n":""));for(j=0;j<3;j++)for(k=0;k<6;k++)shFadeK[j][k]=trap_R_RegisterShader(va("spr/k4f_%d_%d",j,k));shRune=trap_R_RegisterShader("spr/rune");}
// how solid a Shade looks from here
static float ShadeA(const float*o,int fl){float d=Distance(o,vorg)/navS;if(!(fl&EF_FADE))return 1;return d<2.5f?1:d>7?.13f:1-(d-2.5f)/4.5f*.87f;}
static void TraitDraw(const vec3_t p,float side,int k,int f,int tr,const byte*c){static const int B[5]={2,64,32,8,1|128};int i;vec3_t q;if(k>7)return;for(i=0;i<5;i++)if(tr&B[i]){byte w[4]={255,255,255,255};VectorMA(p,-.6f-i*.1f,rd.viewaxis[0],q);Bill(q,side,side,shTr[i][k][f],i==2||i==3?w:c,1);}}
static qhandle_t MonSh(int k,int v,int f,int brk,float a){return k==2&&brk?shKb[noir!=0][v][f]:k==4&&a<.98f?shFadeK[v][f]:0;}
static int MonDraw(cent_t*c,entityState_t*s,const vec3_t o,float sc,int flash,int fl){int f0,f1;float l;vec3_t a;if(s->generic1!=3&&s->generic1!=4)return 0;VectorSet(a,0,c->yaw,0);Walk(c->phase*(s->generic1==4?.7f:1.2f),&f0,&f1,&l);
	if(s->generic1==3){int fire=c->atkT&&ctime_-c->atkT<350&&ctime_>=c->atkT;vec3_t p;byte w[4]={255,255,255,255},g[4]={40,150,50,255};PropDraw(fire?PM_mbotf:PM_mbot,o,a,sc,fire?0:f0,fire?0:f1,fire?0:l,flash);VectorCopy(o,p);p[2]+=.44f*73*sc;VectorMA(p,-15*sc,rd.viewaxis[0],p);Bill(p,17*sc,17*sc,shRune,w,1);if(R1()<cft*.004f){vec3_t v={0,0,-30};VectorCopy(o,p);p[0]+=RC(10);p[1]+=RC(10);p[2]+=30;Part(p,v,200,.5f,5,shGlow,g[0],g[1]+80,g[2],255);}}
	else PropDraw((fl&EF_WARN)?PM_mfoxo:PM_mfox,o,a,sc,f0,f1,l,flash);return 1;}
static void FoxDraw(cent_t*c,entityState_t*s){int f0,f1;float l,mv=Distance(c->org,c->last);vec3_t a;if(mv<60)c->phase+=mv/22;VectorCopy(c->org,c->last);Walk(s->frame?0:c->phase,&f0,&f1,&l);VectorSet(a,0,c->yaw,0);PropDraw(PM_mfoxr,c->org,a,s->origin2[0],f0,f1,l,0);}
// ------------------------------------------------------------------ the hack: run, jump, stomp the zeroes, reach ROOT
#define HT 24
static struct{int on,run,cp,hp,gr,over,face,jump,tk;float x,y,vx,vy,t,tm,inv,coy,jb,end;struct{float x,y,a,b,v;int dead;}en[6];char msg[20];}hk_;static byte hkS[15][90];
static const short HKG[6][2]={{0,13},{17,28},{32,40},{44,56},{60,70},{74,89}};
static int HkHit(float x,float y){int cx=(int)floor(x/HT),cy=(int)floor(y/HT);return cy<0||cy>=15||cx<0||cx>=90?0:hkS[cy][cx];}
static int HkBox(float x,float y,float w,float h){return HkHit(x,y)||HkHit(x+w,y)||HkHit(x,y+h)||HkHit(x+w,y+h)||HkHit(x,y+h/2)||HkHit(x+w,y+h/2);}
static void HkClose(void){hk_.on=0;Catch(0);trap_SendClientCommand("hacked x");}
static void HkOpen(void){memset(&hk_,0,sizeof hk_);hk_.on=1;ld.click=0;Catch(1);}
static void HkBegin(void){static const short P[6][3]={{20,23,9},{35,37,9},{47,50,8},{52,55,6},{63,66,9},{78,81,8}},E[6][3]={{22,19,27},{36,33,39},{50,45,55},{65,61,69},{80,75,88},{24,20,23}};int i,x,y;memset(hkS,0,sizeof hkS);for(i=0;i<6;i++)for(x=HKG[i][0];x<=HKG[i][1];x++)for(y=12;y<15;y++)hkS[y][x]=1;for(i=0;i<6;i++)for(x=P[i][0];x<=P[i][1];x++)hkS[P[i][2]][x]=1;
	hk_.run=1;hk_.x=4;hk_.y=12*HT-30;hk_.hp=3;hk_.t=75;hk_.face=1;for(i=0;i<6;i++){hk_.en[i].x=E[i][0]*HT;hk_.en[i].y=((E[i][0]==24?9:12)-1)*HT;hk_.en[i].a=E[i][1]*HT;hk_.en[i].b=E[i][2]*HT;hk_.en[i].v=(rand()&1)?46:-46;}trap_SendClientCommand("hacked go");}
static void HkEnd(int win){if(hk_.over)return;hk_.over=1+win;hk_.end=1.5f;Q_strncpyz(hk_.msg,win?"ACCESS GRANTED":"ACCESS DENIED",20);Play((win?SQ_HGWIN:SQ_HGLOSE),NULL);}
static void HkHurt(void){if(hk_.inv>0||hk_.over)return;hk_.hp--;Play(SQ_HGHURT,NULL);if(hk_.hp<=0)HkEnd(0);else{hk_.x=HKG[hk_.cp][0]*HT+4;hk_.y=12*HT-31;hk_.vx=hk_.vy=0;hk_.inv=1.4f;}}
static void HkStep(float dt){int l=trap_Key_IsDown('a')||trap_Key_IsDown(K_LEFTARROW),r=trap_Key_IsDown('d')||trap_Key_IsDown(K_RIGHTARROW),j=trap_Key_IsDown(K_SPACE)||trap_Key_IsDown('w')||trap_Key_IsDown(K_UPARROW),i,d=r-l;float nx,ny;hk_.tm+=dt;if(hk_.over){if((hk_.end-=dt)<=0){int w=hk_.over-1;hk_.on=0;Catch(0);trap_SendClientCommand(va("hacked %d",w));}return;}
	hk_.t-=dt;if(hk_.t<=0){hk_.t=0;HkEnd(0);return;}if(hk_.inv>0)hk_.inv-=dt;hk_.jb-=dt;if(j&&!hk_.jump)hk_.jb=.12f;hk_.jump=j;if(d)hk_.face=d;hk_.vx+=(d*190-hk_.vx)*MIN(1,dt*(hk_.gr?16:9));hk_.coy=hk_.gr?.1f:hk_.coy-dt;
	if(hk_.jb>0&&hk_.coy>0){hk_.vy=-560;hk_.gr=0;hk_.coy=hk_.jb=0;Play(SQ_HGJUMP,NULL);}if(!j&&hk_.vy<-180)hk_.vy+=3000*dt;hk_.vy=MIN(900,hk_.vy+1650*dt);
	nx=hk_.x+hk_.vx*dt;if(HkBox(nx,hk_.y+1,16,28)){nx=hk_.x;hk_.vx=0;}hk_.x=MAX(0,nx);ny=hk_.y+hk_.vy*dt;hk_.gr=0;if(HkBox(hk_.x+1,ny,14,30)){if(hk_.vy>0){ny=floor((ny+30)/HT)*HT-30.01f;hk_.gr=1;}else ny=floor(ny/HT+1)*HT;hk_.vy=0;}hk_.y=ny;
	for(i=5;i>=0;i--)if(hk_.gr&&hk_.x>=HKG[i][0]*HT-6){hk_.cp=MAX(hk_.cp,i);break;}if(hk_.y>420)HkHurt();
	for(i=0;i<6;i++)if(!hk_.en[i].dead){float*x=&hk_.en[i].x;*x+=hk_.en[i].v*dt;if(*x<hk_.en[i].a){*x=hk_.en[i].a;hk_.en[i].v=fabs(hk_.en[i].v);}if(*x>hk_.en[i].b){*x=hk_.en[i].b;hk_.en[i].v=-fabs(hk_.en[i].v);}
		if(hk_.x+16>*x+3&&hk_.x<*x+HT-3&&hk_.y+30>hk_.en[i].y+4&&hk_.y<hk_.en[i].y+HT){if(hk_.vy>60&&hk_.y+30<hk_.en[i].y+HT*.7f){hk_.en[i].dead=1;hk_.vy=-380;Play(SQ_HGSTOMP,NULL);}else HkHurt();}}
	if(hk_.x+16>86*HT&&hk_.x<88*HT&&hk_.y>5*HT)HkEnd(1);}
#define HK(r,g,b,a) Col(r,g,b,a)
static void HkDraw(float dt){const float K=1.5f;float X=vW/2-540,Y=90,cam;int i,r,q;char b[16];if(!hk_.on)return;Col(0,0,0,.88f);Box(0,0,vW,720);
	if(!hk_.run){float x=vW/2-330,y=170;HK(.18f,1,.42f,1);Box(x-3,y-3,666,396);HK(0,0,0,1);Box(x,y,660,390);HK(.18f,1,.42f,.7f);Text(x+30,y+26,16,"LAB TERMINAL 0110",0);HK(1,1,1,1);Text(x+30,y+56,28,"Acid bot control",1);HK(.62f,1,.75f,1);Wrap(x+30,y+104,600,17,24,"Break into the control network and shut down every acid bot on this level.",0,1);HK(1,1,1,1);Text(x+30,y+164,17,"Success: all acid bots self-destruct.",0);HK(1,.6f,.6f,1);Wrap(x+30,y+190,600,16,24,"Fail: their acid hits twice as hard for the rest of the level.",0,1);HK(.62f,1,.75f,.75f);Text(x+30,y+242,17,"You only get one try.",0);
		for(i=0;i<2;i++){float by=y+278+i*52;int hot=cursX>x+30&&cursX<x+630&&cursY>by&&cursY<by+44;if(i)HK(.33f,.33f,.33f,1);else HK(.18f,1,.42f,1);Box(x+30,by,600,44);if(hot)HK(.05f,.25f,.1f,1);else HK(0,.08f,.03f,1);Box(x+32,by+2,596,40);if(i)HK(.7f,.7f,.7f,1);else HK(.18f,1,.42f,1);TextC(vW/2,by+10,20,i?"Walk away":"Begin hack",1);if(hot&&ld.click){ld.click=0;if(i)HkClose();else HkBegin();return;}}ld.click=0;Col(1,1,1,1);Pic(cursX-2,cursY-2,32,32,uCur);return;}
	HkStep(MIN(.04f,dt));if(!hk_.on)return;HK(.18f,1,.42f,1);Box(X-9,Y-9,1098,558);HK(0,0,0,1);Box(X-6,Y-6,1092,552);cam=MAX(0,MIN(90*HT-720,hk_.x-288));
#define CH(c,x,y,p) do{float x_=(x),y_=(y);if(x_>-6&&x_<722&&y_>0&&y_<356){b[0]=c;b[1]=0;TextC(X+x_*K,Y+(y_-p*.62f)*K,p*K,b,1);}}while(0)
	for(i=0;i<70;i++){float bx=fmod(fmod(i*97-cam*.3f,760)+760,760)-20,by=fmod((i*53)%360+hk_.tm*(12+i%5*6),360);HK(.18f,1,.42f,.14f);CH(((i*7+(int)(hk_.tm*1.5f))&1)?'1':'0',bx,by,17);}
	for(r=0;r<15;r++)for(q=(int)(cam/HT);q<=(int)(cam/HT)+31&&q<90;q++){int top,hh;if(!hkS[r][q])continue;top=!r||!hkS[r-1][q];hh=(q*7+r*13)^(q*3);if(top)HK(1,1,1,.95f);else HK(.18f,1,.42f,.35f+.45f*((hh>>1)%3)/2);CH(((hh+(int)(hk_.tm*(top?3:1.2f)+hh%3))&1)?'1':'0',q*HT-cam+12,r*HT+12,17);}
	for(r=5;r<12;r++)for(q=0;q<2;q++){if(r&1)HK(1,1,1,1);else HK(.18f,1,.42f,1);CH(((r*5+q+(int)(hk_.tm*5))&1)?'1':'0',86*HT-cam+q*HT+12,r*HT+12,17);}if(86*HT-cam<690){HK(1,1,1,1);TextC(X+(87*HT-cam)*K,Y+92*K,17,"ROOT",1);}
	for(i=0;i<6;i++)if(!hk_.en[i].dead){float x=hk_.en[i].x-cam,y=hk_.en[i].y;if(x<0||x>696)continue;HK(1,1,1,1);Box(X+(x+2)*K,Y+(y+2)*K,20*K,20*K);HK(0,0,0,1);Box(X+(x+3)*K,Y+(y+3)*K,18*K,18*K);HK(1,1,1,1);CH(((int)(hk_.tm*4)&1)?'0':'1',x+12,y+12,17);}
	if(!(hk_.inv>0&&((int)(hk_.tm*14)&1))&&hk_.y<330){float x=hk_.x-cam;HK(1,1,1,.9f);Box(X+x*K,Y+hk_.y*K,16*K,30*K);HK(0,0,0,1);Box(X+(x+1)*K,Y+(hk_.y+1)*K,14*K,28*K);for(i=0;i<3;i++){if(i)HK(.18f,1,.42f,1);else HK(1,1,1,1);CH(((i+(int)(hk_.tm*8*(fabs(hk_.vx)>20?1:.3f)))&1)?'1':'0',x+8,hk_.y+6+i*9.5f,11);}}
	HK(.18f,1,.42f,1);Text(X+10,Y+6,20,"INTEGRITY",1);for(i=0;i<3;i++){HK(1,1,1,i<hk_.hp?1:.3f);Text(X+140+i*20,Y+6,20,i<hk_.hp?"1":"0",1);}HK(.18f,1,.42f,1);Text(X+980,Y+6,20,va("T-%03d",(int)ceil(hk_.t)),1);if(hk_.tm<5){HK(.62f,1,.75f,1);TextC(vW/2,Y+40,17,"A/D move   W/Space jump   stomp the 0s   reach ROOT   Backspace: give up",0);}
	if(hk_.msg[0]){HK(0,0,0,1);Box(vW/2-255,Y+228,510,84);if(hk_.over==2)HK(.18f,1,.42f,1);else HK(1,1,1,1);TextC(vW/2,Y+246,46,hk_.msg,1);}}
static int HkKey(int k){if(!hk_.on)return 0;if(k==K_MOUSE1)ld.click=1;if(k==K_BACKSPACE){if(hk_.run)HkEnd(0);else HkClose();}return 1;}
