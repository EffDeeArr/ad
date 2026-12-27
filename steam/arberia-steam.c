/* arberia-steam: passes invite codes between Arberia Deathmatch's helper and Steam. A program of its own, so Valve's library never touches the
   game. It loads the library that sits next to it, and quietly ends when Steam isn't running.
   in:  code <code or ->   friends   invite <steam id>        out:  ok   friend <steam id> <name>   friends <how many>   join <code> */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#ifdef _WIN32
#include <windows.h>
#define LIB "steam_api64.dll"
#define SYM(l,n) (void*)GetProcAddress(l,n)
typedef HMODULE lib_t;static lib_t Open(void){return LoadLibraryA(LIB);}static void Nap(int ms){Sleep(ms);}static void Env(const char*k,const char*v){SetEnvironmentVariableA(k,v);}
#else
#include <dlfcn.h>
#include <unistd.h>
#include <pthread.h>
#ifdef __APPLE__
#define LIB "./libsteam_api.dylib"
#else
#define LIB "./libsteam_api.so"
#endif
#define SYM(l,n) dlsym(l,n)
typedef void*lib_t;static lib_t Open(void){return dlopen(LIB,RTLD_NOW);}static void Nap(int ms){usleep(ms*1000);}static void Env(const char*k,const char*v){setenv(k,v,1);}
#endif
typedef struct{int32_t user;int32_t id;uint8_t*p;int32_t n;}msg_t;
static struct{int(*InitFlat)(char*);int(*InitSafe)(void);void(*Shutdown)(void);int32_t(*Pipe)(void);void*(*Friends)(void);void(*MdInit)(void);void(*MdRun)(int32_t);int(*MdNext)(int32_t,msg_t*);void(*MdFree)(int32_t);
	int(*SetRp)(void*,const char*,const char*);void(*ClearRp)(void*);int(*Count)(void*,int);uint64_t(*ByIdx)(void*,int,int);int(*State)(void*,uint64_t);const char*(*Name)(void*,uint64_t);int(*Invite)(void*,uint64_t,const char*);}S;
static char in[16][128];static volatile int iw,ir,over;static char code[40];
static void Reader(void){char b[128];while(fgets(b,sizeof b,stdin)){while(iw-ir>=15&&!over)Nap(10);strcpy(in[iw&15],b);iw++;}over=1;}
#ifdef _WIN32
static DWORD WINAPI Rt(LPVOID p){Reader();return 0;}
#else
static void*Rt(void*p){Reader();return 0;}
#endif
static void Friends(void*f){int n=S.Count(f,4),i,c=0,pass;for(pass=0;pass<2;pass++)for(i=0;i<n&&c<40;i++){uint64_t id=S.ByIdx(f,i,4);int st=S.State(f,id);char nm[33];const char*q;int k=0;if(!st||(pass==0)!=(st==1))continue;for(q=S.Name(f,id);q&&*q&&k<32;q++)if((unsigned char)*q>=32)nm[k++]=*q;while(k&&((unsigned char)nm[k-1]&0xC0)==0x80&&k==32)k--;nm[k]=0;printf("friend %llu %s\n",(unsigned long long)id,nm);c++;}printf("friends %d\n",c);fflush(stdout);}
int main(void){lib_t l=Open();void*f;char err[1024]="",b[64];FILE*h;char app[16]="480";int32_t pipe;if(!l)return 1;
	if((h=fopen("steam_appid.txt","r"))){if(fgets(b,16,h)){b[strcspn(b,"\r\n ")]=0;if(b[0])strcpy(app,b);}fclose(h);}Env("SteamAppId",app);Env("SteamGameId",app); /* 480: the test game every Steam account has. A real number goes in steam_appid.txt */
#define G(f,n) *(void**)&S.f=SYM(l,n)
	G(InitFlat,"SteamAPI_InitFlat");G(InitSafe,"SteamAPI_InitSafe");G(Shutdown,"SteamAPI_Shutdown");G(Pipe,"SteamAPI_GetHSteamPipe");G(Friends,"SteamAPI_SteamFriends_v017");if(!S.Friends)G(Friends,"SteamAPI_SteamFriends_v018");G(MdInit,"SteamAPI_ManualDispatch_Init");G(MdRun,"SteamAPI_ManualDispatch_RunFrame");G(MdNext,"SteamAPI_ManualDispatch_GetNextCallback");G(MdFree,"SteamAPI_ManualDispatch_FreeLastCallback");
	G(SetRp,"SteamAPI_ISteamFriends_SetRichPresence");G(ClearRp,"SteamAPI_ISteamFriends_ClearRichPresence");G(Count,"SteamAPI_ISteamFriends_GetFriendCount");G(ByIdx,"SteamAPI_ISteamFriends_GetFriendByIndex");G(State,"SteamAPI_ISteamFriends_GetFriendPersonaState");G(Name,"SteamAPI_ISteamFriends_GetFriendPersonaName");G(Invite,"SteamAPI_ISteamFriends_InviteUserToGame");
	if(!S.Shutdown||!S.Pipe||!S.Friends||!S.MdInit||!S.MdRun||!S.MdNext||!S.MdFree||!S.SetRp||!S.ClearRp||!S.Count||!S.ByIdx||!S.State||!S.Name||!S.Invite)return 2;
	if(S.InitFlat?S.InitFlat(err)!=0:!S.InitSafe||!(S.InitSafe()&255))return 3;
	S.MdInit();pipe=S.Pipe();f=S.Friends();if(!f)return 4;printf("ok\n");fflush(stdout);
#ifdef _WIN32
	CreateThread(NULL,0,Rt,NULL,0,NULL);
#else
	{pthread_t t;pthread_create(&t,NULL,Rt,NULL);}
#endif
	while(!over||iw!=ir){msg_t m;S.MdRun(pipe);while(S.MdNext(pipe,&m)&255){if(m.id==337&&m.n>=16){/* a friend's invite was accepted: their id, then the text we sent with it */char c[257];const char*q;int n=m.n-8>256?256:m.n-8;memcpy(c,m.p+8,n);c[n]=0;q=strstr(c,"net_join ");if(q){sscanf(q+9,"%39s",b);printf("join %s\n",b);fflush(stdout);}}S.MdFree(pipe);}
		while(iw!=ir){char*s=in[ir&15];s[strcspn(s,"\r\n")]=0;if(!strncmp(s,"code ",5)){if(s[5]=='-')code[0]=0;else{strncpy(code,s+5,39);code[39]=0;}if(code[0]){sprintf(b,"+net_join %s",code);S.SetRp(f,"connect",b);S.SetRp(f,"status","In a lobby");}else S.ClearRp(f);}else if(!strcmp(s,"friends"))Friends(f);else if(!strncmp(s,"invite ",7)&&code[0]){sprintf(b,"+net_join %s",code);S.Invite(f,strtoull(s+7,NULL,10),b);}ir++;}
		Nap(50);}
	S.Shutdown();return 0;}
