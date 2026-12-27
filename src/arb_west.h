// Frontier Town, shared by the server and the client: the roulette table's layout and the way round the race track. GPL v2 or later.
#ifndef ARB_WEST_H
#define ARB_WEST_H
#define KW_PEOPLE 100
enum{KP_DUSTY=10,KP_RIO=11,KP_OUTLAW=14,KP_DEP=15,KP_N=18};
enum{RL_BETS=49,RL_CHIP=49,RL_SPIN=54,RL_N=55};
typedef struct{float x0,x1,z0,z1;char lab[8];int pay;}rcell_t;
static rcell_t rcl[RL_N];static const int RCHIP[5]={5,10,25,50,100},WSEQ[37]={0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26};
static int RlRed(int n){static const int R_[18]={1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36};int i;for(i=0;i<18;i++)if(R_[i]==n)return 1;return 0;}
static void RlCell(int i,float x0,float x1,float z0,float z1,const char*l,int pay){rcl[i].x0=x0;rcl[i].x1=x1;rcl[i].z0=z0;rcl[i].z1=z1;Q_strncpyz(rcl[i].lab,l,8);rcl[i].pay=pay;}
static void RlInit(void){int c,r,i;static const char*const O[6]={"1-18","EVEN","RED","BLACK","ODD","19-36"},*const D[3]={"1st 12","2nd 12","3rd 12"};RlCell(0,-.46f,-.4f,-.02f,.28f,"0",35);for(c=0;c<12;c++)for(r=0;r<3;r++){int n=3*c+3-r;RlCell(n,-.4f+c*.06f,-.34f+c*.06f,-.02f+r*.1f,.08f+r*.1f,va("%d",n),35);}
	for(r=0;r<3;r++)RlCell(37+r,.32f,.44f,-.02f+r*.1f,.08f+r*.1f,"2:1",2);for(i=0;i<3;i++)RlCell(40+i,-.4f+i*.24f,-.16f+i*.24f,.28f,.36f,D[i],2);for(i=0;i<6;i++)RlCell(43+i,-.4f+i*.12f,-.28f+i*.12f,.36f,.46f,O[i],1);for(i=0;i<5;i++)RlCell(RL_CHIP+i,.25f,.43f,-.43f+i*.072f,-.365f+i*.072f,va("$%d",RCHIP[i]),0);RlCell(RL_SPIN,-.44f,-.25f,-.42f,-.08f,"SPIN",0);}
static int RlWins(int i,int n){if(i<37)return i==n;if(i<40){int md=(3-(i-37))%3;return n>0&&n%3==md;}if(i<43)return n>12*(i-40)&&n<=12*(i-40)+12;switch(i){case 43:return n>=1&&n<=18;case 44:return n>0&&n%2==0;case 45:return RlRed(n);case 46:return n>0&&!RlRed(n);case 47:return n%2==1;}return n>=19;}
// where the eye's line meets the table top: the box, or -1
static int RlAim(const vec3_t eye,const vec3_t ang,const vec3_t o){vec3_t f;float d,X,Y,x,z;int i;AngleVectors(ang,f,NULL,NULL);if(f[2]>-.05f)return-1;d=(o[2]+.324f*64-eye[2])/f[2];if(d<0||d>2.4f*64)return-1;X=(eye[0]+f[0]*d-o[0])/64;Y=-(eye[1]+f[1]*d-o[1])/64;x=Y;z=-X;for(i=0;i<RL_N;i++)if(x>=rcl[i].x0&&x<rcl[i].x1&&z>=rcl[i].z0&&z<rcl[i].z1)return i;return-1;}
// the middle of the road, in tiles, clockwise from the top left
#define RT_LAPS 2
#define RT_TOP 7.2f
#define RT_S0 2.5f
#define RT_LANE .8f
static float rtP[256][2],rtC[257];static int rtN;static float rtL;
static void RtLn(float a,float b,float c,float d){int n=(int)floor(sqrt((c-a)*(c-a)+(d-b)*(d-b))/.5+.5),k;for(k=0;k<n&&rtN<255;k++){rtP[rtN][0]=a+(c-a)*k/n;rtP[rtN++][1]=b+(d-b)*k/n;}}
static void RtArc(float x,float y,float b){int k;for(k=0;k<22;k++){float q=b+k/22.f*M_PI/2;rtP[rtN][0]=x+cos(q)*7;rtP[rtN++][1]=y+sin(q)*7;}}
static void RtInit(void){const float a=9.5f,b=42.5f,r=7;int k;rtN=0;RtLn(a+r,a,b-r,a);RtArc(b-r,a+r,-M_PI/2);RtLn(b,a+r,b,b-r);RtArc(b-r,b-r,0);RtLn(b-r,b,a+r,b);RtArc(a+r,b-r,M_PI/2);RtLn(a,b-r,a,a+r);RtArc(a+r,a+r,M_PI);rtC[0]=0;for(k=1;k<=rtN;k++){float*A=rtP[k-1],*B=rtP[k%rtN];rtC[k]=rtC[k-1]+sqrt((B[0]-A[0])*(B[0]-A[0])+(B[1]-A[1])*(B[1]-A[1]));}rtL=rtC[rtN];}
typedef struct{float x,y,dx,dy;}rtq_t;
static rtq_t RtAt(float s){int lo=0,hi=rtN;rtq_t q;float l,t,*A,*B;s=fmod(fmod(s,rtL)+rtL,rtL);while(hi-lo>1){int m=(lo+hi)>>1;if(rtC[m]<=s)lo=m;else hi=m;}A=rtP[lo];B=rtP[(lo+1)%rtN];l=rtC[lo+1]-rtC[lo];if(l<1e-4)l=1;t=(s-rtC[lo])/l;q.dx=(B[0]-A[0])/l;q.dy=(B[1]-A[1])/l;q.x=A[0]+(B[0]-A[0])*t;q.y=A[1]+(B[1]-A[1])*t;return q;}
#endif
