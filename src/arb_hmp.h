// made by hm/pmods.py
enum{HP_TOP=0,HP_LEG=9,HP_BOOT=14,HP_HAND=18,HP_ARM=22,HP_HAT=30,HP_HAIR=45,HP_UNDER=60,HP_N=62};
enum{HPTOP=9,HPLEG=5,HPBOOT=4,HPHAND=4,HPARM=8,HPHAT=15,HPHR=15,HPCO_N=18,HPSK_N=9,HPEY_N=9};
static const byte HPCO[HPCO_N][3]={{254,248,238},{212,212,226},{108,106,127},{54,49,66},{236,61,68},{143,42,66},{207,100,54},{254,145,50},{255,200,72},{129,136,80},{87,181,94},{55,155,151},{122,208,255},{61,103,207},{125,82,184},{255,154,191},{125,82,56},{226,188,141}},HPSK[HPSK_N][3]={{255,217,186},{255,208,170},{255,187,139},{245,169,108},{198,127,80},{162,101,66},{125,77,56},{89,54,44},{168,205,134}},HPEY[HPEY_N][3]={{69,134,193},{99,193,220},{81,169,99},{169,116,52},{99,63,44},{134,81,169},{151,154,167},{228,158,52},{237,63,52}},HPHV[HPHAT]={0,0,0,1,1,1,3,2,0,0,0,0,1,1,1},HPHL[HPHR]={0,0,0,0,0,0,0,0,1,0,1,1,1,1,0};
static const byte HPF[2][HP_N]={{11,9,9,15,15,15,11,15,15,1,7,1,7,3,5,5,5,7,8,1,1,9,0,3,1,3,1,7,1,3,0,5,5,3,3,3,1,1,1,5,1,5,3,3,3,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1},{11,9,9,15,15,15,11,15,15,1,7,1,7,3,5,5,5,7,8,1,1,9,0,3,1,3,1,7,1,3,0,5,5,3,3,3,1,1,1,5,1,5,3,3,3,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1}};
#ifdef HM_NAMES
static const char*const HNCO[]={"White","Silver","Slate","Black","Red","Wine","Rust","Orange","Gold","Olive","Green","Teal","Sky","Blue","Purple","Pink","Brown","Tan"};
static const char*const HNTOP[]={"Field jacket","Button shirt","T-shirt","Long sleeve","Suit","Long coat","Scarf","Wrapped coat","Tailcoat"};
static const char*const HNLEG[]={"Jeans","Cargo","Smart","Greaves","Chaps"};
static const char*const HNBOOT[]={"Tall boots","Short boots","Shoes","Plated boots"};
static const char*const HNHAND[]={"Bare","Gloves","Long gloves","Bracers"};
static const char*const HNARM[]={"None","Vest","Breastplate","Pauldrons","Bandolier","Spiked plate","Cape","Backpack"};
static const char*const HNHAT[]={"None","Goggles","Goggles up","Cap","Beanie","Helmet","Great helm","Hood","Bandana","Gas mask","Skull mask","Oni mask","Top hat","Cowboy hat","Fedora"};
static const char*const HNHR[]={"Bald","Buzz","Curtains","Spiky","Swept","Shag","Slick","Mohawk","Dreads","Afro","Long","Bob","Ponytail","Twin tails","Bun"};
static const char*const HNBEARD[]={"None","Stubble","Full","Goatee and moustache","Moustache","Goatee"};
static const char*const HNEXTRA[]={"None","Eye scar","Nose scar","Plaster","Eyepatch","War paint","Blush"};
#endif
