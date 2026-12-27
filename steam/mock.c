/* a stand-in for Valve's library, for testing */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
typedef struct{int32_t u,id;uint8_t*p;int32_t n;}msg_t;static uint8_t j[264];static int q;static char rp[256];
int SteamAPI_InitFlat(char*e){return getenv("NOSTEAM")?1:0;}void SteamAPI_Shutdown(void){}int32_t SteamAPI_GetHSteamPipe(void){return 1;}void*SteamAPI_SteamFriends_v017(void){return&q;}void SteamAPI_ManualDispatch_Init(void){}void SteamAPI_ManualDispatch_RunFrame(int32_t p){static int n;const char*e=getenv("MOCKJOIN");if(e&&++n==40){sprintf((char*)j+8,"+net_join %s",e);q=1;}}
int SteamAPI_ManualDispatch_GetNextCallback(int32_t p,msg_t*m){if(!q)return 0;m->id=337;m->p=j;m->n=264;return 1;}void SteamAPI_ManualDispatch_FreeLastCallback(int32_t p){q=0;}
int SteamAPI_ISteamFriends_SetRichPresence(void*s,const char*k,const char*v){fprintf(stderr,"RP %s=%s\n",k,v);return 1;}void SteamAPI_ISteamFriends_ClearRichPresence(void*s){fprintf(stderr,"RP clear\n");}
int SteamAPI_ISteamFriends_GetFriendCount(void*s,int f){return 4;}uint64_t SteamAPI_ISteamFriends_GetFriendByIndex(void*s,int i,int f){return 76561197960265728ull+i;}int SteamAPI_ISteamFriends_GetFriendPersonaState(void*s,uint64_t i){return(int[]){0,1,3,1}[i&3];}const char*SteamAPI_ISteamFriends_GetFriendPersonaName(void*s,uint64_t i){return(const char*[]){"Offline","Marlowe","Away Kid","Zed 2000"}[i&3];}int SteamAPI_ISteamFriends_InviteUserToGame(void*s,uint64_t i,const char*c){fprintf(stderr,"INVITE %llu %s\n",(unsigned long long)i,c);return 1;}
