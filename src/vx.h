// Breakable walls: every inner wall cell is 4 x 4 columns of small blocks. The server and each client keep the same blocks and take the same bites. GPL v2 or later.
#ifndef VX_H
#define VX_H
#define VXN 128
#define VXZ 28
#define VXM 128
typedef struct{int n,NZ,ceil,nm,shaped,W;float VZ,SPL,S,vz,q;byte ctp[VXN*VXN],lo[VXN*VXN],hi[VXN*VXN],dmg[VXN*VXN],keep[VXN*VXN],dirty[VXN*VXN];short cnt[VXN*VXN];char mat[VXM][48];byte col[VXM][4];int anyDirty;byte d[VXN*4*VXN*4*VXZ];}vx_t;
extern vx_t VX;
typedef struct{int n,fall;short v[900][3];byte m[900];}vxgone_t; // what came off, for the bits that fly
int VxLoad(const char*map,int(*open)(const char*,fileHandle_t*,fsMode_t),void(*rd)(void*,int,fileHandle_t),void(*cl)(fileHandle_t));
void VxTrace(trace_t*t,const vec3_t a,const vec3_t mn,const vec3_t mx,const vec3_t b);
int VxSolidAt(float x,float y,float z,float r,float h);
int VxCarve(const byte*b7,vxgone_t*g); // seven characters: where and how big
void VxPack(float x,float y,float z,float r,char*o); // map tiles to those characters
int VxCellOpen(int c); // a body fits through
void VxShape(int x,int y); // a hall pillar: base, shaft, capital
#define VXD(X,Y,Z) VX.d[((Z)*VX.W+(Y))*VX.W+(X)]
int VxGet(int X,int Y,int Z);
int VxFill(int X,int Y,int Z); // for drawing: walls that never break count as filled
typedef struct{int n;float S,low,water,VH[257*257],SF[256*256];}ter_t;extern ter_t TER;float TerAt(float X,float Y);
void TerLoad(const char*map,int(*open)(const char*,fileHandle_t*,fsMode_t),void(*rd)(void*,int,fileHandle_t),void(*cl)(fileHandle_t));
#include "arb_ow.h"
#define VXON (VX.n||TER.n||OW.on)
#endif
