// The game's paper: hand-cut cards, tilted type and everything drawn with free quads. Shared by the client and the menus. GPL v2 or later.
#define QMAX 700
static float qv[QMAX*20];static int qn;static qhandle_t qsh;
static struct{int on;float cx,cy,c,s,dx,dy;}tr;
static float cY0=-1e6f,cY1=1e6f;
static void QFlush(void){if(qn)trap_ArbQuads2D(qn,qv,qsh);qn=0;}
static void Tilt(float cx,float cy,float deg,float dy){tr.on=1;tr.cx=cx;tr.cy=cy;tr.c=cos(deg*M_PI/180);tr.s=sin(deg*M_PI/180);tr.dx=0;tr.dy=dy;}
static void Flat(void){tr.on=0;}
static void TP(float*x,float*y){if(tr.on){float a=*x-tr.cx,b=*y-tr.cy;*x=tr.cx+a*tr.c-b*tr.s+tr.dx;*y=tr.cy+a*tr.s+b*tr.c+tr.dy;}}
// corners already placed on the page; cut at the top and bottom of the list being scrolled
static void QPut(const float*p,qhandle_t sh){int i;float*o;if(qn>=QMAX||(qn&&qsh!=sh))QFlush();qsh=sh;o=qv+qn*20;for(i=0;i<4;i++){o[i*5]=p[i*5]*vS;o[i*5+1]=p[i*5+1]*vS+vO;o[i*5+2]=p[i*5+2];o[i*5+3]=p[i*5+3];o[i*5+4]=p[i*5+4];}qn++;}
static void QImg(float x,float y,float w,float h,float s0,float t0,float s1,float t1,qhandle_t sh){float q[20];int i;if(!tr.on){if(y>=cY1||y+h<=cY0)return;if(y<cY0){t0+=(t1-t0)*(cY0-y)/h;h-=cY0-y;y=cY0;}if(y+h>cY1){t1-=(t1-t0)*(y+h-cY1)/h;h=cY1-y;}}for(i=0;i<4;i++){int r=i==1||i==2,b=i>1;float X=x+(r?w:0),Y=y+(b?h:0);TP(&X,&Y);q[i*5]=X;q[i*5+1]=Y;q[i*5+2]=r?s1:s0;q[i*5+3]=b?t1:t0;q[i*5+4]=1;}if(tr.on){float a=MIN(MIN(q[1],q[6]),MIN(q[11],q[16])),b=MAX(MAX(q[1],q[6]),MAX(q[11],q[16]));if(b<=cY0||a>=cY1||(a<cY0&&b-cY0<(b-a)*.6f)||(b>cY1&&cY1-a<(b-a)*.6f))return;}QPut(q,sh);}
#define PMX 80
// cuts a shape along a line: keeps the side where nx*x+ny*y>=d
static int PCut(float(*p)[2],int n,float nx,float ny,float d){float o[PMX][2];int i,m=0;for(i=0;i<n;i++){float*a=p[i],*b=p[(i+1)%n],da=a[0]*nx+a[1]*ny-d,db=b[0]*nx+b[1]*ny-d;if(da>=0&&m<PMX){o[m][0]=a[0];o[m++][1]=a[1];}if((da>=0)!=(db>=0)&&m<PMX){float t=da/(da-db);o[m][0]=a[0]+(b[0]-a[0])*t;o[m++][1]=a[1]+(b[1]-a[1])*t;}}memcpy(p,o,sizeof(float)*2*m);return m;}
// fills a convex shape in the current colour, with a soft pixel along its edge
static void Poly(const float(*pp)[2],int n,int soft){float p[PMX][2],q[20];int i,k;float ar=0,e=1/vS;if(n<3||n>PMX-4)return;for(i=0;i<n;i++){p[i][0]=pp[i][0];p[i][1]=pp[i][1];TP(&p[i][0],&p[i][1]);}if(cY0>-1e5f){n=PCut(p,n,0,1,cY0);if(n<3)return;n=PCut(p,n,0,-1,-cY1);if(n<3)return;}
	for(i=0;i<n;i++){int j=(i+1)%n;ar+=p[i][0]*p[j][1]-p[j][0]*p[i][1];}
	if(ar<0){for(i=1;i<n-i;i++)for(k=0;k<2;k++){float t=p[i][k];p[i][k]=p[n-i][k];p[n-i][k]=t;}ar=-ar;}
	for(k=0;k<4;k++){q[k*5+2]=q[k*5+3]=.5f;q[k*5+4]=1;}
	for(i=1;i<n-1;i+=2){int a[4];a[0]=0;a[1]=i;a[2]=i+1;a[3]=i+2<n?i+2:i+1;for(k=0;k<4;k++){q[k*5]=p[a[k]][0];q[k*5+1]=p[a[k]][1];}QPut(q,shWhite);}
	if(soft)for(i=0;i<n;i++){int j=(i+1)%n;float dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1],l=sqrt(dx*dx+dy*dy),nx,ny;if(l<.02f)continue;nx=dy/l*e;ny=-dx/l*e;if(ar<0){nx=-nx;ny=-ny;}q[0]=p[i][0];q[1]=p[i][1];q[5]=p[j][0];q[6]=p[j][1];q[10]=p[j][0]+nx;q[11]=p[j][1]+ny;q[15]=p[i][0]+nx;q[16]=p[i][1]+ny;q[14]=q[19]=0;QPut(q,shWhite);}QFlush();}
static void PolyC(const float(*p)[2],int n,int rgb,float a){Col((rgb>>16)/255.f,((rgb>>8)&255)/255.f,(rgb&255)/255.f,a);Poly(p,n,1);}
static void CHex(int rgb,float a){Col((rgb>>16)/255.f,((rgb>>8)&255)/255.f,(rgb&255)/255.f,a);}
static const float RBTN[8]={255,10,225,10,10,225,10,255},RPAN[8]={255,14,225,14,14,225,14,255},RCARD[8]={10,3,12,3,3,11,3,10},RSM[8]={4,4,4,4,4,4,4,4},RNONE[8]={0};
// a card's outline with uneven corners (top left, top right, bottom right, bottom left: across, then down), pulled in by `in`
static int Cut(float(*p)[2],float x,float y,float w,float h,const float*R,float in){float f=1;int c,i,n=0;const float SX[4]={1,-1,-1,1},SY[4]={1,1,-1,-1};f=MIN(f,w/MAX(1,R[0]+R[1]));f=MIN(f,w/MAX(1,R[2]+R[3]));f=MIN(f,h/MAX(1,R[4]+R[7]));f=MIN(f,h/MAX(1,R[5]+R[6]));
	for(c=0;c<4;c++){float rx=MAX(0,R[c]*f-in),ry=MAX(0,R[4+c]*f-in),X=(c==1||c==2)?x+w-in:x+in,Y=c>1?y+h-in:y+in;int k=rx<.5f||ry<.5f?1:MAX(rx,ry)>40?9:4;for(i=0;i<k;i++){float a=k==1?0:i/(float)(k-1)*M_PI/2,u,v;if(k==1){p[n][0]=X;p[n++][1]=Y;break;}if(c&1){u=1-sin(a);v=1-cos(a);}else{u=1-cos(a);v=1-sin(a);}p[n][0]=X+SX[c]*rx*u;p[n++][1]=Y+SY[c]*ry*v;}}return n;}
typedef struct{int fill,band,shade;float sa,at;}pst_t;enum{P_PAPER,P_GOLD,P_PAPERH,P_GOLDH,P_FIELD,P_INNER,P_TAB,P_DARK,P_CHAT,P_WHITE,P_GONE};
static const pst_t PST[P_GONE]={{0xd8ccb4,0xe9e0cc,0x6b58a0,.24f,.63f},{0xd9ac34,0xebd389,0xc8741a,.35f,.60f},{0xfffaf0,0xffffff,0x6b58a0,.20f,.63f},{0xe2b942,0xf0dc9a,0xc8741a,.35f,.60f},{0xe4dac4,0,0,0,0},{0xc4b79c,0,0,0,0},{0xd9ac34,0,0xc8741a,.35f,-.58f},{0x14121c,0,0,0,0},{0xefe4c8,0,0,0,0},{0xffffff,0,0,0,0}};
#define INKH 0x1a1424
#define PLUM 0x5e4f86
static void PaperEx(float x,float y,float w,float h,const float*R,int st,float sx,float sy,int shc,int edge,float bw){float p[PMX][2],q[PMX][2];int n,m,i;const pst_t*s=&PST[st];
	if(sx||sy){n=Cut(p,x+sx,y+sy,w,h,R,0);PolyC(p,n,shc,1);}
	n=Cut(p,x,y,w,h,R,0);if(bw>0){PolyC(p,n,edge,1);n=Cut(p,x,y,w,h,R,bw);}
	CHex(s->fill,1);Poly(p,n,bw<=0);
	if(s->band){memcpy(q,p,sizeof p);m=PCut(q,n,0,-1,-(y+bw+3));CHex(s->band,1);Poly(q,m,0);}
	if(s->sa>0){memcpy(q,p,sizeof p);if(s->at<0)m=PCut(q,n,0,1,y+h*-s->at);else{float L=w*.3746f+h*.9272f;m=PCut(q,n,.3746f,.9272f,(x+w/2)*.3746f+(y+h/2)*.9272f+(s->at-.5f)*L);}CHex(s->shade,s->sa);Poly(q,m,0);}(void)i;}
static void Paper(float x,float y,float w,float h,const float*R,int st,float sx,float sy){PaperEx(x,y,w,h,R,st,sx,sy,PLUM,INKH,2);}
static void Rect(float x,float y,float w,float h){float p[4][2]={{x,y},{x+w,y},{x+w,y+h},{x,y+h}};Poly((const float(*)[2])p,4,0);}
static void DiscP(float x,float y,float r){float p[20][2];int i;for(i=0;i<20;i++){p[i][0]=x+cos(i*.31416f)*r;p[i][1]=y+sin(i*.31416f)*r;}Poly((const float(*)[2])p,20,1);}
// type: letter spacing and slant on top of Text
static float Wid(const char*s,float px,int f,float ls){return strlen(s)*((f?31/52.f:18/30.f)*px+ls);}
static void Type(float x,float y,float px,const char*s,int f,float ls,float sl){float k=px/(f?52.f:30.f),cw=(f?32:20)*k,ch=(f?64:40)*k,adv=(f?31:18)*k+ls,tw=512,th=f?512:256;QFlush();for(;*s;s++,x+=adv){int c=(unsigned char)*s-32,i;float u,v;if(c<=0||c>94)continue;u=(c%16)*(f?32:20);v=(c/16)*(f?64:40);if(sl){float q[20],X[4],Y[4];X[0]=x+sl*ch*.8f;X[1]=X[0]+cw;X[2]=x+cw-sl*ch*.2f;X[3]=x-sl*ch*.2f;Y[0]=Y[1]=y;Y[2]=Y[3]=y+ch;for(i=0;i<4;i++){TP(&X[i],&Y[i]);q[i*5]=X[i];q[i*5+1]=Y[i];q[i*5+2]=(u+(i==1||i==2?(f?32:20):0))/tw;q[i*5+3]=(v+(i>1?(f?64:40):0))/th;q[i*5+4]=1;}if(Y[0]>=cY0-2&&Y[2]<=cY1+2)QPut(q,shF[f]);}else QImg(x,y,cw,ch,u/tw,v/th,(u+(f?32:20))/tw,(v+(f?64:40))/th,shF[f]);}QFlush();}
static void TypeC(float x,float y,float px,const char*s,int f,float ls){Type(x-Wid(s,px,f,ls)/2,y,px,s,f,ls,0);}
// wrapped type; al 0 left, 1 centred; returns the lines
static int TypeW(float x,float y,float w,float px,float lh,const char*s,int f,int al,float sl,int draw){int mx=(int)(w/((f?31/52.f:18/30.f)*px)+.02f),n=0;char b[160];if(mx>150)mx=150;if(mx<3)mx=3;while(*s){int l,c;const char*nl;while(*s==' ')s++;if(!*s)break;nl=strchr(s,'\n');l=nl?nl-s:(int)strlen(s);if(l>mx){c=mx;while(c>0&&s[c]!=' ')c--;if(c<=0)c=mx;}else c=l;Q_strncpyz(b,s,c+1);if(draw){if(al)TypeC(x+w/2,y+n*lh,px,b,f,0);else Type(x,y+n*lh,px,b,f,0,sl);}n++;s+=c;if(nl&&s==nl)s++;}return n;}
// a headline: cream letters, ink outline, a gold drop shadow, set at a slant
static void Headline(float cx,float y,float px,const char*s){static const float O[8][2]={{-1.5f,0},{1.5f,0},{0,-1.5f},{0,1.5f},{-1.1f,-1.1f},{1.1f,-1.1f},{-1.1f,1.1f},{1.1f,1.1f}};float k=px/50.4f,x=cx-Wid(s,px,1,k)/2;int i;Tilt(cx,y+px*.58f,-1.6f,0);CHex(0xd9ac34,1);for(i=0;i<8;i+=2)Type(x+5.6f*k+O[i][0]*k,y+5.6f*k+O[i][1]*k,px,s,1,k,0);CHex(INKH,1);for(i=0;i<8;i++)Type(x+O[i][0]*k*1.3f,y+O[i][1]*k*1.3f,px,s,1,k,0);Type(x+1.6f*k,y+1.6f*k,px,s,1,k,0);CHex(0xfff4e2,1);Type(x,y,px,s,1,k,0);Flat();}
// a gold name tab with an ink shadow
static void Tab(float x,float y,float w,float h,float rot,const char*s,float px){if(!tr.on)Tilt(x+w/2,y+h/2,rot,0);PaperEx(x,y,w,h,RCARD,P_TAB,3,3,INKH,INKH,2);CHex(INKH,1);Type(x+12,y+h/2-px*.6f,px,s,1,0,0);}
// smooth shade from one colour to another down the page
static void Shade(float x,float y,float w,float h,int c0,float a0,int c1,float a1){int i,n=24;for(i=0;i<n;i++){float t=(i+.5f)/n;int k;float r[3];for(k=0;k<3;k++){int s=16-8*k;r[k]=(((c0>>s)&255)*(1-t)+((c1>>s)&255)*t)/255;}Col(r[0],r[1],r[2],a0+(a1-a0)*t);Box(x,y+h*i/n,w,h/n);}}
// what darkens the picture behind a page
static void Backdrop(int solid){int i;float a=solid?1:.933f;if(vO>0){float m=vO/vS+1;CHex(0x0d0a1c,a);Box(0,-m,vW,m);CHex(0x261634,a);Box(0,720,vW,m);}Shade(0,0,vW,432,0x0d0a1c,a,0x1a1236,solid?1:.94f);Shade(0,432,vW,288,0x1a1236,solid?1:.94f,0x261634,a);for(i=0;i<14;i++){float y=420+i*21.5f;Col(.627f,.314f,.227f,.006f*i);Box(0,y,vW,21.5f);}}
#define FB_ 1
#define FM_ 2
#define FO_ 4
// a button's face; the caller says if the pointer is on it
static void PBtn(float x,float y,float w,float h,int st,const char*s,float px,int fl,float rot,int hot){int own=!tr.on;float a=gA;if(own)Tilt(x+w/2,y+h/2,(fl&FO_)||hot?0:rot,hot?-2:0);if(fl&FO_){gA=a*.4f;hot=0;}Paper(x,y,w,h,RBTN,st+(hot?2:0),fl&FO_?2:hot?5:3,fl&FO_?2:hot?7:4);CHex(INKH,1);if(fl&FM_)TypeC(x+w/2,y+h/2-px*.585f,px,s,fl&FB_,px>24?1.12f:0);else Type(x+(h<36?13:16),y+h/2-px*.585f,px,s,fl&FB_,0,0);gA=a;if(own)Flat();}
