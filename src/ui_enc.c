// The Encyclopedia: weapons, powers, enemies, terms and basics, with search. GPL v2 or later.
#include "enc.h"
static int enTab,enSel,enLook,enPf=-1,enSort,enL[ENP_N],enN,enT0,enDrag;static float enY,enP,enPH;static char enQ[32],enQ0[32];
static const char ENT[5]={'w','p','e','t','g'};static const char*const ENTN[5]={"Weapons","Powers","Enemies","Terms","Basics"};
static int EnHas(const char*h,const char*n){int l=strlen(n);for(;*h;h++)if(!Q_stricmpn(h,n,l))return 1;return 0;}
static int EnCmp(const void*a,const void*b){int i=*(const int*)a,j=*(const int*)b;if(enSort==1&&ENP[i].pt!=ENP[j].pt)return ENP[i].pt-ENP[j].pt;if(enSort==2)return Q_stricmp(ENP[i].n,ENP[j].n);return i-j;}
static void EnFill(void){int i;enN=0;for(i=0;i<ENP_N;i++){const enp_t*e=&ENP[i];if(enQ[0]){if(!EnHas(e->n,enQ)&&!EnHas(e->s,enQ)&&!EnHas(e->t,enQ))continue;}else{if(e->tab!=ENT[enTab])continue;if(enTab==1&&enPf>=0&&(enPf==3?!e->rare:(e->rare||e->pt!=enPf)))continue;}enL[enN++]=i;}if(enTab==1&&!enQ[0]&&enSort)qsort(enL,enN,sizeof(int),EnCmp);
	if(enQ[0]){int j,k=0;static int t[ENP_N];for(j=0;j<2;j++)for(i=0;i<enN;i++)if(EnHas(ENP[enL[i]].n,enQ)==!j)t[k++]=enL[i];memcpy(enL,t,sizeof(int)*k);}
	enY=0;enP=0;enLook=0;enSel=enN?enL[0]:-1;strcpy(enQ0,enQ);}
static void EnOpen(int tab){enTab=tab;enQ[0]=0;EnFill();}
static qhandle_t EnPic(const enp_t*e){int i;if(e->tab=='w'){for(i=0;i<W_COUNT;i++)if(!strcmp(WT[i].n,e->pic))return uW[i];}if(e->tab=='p'){for(i=0;i<PW_COUNT;i++)if(!strcmp(POW[i].id,e->pic))return uPw[i];}return 0;}
// wrapped text; returns where the next line goes
static float EnText(float x,float y,float w,float px,float lh,const char*s,int f){return y+TypeW(x,y,w,px,lh,s,f,0,0,1)*lh;}
static void EnBar(float x,float y,float h,float all,float*v,int id){float k=h/all,bh=MAX(30,h*k),mx=all-h,by;if(all<=h){*v=0;return;}if(click&&In(x-4,y,16,h)){enDrag=id;}if(!held)enDrag=0;if(enDrag==id)*v=((cy-y-bh/2)/(h-bh))*mx;*v=MAX(0,MIN(mx,*v));by=y+(h-bh)**v/mx;CHex(PLUM,.35f);Rect(x,y,7,h);CHex(id==2?PLUM:0xd8ccb4,1);Rect(x,by,7,bh);}
static void EnWheel(int d){if(cx<vW/2-310)enY+=d*132;else enP+=d*60;}
static void PEnc(void){float x=vW/2-640,ly=201,bot=642;int i;static char ln[1200];if(!enN&&!enQ[0])EnOpen(enTab);Headline(vW/2,24,50.4f,"Encyclopedia");
	{float w[5],W=-7,X;for(i=0;i<5;i++){w[i]=Wid(ENTN[i],16,0,0)+27;W+=w[i]+7;}X=vW/2-W/2;for(i=0;i<5;i++){int on=i==enTab&&!enQ[0],hot=In(X,100,w[i],35);Hover(hot);Tilt(X+w[i]/2,117,hot?0:i&1?1:-1,hot?-2:0);PaperEx(X,100,w[i],35,RBTN,hot?P_PAPERH:P_PAPER,hot?5:3,hot?7:4,PLUM,on?0x8a4f00:INKH,2);CHex(on?0x8a4f00:INKH,1);TypeC(X+w[i]/2,108,16,ENTN[i],0,0);Flat();if(hot&&click){enQ[0]=0;EnOpen(i);Tick();}X+=w[i]+7;}}
	if(strcmp(enQ,enQ0)){strcpy(enQ0,enQ);EnFill();}foc.id=3;foc.b=enQ;foc.max=24;Paper(x+90,158,230,37,RCARD,P_FIELD,2,3);if(enQ[0]){CHex(INKH,1);Type(x+101,167,16,va("%s%s",enQ,rt/450&1?"_":""),0,0,0);}else{CHex(0x8d84a0,1);Type(x+101,167,16,"Search everything...",0,0,0);}
	if(enTab==1&&!enQ[0]){static const char*const F[5]={"All","Stat","Key","Passive","Rare"},*const S[3]={"Game order","By type","A to Z"};i=USel(70,x+90,203,112,32,F,5,enPf+1,13);if(i>=0){enPf=i-1;EnFill();}i=USel(71,x+207,203,113,32,S,3,enSort,13);if(i>=0){enSort=i;EnFill();}ly+=42;}
	{float h=bot-ly;int f;cY0=ly-1;cY1=bot;EnBar(x+322,ly,h,enN*65.7f-6,&enY,1);f=(int)(enY/65.7f);for(i=MAX(0,f);i<enN&&i*65.7f-enY<h;i++){const enp_t*e=&ENP[enL[i]];qhandle_t s=EnPic(e);float yy=ly+i*65.7f-enY,tx=x+99+(s?46:0);int on=enL[i]==enSel,hot=In(x+90,yy,226,60);char nm[48];Hover(hot);PaperEx(x+90,yy,226,60,RBTN,hot?P_PAPERH:P_PAPER,2,2,PLUM,on?0x8a4f00:INKH,2);if(s){Col(1,1,1,1);if(e->tab=='w')QImg(x+96,yy+20,44,22,0,0,1,1,s);else QImg(x+98,yy+12,36,36,0,0,1,1,s);QFlush();}CHex(INKH,1);Q_strncpyz(nm,e->n,sizeof nm);{int mx=(int)((x+312-tx)/9.05f);if((int)strlen(nm)>mx&&mx>3&&mx<46)strcpy(nm+mx-2,"..");}Type(tx,yy+16,15,nm,0,0,0);CHex(e->rare?0x8a4f00:INKH,.75f);Type(tx,yy+34,12,e->rare?"Rare":e->s,0,0,0);if(hot&&click){enSel=enL[i];enP=0;enLook=0;enT0=rt;Tick();}}cY0=-1e6f;cY1=1e6f;}
	if(!enN){CHex(0xefe3c4,1);Type(x+94,ly+10,15,"Nothing matches that.",0,0,0);}
	{float X=x+332,Y=158,W=858,H=484;Paper(X,Y,W,H,RPAN,P_PAPER,6,7);if(enSel>=0){const enp_t*e=&ENP[enSel];const char*s=e->t;float a=Y+8,b=Y+H-8,y,x0=x+355,x1,x2,w1;int pic=e->tab=='w'||e->tab=='p'||e->looks,first=1;cY0=a;cY1=b;y=Y+20-enP;
		{float w=Wid(e->n,28,1,0)+25;if(y+40>a&&y<b)Tab(x+355,y,w,37,-1.5f,e->n,28);Flat();}y+=41;CHex(0x5b4f78,1);Type(x0,y,15,e->rare?"Rare power":e->s,0,0,0);y+=27;x1=x0;w1=812;
		if(pic){float py=y,px=x+351;static const float R4[8]={4,4,4,4,4,4,4,4};PaperEx(px,py,304,244,R4,P_DARK,3,4,PLUM,INKH,2);Col(1,1,1,1);if(e->tab=='w')QImg(px+22,py+57,260,130,0,0,1,1,EnPic(e));else if(e->tab=='p')QImg(px+62,py+32,180,180,0,0,1,1,EnPic(e));else QImg(px+42,py+12,220,220,0,0,1,1,trap_R_RegisterShaderNoMip(va("ui/en_%s_%d_%d",e->pic,enLook%e->looks,e->rot?(rt/170)%e->rot:0)));QFlush();if(e->looks>1&&UB(px+30,py+254,244,34,0,e->looks==8?"Show another weapon":"Show another look",14,FM_,0))enLook++;x1=x+665;w1=493;y+=7;}x2=x1+199;
		while(*s){const char*n=strchr(s,'\n');int l=n?n-s:(int)strlen(s),k=*s;Q_strncpyz(ln,s+1,MIN(l,(int)sizeof ln));
			if(k=='r'){char*t=strchr(ln,'\t');float q,r;if(t)*t++=0;CHex(0x8a4f00,1);q=EnText(x1+6,y+4,185,14,16.3f,ln,0);CHex(INKH,1);r=EnText(x2,y+4,w1-205,14,16.3f,t?t:"",0);y=MAX(q,r)+4;CHex(PLUM,.25f);Rect(x1,y-1,w1,1);}
			else if(k=='h'){y+=10;CHex(0x8a4f00,1);y=EnText(x1,y,w1,17,24,ln,1)+2;}
			else{if(!first)y+=7;CHex(0x5b4f78,k=='i'?.85f:1);y=EnText(x1,y,w1,15,21,ln,0)+4;}
			first=0;s=n?n+1:"";}
		if(pic)y=MAX(y,158+20-enP+41+27+(e->looks>1?300:256));enPH=y+enP-a+10;cY0=-1e6f;cY1=1e6f;EnBar(X+W-16,a+16,b-a-32,enPH,&enP,2);}}
	if(UB(vW/2-35,670,71,43,0,"Back",16,FM_,-.6f)){foc.id=0;Go(back);}}
