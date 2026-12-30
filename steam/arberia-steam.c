/* arberia-steam: passes invite codes between Arberia Deathmatch's helper and Steam. A program of its own, so Valve's library never touches the
   game. It loads the library that sits next to it, and quietly ends when Steam isn't running.
   It also carries the players' packets through Steam's relays when two networks won't let each other in directly.
   in:  code <code or ->   friends   invite <steam id>   peer <steam id>   bye <steam id>   p <steam id> <base64>
   out: ok <my steam id>   friend <steam id> <name>   friends <how many>   join <code>   p <steam id> <base64> */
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
	int(*SetRp)(void*,const char*,const char*);void(*ClearRp)(void*);int(*Count)(void*,int);uint64_t(*ByIdx)(void*,int,int);int(*State)(void*,uint64_t);const char*(*Name)(void*,uint64_t);int(*Invite)(void*,uint64_t,const char*);
	void*(*Net)(void);void*(*User)(void);uint64_t(*Me)(void*);int(*Send)(void*,uint64_t,const void*,uint32_t,int,int);int(*Avail)(void*,uint32_t*,int);int(*Read)(void*,void*,uint32_t,uint32_t*,uint64_t*,int);int(*Accept)(void*,uint64_t);int(*Close)(void*,uint64_t);int(*Relay)(void*,int);}S;
#define NQ 512
#define CHAN 7
static char in[NQ][2048];static volatile int iw,ir,over;static char code[40];
#if defined(__GNUC__)
#define FENCE __sync_synchronize()
#else
#define FENCE
#endif
static void Reader(void){static char b[2048];while(fgets(b,sizeof b,stdin)){if(iw-ir>=NQ-1&&b[0]=='p'&&b[1]==' ')continue; /* too much at once: packets may get lost, waiting may not */ while(iw-ir>=NQ-1&&!over)Nap(1);strcpy(in[iw&(NQ-1)],b);FENCE;iw++;}over=1;}
// only people the invite code has let in may send us anything
static uint64_t peer[32];static int Known(uint64_t id){int i;for(i=0;i<32;i++)if(id&&peer[i]==id)return i+1;return 0;}static int Peers(void){int i,n=0;for(i=0;i<32;i++)n+=peer[i]!=0;return n;}
static const char B64[]="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
static int Dec(const char*s,unsigned char*o,int max){int n=0,bits=0;unsigned v=0;for(;*s&&*s!='=';s++){const char*q=strchr(B64,*s);if(!q)break;v=v<<6|(unsigned)(q-B64);bits+=6;if(bits>=8){bits-=8;if(n>=max)return n;o[n++]=v>>bits&255;}}return n;}
static void Enc(const unsigned char*p,int n,char*o){int i;for(i=0;i<n;i+=3){unsigned v=p[i]<<16|(i+1<n?p[i+1]<<8:0)|(i+2<n?p[i+2]:0);*o++=B64[v>>18];*o++=B64[v>>12&63];*o++=i+1<n?B64[v>>6&63]:'=';*o++=i+2<n?B64[v&63]:'=';}*o=0;}
#ifdef _WIN32
static DWORD WINAPI Rt(LPVOID p){Reader();return 0;}
#else
static void*Rt(void*p){Reader();return 0;}
#endif
static void Friends(void*f){int n=S.Count(f,4),i,c=0,pass;for(pass=0;pass<2;pass++)for(i=0;i<n&&c<40;i++){uint64_t id=S.ByIdx(f,i,4);int st=S.State(f,id);char nm[33];const char*q;int k=0;if(!st||(pass==0)!=(st==1))continue;for(q=S.Name(f,id);q&&*q&&k<32;q++)if((unsigned char)*q>=32)nm[k++]=*q;while(k&&((unsigned char)nm[k-1]&0xC0)==0x80&&k==32)k--;nm[k]=0;printf("friend %llu %s\n",(unsigned long long)id,nm);c++;}printf("friends %d\n",c);fflush(stdout);}
int main(void){lib_t l=Open();void*f,*net=0;uint64_t me=0;char err[1024]="",b[64];FILE*h;char app[16]="480";int32_t pipe;if(!l)return 1;
#ifdef _WIN32
	{HMODULE w=LoadLibraryA("winmm.dll");UINT(WINAPI*tb)(UINT)=w?(void*)GetProcAddress(w,"timeBeginPeriod"):0;if(tb)tb(1);}
#endif

	if((h=fopen("steam_appid.txt","r"))){if(fgets(b,16,h)){b[strcspn(b,"\r\n ")]=0;if(b[0])strcpy(app,b);}fclose(h);}Env("SteamAppId",app);Env("SteamGameId",app); /* 480: the test game every Steam account has. A real number goes in steam_appid.txt */
#define G(f,n) *(void**)&S.f=SYM(l,n)
	G(InitFlat,"SteamAPI_InitFlat");G(InitSafe,"SteamAPI_InitSafe");G(Shutdown,"SteamAPI_Shutdown");G(Pipe,"SteamAPI_GetHSteamPipe");G(Friends,"SteamAPI_SteamFriends_v017");if(!S.Friends)G(Friends,"SteamAPI_SteamFriends_v018");G(MdInit,"SteamAPI_ManualDispatch_Init");G(MdRun,"SteamAPI_ManualDispatch_RunFrame");G(MdNext,"SteamAPI_ManualDispatch_GetNextCallback");G(MdFree,"SteamAPI_ManualDispatch_FreeLastCallback");
	G(SetRp,"SteamAPI_ISteamFriends_SetRichPresence");G(ClearRp,"SteamAPI_ISteamFriends_ClearRichPresence");G(Count,"SteamAPI_ISteamFriends_GetFriendCount");G(ByIdx,"SteamAPI_ISteamFriends_GetFriendByIndex");G(State,"SteamAPI_ISteamFriends_GetFriendPersonaState");G(Name,"SteamAPI_ISteamFriends_GetFriendPersonaName");G(Invite,"SteamAPI_ISteamFriends_InviteUserToGame");
	G(Net,"SteamAPI_SteamNetworking_v006");G(User,"SteamAPI_SteamUser_v023");if(!S.User)G(User,"SteamAPI_SteamUser_v022");if(!S.User)G(User,"SteamAPI_SteamUser_v021");G(Me,"SteamAPI_ISteamUser_GetSteamID");G(Send,"SteamAPI_ISteamNetworking_SendP2PPacket");G(Avail,"SteamAPI_ISteamNetworking_IsP2PPacketAvailable");G(Read,"SteamAPI_ISteamNetworking_ReadP2PPacket");G(Accept,"SteamAPI_ISteamNetworking_AcceptP2PSessionWithUser");G(Close,"SteamAPI_ISteamNetworking_CloseP2PSessionWithUser");G(Relay,"SteamAPI_ISteamNetworking_AllowP2PPacketRelay");
	if(!S.Shutdown||!S.Pipe||!S.Friends||!S.MdInit||!S.MdRun||!S.MdNext||!S.MdFree||!S.SetRp||!S.ClearRp||!S.Count||!S.ByIdx||!S.State||!S.Name||!S.Invite)return 2;
	if(S.InitFlat?S.InitFlat(err)!=0:!S.InitSafe||!(S.InitSafe()&255))return 3;
	S.MdInit();pipe=S.Pipe();f=S.Friends();if(!f)return 4;
	{void*u=S.User&&S.Me?S.User():0;if(S.Net&&S.Send&&S.Avail&&S.Read&&S.Accept&&S.Close)net=S.Net();if(net&&u)me=S.Me(u);if(!me)net=0;if(net&&S.Relay)S.Relay(net,1);}printf("ok %llu\n",(unsigned long long)me);fflush(stdout);
#ifdef _WIN32
	CreateThread(NULL,0,Rt,NULL,0,NULL);
#else
	{pthread_t t;pthread_create(&t,NULL,Rt,NULL);}
#endif
	while(!over||iw!=ir){msg_t m;S.MdRun(pipe);while(S.MdNext(pipe,&m)&255){if(m.id==337&&m.n>=16){/* a friend's invite was accepted: their id, then the text we sent with it */char c[257];const char*q;int n=m.n-8>256?256:m.n-8;memcpy(c,m.p+8,n);c[n]=0;q=strstr(c,"net_join ");if(q){sscanf(q+9,"%39s",b);printf("join %s\n",b);fflush(stdout);}}else if(m.id==1202&&m.n>=8&&net){/* somebody wants to send us packets */uint64_t id;memcpy(&id,m.p,8);if(Known(id))S.Accept(net,id);}S.MdFree(pipe);}
		if(net&&Peers()){uint32_t n;int k;for(k=0;k<400&&(S.Avail(net,&n,CHAN)&255);k++){static unsigned char pk[4096];static char o[6000];uint64_t id=0;uint32_t g=0;if(!(S.Read(net,pk,sizeof pk,&g,&id,CHAN)&255))break;if(!Known(id)||g>1200)continue;Enc(pk,g,o);printf("p %llu %s\n",(unsigned long long)id,o);}if(k)fflush(stdout);}
		while(iw!=ir){char*s;FENCE;s=in[ir&(NQ-1)];s[strcspn(s,"\r\n")]=0;
			if(!strncmp(s,"p ",2)){char*q;uint64_t id=strtoull(s+2,&q,10);unsigned char d[1300];int n;if(net&&*q==' '&&Known(id)&&(n=Dec(q+1,d,1200))>0)S.Send(net,id,d,n,1,CHAN);}
			else if(!strncmp(s,"peer ",5)){uint64_t id=strtoull(s+5,NULL,10);int i;if(net&&id&&id!=me&&!Known(id))for(i=0;i<32;i++)if(!peer[i]){peer[i]=id;S.Accept(net,id);break;}}
			else if(!strncmp(s,"bye ",4)){int i=Known(strtoull(s+4,NULL,10));if(i){if(net)S.Close(net,peer[i-1]);peer[i-1]=0;}}
			else if(!strncmp(s,"code ",5)){if(s[5]=='-')code[0]=0;else{strncpy(code,s+5,39);code[39]=0;}if(code[0]){sprintf(b,"+net_join %s",code);S.SetRp(f,"connect",b);S.SetRp(f,"status","In a lobby");}else S.ClearRp(f);}else if(!strcmp(s,"friends"))Friends(f);else if(!strncmp(s,"invite ",7)&&code[0]){sprintf(b,"+net_join %s",code);S.Invite(f,strtoull(s+7,NULL,10),b);}ir++;}
		Nap(Peers()?2:50);}
	S.Shutdown();return 0;}
