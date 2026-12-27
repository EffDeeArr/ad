// See gen.h. The original game's own floor generator runs in QuickJS; mapc.c turns what it makes into a map. GPL v2 or later.
#include "gen.h"
#include "mapc.h"
#include "quickjs.h"
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <time.h>
int GenParse(const char*map,char kind[8],int*floor,unsigned*seed){int n=0;if(strncmp(map,"g_",2))return 0;map+=2;while(map[n]&&map[n]!='_'&&n<7){kind[n]=map[n];n++;}kind[n]=0;if(map[n]!='_'||!n)return 0;return sscanf(map+n+1,"%d_%x",floor,seed)==2&&*floor>0&&*floor<1000;}
static double Now(void){return clock()*1000.0/CLOCKS_PER_SEC;}
static void Err(JSContext*c,genfloor_t*o,const char*w){JSValue e=JS_GetException(c),s=JS_GetPropertyStr(c,e,"stack");const char*a=JS_ToCString(c,e),*b=JS_ToCString(c,s);snprintf(o->err,sizeof o->err,"%s: %s %.120s",w,a?a:"?",b?b:"");JS_FreeCString(c,a);JS_FreeCString(c,b);JS_FreeValue(c,s);JS_FreeValue(c,e);}
static double Num(JSContext*c,JSValue o,const char*k){JSValue v=JS_GetPropertyStr(c,o,k);double d=0;if(!JS_IsUndefined(v))JS_ToFloat64(c,&d,v);JS_FreeValue(c,v);return d;}
// the numbers behind a typed array. The object keeps them alive
static const void*Arr(JSContext*c,JSValue o,const char*k,int*bytes){JSValue v=JS_GetPropertyStr(c,o,k),b;size_t off=0,len=0,bpe=0,sz=0;const unsigned char*p=NULL;if(bytes)*bytes=0;if(JS_IsObject(v)){b=JS_GetTypedArrayBuffer(c,v,&off,&len,&bpe);if(!JS_IsException(b)){p=JS_GetArrayBuffer(c,&sz,b);if(p)p+=off;if(bytes)*bytes=(int)len;JS_FreeValue(c,b);}}JS_FreeValue(c,v);return p;}
static void*Dup(const void*p,int n){void*d=malloc(n+1);if(n)memcpy(d,p,n);((char*)d)[n]=0;return d;}
static JSValue NoPrint(JSContext*c,JSValueConst t,int n,JSValueConst*a){(void)c;(void)t;(void)n;(void)a;return JS_UNDEFINED;}
int GenFloor(const unsigned char*data,int len,const char*kind,int floor,unsigned seed,genfloor_t*o){JSRuntime*rt;JSContext*c;JSValue g,v,a[3],f;int p=0,ok=0,n;double t0=Now(),t1;memset(o,0,sizeof*o);rt=JS_NewRuntime();if(!rt)return 0;JS_SetMaxStackSize(rt,8<<20);JS_SetGCThreshold(rt,64<<20);c=JS_NewContext(rt);g=JS_GetGlobalObject(c);JS_SetPropertyStr(c,g,"print",JS_NewCFunction(c,NoPrint,"print",1));
	while(p+28<len){char nm[25];unsigned sz;memcpy(nm,data+p,24);nm[24]=0;memcpy(&sz,data+p+24,4);p+=28;if(sz>(unsigned)(len-p))break;
		if(nm[0]=='*')JS_SetPropertyStr(c,g,"INBIN",JS_NewArrayBufferCopy(c,data+p,sz));else{v=JS_Eval(c,(const char*)data+p,sz,nm,JS_EVAL_TYPE_GLOBAL);if(JS_IsException(v)){Err(c,o,nm);if(!strcmp(nm,"glue")||!strcmp(nm,"env")||!strcmp(nm,"data")||!strcmp(nm,"label")||!strcmp(nm,"fire"))goto done;}JS_FreeValue(c,v);}p+=sz+1;}
	o->err[0]=0;t1=Now();o->ms[0]=(int)(t1-t0);f=JS_GetPropertyStr(c,g,"genFloor");a[0]=JS_NewString(c,kind);a[1]=JS_NewInt32(c,floor);a[2]=JS_NewInt32(c,(int)(seed&0x7fffffff));v=JS_Call(c,f,g,3,a);JS_FreeValue(c,f);JS_FreeValue(c,a[0]);if(JS_IsException(v)){Err(c,o,"genFloor");goto done;}t0=Now();o->ms[1]=(int)(t0-t1);
	{mapin_t m;mapout_t r;const char*s,*sk;char*mt,*q;const char**ml;JSValue w;memset(&m,0,sizeof m);
#define I(k,j) m.k=(int)Num(c,v,j)
#define F(k,j) m.k=(float)Num(c,v,j)
		I(N,"N");I(noir,"noir");I(era,"era");I(sunny,"sunny");F(S,"S");I(nB,"nB");I(vx,"vx");I(NZ,"NZ");I(ceil,"vceil");I(shaped,"shaped");F(VZ,"VZ");F(SPL,"SPL");F(top,"top");I(vxMat0,"vxMat0");I(insX,"insX");F(insW,"insW");I(nBnav,"nBnav");I(nCbNav,"nCbNav");
		m.tris=Arr(c,v,"tris",&n);m.tf=Arr(c,v,"tf",&n);m.nTri=n/4;m.fsh=Arr(c,v,"fsh",&n);m.nf=n;m.fn=Arr(c,v,"fn",NULL);m.fmat=Arr(c,v,"fmat",NULL);m.BP=Arr(c,v,"BP",NULL);m.B0=Arr(c,v,"B0",NULL);m.soup=Arr(c,v,"soup",&n);m.nSoup=n/64;m.cb=Arr(c,v,"cb",&n);m.nCb=n/24;m.LT=Arr(c,v,"LT",&n);m.nL=n/36;{const float*q_=Arr(c,v,"amb",NULL);memcpy(m.amb,q_,12);q_=Arr(c,v,"P",NULL);memcpy(m.P,q_,8);q_=Arr(c,v,"ex",NULL);memcpy(m.ex,q_,8);}
		m.ctp=Arr(c,v,"ctp",NULL);m.lo=Arr(c,v,"lo",NULL);m.hi=Arr(c,v,"hi",NULL);m.tmean=Arr(c,v,"tmean",&n);m.nMat=n/12;m.G=Arr(c,v,"G",NULL);m.pit=Arr(c,v,"pit",NULL);m.FH=Arr(c,v,"FH",NULL);m.sec=Arr(c,v,"sec",&n);m.nSec=n/16;
		w=JS_GetPropertyStr(c,v,"mats");s=JS_ToCString(c,w);JS_FreeValue(c,w);mt=strdup(s);JS_FreeCString(c,s);ml=calloc(m.nMat+1,sizeof*ml);for(n=0,q=mt;q&&*q&&n<m.nMat;n++){ml[n]=q;q=strchr(q,'\n');if(q)*q++=0;}m.mat=ml;w=JS_GetPropertyStr(c,v,"sky");sk=JS_ToCString(c,w);JS_FreeValue(c,w);m.sky=sk;w=JS_GetPropertyStr(c,v,"ents");s=JS_ToCString(c,w);JS_FreeValue(c,w);m.ents=s;
		ok=MapCompile(&m,&r);o->bsp=r.bsp;o->bspLen=r.bspLen;o->nav=r.nav;o->navLen=r.navLen;if(ok&&!r.exitOk){ok=2;}{const int*z=Arr(c,v,"chc",&n);int i;for(i=0;i<n/4&&o->nav;i++)if(8+z[i]<o->navLen&&!(o->nav[8+z[i]]&1))o->nav[8+z[i]]|=4;}JS_FreeCString(c,sk);JS_FreeCString(c,s);free(ml);free(mt);
		{const void*z=Arr(c,v,"vxf",&n);if(n){o->vx=Dup(z,n);o->vxLen=n;}z=Arr(c,v,"mm",&n);if(n){o->mm=Dup(z,n);o->mmLen=n;}}w=JS_GetPropertyStr(c,v,"lmp");s=JS_ToCString(c,w);JS_FreeValue(c,w);if(s){o->lmpLen=(int)strlen(s);o->lmp=Dup(s,o->lmpLen);JS_FreeCString(c,s);}}
	o->ms[2]=(int)(Now()-t0);JS_FreeValue(c,v);
done:JS_FreeValue(c,g);JS_FreeContext(c);JS_FreeRuntime(rt);return ok;}
void GenFree(genfloor_t*f){free(f->bsp);free(f->nav);free(f->vx);free(f->mm);free(f->lmp);memset(f,0,sizeof*f);}
#ifdef GEN_TEST
#include <sys/resource.h>
int main(int n,char**a){int i,j,len;unsigned char*d;FILE*f=fopen(a[1],"rb");fseek(f,0,2);len=ftell(f);rewind(f);d=malloc(len);if(fread(d,1,len,f)!=(size_t)len)return 1;fclose(f);for(i=3;i<n;i++){char k[8],p[300];int fl;unsigned s;genfloor_t g;struct rusage ru;if(!GenParse(a[i],k,&fl,&s))continue;j=GenFloor(d,len,k,fl,s,&g);getrusage(RUSAGE_SELF,&ru);printf("%s ok %d init %d make %d build %d ms bsp %d KB nav %d vx %d mm %d lmp %d rss %ld MB %s\n",a[i],j,g.ms[0],g.ms[1],g.ms[2],g.bspLen>>10,g.navLen,g.vxLen,g.mmLen,g.lmpLen,ru.ru_maxrss>>10,g.err);
#define W(x,e) if(g.x){snprintf(p,300,"%s/%s."e,a[2],a[i]);f=fopen(p,"wb");fwrite(g.x,1,g.x##Len,f);fclose(f);}
	W(bsp,"bsp")W(nav,"nav")W(vx,"vx")W(mm,"mm")W(lmp,"lmp")GenFree(&g);}return 0;}
#endif
