// Makes a new floor from its name, g_<kind>_<floor>_<seed>. The same name gives the same floor on every computer. GPL v2 or later.
#ifndef GEN_H
#define GEN_H
typedef struct{unsigned char*bsp,*nav,*vx,*mm,*lmp;int bspLen,navLen,vxLen,mmLen,lmpLen;char err[256];int ms[3];}genfloor_t;
int GenParse(const char*map,char kind[8],int*floor,unsigned*seed);
int GenFloor(const unsigned char*data,int len,const char*kind,int floor,unsigned seed,genfloor_t*out); // data stays untouched; needs about 16 MB of stack
void GenFree(genfloor_t*f);
#endif
