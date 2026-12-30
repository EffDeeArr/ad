/* The game's end of the line to arberia-helper, the little program beside it that gets players together, opens invite links and brings
   updates (see helper/main.go). It is started with the game and closes with it. GPL v2 or later. */
#include "client.h"
#ifdef _WIN32
#undef _WIN32_WINNT
#define _WIN32_WINNT 0x0601
#include <windows.h>
static HANDLE hIn,hOut;
static qboolean Spawn(const char*exe,const char*dir){SECURITY_ATTRIBUTES sa={sizeof sa,NULL,TRUE};HANDLE r,w;PROCESS_INFORMATION pi;char cmd[MAX_OSPATH+4];Com_sprintf(cmd,sizeof cmd,"\"%s\"",exe);
	if(!CreatePipe(&r,&hIn,&sa,0))return qfalse;if(!CreatePipe(&hOut,&w,&sa,0)){CloseHandle(r);CloseHandle(hIn);return qfalse;}SetHandleInformation(hIn,HANDLE_FLAG_INHERIT,0);SetHandleInformation(hOut,HANDLE_FLAG_INHERIT,0);
	/* only these two handles go along. With plain inheritance the helper also holds every pak the game has open, and then can't replace them */
	{HANDLE h[2];SIZE_T z=0;LPPROC_THREAD_ATTRIBUTE_LIST l;STARTUPINFOEXA sx;BOOL ok=FALSE;h[0]=r;h[1]=w;memset(&sx,0,sizeof sx);sx.StartupInfo.cb=sizeof sx;sx.StartupInfo.dwFlags=STARTF_USESTDHANDLES;sx.StartupInfo.hStdInput=r;sx.StartupInfo.hStdOutput=w;sx.StartupInfo.hStdError=w;
	InitializeProcThreadAttributeList(NULL,1,0,&z);l=malloc(z?z:1);if(l&&InitializeProcThreadAttributeList(l,1,0,&z)){if(UpdateProcThreadAttribute(l,0,PROC_THREAD_ATTRIBUTE_HANDLE_LIST,h,sizeof h,NULL,NULL)){sx.lpAttributeList=l;ok=CreateProcessA(exe,cmd,NULL,NULL,TRUE,CREATE_NO_WINDOW|EXTENDED_STARTUPINFO_PRESENT,NULL,dir,&sx.StartupInfo,&pi);}DeleteProcThreadAttributeList(l);}free(l);
	if(!ok){CloseHandle(r);CloseHandle(w);CloseHandle(hIn);CloseHandle(hOut);return qfalse;}}
	CloseHandle(r);CloseHandle(w);CloseHandle(pi.hThread);CloseHandle(pi.hProcess);return qtrue;}
static int Rd(char*b,int n){DWORD a=0,g=0;if(!PeekNamedPipe(hOut,NULL,0,NULL,&a,NULL))return-1;if(!a)return 0;return ReadFile(hOut,b,a<(DWORD)n?a:(DWORD)n,&g,NULL)?(int)g:-1;}
static void Wr(const char*b,int n){DWORD g;WriteFile(hIn,b,n,&g,NULL);}
static void Shut(void){CloseHandle(hIn);CloseHandle(hOut);}
#define HNAME "arberia-helper.exe"
#else
#include <unistd.h>
#include <fcntl.h>
#include <errno.h>
#include <signal.h>
static int fIn=-1,fOut=-1;
static qboolean Spawn(const char*exe,const char*dir){int a[2],b[2];pid_t p;if(access(exe,X_OK))return qfalse;if(pipe(a))return qfalse;if(pipe(b)){close(a[0]);close(a[1]);return qfalse;}signal(SIGPIPE,SIG_IGN);p=fork();
	if(p<0){close(a[0]);close(a[1]);close(b[0]);close(b[1]);return qfalse;}
	if(!p){int i;/* a grandchild, so nobody has to wait for it */if(fork())_exit(0);dup2(a[0],0);dup2(b[1],1);for(i=3;i<256;i++)close(i);if(chdir(dir)){}execl(exe,exe,(char*)NULL);_exit(127);}
	{int st;extern int waitpid(pid_t,int*,int);waitpid(p,&st,0);}close(a[0]);close(b[1]);fIn=a[1];fOut=b[0];fcntl(fOut,F_SETFL,O_NONBLOCK);fcntl(fIn,F_SETFD,FD_CLOEXEC);fcntl(fOut,F_SETFD,FD_CLOEXEC);return qtrue;}
static int Rd(char*b,int n){int r=read(fOut,b,n);if(r>0)return r;return r<0&&(errno==EAGAIN||errno==EINTR)?0:-1;}
static void Wr(const char*b,int n){if(write(fIn,b,n)<0){}}
static void Shut(void){close(fIn);close(fOut);fIn=fOut=-1;}
#define HNAME "arberia-helper"
#endif
char *Sys_BinaryPath( void );
static qboolean on,hosting;static char buf[1024];static int len;
static void Tell(const char*s){char b[256];if(!on)return;Com_sprintf(b,sizeof b,"%s\n",s);Wr(b,strlen(b));}
static void HSet(const char*k,const char*v){char n[40];Com_sprintf(n,sizeof n,"hlp_%s",k);Cvar_Get(n,"",CVAR_TEMP);Cvar_Set(n,v);}
static void CodeOf(const char*s,char*o,int n){int i=0;for(;*s&&i<n-1;s++)if(isalnum((byte)*s)||*s=='-'||*s=='/'||*s==':')o[i++]=*s;o[i]=0;}
static qboolean lost;/* the way to the host is gone */
static void Line(char*s){if(s[0]=='v'&&s[1]==' '){char*k=s+2,*v=strchr(k,' ');if(v)*v++=0;HSet(k,v?v:"");return;}
	if(!strncmp(s,"x connect ",10)){char b[64];int i,j=0;for(i=10;s[i]&&j<60;i++)if(isdigit((byte)s[i])||s[i]=='.'||s[i]==':')b[j++]=s[i];b[j]=0;HSet("via",b);Cbuf_AddText(va("connect %s\n",b));}
	else if(!strncmp(s,"x join ",7)){char b[32];CodeOf(s+7,b,sizeof b);Cbuf_AddText(va("net_join %s\n",b));}else if(!strcmp(s,"x lost")){if(clc.state>=CA_CONNECTED&&Cvar_VariableString("hlp_via")[0]&&!Q_stricmp(clc.servername,Cvar_VariableString("hlp_via")))lost=qtrue;}else if(!strcmp(s,"x quit"))Cbuf_AddText("quit\n");else Com_DPrintf("helper: %s\n",s);}
static void Host_f(void){if(on){Tell(va("host %d",Cvar_VariableIntegerValue("net_port")));hosting=qtrue;}}
static void Join_f(void){char b[64];CodeOf(Cmd_Argv(1),b,sizeof b);if(!on){HSet("join","Invites need arberia-helper, which is missing");return;}Cvar_Set("ui_joining","1");Tell(va("join %s",b));}
static void Leave_f(void){Tell("leave");HSet("join","");Cvar_Set("ui_joining","0");}
static void Copy_f(void){extern int SDL_SetClipboardText(const char*);const char*c=Cvar_VariableString("hlp_code");if(c[0])SDL_SetClipboardText(va("%s://join/%s",PROTOCOL_HANDLER,c));}
static void Upd_f(void){Tell("update");}static void Steam_f(void){char b[40];int i=0;const char*a=Cmd_Argv(1);while(isdigit((byte)a[i])&&i<24)i++;Com_sprintf(b,sizeof b,"steam %.*s",i,a);Tell(b);}
void CL_HelperInit(void){static const char*const N[]={"code","net","players","join","update","updp","upderr","steam","via","frn"};int i;char exe[MAX_OSPATH*2];for(i=0;i<(int)ARRAY_LEN(N);i++)HSet(N[i],"");Cvar_Get("ui_joining","0",CVAR_TEMP);Cmd_AddCommand("net_host",Host_f);Cmd_AddCommand("net_join",Join_f);Cmd_AddCommand("net_leave",Leave_f);Cmd_AddCommand("net_copy",Copy_f);Cmd_AddCommand("upd_get",Upd_f);Cmd_AddCommand("steam_invite",Steam_f);
	if(on||com_dedicated->integer||!Cvar_Get("net_helper","1",CVAR_ARCHIVE)->integer)return;Com_sprintf(exe,sizeof exe,"%s%c%s",Sys_BinaryPath(),PATH_SEP,HNAME);on=Spawn(exe,Sys_BinaryPath());len=0;if(on)Tell("check");else Com_Printf("%s isn't there: no invites or updates\n",HNAME);}
void CL_ChatLine(void);
void CL_HelperFrame(void){static int t;int n,now=Sys_Milliseconds();qboolean want;CL_ChatLine();if(!on)return;for(;;){char*e;n=Rd(buf+len,sizeof buf-1-len);if(n<0){on=hosting=qfalse;Shut();return;}if(!n)break;len+=n;buf[len]=0;while((e=strchr(buf,'\n'))){*e=0;if(e>buf&&e[-1]=='\r')e[-1]=0;Line(buf);len-=e+1-buf;memmove(buf,e+1,len+1);}if(len>=(int)sizeof buf-1)len=0;}
	if(lost){lost=qfalse;Com_Error(ERR_SERVERDISCONNECT,"The host left");}
	if(now-t<500&&now>=t)return;t=now;
	{static int q;if(atoi(Cvar_VariableString("hlp_updp"))>=100){if(++q>6){Cbuf_ExecuteText(EXEC_NOW,"quit");return;}}else q=0;} /* the update is ready: close whatever else is going on */
	want=com_sv_running&&com_sv_running->integer&&Cvar_VariableIntegerValue("sv_maxclients")>1;if(want&&!hosting)Host_f();else if(!want&&hosting){hosting=qfalse;Tell("unhost");}
	if(clc.state==CA_ACTIVE&&Cvar_VariableIntegerValue("ui_joining")){Cvar_Set("ui_joining","0");}
	/* the way to the host closes when the player leaves */
	{static qboolean was;qboolean is=clc.state>=CA_CONNECTED&&Cvar_VariableString("hlp_via")[0]&&!Q_stricmp(clc.servername,Cvar_VariableString("hlp_via"));if(was&&clc.state==CA_DISCONNECTED){Tell("leave");HSet("via","");is=qfalse;}was=is||(was&&clc.state!=CA_DISCONNECTED);}}
void CL_HelperShutdown(void){if(!on)return;on=qfalse;Shut();}
