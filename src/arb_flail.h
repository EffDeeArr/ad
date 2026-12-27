// The Chain flail's hand: where the end of the handle is in view space [right, up, forward], in tiles. Shared by both modules. GPL v2 or later.
#define FL_NL 7
// the ball's entity carries the rest of the chain too, each point measured from the ball (0 is the hand)
#define FL_PT(s,i) ((i)==0?(s)->origin2:(i)==1?(s)->angles:(i)==2?(s)->angles2:(i)==3?(s)->pos.trDelta:(i)==4?(s)->apos.trBase:(s)->apos.trDelta)
#define FL_PACK(x,y,t) ((((int)(((x)+1)*63.5f+.5f)&127)<<9)|(((int)(((y)+1)*31.5f+.5f)&63)<<3)|((int)(((t)-.25f)/.25f+.5f)&7))
static void FlTip(float cx,float cy,float tilt,float blk,float*t){float r=(1+cy)/2,sT=sin(tilt),gz=.62f+r*.75f,hw=.73f*gz,hh=.41f*gz,b[5],x,y,z,c,s,q,e=blk*blk*(3-2*blk);static const float T[5]={-.24f,-.15f,.62f,-.12f,1.12f};int i;b[0]=.06f+cx*.74f*hw;b[1]=-.3f+(1-r)*.24f*sT-r*.16f*sT;b[0]=b[0]<-.8f*hw?-.8f*hw:b[0]>.8f*hw?.8f*hw:b[0];b[1]=b[1]<-.9f*hh?-.9f*hh:b[1]>.2f*hh?.2f*hh:b[1];b[2]=gz;b[3]=-.3f-(1-r)*.3f*sT;b[4]=0;q=-cx*.4f*(1-e);for(i=0;i<5;i++)b[i]+=(T[i]-b[i])*e;
	c=cos(b[3]);s=sin(b[3]);x=0;y=-.25f*s;z=.25f*c;c=cos(b[4]);s=sin(b[4]);t[0]=x*c+z*s;t[2]=-x*s+z*c;x=t[0];c=cos(q);s=sin(q);t[0]=x*c-y*s;t[1]=x*s+y*c;t[0]+=b[0];t[1]+=b[1];t[2]+=b[2];}
