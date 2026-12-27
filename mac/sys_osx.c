/* The Mac's own bits, without Apple's frameworks so it can be built on any computer: dialogs through SDL, and where the game's files are.
   GPL v2 or later, after ioquake3's sys_osx.m. */
#include "../ioq3/code/qcommon/q_shared.h"
#include "../ioq3/code/qcommon/qcommon.h"
#include "../ioq3/code/sys/sys_local.h"
#include <SDL.h>
#include <sys/stat.h>
dialogResult_t Sys_Dialog(dialogType_t type,const char*message,const char*title){
	SDL_MessageBoxButtonData b[2]={{SDL_MESSAGEBOX_BUTTON_RETURNKEY_DEFAULT,1,"OK"},{SDL_MESSAGEBOX_BUTTON_ESCAPEKEY_DEFAULT,0,"Cancel"}};SDL_MessageBoxData d={0};int hit=1;
	if(type==DT_YES_NO){b[0].text="Yes";b[1].text="No";}d.flags=type==DT_ERROR?SDL_MESSAGEBOX_ERROR:SDL_MESSAGEBOX_WARNING;d.title=title;d.message=message;d.numbuttons=type==DT_YES_NO||type==DT_OK_CANCEL?2:1;d.buttons=b;
	if(SDL_ShowMessageBox(&d,&hit)<0)return DR_OK;if(type==DT_YES_NO)return hit==1?DR_YES:DR_NO;if(type==DT_OK_CANCEL)return hit==1?DR_OK:DR_CANCEL;return DR_OK;}
/* inside the app the game's files are in Contents/Resources */
char*Sys_StripAppBundle(char*dir){static char p[MAX_OSPATH];struct stat st;Q_strncpyz(p,dir,sizeof p);if(!strcmp(Sys_Basename(p),"MacOS")){char q[MAX_OSPATH];Com_sprintf(q,sizeof q,"%s/Resources",Sys_Dirname(p));if(!stat(q,&st)&&S_ISDIR(st.st_mode)){Q_strncpyz(p,q,sizeof p);return p;}}return dir;}
