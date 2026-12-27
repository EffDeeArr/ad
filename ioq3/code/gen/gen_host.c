/* Generated floors for the engine: a floor is made on a thread of its own while the one before it is being played, and lands in maps/ under its name.
   GPL v2 or later. */
#include "../qcommon/q_shared.h"
#include "../qcommon/qcommon.h"
#include "gen.h"
#include <sys/stat.h>
#include <time.h>
#ifdef _WIN32
#include <windows.h>
#else
#include <pthread.h>
#endif
static struct{volatile int busy,done,ok;char name[64],kind[8],dir[MAX_OSPATH];int floor;unsigned seed;char err[256];int ms;}job;
static byte*dat;static int datLen;static char made[8][64];static int nmade,swept;static char want[64];
static int Put(const char*ext,const byte*p,int n){char a[MAX_OSPATH+80],b[MAX_OSPATH+80];FILE*f;int ok;snprintf(a,sizeof a,"%s/%s.%s~",job.dir,job.name,ext);snprintf(b,sizeof b,"%s/%s.%s",job.dir,job.name,ext);f=fopen(a,"wb");if(!f)return 0;ok=!n||fwrite(p,1,n,f)==(size_t)n;ok&=!fclose(f);if(!ok){remove(a);return 0;}remove(b);return !rename(a,b);}
static void Work(void){genfloor_t g;int i,r=0,t=Sys_Milliseconds();for(i=0;i<12&&r!=1;i++){r=GenFloor(dat,datLen,job.kind,job.floor,job.seed+i*0x1f35,&g);if(r!=1){Q_strncpyz(job.err,g.err[0]?g.err:"no way to the exit",sizeof job.err);GenFree(&g);}}
	if(r==1){job.ok=Put("nav",g.nav,g.navLen)&&Put("vx",g.vx?g.vx:(byte*)"",g.vxLen)&&Put("mm",g.mm?g.mm:(byte*)"",g.mmLen)&&Put("lmp",g.lmp?g.lmp:(byte*)"",g.lmpLen)&&Put("bsp",g.bsp,g.bspLen);if(!job.ok)Q_strncpyz(job.err,"couldn't write the map",sizeof job.err);GenFree(&g);}
	job.ms=Sys_Milliseconds()-t;job.done=1;}
#ifdef _WIN32
static DWORD WINAPI Thr(LPVOID p){SetThreadPriority(GetCurrentThread(),THREAD_PRIORITY_BELOW_NORMAL);Work();return 0;}
static int Go(void){HANDLE h=CreateThread(NULL,48<<20,Thr,NULL,STACK_SIZE_PARAM_IS_A_RESERVATION,NULL);if(!h)return 0;CloseHandle(h);return 1;}
#else
static void*Thr(void*p){Work();return NULL;}
static int Go(void){pthread_t t;pthread_attr_t a;int r;pthread_attr_init(&a);pthread_attr_setstacksize(&a,48<<20);pthread_attr_setdetachstate(&a,PTHREAD_CREATE_DETACHED);r=pthread_create(&t,&a,Thr,NULL);pthread_attr_destroy(&a);return !r;}
#endif
static const char*const EXT[5]={"bsp","nav","vx","mm","lmp"};
static void Dir(void){char*p=FS_BuildOSPath(Cvar_VariableString("fs_homedatapath"),FS_GetCurrentGameDir(),"maps/x");FS_CreatePath(p);Q_strncpyz(job.dir,p,sizeof job.dir);job.dir[strlen(job.dir)-2]=0;}
static void Drop(const char*n){int i;char b[MAX_OSPATH+80];for(i=0;i<5;i++){snprintf(b,sizeof b,"%s/%s.%s",job.dir,n,EXT[i]);remove(b);}}
/* floors left by earlier sessions */
static void Sweep(void){char**l;int n,i,s;struct stat st;char b[MAX_OSPATH+80];if(swept)return;swept=1;Dir();l=Sys_ListFiles(job.dir,"",NULL,&n,qfalse);for(i=0;i<n;i++){if(strncmp(l[i],"g_",2))continue;snprintf(b,sizeof b,"%s/%s",job.dir,l[i]);s=stat(b,&st);if(!s&&time(NULL)-st.st_mtime>3600)remove(b);}Sys_FreeFileList(l);}
static int Have(const char*n){char b[MAX_OSPATH+80];struct stat st;if(!job.dir[0])Dir();snprintf(b,sizeof b,"%s/%s.bsp",job.dir,n);return !stat(b,&st)&&st.st_size>1000;}
static void Reap(void){int i;if(!job.busy||!job.done)return;job.busy=0;if(!job.ok){Com_Printf(S_COLOR_YELLOW"Floor %s failed: %s\n",job.name,job.err);return;}Com_Printf("Floor %s made in %d ms\n",job.name,job.ms);
	if(nmade==8){Drop(made[0]);for(i=0;i<7;i++)strcpy(made[i],made[i+1]);nmade=7;}strcpy(made[nmade++],job.name);}
static void Start(const char*n){char k[8];int f;unsigned s;void*p;if(!GenParse(n,k,&f,&s)||strlen(n)>60||strpbrk(n,"/\\.:"))return;if(!dat){datLen=FS_ReadFile("gen/floors.dat",&p);if(datLen<=0){datLen=0;return;}dat=malloc(datLen);if(dat)memcpy(dat,p,datLen);FS_FreeFile(p);if(!dat)return;}
	Sweep();if(!job.dir[0])Dir();strcpy(job.name,n);strcpy(job.kind,k);job.floor=f;job.seed=s;job.ok=job.done=0;job.err[0]=0;job.busy=1;if(!Go()){job.busy=0;Com_Printf("no thread for the floor\n");}}
int Gen_Is(const char*n){char k[8];int f;unsigned s;return !strncmp(n,"g_",2)&&GenParse(n,k,&f,&s);}
int Gen_Ready(const char*n){Reap();return !Gen_Is(n)||Have(n);}
void Gen_Request(const char*n){if(!Gen_Is(n))return;Reap();if(Have(n))return;if(job.busy){if(strcmp(job.name,n))Q_strncpyz(want,n,sizeof want);return;}Start(n);}
void Gen_Frame(void){if(job.busy&&job.done)Reap();if(!job.busy&&want[0]){char w[64];strcpy(w,want);want[0]=0;Gen_Request(w);}}
/* waits until the floor is there */
qboolean Gen_Ensure(const char*n){int t=0;if(!Gen_Is(n))return qtrue;want[0]=0;Reap();if(Have(n))return qtrue;for(;;){Reap();if(!job.busy){if(Have(n))return qtrue;if(t++)return qfalse;Start(n);if(!job.busy)return qfalse;}if(strcmp(job.name,n))t=0;Sys_Sleep(5);
#ifndef DEDICATED
	{extern void SCR_UpdateScreen(void);extern void SDL_PumpEvents(void);static int l;int q=Sys_Milliseconds();if(!com_dedicated->integer&&com_cl_running&&com_cl_running->integer&&(q-l>100||q<l)){l=q;SDL_PumpEvents();SCR_UpdateScreen();}}
#endif
	}}
/* a floor that was made ahead of time, for when a new one can't be made */
const char*Gen_Fallback(const char*n,char*b,int len){char k[8];int f,i;unsigned s;if(!GenParse(n,k,&f,&s))return NULL;for(i=0;i<3;i++){Com_sprintf(b,len,"a_%s_%d",k,(int)((s+i)%3));if(FS_ReadFile(va("maps/%s.bsp",b),NULL)>0)return b;}return NULL;}
static void Gen_f(void){if(Cmd_Argc()>1)Gen_Request(Cmd_Argv(1));}
void Gen_Init(void){Cmd_AddCommand("genmap",Gen_f);}
