/* Brings a player's progress over from the older Arberia Deathmatch, the Electron one, the first time this one starts: loot boxes, cosmetics, best
   floor, name, the ledger, keys, crosshair and settings. The old game kept them in its browser storage (a LevelDB folder), and loot also in profile.txt,
   which can be put next to this game too. Nothing of the old game's is changed. GPL v2 or later. */
#include "client.h"
#include "cosnames.h"
#include <time.h>
#define NCOS ((int)ARRAY_LEN(COSN))
/* ---- reading a LevelDB folder: every table and log file, the newest value of each key wins ---- */
typedef struct{char key[24];double seq;byte*v;int n;}kv_t;
static kv_t kv[40];static int nkv;
static const char*const WANT[]={"ld_loot","ld_ledger","ld_keys","ld_fire","ld_xh","ld_sens","ld_vol","ld_fov","ld_gamma","ld_fps","ld_dnum","ld_qmove","ld_gunpos","ld_music",NULL};
static unsigned U32(const byte*p){return p[0]|p[1]<<8|p[2]<<16|(unsigned)p[3]<<24;}
static double U64(const byte*p){return U32(p)+U32(p+4)*4294967296.0;}
static int Var(const byte**p,const byte*e,unsigned*v){int s=0;*v=0;while(*p<e&&s<35){byte b=*(*p)++;*v|=(unsigned)(b&127)<<s;if(!(b&128))return 1;s+=7;}return 0;}
static void Got(const byte*k,int kn,double seq,int del,const byte*v,int vn){int i,j;static const char pre[]="_file://";char nm[24];if(kn<11||memcmp(k,pre,8)||k[8]!=0||k[9]!=1)return;kn-=10;k+=10;if(kn>23)return;memcpy(nm,k,kn);nm[kn]=0;for(i=0;WANT[i]&&strcmp(WANT[i],nm);i++);if(!WANT[i])return;
	for(j=0;j<nkv&&strcmp(kv[j].key,nm);j++);if(j==nkv){if(nkv==40)return;nkv++;strcpy(kv[j].key,nm);kv[j].seq=-1;kv[j].v=NULL;kv[j].n=0;}if(seq<=kv[j].seq)return;free(kv[j].v);kv[j].v=NULL;kv[j].n=0;kv[j].seq=seq;if(del||vn<1)return;kv[j].v=malloc(vn);if(kv[j].v){memcpy(kv[j].v,v,vn);kv[j].n=vn;}}
static void Batch(const byte*p,int n){const byte*e=p+n;double seq;unsigned c,kl,vl;if(n<12)return;seq=U64(p);c=U32(p+8);p+=12;while(c--&&p<e){int t=*p++;const byte*k;if(t>1||!Var(&p,e,&kl)||kl>(unsigned)(e-p))return;k=p;p+=kl;vl=0;if(t&&(!Var(&p,e,&vl)||vl>(unsigned)(e-p)))return;Got(k,kl,seq,!t,p,vl);p+=vl;seq++;}}
static void LogFile(const byte*d,int n){byte*b=NULL;int bn=0,p=0;while(p+7<=n){int left=32768-(p&32767),l,t;if(left<7){p+=left;continue;}l=d[p+4]|d[p+5]<<8;t=d[p+6];p+=7;if(!t&&!l){p+=left-7;continue;}if(l>left-7||p+l>n)break;if(t==1)Batch(d+p,l);else{byte*q;if(t==2)bn=0;q=realloc(b,bn+l+1);if(!q)break;b=q;memcpy(b+bn,d+p,l);bn+=l;if(t==4){Batch(b,bn);bn=0;}}p+=l;}free(b);}
static byte*Snappy(const byte*p,int n,int*on){const byte*e=p+n;unsigned len,o=0;byte*d;if(!Var(&p,e,&len)||len>(64u<<20))return NULL;d=malloc(len+1);if(!d)return NULL;while(p<e){int t=*p++,l,of,k;if(!(t&3)){l=t>>2;if(l>59){k=l-59;if(e-p<k)goto bad;l=0;for(of=0;of<k;of++)l|=p[of]<<(8*of);p+=k;}l++;if(l<1||l>e-p||(unsigned)l>len-o)goto bad;memcpy(d+o,p,l);p+=l;o+=l;continue;}
	if((t&3)==1){if(p>=e)goto bad;l=4+((t>>2)&7);of=(t>>5)<<8|*p++;}else if((t&3)==2){if(e-p<2)goto bad;l=1+(t>>2);of=p[0]|p[1]<<8;p+=2;}else{if(e-p<4)goto bad;l=1+(t>>2);of=(int)U32(p);p+=4;}if(of<1||(unsigned)of>o||(unsigned)l>len-o)goto bad;while(l--){d[o]=d[o-of];o++;}}
	*on=o;return d;bad:free(d);return NULL;}
static byte*Block(const byte*d,int n,unsigned off,unsigned sz,int*on){byte*r;if(off>(unsigned)n||sz>(unsigned)n-off||(unsigned)n-off-sz<5)return NULL;if(d[off+sz]==1)return Snappy(d+off,sz,on);if(d[off+sz])return NULL;r=malloc(sz+1);if(r)memcpy(r,d+off,sz);*on=sz;return r;}
static void Entries(const byte*b,int n,const byte*file,int fn,int index){const byte*p=b,*e;static byte key[4096];int kl=0;unsigned nr;if(n<4)return;nr=U32(b+n-4);if(nr>(unsigned)(n-4)/4)return;e=b+n-4-nr*4;while(p<e){unsigned s,u,v;if(!Var(&p,e,&s)||!Var(&p,e,&u)||!Var(&p,e,&v)||s>(unsigned)kl||u>(unsigned)(e-p)||v>(unsigned)(e-p)-u||s+u>sizeof key)return;memcpy(key+s,p,u);kl=s+u;p+=u;
	if(index){const byte*q=p;unsigned o,z;int bn;byte*x;if(Var(&q,p+v,&o)&&Var(&q,p+v,&z)&&(x=Block(file,fn,o,z,&bn))){Entries(x,bn,file,fn,0);free(x);}}else if(kl>=8)Got(key,kl-8,floor(U64(key+kl-8)/256),!key[kl-8],p,v);p+=v;}}
static void Table(const byte*d,int n){const byte*p=d+n-48,*e=d+n-8;unsigned a,b,o,z;int bn;byte*x;if(n<48||U32(d+n-8)!=0x8b80fb57u||U32(d+n-4)!=0xdb477524u)return;if(!Var(&p,e,&a)||!Var(&p,e,&b)||!Var(&p,e,&o)||!Var(&p,e,&z))return;x=Block(d,n,o,z,&bn);if(x){Entries(x,bn,d,n,1);free(x);}}
static byte*Slurp(const char*f,int*n){FILE*h=fopen(f,"rb");byte*b;long l;*n=0;if(!h)return NULL;fseek(h,0,SEEK_END);l=ftell(h);fseek(h,0,SEEK_SET);if(l<0||l>(64<<20)||!(b=malloc(l+1))){fclose(h);return NULL;}*n=(int)fread(b,1,l,h);b[*n]=0;fclose(h);return b;}
static int Folder(const char*dir){char**l,q[MAX_OSPATH*2];int n,i,m;byte*b;l=Sys_ListFiles(dir,"",NULL,&n,qfalse);for(i=0;i<n;i++){const char*x=strrchr(l[i],'.');if(!x)continue;Com_sprintf(q,sizeof q,"%s%c%s",dir,PATH_SEP,l[i]);if(!strcmp(x,".ldb")||!strcmp(x,".sst")){if((b=Slurp(q,&m))){Table(b,m);free(b);}}else if(!strcmp(x,".log")){if((b=Slurp(q,&m))){LogFile(b,m);free(b);}}}Sys_FreeFileList(l);return nkv;}
/* the value as UTF-8 */
static char*Str(const char*k){int i,j,o=0;char*r;for(i=0;i<nkv&&strcmp(kv[i].key,k);i++);if(i==nkv||!kv[i].v)return NULL;r=malloc(kv[i].n*3+4);if(!r)return NULL;for(j=1;j<kv[i].n;){int c;if(kv[i].v[0]==0){if(j+1>=kv[i].n)break;c=kv[i].v[j]|kv[i].v[j+1]<<8;j+=2;}else c=kv[i].v[j++];if(c<128)r[o++]=c;else if(c<2048){r[o++]=0xc0|c>>6;r[o++]=0x80|(c&63);}else{r[o++]=0xe0|c>>12;r[o++]=0x80|((c>>6)&63);r[o++]=0x80|(c&63);}}r[o]=0;return r;}
/* ---- JSON, just enough ---- */
typedef struct js_s{int t;double n;char*s;char*k;struct js_s*c,*nx;}js_t;enum{J_NULL,J_NUM,J_STR,J_ARR,J_OBJ};
static const char*jp;static int jd;static js_t*Js(void);
static void Ws(void){while(*jp==' '||*jp=='\n'||*jp=='\r'||*jp=='\t'||*jp==',')jp++;}
static char*JStr(void){char*r,*o;const char*q=++jp;while(*q&&*q!='"'){if(*q=='\\'&&q[1])q++;q++;}r=o=malloc(q-jp+1);if(!r)return NULL;while(jp<q){if(*jp=='\\'){jp++;if(*jp=='u'){int i;unsigned c=0;for(i=1;i<5&&jp+i<q;i++)c=c*16+(jp[i]<='9'?jp[i]-'0':(jp[i]|32)-'a'+10);jp+=5;*o++=c<128?c:'?';}else{*o++=*jp=='n'?' ':*jp;jp++;}}else*o++=*jp++;}*o=0;if(*jp)jp++;return r;}
static void JFree(js_t*j){while(j){js_t*n=j->nx;JFree(j->c);free(j->s);free(j->k);free(j);j=n;}}
static js_t*Js(void){js_t*j=calloc(1,sizeof*j),**l;if(!j)return NULL;Ws();if(++jd>40){jd--;return j;}if(*jp=='"'){j->t=J_STR;j->s=JStr();}else if(*jp=='['||*jp=='{'){int ob=*jp=='{';char end=ob?'}':']';j->t=ob?J_OBJ:J_ARR;jp++;l=&j->c;for(;;){char*k=NULL;Ws();if(!*jp||*jp==end)break;if(ob){if(*jp!='"')break;k=JStr();Ws();if(*jp==':')jp++;}*l=Js();if(!*l){free(k);break;}(*l)->k=k;l=&(*l)->nx;}if(*jp)jp++;}
	else if((*jp>='0'&&*jp<='9')||*jp=='-'){char*e;j->t=J_NUM;j->n=strtod(jp,&e);if(e==jp)jp++;else jp=e;}else if(!strncmp(jp,"true",4)){j->t=J_NUM;j->n=1;jp+=4;}else{while(*jp>='a'&&*jp<='z')jp++;if(*jp&&!strchr(",]}: \n",*jp))jp++;}jd--;return j;}
static js_t*Parse(const char*s){if(!s)return NULL;jp=s;jd=0;return Js();}
static js_t*Key_(js_t*j,const char*k){if(!j||j->t!=J_OBJ)return NULL;for(j=j->c;j;j=j->nx)if(j->k&&!strcmp(j->k,k))return j;return NULL;}
static double Num(js_t*j,const char*k,double d){j=Key_(j,k);return j&&j->t==J_NUM&&j->n==j->n&&fabs(j->n)<1e15?j->n:d;}
static const char*Txt(js_t*j,const char*k){j=Key_(j,k);return j&&j->t==J_STR&&j->s?j->s:"";}
static js_t*At(js_t*j,int i){if(!j||j->t!=J_ARR)return NULL;for(j=j->c;j&&i--;)j=j->nx;return j;}
/* ---- what goes where ---- */
static void Keep(const char*k,const char*v){Cvar_Get(k,v,CVAR_ARCHIVE);Cvar_Set(k,v);}
static float Lim(double v,double a,double b){return v<a?a:v>b?b:v;}
typedef struct{int boxes,best;byte own[NCOS];int wear[3],skin[64];char name[32];}loot_t;
static int CosId(const char*t,int n){int i;while(n&&*t==' ')t++,n--;while(n&&t[n-1]==' ')n--;for(i=1;i<NCOS;i++)if((int)strlen(COSN[i].n)==n&&!Q_stricmpn(COSN[i].n,t,n))return i;return 0;}
static void Name_(const char*s,char*o){int n=0;for(;*s&&n<16;s++)if((byte)*s>=32&&(byte)*s<127&&!strchr("<>&\"\\;^",*s))o[n++]=*s;o[n]=0;}
/* profile.txt: scrambled and sealed */
static unsigned X32(unsigned a,unsigned b){return a*b;}
static int Profile(const char*f,loot_t*L){static const char B[]="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";int n,i,m=0,bits=0,line=1;unsigned acc=0,x,nc,h1,h2,S=0x6c64a5e1u;byte*d=Slurp(f,&n),*p;char*s;if(!d)return 0;if(n>65536){free(d);return 0;}
	p=malloc(n+1);for(i=0;i<n;i++){char c=d[i];const char*q;if(c=='\n'){line=1;continue;}if(line&&c=='#')line=2;else if(line==1&&c>' ')line=0;if(line==2)continue;q=c?strchr(B,c):NULL;if(!q)continue;acc=acc<<6|(unsigned)(q-B);bits+=6;if(bits>=8){bits-=8;p[m++]=acc>>bits;}}
	free(d);if(m<14||p[0]!=1){free(p);return 0;}
#define BE(o) ((unsigned)p[o]<<24|p[o+1]<<16|p[o+2]<<8|p[o+3])
	nc=BE(1);x=nc^S;if(!x)x=1;s=malloc(m);{unsigned pr=nc&255;h1=0xdeadbeefu^S;h2=0x41c6ce57u^S;for(i=0;i<m-13;i++){unsigned c=p[13+i],k;x^=x<<13;x^=x>>17;x^=x<<5;k=(x>>11^x>>3)&255;s[i]=c^k^pr;pr=c;h1=X32(h1^(byte)s[i],2654435761u);h2=X32(h2^(byte)s[i],1597334677u);}s[m-13]=0;}
	h1=X32(h1^h1>>16,2246822507u)^X32(h2^h2>>13,3266489909u);h2=X32(h2^h2>>16,2246822507u)^X32(h1^h1>>13,3266489909u);if(h1!=BE(5)||h2!=BE(9)){free(p);free(s);return 0;}free(p);
	{char*l=s,*e;for(;l&&*l;l=e){char*v;e=strchr(l,'\n');if(e)*e++=0;v=strchr(l,'=');if(l[0]=='#'||!v)continue;*v++=0;while(*v==' ')v++;{char*z=v+strlen(v);while(z>v&&(z[-1]=='\r'||z[-1]==' '))*--z=0;}
		if(!strncmp(l,"loot_boxes",10))L->boxes=Lim(atoi(v),0,9999);else if(!strncmp(l,"highest_floor",13))L->best=Lim(atoi(v),0,99999);else if(!strncmp(l,"player_name",11))Name_(v,L->name);else if(!strncmp(l,"hat ",4))L->wear[0]=CosId(v,strlen(v));else if(!strncmp(l,"cape ",5))L->wear[1]=CosId(v,strlen(v));else if(!strncmp(l,"title ",6))L->wear[2]=CosId(v,strlen(v));
		else if(!strncmp(l,"cosmetics",9)||!strncmp(l,"weapon_skins",12)){while(*v){char*c=strchr(v,',');int k=CosId(v,c?(int)(c-v):(int)strlen(v));if(k){if(l[0]=='c')L->own[k]=1;else if(COSN[k].w>=0)L->skin[COSN[k].w]=k;}if(!c)break;v=c+1;}}}}
	free(s);return 1;}
static int LootJson(loot_t*L){char*s=Str("ld_loot");js_t*j=Parse(s),*o;if(!j||j->t!=J_OBJ){JFree(j);free(s);return 0;}L->boxes=Lim(Num(j,"b",0),0,9999);L->best=Lim(Num(j,"f",0),0,99999);L->wear[0]=Num(j,"h",0);L->wear[1]=Num(j,"c",0);L->wear[2]=Num(j,"t",0);Name_(Txt(j,"nm"),L->name);if((o=Key_(j,"o")))for(o=o->c;o;o=o->nx)if(o->n>=1&&o->n<NCOS)L->own[(int)o->n]=1;if((o=Key_(j,"ws")))for(o=o->c;o;o=o->nx)if(o->n>=1&&o->n<NCOS&&COSN[(int)o->n].w>=0)L->skin[COSN[(int)o->n].w]=(int)o->n;JFree(j);free(s);return 1;}
static void LootApply(loot_t*L){char b[1024];int i,n=0,nw=0,had;const char*p;byte own[NCOS];memset(own,0,sizeof own);p=Cvar_VariableString("arb_own");had=strlen(p);for(i=0;i<NCOS&&i/4<had;i++){int c=p[i/4],v=c>='0'&&c<='9'?c-'0':c>='a'&&c<='f'?c-'a'+10:0;own[i]=v>>(i&3)&1;}for(i=1;i<NCOS;i++){own[i]|=L->own[i];n+=L->own[i];}
	for(i=0;i<(NCOS+3)/4;i++){int j,v=0;for(j=0;j<4;j++)if(i*4+j<NCOS&&own[i*4+j])v|=1<<j;b[i]="0123456789abcdef"[v];}b[i]=0;Keep("arb_own",b);{int w[3]={0,0,0};sscanf(Cvar_VariableString("arb_cos"),"%d %d %d",&w[0],&w[1],&w[2]);for(i=0;i<3;i++)if(!w[i]&&L->wear[i]>0&&L->wear[i]<NCOS&&COSN[L->wear[i]].k==i)w[i]=L->wear[i];Com_sprintf(b,sizeof b,"%d %d %d",w[0],w[1],w[2]);Cvar_Get("arb_cos","0 0 0",CVAR_ARCHIVE|CVAR_USERINFO);Cvar_Set("arb_cos",b);}
	for(i=0;i<NCOS;i++)if(COSN[i].w>=nw)nw=COSN[i].w+1;b[0]=0;{const char*q=Cvar_VariableString("arb_skins");for(i=0;i<nw&&i<64;i++){int v=q?atoi(q):0;if(!v)v=L->skin[i];Q_strcat(b,sizeof b,va(i?" %d":"%d",v));q=q?strchr(q,' '):NULL;if(q)q++;}}Keep("arb_skins",b);
	Keep("arb_boxes",va("%d",Cvar_VariableIntegerValue("arb_boxes")+L->boxes));if(L->best>Cvar_VariableIntegerValue("arb_best"))Keep("arb_best",va("%d",L->best));if(L->name[0]&&(!Cvar_VariableString("name")[0]||!strcmp(Cvar_VariableString("name"),"Player")||!strcmp(Cvar_VariableString("name"),"UnnamedPlayer")))Cvar_Set("name",L->name);Com_Printf("Old progress: %d cosmetics, %d loot boxes, best floor %d\n",n,L->boxes,L->best);}
static void Clean(char*d,const char*s,int n){int i=0;for(;*s&&i<n-1;s++)d[i++]=*s=='|'||*s=='\n'||*s=='\r'?' ':(byte)*s<128?*s:'?';d[i]=0;}
static void Ledger(void){char*s=Str("ld_ledger");js_t*j=Parse(s),*r;int n=0;byte*old=NULL;int on=0;fileHandle_t f;char*file=FS_BuildOSPath(Cvar_VariableString("fs_homedatapath"),FS_GetCurrentGameDir(),"ledger.txt");if(!j||j->t!=J_ARR){JFree(j);free(s);return;}old=Slurp(file,&on);f=FS_FOpenFileWrite_HomeData("ledger.txt");if(!f){JFree(j);free(s);free(old);return;}
	for(r=j->c;r;r=r->nx){static const char*const R[4]={"died","won","fell","left"};time_t t=(time_t)(Num(r,"d",0)/1000);struct tm*q=localtime(&t);char w[200]="",p[420]="",c[64],line[1000];const char*res=Txt(r,"res");int i,k;js_t*x;if(!q)continue;for(k=3;k>0&&strcmp(R[k],res);k--);for(i=0;(x=At(Key_(r,"wp"),i));i++){js_t*a=At(x,0),*h=At(x,3);if(!a||!a->s||!h||!h->n)continue;Clean(c,a->s,sizeof c);if(w[0])Q_strcat(w,sizeof w,", ");Q_strcat(w,sizeof w,c);}
		for(i=0;(x=At(Key_(r,"pw"),i));i++){js_t*a=At(x,1),*m=At(x,2);if(!a||!a->s)continue;Clean(c,a->s,48);if(strlen(p)+strlen(c)>400)break;if(p[0])Q_strcat(p,sizeof p,", ");Q_strcat(p,sizeof p,c);if(m&&m->n>1)Q_strcat(p,sizeof p,va(" x%d",(int)m->n));}
		Com_sprintf(line,sizeof line,"%d-%02d-%02d %02d:%02d|%d|%d|%d|%d|%d|%s|%s\n",q->tm_year+1900,q->tm_mon+1,q->tm_mday,q->tm_hour,q->tm_min,k,(int)Num(r,"fl",0),(int)Num(r,"k",0),(int)Num(r,"t",0),(int)Num(r,"dmg",0),w,p);FS_Write(line,strlen(line),f);n++;}
	if(old&&on)FS_Write(old,on,f);FS_FCloseFile(f);free(old);JFree(j);free(s);Com_Printf("Old progress: %d runs in the ledger\n",n);}
/* the browser's name for a key -> ours */
static int KeyNum(const char*c){static const char*const M[][2]={{"Space","SPACE"},{"ControlLeft","CTRL"},{"ControlRight","CTRL"},{"ShiftLeft","SHIFT"},{"ShiftRight","SHIFT"},{"AltLeft","ALT"},{"AltRight","ALT"},{"Tab","TAB"},{"CapsLock","CAPSLOCK"},{"Minus","-"},{"Equal","="},{"BracketLeft","["},{"BracketRight","]"},{"Semicolon","SEMICOLON"},{"Quote","'"},{"Backslash","\\"},{"Comma",","},{"Period","."},{"Slash","/"},{"Insert","INS"},{"Delete","DEL"},{"Home","HOME"},{"End","END"},{"PageUp","PGUP"},{"PageDown","PGDN"},{"M0","MOUSE1"},{"M1","MOUSE3"},{"M2","MOUSE2"},{"M3","MOUSE4"},{"M4","MOUSE5"},{"NumpadEnter","KP_ENTER"},{"NumpadAdd","KP_PLUS"},{"NumpadSubtract","KP_MINUS"}};
	static const char*const KP[10]={"KP_INS","KP_END","KP_DOWNARROW","KP_PGDN","KP_LEFTARROW","KP_5","KP_RIGHTARROW","KP_HOME","KP_UPARROW","KP_PGUP"};int i;char b[2]={0,0};if(!strncmp(c,"Key",3)&&c[3]&&!c[4]){b[0]=tolower(c[3]);return Key_StringToKeynum(b);}if(!strncmp(c,"Digit",5)&&c[5]&&!c[6]){b[0]=c[5];return Key_StringToKeynum(b);}if(!strncmp(c,"Numpad",6)&&c[6]>='0'&&c[6]<='9'&&!c[7])return Key_StringToKeynum(KP[c[6]-'0']);for(i=0;i<(int)ARRAY_LEN(M);i++)if(!strcmp(M[i][0],c))return Key_StringToKeynum(M[i][1]);return-1;}
static void Rebind(const char*code,const char*cmd){int k=KeyNum(code),i;if(k<0)return;for(i=0;i<MAX_KEYS;i++){const char*b=Key_GetBinding(i);if(b&&!Q_stricmp(b,cmd))Key_SetBinding(i,"");}Key_SetBinding(k,cmd);}
static void Settings(void){char*s;js_t*j,*k;double v;static const char*const KM[][2]={{"f","+forward"},{"b","+back"},{"l","+moveleft"},{"r","+moveright"},{"jump","+moveup"},{"reload","+button3"},{"use","+button2"},{"crouch","+movedown"},{"breath","+button10"},{"ab1","+button5"},{"ab2","+button6"},{"ab3","+button7"},{"ab4","+button8"},{"gren","+button9"}};int i;
#define ONE(key,a,b,line) if((s=Str(key))){v=atof(s);if(v>=a&&v<=b){line;}free(s);}
	ONE("ld_sens",.1,4,Keep("sensitivity",va("%.2f",v*5)))ONE("ld_fov",50,120,Keep("cg_fov",va("%d",(int)v)))ONE("ld_gamma",.5,2,Keep("r_gamma",va("%.2f",v)))ONE("ld_fps",1,999,Keep("com_maxfps",va("%d",(int)v)))ONE("ld_dnum",0,2,Keep("cg_dmgnum",va("%d",(int)v)))ONE("ld_qmove",0,1,Cvar_Get("cg_q3move","0",CVAR_ARCHIVE|CVAR_USERINFO);Cvar_Set("cg_q3move",va("%d",(int)v)))
	if((s=Str("ld_gunpos"))){Keep("cg_gunpos",strcmp(s,"right")?"0":"1");free(s);}
	s=Str("ld_vol");j=Parse(s);if(j&&j->t==J_OBJ){float m=Lim(Num(j,"m",100),0,100)/100,q=Lim(Num(j,"s",100),0,100)/100,u=Lim(Num(j,"u",100),0,100)/100;Keep("ui_volMaster",va("%.2f",m));Keep("ui_volSound",va("%.2f",q));Keep("ui_volMusic",va("%.2f",u));Cvar_Set("s_volume",va("%.3f",m*q*.8f));Cvar_Set("s_musicvolume",va("%.3f",m*u*.55f));}JFree(j);free(s);
	s=Str("ld_xh");j=Parse(s);if(j&&j->t==J_OBJ){static const struct{const char*k,*c;int a,b,d;}X[]={{"on","cg_xh",0,1,0},{"len","cg_xhLength",0,24,3},{"gap","cg_xhGap",0,24,3},{"th","cg_xhThick",1,6,1},{"dot","cg_xhDot",0,8,0},{"circ","cg_xhCircle",0,24,0},{"op","cg_xhOpacity",10,100,100},{"outl","cg_xhOutline",0,1,0},{"top","cg_xhTop",0,1,1},{"lines","cg_xhLines",0,1,1}};static const int P[8]={0xffffff,0x3cff5a,0x4af0ff,0xffe14a,0xff6ad5,0xff9a2e,0xff3b3b,0x120c1e};const char*c=Txt(j,"col");int b=0,bd=1<<30,r;for(i=0;i<(int)ARRAY_LEN(X);i++)Keep(X[i].c,va("%d",(int)Lim(Num(j,X[i].k,X[i].d),X[i].a,X[i].b)));r=c[0]=='#'?(int)strtol(c+1,NULL,16):0xffffff;for(i=0;i<8;i++){int a=(r>>16&255)-(P[i]>>16&255),g=(r>>8&255)-(P[i]>>8&255),l=(r&255)-(P[i]&255),d=a*a+g*g+l*l;if(d<bd){bd=d;b=i;}}Keep("cg_xhColor",va("%d",b));}JFree(j);free(s);
	s=Str("ld_keys");j=Parse(s);if(j&&j->t==J_OBJ)for(i=0;i<(int)ARRAY_LEN(KM);i++)if((k=Key_(j,KM[i][0]))&&k->s)Rebind(k->s,KM[i][1]);JFree(j);free(s);if((s=Str("ld_fire"))){if(strcmp(s,"M0"))Rebind(s,"+attack");free(s);}}
/* where the old game kept its things */
static int Places(char o[4][MAX_OSPATH]){int n=0;const char*h;static const char*const N[2]={"Arberia Deathmatch","Loaded Dice"};int i;
#ifdef _WIN32
	h=getenv("APPDATA");if(h)for(i=0;i<2;i++)Com_sprintf(o[n++],MAX_OSPATH,"%s\\%s",h,N[i]);
#elif defined(__APPLE__)
	h=getenv("HOME");if(h)for(i=0;i<2;i++)Com_sprintf(o[n++],MAX_OSPATH,"%s/Library/Application Support/%s",h,N[i]);
#else
	h=getenv("XDG_CONFIG_HOME");if(h&&h[0])for(i=0;i<2;i++)Com_sprintf(o[n++],MAX_OSPATH,"%s/%s",h,N[i]);else if((h=getenv("HOME")))for(i=0;i<2;i++)Com_sprintf(o[n++],MAX_OSPATH,"%s/.config/%s",h,N[i]);
#endif
	return n;}
void CL_ImportOld(void){static int once;char dir[4][MAX_OSPATH],q[MAX_OSPATH*2];int n,i;loot_t L;struct{const char*c;}B[2];if(once)return;once=1;Cvar_Get("arb_imported","",CVAR_ARCHIVE);
	/* a profile.txt put next to this game: its cosmetics are added whenever a new one shows up */
	B[0].c=Cvar_VariableString("fs_basepath");B[1].c=Cvar_VariableString("fs_homedatapath");for(i=0;i<2;i++){byte*b;int m;unsigned h=5381;char id[16];Com_sprintf(q,sizeof q,"%s%cprofile.txt",B[i].c,PATH_SEP);b=Slurp(q,&m);if(!b)continue;for(n=0;n<m;n++)h=h*33^b[n];free(b);Com_sprintf(id,sizeof id,"%08x",h);if(strstr(Cvar_VariableString("arb_imported"),id))continue;memset(&L,0,sizeof L);if(!Profile(q,&L))continue;LootApply(&L);Cvar_Set("arb_imported",va("%s %s",Cvar_VariableString("arb_imported"),id));}
	if(strstr(Cvar_VariableString("arb_imported"),"old"))return;
	n=Places(dir);for(i=0;i<n;i++){Com_sprintf(q,sizeof q,"%s%cLocal Storage%cleveldb",dir[i],PATH_SEP,PATH_SEP);if(!Folder(q))continue;Com_Printf("Old progress found in %s\n",dir[i]);if(!strchr(Cvar_VariableString("arb_imported"),' ')){int ok;memset(&L,0,sizeof L);Com_sprintf(q,sizeof q,"%s%cprofile.txt",dir[i],PATH_SEP);ok=LootJson(&L);if(!ok)ok=Profile(q,&L);if(ok)LootApply(&L);}Ledger();Settings();Cvar_Set("arb_imported",va("%s old",Cvar_VariableString("arb_imported")));break;}
	for(i=0;i<nkv;i++)free(kv[i].v);nkv=0;}
