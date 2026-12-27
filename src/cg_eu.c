// Living bodies that give when they are hit: the whole body on its feet, the waist, the neck and each arm are damped springs, and every hit adds to what is moving. GPL v2 or later.
typedef struct{vec3_t a[5],v[5];int on,t;}eu_t;static eu_t eus[MAX_GENTITIES];static const float EUK[5][3]={{55,8,.6f},{70,9,.95f},{95,10,1.05f},{42,5.5f,2.3f},{42,5.5f,2.3f}};
static void EuHit(int n,const vec3_t dir,int zone,float dmg){eu_t*e;float s=MAX(.25f,MIN(2.4f,dmg/34.f)),k[5]={1.6f,4.2f,-1.2f,0,0};int i;vec3_t d;if(n<=0||n>=MAX_GENTITIES)return;e=&eus[n];if(!e->on)memset(e,0,sizeof*e);e->on=1;VectorCopy(dir,d);d[2]=0;if(VectorNormalize(d)<.01f)return;
	if(zone==3){k[0]=1.1f;k[1]=2.2f;k[2]=9;}else if(zone==1){k[0]=2.6f;k[1]=-2.4f;k[2]=0;}else if(R1()<.3f){int q=3+(rand()&1);k[q]=11;k[1]=2.6f;}else k[3]=k[4]=3+R1()*3;
	for(i=0;i<5;i++){e->v[i][0]+=d[0]*k[i]*s;e->v[i][1]+=d[1]*k[i]*s;}}
