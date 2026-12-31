// The Chain flail: a ball on a chain, swung by moving the mouse. Simulated about 480 times a second. Included by g_play.c. GPL v2 or later.
#include "arb_flail.h"
typedef struct{vec3_t p[FL_NL],o[FL_NL];int up;float hx,hy,ext,blk,sp;int ent,wT,fT,sT,selfT,blT,carT,drT;float bl,bg,acc;vec3_t lh,g,cg[FL_NL];/* where the ball and the links last fitted */float ls;/* 0 swung, 1 hanging loose */}fl_t;
// how much a hit does for how fast the ball goes (tiles a second): the damage on the card at 12, and it climbs steeply from there
static float FlM(float sp){return MIN(4.5f,pow(sp/12,1.6f));}static fl_t flailS[MAXP];static int flT[MAX_GENTITIES],flC[MAX_GENTITIES],flH[MAX_GENTITIES];
static void FlOff(int cn){fl_t*F=&flailS[cn];if(F->ent&&ge[F->ent].inuse&&ge[F->ent].et==ET_FLAIL)Free(&ge[F->ent]);memset(F,0,sizeof*F);F->ext=.34f;}
static int FlBox(int i,int cn,vec3_t mn,float*h,float*r){gentity_t*e=&ge[i];if(i<MAXP){if(!pv.on||i==cn||!ALIVE(i)||PvMate(i,cn))return 0;VectorCopy(gc[i].ps.origin,mn);mn[2]-=FEET;*h=(gc[i].ps.pm_flags&PMF_DUCK)?36:54;*r=14;return 1;}if(!e->inuse||e->dead||!e->r.contents||(e->et!=ET_ENEMY&&e->et!=ET_HAND&&e->et!=ET_CRATE))return 0;if(e->et==ET_CRATE&&e->own>=0)return 0;VectorCopy(e->org,mn);if(e->et==ET_HAND){*h=e->r.maxs[2]-e->r.mins[2];mn[2]+=e->r.mins[2];*r=e->r.maxs[0];}else{*h=e->h;*r=e->rad;}return 1;}
static float FlBl(fl_t*F){float a=(now-F->blT)*.001f;return F->bl<=0?0:a<90?F->bl:MAX(0,F->bl*(1-(a-90)/120));}
// sp in tiles a second, f how high up the body it lands
static void FlHit(int cn,int i,wpn_t*w,float sp,const vec3_t v,float f,float k0){gclient_t*c=&gc[cn];float m=FlM(sp)*k0,d=w->dmg*m*(f>=.78f?1.35f:1);wpn_t q=*w;vec3_t n;gentity_t*e=&ge[i];VectorCopy(v,n);n[2]=0;VectorNormalize(n);q.kb=MIN(1.8f,(w->kb>0?w->kb:.7f)*m*.7f);if(i<MAXP)PvHit(i,d,cn,&q,2,n,0);else if(e->et==ET_CRATE)CrHurt(e,d,n);else{flHead=f>=.78f;DamageE(e,d,cn,&q,2,n,0);flHead=0;}{fl_t*F=&flailS[cn];int g=i<MAXP||(e->et==ET_ENEMY&&!e->tur&&!e->rb&&e->boss!=BS_WARD),gr=i>=MAXP&&g&&GoreOk(e);if(g){float ad=MIN(.3f,.07f+d/MAX(30,i<MAXP?100:e->mhp)*.5f)+(i>=MAXP&&(!e->inuse||e->dead)?.18f:0),l=FlBl(F);F->bg=(F->bg*l+gr*ad)/(l+ad);F->bl=MIN(1,l+ad);F->blT=now;}}(void)c;Snd(SN_FLHIT,e->et==ET_CRATE?e->org:gc[cn].ps.origin);}
// bank and hotel doors, dynamite, shooting targets and moles: what any other weapon could hit
static float FlDm(gclient_t*c,wpn_t*w,float sp){return w->dmg*c->k.dm*FlM(sp);}
static void FlThings(int cn,fl_t*F,wpn_t*w){gclient_t*c=&gc[cn];float*b=F->p[FL_NL-1];int i,g,k;vec3_t q,d={0,0,1};if(F->sp<5||c->block>0)return;
	if(wf.on&&now-F->drT>140)for(i=MAX_CLIENTS;i<nents;i++){gentity_t*e=&ge[i];if(!e->inuse||e->et!=ET_PROP||!e->r.contents)continue;for(k=0;k<3;k++)if(b[k]<e->org[k]+e->r.mins[k]-9||b[k]>e->org[k]+e->r.maxs[k]+9)break;if(k==3&&WestPropHit(e,FlDm(c,w,F->sp),cn)){F->drT=now;break;}}
	if(kz.on&&!kz.done&&(kz.kind==KZ_TARGETS||kz.kind==KZ_ORDER))for(i=0;i<kz.want;i++)if(!kz.lit[i]&&Distance(b,kz.p[i])<26){KzLight(i);break;}
	for(g=0;g<ncg;g++)if(cg[g].st==1&&cg[g].own==cn)for(i=0;i<8;i++)if(cg[g].it[i].on&&!cg[g].it[i].hit&&cg[g].it[i].e){VectorCopy(cg[g].it[i].e->org,q);q[2]+=.05f*gS;if(Distance(q,b)<.42f*gS){q[2]-=8;CgRay(cn,q,d,1);}}}
static void FlTick(int cn,float dt){gclient_t*c=&gc[cn];fl_t*F=&flailS[cn];wpn_t*w=&c->k.w[c->k.cur];int on,s,ns,i,it,a=c->cmd.angles[ROLL]&65535;float x,y,til,t[3],seg,h,d,lim,rg=w->range>0?w->range:2.2f;vec3_t H,h0,eye,ax[3],bm={-8,-8,-8},bx={8,8,8},mn={-2.2f,-2.2f,-2.2f},mx={2.2f,2.2f,2.2f};trace_t tr;gentity_t*E;
	if(!c->k.nw||w->kind!=W_CHAINFLAIL||!ALIVE(cn)||c->down>0){if(F->up||F->ent)FlOff(cn);return;}if(!F->up&&!F->ext)F->ext=.34f;
	on=(c->cmd.buttons&BT_ATK)&&c->block<=0&&!c->thrw&&!c->carry;x=((a>>9)&127)/63.5f-1;y=((a>>3)&63)/31.5f-1;til=.25f+(a&7)*.25f;if(til>1.5f)til=1.5f;if(cvBot.integer&&!(a>>3)){float q=now*.011f;x=cos(q)*.95f;y=sin(q);til=1;}
	{float ex=x-F->hx,ey=y-F->hy,l=sqrt(ex*ex+ey*ey),mv=11*dt,k=l>mv?mv/l:1;F->hx+=ex*k;F->hy+=ey*k;}F->blk+=((c->block>0)-F->blk)*MIN(1,dt*12);F->ls+=((on||c->block>0?0:1)-F->ls)*MIN(1,dt*(on?14:3.5f));F->ext+=((on?1:c->block>0?.18f:.34f)-F->ext)*MIN(1,dt*(on?9:c->block>0?10:5));
	FlTip(F->hx,F->hy,til,F->blk,t);PEye(cn,eye);AnglesToAxis(c->ps.viewangles,ax);d=t[2]*1.05f*gS;VectorMA(eye,d,ax[0],H);VectorMA(H,-t[0]/t[2]*d,ax[1],H);VectorMA(H,t[1]/t[2]*d,ax[2],H);trap_Trace(&tr,eye,bm,bx,H,cn,CT_SOLID|CT_BOX);if(tr.startsolid)trap_Trace(&tr,eye,mn,mx,H,cn,CT_SOLID|CT_BOX);VectorCopy(tr.endpos,H);
	seg=rg*.39f*F->ext*(PW(c,RANGI)?1.3f:1)/(FL_NL-1)*gS;if(!F->up||Distance(F->p[0],H)>3*gS||Distance(F->p[FL_NL-1],H)>seg*(FL_NL-1)*2.2f+.3f*gS){F->up=1;for(i=0;i<FL_NL;i++){VectorCopy(H,F->p[i]);F->p[i][2]-=i*seg*.5f;trap_Trace(&tr,H,i==FL_NL-1?bm:mn,i==FL_NL-1?bx:mx,F->p[i],cn,CT_SOLID|CT_BOX);VectorCopy(tr.endpos,F->p[i]);VectorCopy(F->p[i],F->o[i]);VectorCopy(F->p[i],F->cg[i]);}VectorCopy(F->p[FL_NL-1],F->g);}
	VectorCopy(F->p[0],h0);F->acc+=dt*480;ns=(int)F->acc;F->acc-=ns;ns=MIN(48,ns);h=1/480.f;if(!ns)return;
	// the handle sweeping past shoves back whatever is right on top of you
	{vec3_t hv;float sp;VectorSubtract(H,h0,hv);sp=VectorLength(hv)/(ns*h)/gS;if(sp>2.5f&&c->block<=0&&F->ls<.5f)for(i=0;i<nents;i++){vec3_t o,q;float eh,er;int z;if(now-flH[i]<500||!FlBox(i,cn,o,&eh,&er))continue;for(z=0;z<3;z++){float u=.3f+z*.2f;q[0]=eye[0]+(H[0]-eye[0])*u;q[1]=eye[1]+(H[1]-eye[1])*u;if(sqrt(Square(q[0]-o[0])+Square(q[1]-o[1]))>er+.08f*gS||H[2]<o[2]-20||o[2]>eye[2])continue;flH[i]=now;{wpn_t k=*w;vec3_t n;VectorSubtract(o,eye,n);n[2]=0;VectorNormalize(n);k.kb=.5f;if(i<MAXP)PvHit(i,w->dmg*.35f,cn,&k,2,n,0);else if(ge[i].et==ET_CRATE)CrHurt(&ge[i],w->dmg*.35f,n);else DamageE(&ge[i],w->dmg*.35f,cn,&k,2,n,0);}break;}}}
	lim=4+pow(1-F->ls,2)*60;
	for(s=0;s<ns&&F->up;s++){float u=(s+1)/(float)ns;for(i=0;i<3;i++)F->p[0][i]=h0[i]+(H[i]-h0[i])*u;
		for(i=1;i<FL_NL;i++){float dm=c->block>0?.97f:i==FL_NL-1?.9988f:.992f;vec3_t v;VectorSubtract(F->p[i],F->o[i],v);VectorCopy(F->p[i],F->o[i]);
			// nobody swinging it: it hangs and sways along with you, and turning around doesn't whip it
			if(F->ls>.02f){float q;vec3_t u;VectorMA(v,-h,c->ps.velocity,u);q=VectorLength(u);if(q>lim*h*gS)VectorScale(u,lim*h*gS/q,u);VectorScale(u,1-.008f*F->ls,u);VectorMA(u,h,c->ps.velocity,v);}
			VectorMA(F->p[i],dm,v,F->p[i]);F->p[i][2]-=7*gS*h*h;}
		for(it=0;it<6;it++)for(i=0;i<FL_NL-1;i++){vec3_t v;float l,df,wa=i?1:0,wb=i+1==FL_NL-1?.2f:1,q=wa+wb;VectorSubtract(F->p[i+1],F->p[i],v);l=VectorLength(v);if(l<=seg||l<.001f)continue;df=(l-seg)/l;VectorMA(F->p[i],df*wa/q,v,F->p[i]);VectorMA(F->p[i+1],-df*wb/q,v,F->p[i+1]);}
		// the links lie on things too
		if(s&1)for(i=1;i<FL_NL-1;i++){float*p=F->p[i],vn;vec3_t v;trap_Trace(&tr,F->cg[i],mn,mx,p,cn,CT_SOLID|CT_BOX);if(!tr.startsolid&&tr.fraction<1){VectorSubtract(p,F->o[i],v);vn=DotProduct(v,tr.plane.normal);if(vn<0)VectorMA(v,-vn,tr.plane.normal,v);vn=DotProduct(p,tr.plane.normal)-DotProduct(tr.endpos,tr.plane.normal);VectorMA(p,.1f-vn,tr.plane.normal,p);trap_Trace(&tr,F->cg[i],mn,mx,p,cn,CT_SOLID|CT_BOX);VectorCopy(tr.endpos,p);VectorSubtract(p,v,F->o[i]);}VectorCopy(p,F->cg[i]);}
		{float*b=F->p[FL_NL-1],*o=F->o[FL_NL-1],sp,vn;vec3_t v,go;int bp;VectorSubtract(b,o,v);VectorScale(v,1/h,v);sp=VectorLength(v)/gS;if(F->ls>.02f)sp=MIN(sp,lim+2);F->sp=sp;
			// the ball is solid: it goes from where it last fitted to where it wants to be, and what's left of the way slides along whatever is there
			VectorCopy(b,go);for(bp=0;bp<4;bp++){float fr;trap_Trace(&tr,F->g,bm,bx,go,cn,CT_SOLID|CT_BOX);
				if(tr.startsolid){/* something closed over it: back out toward the hand */trap_Trace(&tr,H,bm,bx,F->g,cn,CT_SOLID|CT_BOX);if(!tr.startsolid)VectorCopy(tr.endpos,F->g);else VectorCopy(H,F->g);VectorScale(v,.3f,v);break;}
				VectorCopy(tr.endpos,F->g);if(tr.fraction>=1)break;
				vn=DotProduct(v,tr.plane.normal);if(vn<0){int fl=tr.plane.normal[2]>.7f;if(fl){float iv=-vn/gS;if(iv>14&&c->block<=0&&now-F->fT>180){Ev(EV_STOMP,tr.endpos,1);F->fT=now;Snd(SN_FLGND,b);for(i=0;i<nents;i++){vec3_t oo;float eh,er;if(now-flT[i]<220||!FlBox(i,cn,oo,&eh,&er)||sqrt(Square(oo[0]-b[0])+Square(oo[1]-b[1]))>.85f*gS||fabs(oo[2]-b[2])>.5f*gS)continue;flT[i]=now;VectorSubtract(oo,b,oo);FlHit(cn,i,w,iv,oo,.2f,.5f);if(!F->up)return;}}else if(iv>4&&now-F->fT>120)F->fT=now,Snd(SN_FLWALL,b);}
					else if(-vn/gS>3&&sp>7&&now-F->wT>90){if(sp>=8&&c->block<=0&&now-F->carT>140&&!pv.on){vec3_t q;VectorMA(tr.endpos,-9,tr.plane.normal,q);F->carT=now;VxBite(q,MIN(.62f,.22f+w->dmg*c->k.dm*FlM(sp)*.004f));}gentity_t*q=Ev(EV_TRACER,tr.endpos,DirToByte(tr.plane.normal));if(q){q->s.clientNum=-1;q->s.modelindex=1;q->s.weapon=w->kind;VectorCopy(tr.endpos,q->s.origin2);}F->wT=now;Snd(SN_FLWALL,b);}
					if(sp>=5&&c->block<=0&&tr.entityNum<ENTITYNUM_WORLD&&now-F->drT>140&&WestPropHit(&ge[tr.entityNum],FlDm(c,w,sp),cn))F->drT=now;
					// a slow touch just rests there, a hard one bounces
					VectorMA(v,-(1+(-vn<.8f*gS?0:fl?.3f:.45f))*vn,tr.plane.normal,v);if(fl){fr=exp(-h*1.f);v[0]*=fr;v[1]*=fr;}}
				VectorMA(F->g,.06f,tr.plane.normal,F->g);{vec3_t re;float rn;VectorSubtract(go,F->g,re);rn=DotProduct(re,tr.plane.normal);if(rn<0)VectorMA(re,-rn,tr.plane.normal,re);VectorAdd(F->g,re,go);}}
			VectorCopy(F->g,b);VectorMA(b,-h,v,o);
			for(i=0;i<nents;i++){vec3_t q;float eh,er,dx,dy,dd;if(!FlBox(i,cn,q,&eh,&er))continue;dx=b[0]-q[0];dy=b[1]-q[1];dd=sqrt(dx*dx+dy*dy);if(dd>er+7||b[2]<q[2]-7||b[2]>q[2]+eh+7||now-flT[i]<220)continue;
				if(sp>=5&&c->block<=0){float k;flT[i]=now;k=i>=MAXP&&ge[i].et==ET_ENEMY&&(ge[i].boss||ge[i].tur)?.45f:.72f;FlHit(cn,i,w,sp,v,(b[2]-q[2])/MAX(1,eh),1);VectorMA(b,-k*h,v,o);if(!F->up)return;continue;}
				{float nx=dx/MAX(.01f,dd),ny=dy/MAX(.01f,dd),n2=v[0]*nx+v[1]*ny;b[0]=q[0]+nx*(er+7);b[1]=q[1]+ny*(er+7);if(n2<0){v[0]-=1.2f*n2*nx;v[1]-=1.2f*n2*ny;}VectorMA(b,-h,v,o);}}
			// careless: the ball coming back into you hurts
			if(F->ext>.6f&&c->block<=0){float dx=b[0]-c->ps.origin[0],dy=b[1]-c->ps.origin[1],dd=sqrt(dx*dx+dy*dy),rr=.3f*gS;if(dd<rr&&b[2]>c->ps.origin[2]-FEET-7&&b[2]<eye[2]+.14f*gS+7){float nx=dx/MAX(.01f,dd),ny=dy/MAX(.01f,dd),n2=v[0]*nx+v[1]*ny;b[0]=c->ps.origin[0]+nx*rr;b[1]=c->ps.origin[1]+ny*rr;if(n2<0){v[0]-=1.5f*n2*nx;v[1]-=1.5f*n2*ny;}VectorMA(b,-h*(n2<0?.5f:1),v,o);if(n2<0){if(-n2/gS>=9&&now-F->selfT>900){F->selfT=now;HurtP(cn,w->dmg*MIN(3.2f,pow(-n2/gS/14,1.35f))*.35f,NULL,-1,NULL);if(!F->up||!ALIVE(cn))return;}}}}
			if(sp>8&&c->block<=0&&!(s&3))for(i=MAX_CLIENTS;i<nents;i++)if(ge[i].inuse&&ge[i].et==ET_PROJ&&ge[i].own!=cn&&Distance(ge[i].org,b)<.3f*gS){Snd(SN_CLINK,b);Free(&ge[i]);}}
		// the chain lashes whatever it sweeps through
		if(c->block<=0&&!(s&1))for(it=2;it<FL_NL-1;it++){vec3_t v;float sp;VectorSubtract(F->p[it],F->o[it],v);VectorScale(v,1/h,v);sp=VectorLength(v)/gS;if(F->ls>.5f||sp<4)continue;for(i=0;i<nents;i++){vec3_t q;float eh,er;if(now-flC[i]<300||!FlBox(i,cn,q,&eh,&er)||sqrt(Square(F->p[it][0]-q[0])+Square(F->p[it][1]-q[1]))>er+2.6f||F->p[it][2]<q[2]||F->p[it][2]>q[2]+eh)continue;flC[i]=now;FlHit(cn,i,w,sp,v,(F->p[it][2]-q[2])/MAX(1,eh),.6f);if(!F->up)return;}}}
	FlThings(cn,F,w);
	if(F->sp>16&&now-F->sT>160){F->sT=now;SndTo(cn,SN_FLWH);}
	E=F->ent?&ge[F->ent]:NULL;if(!E||!E->inuse||E->et!=ET_FLAIL){E=Spawn(ET_FLAIL);if(!E)return;F->ent=E->s.number;E->own=cn;}E->s.clientNum=cn;{float l=FlBl(F);E->s.modelindex=l<.12f?0:(l<.4f?1:l<.75f?2:3)+(F->bg>.5f?3:0);}

#ifdef ARB_TEST
	{static int t0,ns_,cs_,n_,th_;static float mz=1e9f,ms,md;trace_t q;float*b=F->p[FL_NL-1];trap_Trace(&q,b,bm,bx,b,cn,CT_SOLID|CT_BOX);ns_+=q.startsolid;for(i=1;i<FL_NL-1;i++){trap_Trace(&q,F->p[i],NULL,NULL,F->p[i],cn,CT_SOLID|CT_BOX);cs_+=q.startsolid;}n_++;mz=MIN(mz,b[2]);ms=MAX(ms,F->sp);md=MAX(md,Distance(b,eye)/gS);
	if(now>t0+1000||now<t0){Com_Printf("FLAIL t%d pit %.0f on %d loose %.2f swing %d | ball in solid %d links in solid %d of %d | low z %.1f fastest %.1f far %.1f eye %.0f %.0f %.0f\n",now/1000,c->ps.viewangles[PITCH],on,F->ls,th_,ns_,cs_,n_,mz,ms,md,eye[0],eye[1],eye[2]);t0=now;ns_=cs_=n_=th_=0;mz=1e9f;ms=md=0;}}
#endif
	VectorCopy(F->p[FL_NL-1],E->org);Place(E);for(i=0;i<FL_NL-1;i++){float*q=FL_PT(&E->s,i);VectorSubtract(F->p[i],E->org,q);}}
