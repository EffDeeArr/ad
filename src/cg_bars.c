// Bottom left: the rounds in your gun one by one, your shield and your health; and the reload stroke under the crosshair. GPL v2 or later.
#define HK 3.6f
static float BnY(float x){return (x-2*HK)*.03f;}
static float BnN(float n){float v=sin(n*127.1f+((int)(ctime_*.004f)%3)*311.7f)*43758.5453f;return (v-floor(v)-.5f)*2;}
// a brush-stroke bar: slanted ends, paper trough, a light band on top, an ink line round it
static void BnBar(float x,float y,float w,float h,float f,float r,float g,float b,int sd,int tilt){float sl=3*HK*h/(11*HK),p[4][2],q[4][2],yy=tilt?BnY(x):0,ye=tilt?BnY(x+w):0;int i;if(sl<4)sl=4;
	p[0][0]=x+sl;p[0][1]=y+yy;p[1][0]=x+w;p[1][1]=y+ye;p[2][0]=x+w-sl;p[2][1]=y+h+ye;p[3][0]=x;p[3][1]=y+h+yy;for(i=0;i<4;i++){p[i][0]+=BnN(sd+i*31)*.9f;p[i][1]+=BnN(sd+i*31+5)*.9f;}
	{static const float S[4][2]={{-1,-1},{1.3f,-1},{1,1},{-1.3f,1}};for(i=0;i<4;i++){q[i][0]=p[i][0]+S[i][0]*2.6f;q[i][1]=p[i][1]+S[i][1]*2.4f;}INKC;PolyF(q,4,0,0);}if(sd==111)Col(.23f,.19f,.28f,1);else Col(.84f,.78f,.63f,1);PolyF(p,4,0,0);f=MAX(0,MIN(1,f));
	if(f>0){float fw=MAX(sl+3,w*f),k=fw/w;for(i=0;i<4;i++){q[i][0]=p[i][0];q[i][1]=p[i][1];}q[1][0]=x+fw;q[1][1]=p[0][1]+(p[1][1]-p[0][1])*k;q[2][0]=x+fw-sl;q[2][1]=p[3][1]+(p[2][1]-p[3][1])*k;Col(r,g,b,1);PolyF(q,4,0,0);
		{float m[4][2];int z;for(z=0;z<2;z++){float a=z?1-.17f:.1f,c=z?1:.38f;m[0][0]=q[0][0]+(q[3][0]-q[0][0])*a;m[0][1]=q[0][1]+(q[3][1]-q[0][1])*a;m[1][0]=q[1][0]+(q[2][0]-q[1][0])*a;m[1][1]=q[1][1]+(q[2][1]-q[1][1])*a;m[2][0]=q[1][0]+(q[2][0]-q[1][0])*c;m[2][1]=q[1][1]+(q[2][1]-q[1][1])*c;m[3][0]=q[0][0]+(q[3][0]-q[0][0])*c;m[3][1]=q[0][1]+(q[3][1]-q[0][1])*c;if(z)Col(0,0,0,.19f);else Col(1,1,1,.33f);PolyF(m,4,0,0);}}}}
static void BnTxt(float x,float y,float px,const char*s,float r,float g,float b){float t=.03f;INKC;TextT(x+3,y+3+BnY(x),px,s,1,-t);Col(r,g,b,1);TextT(x,y+BnY(x),px,s,1,-t);}
// one round: 0 bullet, 1 shell, 2 grenade
static void BnRound(float x,float y,float w,float h,int k,int full,int low){static const float BD[3][2][3]={{{.91f,.69f,.29f},{1,.6f,.48f}},{{.85f,.2f,.235f},{1,.42f,.42f}},{{.49f,.55f,.31f},{.78f,.69f,.38f}}},CP[3][3]={{.83f,.48f,.23f},{.91f,.69f,.29f},{.91f,.78f,.29f}};float p[8][2],nose=k==1?0:h*(k==2?.28f:.36f),z;int i,n=0,e;y+=BnY(x);
	for(e=full?0:1;e<2;e++){float g=e?0:1.8f,X=x-g,W=w+2*g,T=y-g,B=y+h+g;n=0;p[n][0]=X;p[n++][1]=B;if(nose>0){p[n][0]=X;p[n++][1]=y+nose;for(i=1;i<4;i++){z=i/4.f;p[n][0]=X+W*z;p[n++][1]=y+nose-(nose+(e?0:g))*4*z*(1-z);}p[n][0]=X+W;p[n++][1]=y+nose;}else{p[n][0]=X;p[n++][1]=T;p[n][0]=X+W;p[n++][1]=T;}p[n][0]=X+W;p[n++][1]=B;
		if(!full){Col(1,1,1,.11f);PolyF(p,n,0,0);Col(1,.98f,.94f,.47f);Box(x-1,y+nose,1.6f,h-nose);Box(x+w-.6f,y+nose,1.6f,h-nose);Box(x-1,y+h-.8f,w+2,1.6f);Box(x+w*.2f,y+nose*.35f,w*.6f,1.6f);return;}
		if(!e){Col(.1f,.08f,.14f,1);PolyF(p,n,2.2f,2.2f);PolyF(p,n,0,0);}else{const float*c=BD[k][low];Col(c[0],c[1],c[2],1);PolyF(p,n,0,0);}}
	{const float*c=CP[k];if(low&&!k)Col(1,.69f,.54f,1);else Col(c[0],c[1],c[2],1);if(k)Box(x,y+h*.7f,w,h*.3f);else{n=0;p[n][0]=x;p[n++][1]=y+nose;for(i=1;i<4;i++){z=i/4.f;p[n][0]=x+w*z;p[n++][1]=y+nose-nose*4*z*(1-z);}p[n][0]=x+w;p[n++][1]=y+nose;PolyF(p,n,0,0);}}Col(1,1,1,.44f);Box(x+1.6f,y+nose*.7f,2.4f,h-nose*.7f);}
static float BnRow(float x,float y,int n,int mx,int w,const char*lab){int k=w==W_SCATTERGUN||w==W_FANGUN?1:w==W_GRENADELAUNCHER?2:0,low=n<=mx*.25f,i;char t[24];if(lab[0]){BnTxt(x,y,30,lab,1,.98f,.94f);x+=TW(lab,30,1)+3*HK;}
	if(mx<=16){float gw=(k==2?5.2f:k==1?4.2f:3.6f)*HK;for(i=0;i<mx;i++)BnRound(x+i*gw,y+1,gw-1.2f*HK,8*HK,k,i<n,low);x+=mx*gw+3*HK;}
	else{float W=MIN(58,30+mx*.6f)*HK,h=7*HK,f=MAX(0,MIN(1,n/(float)mx)),st=W/mx*(mx>60?10:5),t0;BnBar(x,y+HK,W,h,f,low?1:.91f,low?.48f:.69f,low?.35f:.29f,111,1);Col(.1f,.08f,.14f,.53f);for(t0=st;t0<W-2;t0+=st)Box(x+t0-3,y+HK+BnY(x+t0),2.2f,h);x+=W+4*HK;}
	Com_sprintf(t,24,"%d/%d",n,mx);if(low)BnTxt(x,y,30,t,1,.48f,.48f);else BnTxt(x,y,30,t,1,.98f,.94f);return x;}
static void BottomDraw(void){int*st=pp.stats,w=st[ST_WPN]-1,duo=pp.persistant[PE_WPN2]&&(st[ST_PF]&PF_DUO),ss=st[ST_SHIELD]&1023,oh=st[ST_SHIELD]>>10,o=pp.persistant[PE_WPN2]-1;static int ssM;float LH=720,ay;char t[40];if(ss<=0)ssM=0;else ssM=MAX(ssM,ss);ay=LH-(ss>0?43:30)*HK;
	if(oh>0){float q=82*HK*MIN(1,oh/20.f);INKC;Box(7*HK,LH-19*HK+4,q+4,11);Col(1,.82f,.29f,1);Box(8*HK,LH-18.5f*HK+4,q-4,7);}
	{float f=st[ST_HP]/(float)MAX(1,st[ST_MHP]);static int hp0,hT;if(st[ST_HP]>hp0&&hp0>0)hT=ctime_;hp0=st[ST_HP];if(hT>ctime_)hT=0;if(hT&&ctime_-hT<350)BnBar(5*HK,LH-16*HK,84*HK,11*HK,f,.235f,.81f,.38f,51,1);else BnBar(5*HK,LH-16*HK,84*HK,11*HK,f,.88f,.2f,.31f,51,1);Com_sprintf(t,40,oh>0?"HP %d/%d +%d":"HP %d/%d",st[ST_HP],st[ST_MHP],oh);{float px=30;while(TW(t,px,1)>76*HK)px-=1;BnTxt(10*HK,LH-14.6f*HK,px,t,1,.98f,.94f);}}
	if(ss>0){BnBar(5*HK,LH-28*HK,84*HK,11*HK,ss/(float)MAX(1,ssM),.23f,.56f,.94f,61,1);Com_sprintf(t,40,"SHIELD %d/%d",ss,ssM);BnTxt(10*HK,LH-26.4f*HK,28,t,1,.98f,.94f);}
	if(w>=0&&!WT[w].melee)BnRow(6*HK,ay,st[ST_AMMO],st[ST_MAG],w,duo?"R":"");
	if(duo&&!WT[o].melee){static int m2[W_COUNT];int n=pp.persistant[PE_REL];if(n>m2[o])m2[o]=n;BnRow(6*HK,ay-10*HK,n,MAX(1,m2[o]),o,"L");}
	else if(pp.persistant[PE_WPN2]){Col(1,1,1,.92f);Pic(20,ay-56,90,45,uW[o]);Shad(114,ay-46,16,WT[o].melee?WT[o].n:va("%s %d",WT[o].n,pp.persistant[PE_REL]),0,1,1,1);}
	if(w>=0&&!WT[w].melee&&pp.powerups[PT_REL0]){float W=46*HK,x=vW/2-W/2,y=360+17*HK,cx=x+W+6*HK,cy=y+2.5f*HK,a=ctime_*.009f;int i,z;BnBar(x,y,W,5*HK,(pp.powerups[PT_REL0]-1)/1000.f,.95f,.7f,.18f,101,0);INKC;TextC(vW/2+3,y+7*HK+2,22,"RELOADING",1);Col(1,.98f,.94f,1);TextC(vW/2,y+7*HK-1,22,"RELOADING",1);
		for(z=0;z<2;z++)for(i=0;i<12;i++){float b0=a+i/3.f,b1=b0+.36f,r=2.6f*HK,g=z?2:4.4f,p[4][2];p[0][0]=cx+cos(b0)*(r+g);p[0][1]=cy+sin(b0)*(r+g);p[1][0]=cx+cos(b1)*(r+g);p[1][1]=cy+sin(b1)*(r+g);p[2][0]=cx+cos(b1)*(r-g);p[2][1]=cy+sin(b1)*(r-g);p[3][0]=cx+cos(b0)*(r-g);p[3][1]=cy+sin(b0)*(r-g);if(z)Col(.95f,.7f,.18f,1);else INKC;PolyF(p,4,0,0);}}}
