#include <math.h>
#include <string.h>
#include "../src/hm_pose.h"
int load(const char*d,int n){return HmLoad(d,n);}int insz(void){return sizeof(hmin_t);}
void pose(const hmin_t*i,hmout_t*o){HmPose(i,o);}
