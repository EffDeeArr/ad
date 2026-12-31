// The Chain flail as you see it. GPL v2 or later.
// the flail: the mouse moves the hand while the button is held, and the wheel sets how much of the swing is up and down
static float*FlHandle(int cn,vec3_t H){int k;for(k=0;k<sB.numEntities;k++){entityState_t*e=&sB.entities[k];if(e->eType==ET_FLAIL&&e->clientNum==cn&&ce[e->number].inB){VectorAdd(ce[e->number].org,FL_PT(e,0),H);return H;}}return NULL;}
static void FlHand(float dt){usercmd_t u;int on;
	// watching someone swing it: their hand is worked out from where the chain starts
	if(wat&&pp.stats[ST_WPN]-1==W_CHAINFLAIL){vec3_t H,d,ax[3];float z[2]={0,0},w[3],t[3],bx=0,by=0,m=1e9f,q,x,y,k=MIN(1,dt*18);trap_ArbHand(z,0,0);if(!FlHandle(wat-1,H))return;VectorSubtract(H,vorg,d);AnglesToAxis(vang,ax);w[0]=-DotProduct(d,ax[1])/67.2f;w[1]=DotProduct(d,ax[2])/67.2f;w[2]=DotProduct(d,ax[0])/67.2f;for(x=-1;x<1.01f;x+=.125f)for(y=-1;y<1.01f;y+=.125f){FlTip(x,y,1,vBlk,t);q=Square(t[0]-w[0])+Square(t[1]-w[1])+Square(t[2]-w[2]);if(q<m){m=q;bx=x;by=y;}}flCx+=(bx-flCx)*k;flCy+=(by-flCy)*k;return;}
memset(&u,0,sizeof u);if(pp.stats[ST_WPN]-1!=W_CHAINFLAIL||(pp.stats[ST_FLAGS]&(FL_DEAD|FL_DOWN|FL_FROZEN|FL_FIST))||wat){float z[2]={0,0};flHx[0]=flHx[1]=flCx=flCy=0;trap_ArbHand(z,0,0);return;}trap_GetUserCmd(trap_GetCurrentCmdNumber(),&u);on=(u.buttons&BT_ATK)&&!(pp.stats[ST_FLAGS]&FL_BLOCK)&&!(trap_Key_GetCatcher()&~KEYCATCH_CGAME)&&!cd.on;if(!on){float k=MIN(1,dt*6);trap_ArbHand(flHx,1,0);flHx[0]-=flHx[0]*k;flHx[1]-=flHx[1]*k;trap_ArbHand(flHx,0,FL_PACK(flHx[0],flHx[1],flTilt));}
#ifdef ARB_TEST
	else if(trap_Cvar_VariableIntegerValue_("arb_fltest")){float q=ctime_*.009f;flHx[0]=cos(q)*.95f;flHx[1]=sin(q)*.95f;trap_ArbHand(flHx,0,FL_PACK(flHx[0],flHx[1],flTilt));}
#endif
	else trap_ArbHand(flHx,1,FL_PACK(flHx[0],flHx[1],flTilt));
	{float ex=flHx[0]-flCx,ey=flHx[1]-flCy,l=sqrt(ex*ex+ey*ey),mv=11*dt,k=l>mv?mv/l:1;flCx+=ex*k;flCy+=ey*k;}}
static int FlWheel(int d){if(pp.stats[ST_WPN]-1!=W_CHAINFLAIL)return 0;flTilt=MAX(.25f,MIN(1.5f,flTilt+d*.25f));return 1;}
static qhandle_t mFlB[7][2],mFlL[2];
static void FlReg(void){int i;for(i=0;i<7;i++){mFlB[i][0]=trap_R_RegisterModel(va("models/p/fl_ball%d.md3",i));mFlB[i][1]=trap_R_RegisterModel(va("models/p/fl_ball%d_i.md3",i));}mFlL[0]=trap_R_RegisterModel("models/p/fl_link.md3");mFlL[1]=trap_R_RegisterModel("models/p/fl_link_i.md3");}
// one solid piece: ax[0] is the way it points, and its ink line comes from the smooth copy
static void FlPart(const qhandle_t*h,const vec3_t o,vec3_t ax[3],const vec3_t lit){refEntity_t r;memset(&r,0,sizeof r);r.reType=RT_MODEL;r.hModel=h[0];VectorCopy(o,r.origin);VectorCopy(o,r.oldorigin);VectorCopy(lit,r.lightingOrigin);r.renderfx=RF_LIGHTING_ORIGIN|RF_MINLIGHT;AxisCopy(ax,r.axis);r.shaderRGBA[0]=r.shaderRGBA[1]=r.shaderRGBA[2]=r.shaderRGBA[3]=255;trap_R_AddRefEntityToScene(&r);if(cInk.integer){r.hModel=h[1];r.customShader=shInkW;trap_R_AddRefEntityToScene(&r);}}
static void FlAxis(const vec3_t d,vec3_t ax[3],int turn){vec3_t s,u;VectorCopy(d,ax[0]);VectorNormalize(ax[0]);VectorSet(u,.31f,.17f,.93f);if(fabs(DotProduct(ax[0],u))>.96f)VectorSet(u,1,0,0);CrossProduct(u,ax[0],s);VectorNormalize(s);CrossProduct(ax[0],s,u);if(turn){VectorCopy(u,ax[1]);VectorNegate(s,ax[2]);}else{VectorCopy(s,ax[1]);VectorCopy(u,ax[2]);}}
// the links, every other one turned a quarter, along the line the chain takes
static void FlLinks(vec3_t*Q,int n,const vec3_t lit){float len=0,sl[12],acc=0;int i,j,K;if(n>12)n=12;for(i=0;i<n-1;i++)len+=sl[i]=Distance(Q[i],Q[i+1]);len-=5.5f;K=(int)(len/2.5f+.5f);K=MAX(2,MIN(60,K));for(i=0,j=0;j<K;j++){float t=(j+.5f)/K*len,k;vec3_t p,d,ax[3];while(i<n-2&&acc+sl[i]<t){acc+=sl[i];i++;}k=sl[i]>.001f?(t-acc)/sl[i]:0;VectorSubtract(Q[i+1],Q[i],d);VectorMA(Q[i],k,d,p);if(VectorLength(d)<.01f)VectorSet(d,0,0,1);FlAxis(d,ax,j&1);FlPart(mFlL,p,ax,lit);}}
// hang the chain from another point, without pushing any of it into the ground or a wall
static void FlShift(vec3_t*Q,const vec3_t v){int i;for(i=0;i<FL_NL-1;i++){vec3_t q;trace_t t;VectorMA(Q[i],1-i/(float)(FL_NL-1),v,q);if(i){TraceW(&t,Q[i],q);if(!t.startsolid&&t.fraction<1)VectorMA(t.endpos,2.2f,t.plane.normal,q);}VectorCopy(q,Q[i]);}}
static void FlWorld(float dt){int i,j,k;for(k=0;k<sB.numEntities;k++){entityState_t*e=&sB.entities[k];vec3_t b,H,v,Q[FL_NL];cent_t*q;float f;if(e->eType!=ET_FLAIL)continue;q=&ce[e->number];VectorCopy(q->org,b);
		// the chain exactly as it was simulated
		f=q->inA&&sB.serverTime>sA.serverTime?(float)(ctime_-sA.serverTime)/(sB.serverTime-sA.serverTime):1;f=MAX(0,MIN(1.5f,f));if(!q->inA||q->a.eType!=ET_FLAIL)f=1;for(i=0;i<FL_NL-1;i++){float*x=FL_PT(&q->a,i),*y=FL_PT(&q->b,i);for(j=0;j<3;j++)Q[i][j]=b[j]+(f==1?y[j]:x[j]+(y[j]-x[j])*f);}VectorCopy(b,Q[FL_NL-1]);
		// yours hangs from the handle you see
		if(e->clientNum!=(wat?wat-1:myNum)){/* someone else's hangs from the handle in their hand */int c=e->clientNum;if(c>=0&&c<MAX_CLIENTS&&ctime_-flHt[c]<=60){VectorSubtract(flHo[c],Q[0],v);FlShift(Q,v);}}
		else{float t[3],d,Ky=2.42f*tan(rd.fov_y*M_PI/360),K=2.42f*tan(rd.fov_x*M_PI/360)*rd.height/rd.width;vec3_t ax[3];trace_t tr;FlTip(flCx,flCy,FL_TV,vBlk,t);d=t[2]*1.05f*64;AnglesToAxis(vang,ax);VectorMA(vorg,d,ax[0],H);VectorMA(H,-t[0]/t[2]*K*d,ax[1],H);VectorMA(H,t[1]/t[2]*Ky*d,ax[2],H);TraceW(&tr,vorg,H);if(tr.fraction<1)VectorMA(tr.endpos,2.5f,tr.plane.normal,H);VectorSubtract(H,Q[0],v);if(VectorLength(v)<150)FlShift(Q,v);}
		{vec3_t ax[3],lit;VectorCopy(b,lit);lit[2]+=14;FlLinks(Q,FL_NL,lit);VectorSubtract(Q[FL_NL-2],b,v);if(VectorLength(v)<.5f)VectorSet(v,0,0,1);FlAxis(v,ax,0);FlPart(mFlB[MIN(6,e->modelindex)],b,ax,lit);}}}
