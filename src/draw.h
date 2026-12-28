// 2D drawing shared by the client and the menus: a 720-high page, paper cards and the monospaced type. GPL v2 or later.
static float vS=1,vW=1280,vO=0;static qhandle_t shF[2],shWhite;static glconfig_t glc;
static void DrawInit(void){trap_GetGlconfig(&glc);vS=glc.vidHeight/720.f;vW=glc.vidWidth/vS;
#ifdef PAGE_FIT
	if(vW<1240){vS=glc.vidWidth/1240.f;vW=1240;vO=(glc.vidHeight-720*vS)/2;}
#endif
	shF[0]=trap_R_RegisterShaderNoMip("ui/f0");shF[1]=trap_R_RegisterShaderNoMip("ui/f1");shWhite=trap_R_RegisterShaderNoMip("ui/white");}
static void Pic(float x,float y,float w,float h,qhandle_t s){trap_R_DrawStretchPic(x*vS,y*vS+vO,w*vS,h*vS,0,0,1,1,s);}
static void PicUV(float x,float y,float w,float h,float a,float b,float c,float d,qhandle_t s){trap_R_DrawStretchPic(x*vS,y*vS+vO,w*vS,h*vS,a,b,c,d,s);}
static float gA=1;static int mono;
// mono: the noir floor keeps only its reds
static void Col(float r,float g,float b,float a){vec4_t c;if(mono&&!(r>g*1.7f&&r>b*1.7f&&r>.35f))r=g=b=r*.3f+g*.59f+b*.11f;c[0]=r;c[1]=g;c[2]=b;c[3]=a*gA;trap_R_SetColor(c);}
static void Box(float x,float y,float w,float h){Pic(x,y,w,h,shWhite);}
static float TW(const char*s,float px,int f){return strlen(s)*(f?31/52.f:18/30.f)*px;}
// tilt: how far each letter climbs, for hand-set headlines
static void TextT(float x,float y,float px,const char*s,int f,float tilt){float k=px/(f?52.f:30.f),cw=(f?32:20)*k,ch=(f?64:40)*k,adv=(f?31:18)*k;float tw=512,th=f?512:256;for(;*s;s++,x+=adv,y-=tilt*adv){int c=(unsigned char)*s-32;float u,v;if(c<=0||c>94)continue;u=(c%16)*(f?32:20);v=(c/16)*(f?64:40);PicUV(x,y,cw,ch,u/tw,v/th,(u+(f?32:20))/tw,(v+(f?64:40))/th,shF[f]);}}
static void Text(float x,float y,float px,const char*s,int f){TextT(x,y,px,s,f,0);}
static void TextC(float x,float y,float px,const char*s,int f){Text(x-TW(s,px,f)/2,y,px,s,f);}
// wraps to a width; returns the number of lines
static int Wrap(float x,float y,float w,float px,float lh,const char*s,int f,int draw){int mx=(int)(w/((f?31/52.f:18/30.f)*px)),n=0;char b[128];if(mx>120)mx=120;if(mx<4)mx=4;while(*s){int l=strlen(s),c;while(*s==' ')s++;l=strlen(s);if(!l)break;if(l>mx){c=mx;while(c>0&&s[c]!=' ')c--;if(c<=0)c=mx;}else c=l;Q_strncpyz(b,s,c+1);if(draw)Text(x,y+n*lh,px,b,f);n++;s+=c;}return n;}
#define INKC Col(.086f,.07f,.13f,1)
// the crosshair: the game's own ticks, or the one made in Settings
static vmCvar_t xv[12];enum{XH_ON,XH_LEN,XH_GAP,XH_THK,XH_DOT,XH_CIRC,XH_OP,XH_COL,XH_LINES,XH_TOP,XH_OUT,XH_N};
static const char*const XHN[XH_N][2]={{"cg_xh","0"},{"cg_xhLength","3"},{"cg_xhGap","3"},{"cg_xhThick","1"},{"cg_xhDot","0"},{"cg_xhCircle","0"},{"cg_xhOpacity","100"},{"cg_xhColor","0"},{"cg_xhLines","1"},{"cg_xhTop","1"},{"cg_xhOutline","0"}};
static const float XHC[8][3]={{1,1,1},{.3,1,.35},{.3,.9,1},{1,.9,.2},{1,.45,.8},{1,.55,.15},{1,.25,.25},{.1,.08,.14}};
static void XhInit(void){int i;for(i=0;i<XH_N;i++)trap_Cvar_Register(&xv[i],XHN[i][0],XHN[i][1],CVAR_ARCHIVE);}
static void XhUpdate(void){int i;for(i=0;i<XH_N;i++)trap_Cvar_Update(&xv[i]);}
static void XhPart(float x,float y,float w,float h,const float*c,float a,int out){if(out){Col(.05f,.04f,.08f,a);Box(x-1.5f,y-1.5f,w+3,h+3);}Col(c[0],c[1],c[2],a);Box(x,y,w,h);}
static const float*xhM;static void DrawXhair(float cx,float cy,float spread,int hit){static const float red[3]={1,.25f,.25f};int i;if(!xv[XH_ON].integer){const float*c=xhM?xhM:hit?red:XHC[0];float g=spread;for(i=0;i<4;i++){float x=cx,y=cy,w=3,h=10;if(i==0){x-=1.5f;y-=g+10;}else if(i==1){x-=1.5f;y+=g;}else{w=10;h=3;y-=1.5f;x+=i==2?-g-10:g;}XhPart(x,y,w,h,c,1,1);}return;}
	{const float*c=hit?red:XHC[xv[XH_COL].integer&7];float a=xv[XH_OP].value/100,L=xv[XH_LEN].value*2,g=xv[XH_GAP].value*2+(spread>10.8f?spread-10.8f:0),t=xv[XH_THK].value*1.6f,d=xv[XH_DOT].value*1.6f,r=xv[XH_CIRC].value>0?xv[XH_CIRC].value*2+(spread>10.8f?spread-10.8f:0):0;int o=xv[XH_OUT].integer;
	if(xv[XH_LINES].integer&&L>0){if(xv[XH_TOP].integer)XhPart(cx-t/2,cy-g-L,t,L,c,a,o);XhPart(cx-t/2,cy+g,t,L,c,a,o);XhPart(cx-g-L,cy-t/2,L,t,c,a,o);XhPart(cx+g,cy-t/2,L,t,c,a,o);}
	if(r>0)for(i=0;i<40;i++){float q=i*.15708f;Col(c[0],c[1],c[2],a);Box(cx+cos(q)*r-t/2,cy+sin(q)*r-t/2,t,t);}if(d>0)XhPart(cx-d/2,cy-d/2,d,d,c,a,o);}}
