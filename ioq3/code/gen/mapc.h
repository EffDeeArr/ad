// Turns a floor made by the game's own generator into a map: lights it, packs its lightmaps, and writes the bsp and nav files. GPL v2 or later.
#ifndef MAPC_H
#define MAPC_H
typedef struct{
	int N,noir,era,sunny;float S,amb[3];const char*sky;
	int nTri;const float*tris;const int*tf;int nf;const unsigned char*fsh;const float*fn;const unsigned short*fmat;
	int nB;const float*BP;const int*B0;int nSoup;const float*soup;int nCb;const float*cb;int nL;const float*LT;
	int vx,NZ,ceil,shaped;float VZ,SPL,top;const unsigned char*ctp,*lo,*hi;int vxMat0;
	int nMat;const char*const*mat;const float*tmean;
	int insX;float insW;           // cells past insX belong to the rooms off the map; insW = width of all of it, 0 none
	int nBnav;                     // the map's own blocks, before the rooms off it
	const char*ents;
	const unsigned char*G,*pit;const float*FH;int nSec;const float*sec;float P[2],ex[2];int nCbNav;
	const int*spp,*cbp,*bbp;       // for each triangle and box of the furniture, and each block of the map: the breakable piece it belongs to, from 1, or 0
}mapin_t;
typedef struct{unsigned char*bsp,*nav;int bspLen,navLen;char err[128];int exitOk;}mapout_t;
int MapCompile(const mapin_t*in,mapout_t*out);
#endif
