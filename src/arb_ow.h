// The open world: a grid of 1024 x 1024 tiles with hills, walls, roofs and water. The server and the client load the same file. GPL v2 or later.
#ifndef ARB_OW_H
#define ARB_OW_H
#define OWN 1024
#define OWCS 32
#define OWNC 32
#define OWPROPS 34000
typedef struct{float x,y,z,yaw,h,pr;int m,nb,next;}owprop_t;
typedef struct{int on,k,ntd,ntex,nprop,ndoor,ngeo;unsigned short g[OWN*OWN],whm[OWN*OWN],rg[128*128];byte ct[OWN*OWN],cm[OWN*OWN],blk[OWN*OWN],rfh[OWN*OWN],wet[OWN*OWN],cave[OWN*OWN];signed char off[OWN*OWN];short vh[(OWN+1)*(OWN+1)];
	short ctt[32],ext[8],td[4000][5];char tex[4600][16];owprop_t p[OWPROPS];int cellp[OWN*OWN];float door[400][4],geo[80][10];}ow_t;
extern ow_t OW;
void OwLoad(const char*map,int(*open)(const char*,fileHandle_t*,fsMode_t),void(*rd)(void*,int,fileHandle_t),void(*cl)(fileHandle_t));
void OwTrace(trace_t*t,const float*a,const float*mn,const float*mx,const float*b);
float OwZ(float x,float y);   // the ground, in tiles, at a place in tiles
float OwGnd(float X,float Y); // the same in units, far below where there is a wall
void OwUnlink(int prop);void OwLink(int prop);
#define OWI(x,y) (((int)(y))*OWN+(int)(x))
#define OWDH 1.02f
#endif
