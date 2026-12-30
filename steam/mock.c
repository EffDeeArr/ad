/* a stand-in for Valve's library, for testing */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
typedef struct{int32_t u,id;uint8_t*p;int32_t n;}msg_t;static uint8_t j[264];static int q;static char rp[256];
int SteamAPI_InitFlat(char*e){return getenv("NOSTEAM")?1:0;}void SteamAPI_Shutdown(void){}int32_t SteamAPI_GetHSteamPipe(void){return 1;}void*SteamAPI_SteamFriends_v017(void){return&q;}void SteamAPI_ManualDispatch_Init(void){}void SteamAPI_ManualDispatch_RunFrame(int32_t p){static int n;const char*e=getenv("MOCKJOIN");if(e&&++n==40){sprintf((char*)j+8,"+net_join %s",e);q=1;}}
static uint64_t rqs;static uint8_t rqb[8];
int SteamAPI_ManualDispatch_GetNextCallback(int32_t p,msg_t*m){if(rqs){memcpy(rqb,&rqs,8);rqs=0;q=2;m->id=1202;m->p=rqb;m->n=8;return 1;}if(!q)return 0;m->id=337;m->p=j;m->n=264;return 1;}void SteamAPI_ManualDispatch_FreeLastCallback(int32_t p){q=0;}
int SteamAPI_ISteamFriends_SetRichPresence(void*s,const char*k,const char*v){fprintf(stderr,"RP %s=%s\n",k,v);return 1;}void SteamAPI_ISteamFriends_ClearRichPresence(void*s){fprintf(stderr,"RP clear\n");}
int SteamAPI_ISteamFriends_GetFriendCount(void*s,int f){return 4;}uint64_t SteamAPI_ISteamFriends_GetFriendByIndex(void*s,int i,int f){return 76561197960265728ull+i;}int SteamAPI_ISteamFriends_GetFriendPersonaState(void*s,uint64_t i){return(int[]){0,1,3,1}[i&3];}const char*SteamAPI_ISteamFriends_GetFriendPersonaName(void*s,uint64_t i){return(const char*[]){"Offline","Marlowe","Away Kid","Zed 2000"}[i&3];}int SteamAPI_ISteamFriends_InviteUserToGame(void*s,uint64_t i,const char*c){fprintf(stderr,"INVITE %llu %s\n",(unsigned long long)i,c);return 1;}

/* packets: localhost, one port for each pretend user (MOCKID) */
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <fcntl.h>
static uint64_t my(void){const char*e=getenv("MOCKID");return 76561197960265728ull+(e?atoi(e):0);}static int sk=-1;static uint64_t okd[8];static int nok;static uint8_t bf[1300];static int bn;static int tx,rx,big;
static void sock(void){struct sockaddr_in a={AF_INET};if(sk>=0)return;sk=socket(AF_INET,SOCK_DGRAM,0);a.sin_port=htons(41000+(my()&63));a.sin_addr.s_addr=htonl(0x7f000001);bind(sk,(void*)&a,sizeof a);fcntl(sk,F_SETFL,O_NONBLOCK);}
void*SteamAPI_SteamNetworking_v006(void){return getenv("MOCKID")?&q:0;}void*SteamAPI_SteamUser_v023(void){return&q;}uint64_t SteamAPI_ISteamUser_GetSteamID(void*u){return my();}
static void ok(uint64_t id){int i;for(i=0;i<nok;i++)if(okd[i]==id)return;if(nok<8)okd[nok++]=id;}
int SteamAPI_ISteamNetworking_SendP2PPacket(void*n,uint64_t id,const void*p,uint32_t l,int t,int ch){struct sockaddr_in a={AF_INET};uint8_t b[1300];uint64_t m=my();sock();if(l>1200){big++;fprintf(stderr,"TOO BIG %u\n",l);return 0;}ok(id);a.sin_port=htons(41000+(id&63));a.sin_addr.s_addr=htonl(0x7f000001);memcpy(b,&m,8);memcpy(b+8,p,l);tx++;return sendto(sk,b,l+8,0,(void*)&a,sizeof a)>0;}
int SteamAPI_ISteamNetworking_IsP2PPacketAvailable(void*n,uint32_t*z,int ch){int i;uint64_t id;sock();if(bn)goto y;bn=recv(sk,bf,sizeof bf,0);if(bn<8){bn=0;return 0;}memcpy(&id,bf,8);for(i=0;i<nok;i++)if(okd[i]==id)goto y;rqs=id;bn=0;return 0;y:*z=bn-8;return 1;}
int SteamAPI_ISteamNetworking_ReadP2PPacket(void*n,void*d,uint32_t c,uint32_t*g,uint64_t*id,int ch){if(!bn)return 0;memcpy(id,bf,8);memcpy(d,bf+8,bn-8);*g=bn-8;bn=0;if(++rx%200==1)fprintf(stderr,"MOCK %llu rx %d tx %d big %d\n",(unsigned long long)my(),rx,tx,big);return 1;}
int SteamAPI_ISteamNetworking_AcceptP2PSessionWithUser(void*n,uint64_t id){ok(id);return 1;}int SteamAPI_ISteamNetworking_CloseP2PSessionWithUser(void*n,uint64_t id){int i;for(i=0;i<nok;i++)if(okd[i]==id)okd[i]=okd[--nok];return 1;}int SteamAPI_ISteamNetworking_AllowP2PPacketRelay(void*n,int a){return 1;}
