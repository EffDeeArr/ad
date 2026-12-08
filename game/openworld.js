/* ===== Open World (0.9.372, one continuous world since 0.9.373) =====
   A territory 1024 x 1024 cells, made from the world's seed: badlands of mesas, canyons, flats and boneyards in named regions, frontier towns and two
   cities built into the land with roads between them, and the ways down into mines, crypts, caverns and ruins. It is all one place: you walk from a town
   down the road into the badlands and on to the next town. Only the part around you is built (a window 5 x 5 chunks of 32 cells): when you cross into
   another chunk the next window is built a few rows per frame while you keep playing, then swapped in; the monsters, townsfolk, props and chests come and
   go with it. The underground places are their own levels, two or three deep, entered and left through their doorways.
   - Towns are safe. People with a ! give jobs (bounties, clearing out a place underground, fetching a relic from the bottom of one, culling a region's
     monsters, carrying a letter), ? means come and get paid. The storekeeper sells bandages, weapons and upgrades; the innkeeper's bed heals, refills the
     badlands and saves the game. Dying wakes you at the last inn you slept at, a quarter of your money gone.
   - M: the map (where you have been, the towns, the ways down, your jobs; the stagecoach between towns you have been to).
   index.html calls: owStart / owContinue (menu), owGenWild / owWildSpawn / owWildTex / owWildProps (startFloor), owStep, owFadeStep, owList, owHud,
   owTop, owUse, owKill, owNext (nextFloor), owDie (die), owLights, owMapKey, owMmc, owChestOpened (chest); g3d.js calls owG3d. */
/* 0.9.377 the height of the ground at any point of the open world (the smooth hills) */
function owVz(x,y){const n=N,i=(y|0)*n+(x|0);if(!OWVH||i<0||i>=n*n)return FH[i]||0;const cx=x|0,cy=y|0,k=n+1,o=cy*k+cx,a=OWVH[o],b=OWVH[o+1],c=OWVH[o+k],d=OWVH[o+k+1],off=FH[i]-(a+b+c+d)/4;let u=x-cx,v=y-cy;
 return(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v+off}
let TUM=null,OWVH=null,OWDOORS=null,OW=null,OWA=null,OWG=null,OWK='',OWBOSS=null,WOWT=0,OWMAP=0,OWBIG=0,OWFADE=null,OWB=null,OWW=null;
const OWWS=1024,OWCS=32,OWNC=OWWS/OWCS,OWWR=2,OWSAVE='ld_ow2';
const WILDT={n:'Badlands',w:[],f:1,c:32,cl:.1,fk:.07,wild:1};
/* 0.9.385: place names that sound like someone named them: after a person, a mishap, a distance, something that happened there. No "Shadow", "Whispering", "Thunder". */
const OWSUR=['Pruitt','Abernathy','Strand','Lindqvist','Ochoa','Garza','Esparza','Kittredge','Weatherby','McQuarrie','Bodine','Fenwick','Haskell','Dunlevy','Teague','Moberly','Kessler','Vogel','Halvorsen','Quintero','Arceneaux','Talbot','Okonkwo','Duquesne','Mercer','Pelletier','Sorensen','Villanueva','Crowell','Ashby','Treadwell','Lomax','Featherstone','Imhoff','Galloway','Zamora','Beaudry','Ruckle','Whitcomb','Nakamura','Dahl','Parmenter'];
const OWN1=['Broke Axle','Spilled Salt','Lost Saddle','Burnt Wagon','Sorry','Two Dog','Cold Biscuit','Short Rope','Bad Water','Sour Milk','Peg Leg','Tin Cup','Six Shooter','Mule Ear','Horsethief','Fool\'s','Long Walk','Bullwhacker','Wet Powder','Slick Rock','Busted Wheel','Sawbones','Greasewood','Hardscrabble','Shoofly','Calico'];
const OWN2=['Draw','Wash','Flat','Bench','Sink','Tank','Bottoms','Hollow','Notch','Saddle','Knob','Breaks'];
const OWTN=['Tin Cup','Shoofly','Two Bit','Pickhandle','Hangdog','Fair Weather','Calico','Grubstake','Quartzburg','Lodestar','Agua Dulce','Piedra Blanca','Mudlick','Cold Biscuit','Dutch Oven','Pennywhistle','Rawlins Ferry','Tallow','Morrow\'s Landing','Sweet Ruin','Paradise Flat','Ophir Bend','Sorry Creek','Halvorsen','Esparza Wells','Saint Ignatz','Rimfire','Goodnight','Hesper','Wagonbed Springs','Last Dollar','Tolliver','Brass Lamp','Kettle Rock','Two Dog','Crooked Mile'];
const OWCN=['San Arberio','Port Ulloa','Bellwether','Ochoa Station','Fort Dunmore','Concordia'];
const OWUN={mine:['The Orphan Girl','The Ella Kittredge','Number Nine Shaft','The Glory Hole','Peg Leg Diggings','The Duchess','The Stubborn Mule','The Arceneaux Claim','Seven Sisters Shaft','Hope Deferred Mine','The Bad Penny','Haskell & Sons Mine','The Lomax Drift','Widow Teague\'s Claim'],
 crypt:['Boot Hill','The Paupers\' Ossuary','The Pruitt Vault','The Mission Charnel','The Quiet Brothers\' Crypt','Saint Wendel\'s Undercroft','Cholera Row','The Bishop\'s Cellar','The Galloway Tomb','The Foundling Vault'],
 cavern:['Bat Shoal Cavern','The Throat','Drip Rock Caves','Salt Kettle','The Ladder Caves','Fenwick Sink','Cold Mouth','Lantern Cave','The Organ Pipes','Swallow Hole'],
 ruin:['Old Ulloa','The Customs House','Presidio Lunares','The Sunk Chapel','Quarry Town','The First Fort','The Kiln Rows','Mission Dolores Vieja','The Assay Office','Zamora\'s Folly']};
const OWUT={mine:'mineshaft',crypt:'crypt',cavern:'cavern',ruin:'dungeon'},OWUK={mine:'Mine',crypt:'Crypt',cavern:'Cavern',ruin:'Ruins'};
const OWFIRST=['Cole','Jed','Silas','Ada','Mae','Hank','Rosa','Eli','Wade','Ivy','Boone','June','Abe','Clem','Nell','Otis','Ruth','Zeke','Hattie','Amos','Inez','Tobias','Lupe','Augie','Delphine','Ezekiel','Marisol','Orrin','Thaddeus','Wilhelmina','Jun','Bartholomew','Ignacio','Opal','Fergus'];
const OWLAST=OWSUR.concat(['Morrow','Hale','Tanner','Pike','Varga','Holloway','Reyes','Kincaid','Turlow','Delano','Carrow','Whitlock']);
const OWROLE={sheriff:'Sheriff',prospector:'Prospector',preacher:'Preacher',rancher:'Rancher',postmaster:'Postmaster',marshal:'Marshal',curator:'Curator'};
const OWRELIC=['the Silver Locket','a Saint\'s Finger Bone','the Jade Idol','the Widow\'s Ring','the Miner\'s Lantern','the Black Bible','the Golden Spur','the Obsidian Mask','the Old Map','the Sheriff\'s Lost Star','the Crystal Skull','the Blood Opal'];
const OWOUT=['Black Bart Morrow','"Snake-Eye" Pete Varga','Dutch Holloway','Cal "the Rattler" Reyes','Mad Jesse Kincaid','One-Ear Abe Turlow','Wild Hank Delano','Lefty Joe Carrow','"Two-Gun" Rosa Vance','Ezra "the Undertaker" Pike','Blind Lucy Grady','Hollow Jack Sloane'];
const OWBIO=['canyon','mesa','flats','bone','grave','forest','pine','fields','mount','snow'],OWBN={savanna:'Savanna',swamp:'Swamp',blight:'The Blight',canyon:'Canyon',mesa:'Mesas',flats:'Flats',bone:'Boneyard',grave:'Graveyard',forest:'Forest',pine:'Pine Woods',fields:'Fields',mount:'Mountains',snow:'Snowy Peaks'};
/* region names that fit the land */
/* 0.9.385: the names now come from their own random stream (nr). The world's layout still draws from the main one (r) exactly as before - the old
   name lists are run through and thrown away - so a saved world comes back laid out the same, only renamed. */
const OLD_N1=['Rattlesnake','Coyote','Buzzard',"Dead Man's",'Red Rock','Bone','Dust Devil','Sidewinder','Lonesome','Broken Spur','Thunder','Scorpion','Vulture','Gila','Ghost','Hangman\'s','Bitter','Sundown','Shadow','Iron','Whiskey','Painted','Widow\'s','Cinder','Lost Mule','Copperhead','Blackwater','Jackal','Tombstone','Devil\'s','Hollow Oak','Brimstone','Silver','Crow','Outlaw','Bleached','Howling','Rawhide','Wolf','Saddleback'];
const OLD_N2=['Canyon','Mesa','Flats','Gulch','Wash','Ridge','Badlands','Pass','Hollow','Bluffs','Basin','Draw','Buttes','Breaks','Valley','Barrens'];
const OLD_N1B={blight:['Scorched','Ashen','Cinder','Blighted','Black','Burning','Dead','Hollow','Bleak'],savanna:['Lion','Golden','Dry','Acacia','Sun','Tawny','Long Grass'],swamp:['Gator','Mire','Black Water','Croaking','Mossy','Rotting','Bayou','Leech'],forest:['Oak','Hollow Oak','Whispering','Deer','Owl','Green','Mossy','Briar','Hunter\'s','Elder','Fox','Thornwood','Blackberry','Hart\'s'],pine:['Pine','Black Pine','Timber','Wolf','Elk','Cedar','Bear','Raven','Lumberjack\'s','Needle','Dark'],
 fields:['Sunny','Golden','Clover','Windy','Haystack','Meadow','Prairie','Wheat','Buttercup','Horse','Bluebonnet','Barley'],mount:['Iron','Granite','Eagle','Thunder','Broken','Devil\'s','Grey','Craggy','High','Echo','Hawk'],snow:['Frost','White','Glacier','Winter','Frozen','Icy','Snowcap','Silver','Howling','Pale']};
const OLD_N2B={blight:['Wastes','Scar','Blight','Barrens','Ruin','Hellscape'],savanna:['Savanna','Grasslands','Veldt','Plains','Steppe'],swamp:['Swamp','Bayou','Marsh','Mire','Fen','Bog'],forest:['Woods','Forest','Grove','Thicket','Wood','Glade','Hollow'],pine:['Pines','Timberland','Woods','Forest','Stand','Ridge'],fields:['Fields','Meadows','Prairie','Pastures','Plains','Downs','Acres'],mount:['Mountains','Peaks','Crags','Heights','Ridge','Pass','Range'],snow:['Peaks','Summit','Glacier','Heights','Snowfield','Pass']};
const OLD_LEN={tn:16,cn:4,un:{mine:10,crypt:8,cavern:8,ruin:8}};
function owRegNm(bio,r){const pk=a=>a[Math.floor(r()*a.length)],F=OWN2B[bio]||OWN2,q=r();
 if(q<.3&&OWN1B[bio])return pk(OWN1B[bio]);if(q<.62){const s=pk(OWSUR);return(r()<.3?s+'\'s ':s+' ')+pk(F)}
 if(q<.75)return pk(['Two','Three','Five','Six','Nine','Ten','Twelve','Forty','Hundred'])+' '+pk(bio=='mount'||bio=='snow'?['Sisters','Kettles','Mile']:['Mile','Rod','Mile'])+' '+pk(F);return pk(OWN1)+' '+pk(F)}
/* region names: a few whole names per kind of land, or a person / a mishap / a distance plus a word for that land */
const OWN1B={blight:['Cinder Bench','The Clinker Beds','Ochre Burn','The Lye Pans','Kessler\'s Slag'],savanna:['The Llano','Seco Range','Antelope Rise','The Long Grass','Seven Wells','Bluestem Rise','The Dry Llano','Tawny Bench'],swamp:['Gar Slough','Cottonmouth Sink','Wet Foot','The Sinks','Crawdad Slough','Boudreaux Bayou'],forest:['The Tangle','Hartshorn Wood','Sawbuck Grove','Kettle Woods','The Tanglefoot','Bee Tree Hollow','Chinquapin Wood'],pine:['The Old Burn','Pitch Knob','Sawmill Timber','The Deadfall','Lodgepole','Sixteen Mile Timber','Shingle Knob','The Cutover'],
 fields:['The Quarter Section','Poor Farm','Six Mile Prairie','Sweetwater Bottoms','Hardscrabble','Turnbull Flats','Section Nine','Haybale Bench','Milk Cow Flats'],mount:['The Spine','Cold Teeth','The Saddle','Twelve Sisters','Mule Ear Peaks','The Organ Range','Burro Notch','Crooked Knob','Granite Shoulders'],snow:['Cirque Lake','Ice Box Pass','Hat Peak','The Cornice','Old Snowy','Frostbit Notch']};
const OWN2B={blight:['Burn','Scald','Slag','Clinkers'],savanna:['Range','Rise','Llano','Bench','Wells'],swamp:['Slough','Bayou','Bottoms','Sink','Fen'],forest:['Woods','Timber','Brake','Hollow','Grove'],pine:['Timber','Burn','Knob','Cutover','Stand'],fields:['Flats','Bottoms','Bench','Section','Prairie'],mount:['Knob','Notch','Saddle','Spine','Teeth','Peak'],snow:['Notch','Shoulder','Cirque','Cornice','Peak'],canyon:['Draw','Wash','Tank','Breaks'],mesa:['Mesa','Butte','Bench','Tank'],flats:['Flat','Playa','Sink','Wash'],bone:['Draw','Wash','Flat','Sink'],grave:['Draw','Flat','Wash','Hollow']};
const OWPAL={canyon:[[196,104,70],[214,132,84],[176,86,60],[226,152,98],[188,96,66],[204,120,78]],mesa:[[204,112,72],[222,140,90],[186,94,62],[232,160,104],[196,104,70],[214,128,82]],
 flats:[[214,168,112],[226,186,128],[198,150,98],[234,198,142],[206,160,104],[220,176,118]],bone:[[176,160,140],[196,182,160],[160,144,126],[206,194,172],[170,152,132],[188,172,150]],grave:[[150,120,110],[170,140,124],[136,106,98],[180,152,134],[146,116,104],[162,132,118]]};
/* buildings: sign, width, siding, trim, wallpaper, floor, doors (from the left end) */
const OWBT={saloon:{nm:'SALOON',w:10,sc:[168,66,52],tc:[236,204,120],wp:'damask',fl:4,dr:[4,5]},hotel:{nm:'HOTEL',w:9,sc:[86,122,104],tc:[236,226,196],wp:'stripe',fl:5,dr:[4]},
 store:{nm:'GENERAL STORE',w:9,sc:[198,170,118],tc:[120,70,44],wp:'plank',fl:8,dr:[4]},sheriff:{nm:'SHERIFF',w:7,sc:[184,150,104],tc:[110,62,40],wp:'plaster',fl:7,dr:[3]},
 smith:{nm:'GUNSMITH',w:7,sc:[96,92,104],tc:[214,170,82],wp:'plank',fl:8,dr:[3]},bank:{nm:'BANK',w:8,sc:[150,84,62],tc:[236,226,206],wp:'plaster',fl:6,dr:[4]},
 under:{nm:'UNDERTAKER',w:6,sc:[62,58,64],tc:[200,196,190],wp:'plank',fl:8,dr:[2]},livery:{nm:'LIVERY',w:7,sc:[150,58,44],tc:[236,226,206],wp:'barn',fl:9,dr:[3]},
 assay:{nm:'ASSAY OFFICE',w:8,sc:[120,104,80],tc:[226,210,170],wp:'plank',fl:8,dr:[4]},chapel:{nm:'CHAPEL',w:7,sc:[226,222,210],tc:[120,70,40],wp:'plaster',fl:8,dr:[3]},
 post:{nm:'POST OFFICE',w:8,sc:[110,120,150],tc:[236,226,206],wp:'stripe',fl:6,dr:[3]},doctor:{nm:'DOCTOR',w:6,sc:[214,214,196],tc:[60,90,120],wp:'plaster',fl:6,dr:[3]},
 barber:{nm:'BARBER',w:6,sc:[200,90,90],tc:[236,236,236],wp:'stripe',fl:6,dr:[3]}};
/* which building a job giver stands in front of */
const OWRB={sheriff:'sheriff',marshal:'sheriff',prospector:'assay',preacher:'chapel',rancher:'livery',postmaster:'post',curator:'bank'};

/* ---------------- noise ---------------- */
function owH(x,y,k){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(k|0,1274126177)+OWG.sd)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function owVN(x,y,k){const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return(owH(x0,y0,k)*(1-sx)+owH(x0+1,y0,k)*sx)*(1-sy)+(owH(x0,y0+1,k)*(1-sx)+owH(x0+1,y0+1,k)*sx)*sy}

/* ---------------- making the world ---------------- */
/* biomes: the desert ones (canyon, mesa, flats, bone, grave), forest, pine woods, fields, mountains and snowy peaks; a region's biome comes from the
   world's own climate (heat, wet and height fields, new every world) */
const OWFL={canyon:2,mesa:2,flats:2,bone:2,grave:2,forest:16,pine:16,fields:15,mount:17,snow:18,savanna:20,swamp:21,blight:22};
const OWTHR={canyon:.53,mesa:.6,flats:.75,bone:.68,grave:.69,forest:.5,pine:.47,fields:.86,mount:.5,snow:.56,savanna:.8,swamp:.56,blight:.52};
const OWSTY={canyon:'d',mesa:'d',flats:'d',bone:'d',grave:'d',forest:'w',pine:'w',fields:'w',mount:'c',snow:'c',savanna:'d',swamp:'w',blight:'c'};
function owWorldGen(sd){const n=OWWS,NN=n*n,at=(x,y)=>y*n+x;
 const G=OWG={sd:sd|0,n,g:new Uint16Array(NN),ct:new Uint8Array(NN),FH:new Float32Array(NN),WHM:new Float32Array(NN),CMASK:new Uint8Array(NN),RFH:new Float32Array(NN),blk:new Uint8Array(NN),
  td:[],tdk:{},props:new Map(),spawn:new Map(),chests:new Map(),towns:[],ents:[],regs:[],doors:[],lamps:[],blamps:[],RG:null};
 const r=mul(sd),ri_=(a,b)=>a+Math.floor(r()*(b-a+1)),pk_=a=>a[Math.floor(r()*a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const tid=d=>{const k=JSON.stringify(d);if(G.tdk[k])return G.tdk[k];G.td.push(d);return G.tdk[k]=G.td.length};
 const MESA={};for(const b of['canyon','mesa','flats','bone','grave'])MESA[b]=tid({k:'mesa',bio:b});
 const STONE=tid({k:'stone'}),RUIN=tid({k:'ruin'}),FENCE=tid({k:'fence'}),WOODS=tid({k:'woods'}),PINES=tid({k:'pines'}),ROCK=tid({k:'rock'}),SROCK=tid({k:'srock'}),HEDGE=tid({k:'hedge'}),BLIGHT=tid({k:'blight'}),BOG=tid({k:'bog'});
 const WID=b=>MESA[b]||(b=='forest'?WOODS:b=='pine'?PINES:b=='fields'?HEDGE:b=='mount'?ROCK:b=='savanna'?MESA.canyon:b=='swamp'?BOG:b=='blight'?BLIGHT:SROCK);G.WID=WID;
 /* the climate: three slow fields, rolled fresh */
 const kT=ri_(1,9999),kM=ri_(1,9999),kE=ri_(1,9999),tilt=r()*6.2832,dirx=Math.cos(tilt),diry=Math.sin(tilt);
 const heat=(x,y)=>owVN(x/300,y/300,kT)*.3+((x-n/2)*dirx+(y-n/2)*diry)/n*.7,wet=(x,y)=>owVN(x/220,y/220,kM),high=(x,y)=>owVN(x/170,y/170,kE)*.75+owVN(x/60,y/60,kE+1)*.25;
 const pickBio=(x,y)=>{const e=high(x,y),t=heat(x,y),m=wet(x,y);if(e>.64)return t<.42?'snow':'mount';if(t>.56&&m<.52)return pk_(['canyon','mesa','flats','bone','mesa','canyon','flats','grave']);if(m>.5)return t<.4?'pine':'forest';return t<.3?'pine':'fields'};
 /* regions: a jittered grid of centres (its size rolled), each cell belongs to the nearest (the borders wobble) */
 const RS=pk_([96,112,128,128,144]),RN=Math.ceil(n/RS),used=new Set();
 for(let j=0;j<RN;j++)for(let i=0;i<RN;i++){const x=Math.min(n-20,i*RS+ri_(16,RS-16)),y=Math.min(n-20,j*RS+ri_(16,RS-16));G.regs.push({x,y,t:heat(x,y),m:wet(x,y),e:high(x,y)})}
 /* ranked, so every world has a spread of everything; the cut-offs wobble a little world to world */
 const rk=k=>{const o=G.regs.map((R_,i)=>[R_[k],i]).sort((a,b)=>a[0]-b[0]);o.forEach(([_,i],j)=>G.regs[i][k+'r']=j/(o.length-1))};rk('t');rk('m');rk('e');
 const cE=.8+r()*.08,cD=.58+r()*.1,cW=.5+r()*.1,cP=.3+r()*.15;
 for(const R_ of G.regs){const e=R_.er,t=R_.tr,m=R_.mr-.5;let bio;if(e>cE)bio=t<.3?'snow':'mount';else if(t>.78+m*.2)bio=pk_(['canyon','mesa','flats','bone','mesa','canyon','flats','grave']);else if(t>.66+m*.2)bio=m>.05?'fields':'savanna';else if(t>.5+m*.2)bio=m>.12?'forest':'fields';else if(t>.31)bio=m>.3&&t>.38?'swamp':m<-.22?'fields':'forest';else if(t>.13+(cP-.37)*.2)bio='pine';else bio='snow';
  R_.bio=bio}
 /* the land has to make sense: hot to cold runs desert, fields, forest, pine woods, snow; neighbours may differ by one step at most (mountains sit anywhere,
    snow only touches pine, mountains or snow). A region that breaks that is moved toward its neighbours until nothing does */
 const STEP={canyon:0,mesa:0,flats:0,bone:0,grave:0,savanna:1,fields:2,forest:3,swamp:3,pine:4,snow:5},BYS=['flats','savanna','fields','forest','pine','snow'];
 const nbr=k=>{const i=k%RN,j=(k/RN)|0,o=[];for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const a=i+di,c=j+dj;if(a>=0&&c>=0&&a<RN&&c<RN)o.push(c*RN+a)}return o};
 for(let pass=0;pass<12;pass++){let ch=0;G.regs.forEach((R_,k)=>{if(R_.bio=='mount')return;const s0=STEP[R_.bio],ns=nbr(k).map(q=>G.regs[q].bio).filter(b=>b!='mount').map(b=>STEP[b]);if(!ns.length)return;
  if(ns.every(v=>Math.abs(v-s0)<=1))return;const avg=Math.round(ns.reduce((a,b)=>a+b,0)/ns.length);if(avg===s0)return;R_.bio=avg==0?pk_(['canyon','mesa','flats','bone']):BYS[avg];ch=1});if(!ch)break}
 /* the Blight: the region farthest from the middle and a few around it - scorched, the hardest monsters, the best things */
 {const cx=n/2,cy=n/2;let far=0,fd=-1;G.regs.forEach((R_,k)=>{const d=Math.hypot(R_.x-cx,R_.y-cy)+r()*40;if(d>fd){fd=d;far=k}});const F0=G.regs[far],nb=G.regs.map((R_,k)=>[k,Math.hypot(R_.x-F0.x,R_.y-F0.y)]).sort((a,b)=>a[1]-b[1]).slice(0,ri_(2,4));for(const[k]of nb){G.regs[k].bio='blight'}G.blight={x:F0.x,y:F0.y}}
 const nr=mul((sd^0x5bd1e995)>>>0),nshuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(nr()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};G.nr=nr;
 for(const R_ of G.regs){const bio=R_.bio;let nm='';for(let t2=0;t2<60;t2++){nm=pk_(OLD_N1B[bio]||OLD_N1)+' '+pk_(OLD_N2B[bio]||OLD_N2);if(!used.has(nm))break}used.add(nm)}
 {const u2=new Set();for(const R_ of G.regs){let nm='';for(let t2=0;t2<60;t2++){nm=owRegNm(R_.bio,nr);if(!u2.has(nm))break}u2.add(nm);R_.nm=nm}}
 const R8=n>>3;G.RG=new Uint16Array(R8*R8);const wob=ri_(60,110);
 for(let y=0;y<R8;y++)for(let x=0;x<R8;x++){const wx=x*8+4+(owVN(x/6,y/6,91)-.5)*wob,wy=y*8+4+(owVN(x/6,y/6,92)-.5)*wob;let b=0,bd=1e18;const ci=Math.floor(wx/RS),cj=Math.floor(wy/RS);
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=ci+di,c=cj+dj;if(a<0||c<0||a>=RN||c>=RN)continue;const k=c*RN+a,R_=G.regs[k],d=(R_.x-wx)**2+(R_.y-wy)**2;if(d<bd){bd=d;b=k}}G.RG[y*R8+x]=b}
 const rgAt=(x,y)=>G.RG[(Math.min(n-1,Math.max(0,y))>>3)*R8+(Math.min(n-1,Math.max(0,x))>>3)];G.rgAt=rgAt;const bioAt=(x,y)=>G.regs[rgAt(x,y)].bio;
 /* settlements: how many, where, which are cities - all rolled */
 const st={x:n/2+ri_(-120,120),y:n/2+ri_(-120,120)};const sites=[st],NT=ri_(12,19),MD=ri_(120,160);
 for(let t=0;t<4000&&sites.length<NT;t++){const x=ri_(90,n-91),y=ri_(90,n-91);if(sites.some(s=>Math.hypot(s.x-x,s.y-y)<MD))continue;sites.push({x,y})}
 const lvlAt=(x,y)=>Math.max(1,Math.min(14,1+Math.round(Math.hypot(x-st.x,y-st.y)/(46+((sd>>>4)&15)))));G.lvlAt=lvlAt;G.st=st;
 shuf(new Array(OLD_LEN.tn).fill(0));shuf(new Array(OLD_LEN.cn).fill(0));const tn=nshuf(OWTN.slice()),cn=nshuf(OWCN.slice()),otn={n:OLD_LEN.tn},ocn={n:OLD_LEN.cn},NC_=ri_(1,3);const far=shuf(sites.slice(1).filter(s=>Math.hypot(s.x-st.x,s.y-st.y)>220));
 const cities=new Set(far.slice(0,NC_));
 sites.forEach((s,i)=>{const city=cities.has(s);G.towns.push({id:i,x:s.x|0,y:s.y|0,city,nm:city?((ocn.n-->0?0:(otn.n-->0?0:pk_(OLD_N1))),cn.pop()||OWSUR[Math.floor(nr()*OWSUR.length)]+' City'):((otn.n-->0?0:pk_(OLD_N1)),tn.pop()||OWSUR[Math.floor(nr()*OWSUR.length)]+'\'s Crossing'),bio:bioAt(s.x|0,s.y|0)})});
 /* terrain */
 const g_=G.g,WH=G.WHM,ct_=G.ct,kV=ri_(1,999);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,bio=bioAt(x,y),m=Math.min(x,y,n-1-x,n-1-y),edge=4+owVN(x/9,y/9,7)*6;let wall=m<edge;
  if(!wall){let v;if(bio=='forest'||bio=='pine'||bio=='swamp')v=owVN(x/12,y/12,kV+11)*.82+owVN(x/4,y/4,kV+13)*.18;else if(bio=='mount'||bio=='snow')v=owVN(x/13,y/13,kV+11)*.6+owVN(x/4,y/4,kV+13)*.25+owVN(x/40,y/40,kV+17)*.15;else v=owVN(x/7,y/7,kV+11)*.6+owVN(x/2.7,y/2.7,kV+13)*.25+owVN(x/23,y/23,kV+17)*.15;wall=v>OWTHR[bio]}
  if(wall){const id=m<edge&&(bio=='forest'||bio=='pine'||bio=='fields')?ROCK:WID(bio);g_[i]=id;
   WH[i]=bio=='blight'?3+owVN(x/6,y/6,1)*3.5+owH(x,y,4)*1.2:bio=='swamp'?2.2+owH(x,y,4)*.3:bio=='mount'||bio=='snow'?3.6+owVN(x/9,y/9,1)*5+owVN(x/3,y/3,4)*1.4:bio=='forest'||bio=='pine'?2.3+owH(x,y,4)*.3:bio=='fields'?(id==ROCK?2.8:1.2+owH(x,y,4)*.3):2.6+Math.round((owVN(x/7,y/7,1)*.7+owVN(x/3,y/3,4)*.3)*5)*.55+(bio=='canyon'?owVN(x/30,y/30,5)*2.4:0)}
  else{const f=OWFL[bio];ct_[i]=f==2?(owH(x,y,9)<.06?11:2):f==15?(owVN(x/5,y/5,8)>.62?19:15):f==16?(owH(x,y,9)<.5?16:15):f}}
 const open=(x,y,c)=>{if(x<2||y<2||x>=n-2||y>=n-2)return;const i=at(x,y);if(g_[i]||c!==undefined||!ct_[i]){const f=OWFL[bioAt(x,y)];if(c!==undefined)ct_[i]=c;else if(!ct_[i]||ct_[i]<15&&ct_[i]!=2&&ct_[i]!=11)ct_[i]=f}g_[i]=0;WH[i]=0;G.CMASK[i]=0;G.RFH[i]=0;G.FH[i]=0};
 const wall=(x,y,id,h)=>{const i=at(x,y);g_[i]=id;WH[i]=h;G.CMASK[i]=0;G.RFH[i]=0;ct_[i]=0;G.FH[i]=0};
 const prop=(x,y,m,o)=>{const ck=((y/OWCS)|0)*OWNC+((x/OWCS)|0);let L=G.props.get(ck);if(!L)G.props.set(ck,L=[]);const p=Object.assign({x:(x|0)+.5,y:(y|0)+.5,m,yaw:0,h:m<1000?PROP_H[m]||.6:.6,pr:m<1000?PROP_R[m]||.35:.35},o||{});p.cell=((p.y|0)*n+(p.x|0));L.push(p);if(!p.nb)G.blk[p.cell]=1;return p};
 const wp=(x,y,m,o)=>prop(x,y,3000+m,o);
 /* the towns */
 for(const T of G.towns)owTownGen(G,T,{open,wall,tid,prop,wp,r,ri_,pk_,shuf});
 /* roads: the shortest links that join all the towns, and a few more */
 const edges=[],inT=new Set([0]);
 while(inT.size<G.towns.length){let best=null,bd=1e18;for(const a of inT)for(const b of G.towns){if(inT.has(b.id))continue;const A=G.towns[a],d=Math.hypot(A.x-b.x,A.y-b.y);if(d<bd){bd=d;best=[a,b.id]}}edges.push(best);inT.add(best[1])}
 for(let k=0,ex=ri_(2,7);k<ex;k++){const a=ri_(0,G.towns.length-1),b=ri_(0,G.towns.length-1);if(a!=b&&Math.hypot(G.towns[a].x-G.towns[b].x,G.towns[a].y-G.towns[b].y)<340&&!edges.some(e=>e[0]==a&&e[1]==b||e[0]==b&&e[1]==a))edges.push([a,b])}
 const inTown=(x,y)=>G.towns.some(T=>x>=T.x0-1&&x<=T.x1+1&&y>=T.y0-1&&y<=T.y1+1);
 /* 0.9.379: a road between towns is a proper wagon road - a smooth, gently curving band of packed dirt five wide with worn edges, telegraph poles along it;
    a trail to a place out in the wild is a narrow dirt path. Neither is cut through a church or a cave (G.keep) */
 const trail=(x0,y0,x1,y1,k,road)=>{let x=x0,y=y0,pc=0,pd=0;const kp=(X,Y)=>G.keep&&G.keep.has(at(X,Y));for(let s_=0;s_<6000;s_++){const cx=Math.round(x),cy=Math.round(y);
  if(road){for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const X=cx+dx,Y=cy+dy,d=Math.hypot(X+.5-x,Y+.5-y);if(d>2.9||inTown(X,Y)||kp(X,Y))continue;const i=at(X,Y),was=ct_[i];open(X,Y);if(d<1.75)ct_[i]=23;else if(was!=23&&was!=1)ct_[i]=24}}
  else{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(!inTown(cx+dx,cy+dy)&&!kp(cx+dx,cy+dy))open(cx+dx,cy+dy);if(!inTown(cx,cy)&&!kp(cx,cy)&&ct_[at(cx,cy)]!=23)open(cx,cy,1)}
  const dx=x1-x,dy=y1-y,d=Math.hypot(dx,dy);if(d<1)break;const w=road?owVN(x/34,y/34,k)*2-1:owVN(x/14,y/14,k)*2-1,sx=dx/d+(-dy/d)*w*(road?.45:.9),sy=dy/d+(dx/d)*w*(road?.45:.9),sl=Math.hypot(sx,sy)||1;
  pc++;if(road&&pc-pd>=17&&!inTown(cx,cy)&&d>8){pd=pc;const nx=-sy/sl,ny=sx/sl,px=Math.round(x+nx*3.6),py=Math.round(y+ny*3.6);if(!inTown(px,py)&&!kp(px,py)&&!G.g[at(px,py)]&&!G.blk[at(px,py)]&&ct_[at(px,py)]!=23)prop(px,py,6018,{yaw:Math.atan2(sy,sx),h:3,pr:.12})}
  x+=road?sx/sl:dx/d+(-dy/d)*w*.9;y+=road?sy/sl:dy/d+(dx/d)*w*.9;x=Math.max(4,Math.min(n-5,x));y=Math.max(4,Math.min(n-5,y))}};
 G.roads=[];for(const[a,b]of edges){const A=G.towns[a],B=G.towns[b];let best=null,bd=1e18;for(const p of A.ends)for(const q of B.ends){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<bd){bd=d;best=[p,q]}}trail(best[0][0],best[0][1],best[1][0],best[1][1],a*31+b*7+3,1);G.roads.push([a,b])}
 /* the ways down: how many rolled */
 const subs=['mine','crypt','cavern','ruin'],un=Object.fromEntries(subs.map(k=>{shuf(new Array(OLD_LEN.un[k]).fill(0));return[k,nshuf(OWUN[k].slice())]})),oun={mine:OLD_LEN.un.mine,crypt:OLD_LEN.un.crypt,cavern:OLD_LEN.un.cavern,ruin:OLD_LEN.un.ruin},NE=ri_(20,34);
 for(let t=0;t<6000&&G.ents.length<NE;t++){let cx=ri_(30,n-31),cy=ri_(30,n-31);if(!G.ents.length&&G.blight){cx=Math.max(30,Math.min(n-31,G.blight.x+ri_(-20,20)));cy=Math.max(30,Math.min(n-31,G.blight.y+ri_(-20,20)))}if(G.towns.some(T=>cx>T.x0-40&&cx<T.x1+40&&cy>T.y0-40&&cy<T.y1+40))continue;if(G.ents.some(e=>Math.hypot(e.cx-cx,e.cy-cy)<60))continue;
  const bio=bioAt(cx,cy),sub=G.ents.length==0&&G.blight?'ruin':bio=='grave'?'crypt':bio=='mount'||bio=='snow'?pk_(['mine','mine','cavern','ruin']):bio=='forest'||bio=='pine'?pk_(['ruin','crypt','cavern','mine']):pk_(subs);
  const cit=!G.ents.length&&!!G.blight,U={id:G.ents.length,sub:cit?'ruin':sub,nm:cit?'The Black Citadel':((oun[sub]-->0?0:pk_(OLD_N1)),un[sub].pop()||OWSUR[Math.floor(nr()*OWSUR.length)]+' '+OWUK[sub]),cx,cy,lvl:Math.min(14,lvlAt(cx,cy)+1),cit};U.levels=cit?3:U.lvl>=9?3:U.lvl>=4?2+(r()<.5?1:0):2;if(cit){U.lvl=14}
  const bld=sub=='crypt'||sub=='ruin'||!G.ents.length&&G.blight,rk=MESA[bio]||(bio=='snow'?SROCK:ROCK),id=sub=='crypt'?STONE:sub=='ruin'?RUIN:rk,top=bld?(sub=='crypt'?2.3:2.7):3.6;
  for(let y=cy-5;y<=cy-1;y++)for(let x=cx-5;x<=cx+5;x++)open(x,y);
  for(let y=cy;y<=cy+3;y++)for(let x=cx-2;x<=cx+2;x++)wall(x,y,id,bld?top:top+owH(x,y,44)*1.1);
  if(!bld)for(let y=cy;y<=cy+4;y++)for(const x of[cx-3,cx+3])wall(x,y,id,top+owH(x,y,45)*1.2);
  for(let y=cy;y<=cy+1;y++){const i=at(cx,y);g_[i]=0;WH[i]=0;G.CMASK[i]=1;G.RFH[i]=bld?top:2.25;ct_[i]=bld?14:13}
  U.x=cx+.5;U.y=cy+1.45;U.ax=cx+.5;U.ay=cy-1.6;U.aa=-Math.PI/2;G.lamps.push([cx+.5,cy-.6]);
  if(sub=='mine')wp(cx,cy,36,{nb:1,yaw:Math.PI,h:1.8,pr:.1});
  if(sub=='crypt')for(const sx of[-1,1])for(let rr_=0;rr_<2;rr_++)for(let k=0;k<2;k++){const x=cx+sx*(3+k*2),y=cy-5+rr_*2;wp(x,y,owH(x,y,31)<.6?29:30,{yaw:0,h:.6,pr:.25});wp(x,y+1,31,{nb:1,yaw:0,h:.15,pr:.3})}
  if(sub=='ruin')for(const sx of[-4,4])wp(cx+sx,cy-1,20,{yaw:0,h:.7,pr:.42});
  let best=null;for(let rad=6;rad<220&&!best;rad+=3)for(let k=0;k<rad*4&&!best;k++){const a=k/(rad*4)*6.2832,x=Math.round(cx+Math.cos(a)*rad),y=Math.round(cy-3+Math.sin(a)*rad);if(x<3||y<3||x>=n-3||y>=n-3)continue;if((ct_[at(x,y)]==1||ct_[at(x,y)]==23)&&!g_[at(x,y)])best=[x,y]}
  if(best)trail(cx,cy-3,best[0],best[1],77+G.ents.length);G.ents.push(U)}
 /* 0.9.377: the six zones and their lords' lairs, churches, caves and outlaw camps (owzones.js) */
 if(typeof owGenX=='function')owGenX(G,{open,wall,tid,prop,wp,trail,r,ri_,pk_,shuf,bioAt,rgAt,inTown,at,MESA,ROCK,SROCK,STONE,FENCE,lvlAt});
 /* fields: fenced paddocks with a gap to walk through */
 for(let k=0;k<900;k++){const x0=ri_(10,n-30),y0=ri_(10,n-30);if(bioAt(x0,y0)!='fields'||r()<.5)continue;const w=ri_(7,16),h=ri_(6,13);if(inTown(x0,y0)||inTown(x0+w,y0+h))continue;let ok=1;for(let y=y0;y<=y0+h&&ok;y++)for(let x=x0;x<=x0+w;x++){const i=at(x,y);if(g_[i]||ct_[i]==1||ct_[i]==23||ct_[i]==24||G.CMASK[i])ok=0}if(!ok)continue;
  const gx=x0+ri_(1,w-2),gy=y0+h;for(let x=x0;x<=x0+w;x++)for(const y of[y0,y0+h]){if(y==gy&&Math.abs(x-gx)<=1)continue;wall(x,y,FENCE,.62)}for(let y=y0+1;y<y0+h;y++)for(const x of[x0,x0+w])wall(x,y,FENCE,.62);
  for(let t=0;t<4;t++){const x=x0+ri_(1,w-1),y=y0+ri_(1,h-1);if(!G.blk[at(x,y)])prop(x,y,25,{yaw:r()*6.28})}}
 /* nothing cut off: every open cell has to be reachable from the start town */
 {const s=new Uint8Array(NN),q=new Int32Array(NN);let h=0,t=0;const T0=G.towns[0],s0=at(T0.ends[0][0],T0.ends[0][1]);s[s0]=1;q[t++]=s0;
  while(h<t){const i=q[h++],x=i%n;if(x>0&&!s[i-1]&&!g_[i-1]){s[i-1]=1;q[t++]=i-1}if(x<n-1&&!s[i+1]&&!g_[i+1]){s[i+1]=1;q[t++]=i+1}if(i>=n&&!s[i-n]&&!g_[i-n]){s[i-n]=1;q[t++]=i-n}if(i<NN-n&&!s[i+n]&&!g_[i+n]){s[i+n]=1;q[t++]=i+n}}
  for(let i=0;i<NN;i++)if(!g_[i]&&!s[i]){const x=i%n,y=(i/n)|0,bio=bioAt(x,y);g_[i]=WID(bio);WH[i]=bio=='mount'||bio=='snow'?4:2.4;ct_[i]=0;G.CMASK[i]=0;G.blk[i]=0}}
 /* the wild's props, monsters and chests, chunk by chunk */
 const near=(x,y)=>G.towns.some(T=>x>T.x0-14&&x<T.x1+14&&y>T.y0-14&&y<T.y1+14),nearE=(x,y)=>G.ents.some(e=>Math.abs(e.cx-x)<8&&Math.abs(e.cy-y)<8)||(G.nogo||[]).some(o=>Math.abs(o[0]-x)<o[2]&&Math.abs(o[1]-y)<o[2]);
 const DEN={canyon:.04,mesa:.035,flats:.028,bone:.03,grave:.03,forest:.045,pine:.045,fields:.018,mount:.03,snow:.035,savanna:.03,swamp:.05,blight:.045};
 for(let cy=0;cy<OWNC;cy++)for(let cx=0;cx<OWNC;cx++){const ck=cy*OWNC+cx,X0=cx*OWCS,Y0=cy*OWCS,nr=near(X0+16,Y0+16);
  const free=(x,y)=>{const i=at(x,y);return !g_[i]&&!G.blk[i]&&ct_[i]!=1&&ct_[i]!=23&&ct_[i]!=24&&!G.CMASK[i]&&!(nr&&near(x,y))&&!nearE(x,y)};let openN=0;
  for(let y=Y0;y<Y0+OWCS;y++)for(let x=X0;x<X0+OWCS;x++){if(x<3||y<3||x>=n-3||y>=n-3)continue;const i=at(x,y);if(!g_[i])openN++;if(!free(x,y))continue;const bio=bioAt(x,y),t=owH(x,y,58),v=owH(x,y,57);
   /* the edge of the woods is real trees */
   if(bio=='forest'||bio=='pine'||bio=='swamp'){let edge=0;for(const d of[-1,1,-n,n])if(g_[i+d]==WOODS||g_[i+d]==PINES||g_[i+d]==BOG)edge=1;if(edge&&v<.3){prop(x,y,bio=='pine'?(t<.8?21:27):bio=='swamp'?(t<.6?27:t<.85?20:24):(t<.6?20:t<.85?21:24),{yaw:owH(x,y,59)*6.28,x:x+.35+owH(x,y,60)*.3,y:y+.35+owH(x,y,61)*.3});continue}}
   if(v>=DEN[bio])continue;
   if(bio=='savanna'||bio=='swamp'||bio=='blight'){const m=bio=='savanna'?(t<.25?29:t<.55?35:t<.75?30:20):bio=='swamp'?(t<.35?27:t<.55?24:t<.75?35:20):(t<.3?27:t<.5?22:t<.65?34:t<.8?3029:3030);prop(x,y,m,m>=3000?{yaw:owH(x,y,59)*6.28,h:.6,pr:.25}:{yaw:owH(x,y,59)*6.28});if(bio=='blight'&&t>.9)G.blamps.push([x+.5,y+.5]);continue}
   if(OWSTY[bio]=='d'){const m=bio=='bone'?(t<.35?20:t<.6?19:6):bio=='grave'?(t<.25?30:t<.5?6:20):(t<.55?6:t<.85?20:t<.93?7:19);
    if(m==19){let ok=0;for(const[dx,dy,yw]of[[0,-1,0],[0,1,Math.PI],[-1,0,Math.PI/2],[1,0,-Math.PI/2]])if(g_[at(x+dx,y+dy)]){wp(x,y,19,{yaw:yw,h:.9,pr:.3});ok=1;break}if(!ok)wp(x,y,20,{yaw:owH(x,y,59)*6.28,h:.7,pr:.42});continue}
    wp(x,y,m,{yaw:owH(x,y,59)*6.28,h:m==6?1.6:m==20?.7:m==7?.55:.6,pr:m==6?.3:m==20?.42:.35});continue}
   const m=bio=='forest'?(t<.45?20:t<.65?21:t<.8?24:22):bio=='pine'?(t<.6?21:t<.75?27:t<.88?22:24):bio=='fields'?(t<.35?25:t<.65?20:t<.85?22:24):bio=='mount'?(t<.45?22:t<.8?21:24):(t<.45?26:t<.65?31:t<.85?32:33);
   prop(x,y,m,{yaw:owH(x,y,59)*6.28})}
  if(nr||near(X0,Y0)||near(X0+31,Y0+31)||near(X0+31,Y0)||near(X0,Y0+31)||openN<60)continue;
  const bl=bioAt(X0+16,Y0+16)=='blight',lv=lvlAt(X0+16,Y0+16),cnt=Math.min(bl?7:5,Math.floor(openN/230*(1+lv*.05))+(owH(cx,cy,61)<.5?1:0)+(bl?2:0)),L=[],dsr=OWSTY[bioAt(X0+16,Y0+16)]=='d';
  for(let k=0,t=0;k<cnt&&t<60;t++){const x=X0+2+Math.floor(owH(cx*7+t,cy,62)*(OWCS-4)),y=Y0+2+Math.floor(owH(cx,cy*7+t,63)*(OWCS-4));if(!free(x,y))continue;L.push({x:x+.5,y:y+.5,o:owH(x,y,64)<(dsr?.3:bl?.1:.18)?1:0,bl:bl?1:0});k++}
  if(L.length)G.spawn.set(ck,L);
  if(owH(cx,cy,65)<(bl?.4:.13)){for(let t=0;t<40;t++){const x=X0+2+Math.floor(owH(cx+t,cy,66)*(OWCS-4)),y=Y0+2+Math.floor(owH(cx,cy+t,67)*(OWCS-4));const i=at(x,y);if(!free(x,y))continue;let wl=0;for(const d of[-1,1,-n,n])if(g_[i+d])wl=1;if(!wl)continue;G.chests.set(ck,{x:x+.5,y:y+.5,i,bl:bl?1:0});G.blk[i]=1;break}}}
 if(typeof owGenX3=='function')owGenX3(G,{open,wall,tid,prop,wp,trail,bioAt,inTown,at,FENCE,STONE,RUIN,lvlAt});
 if(typeof owGenX2=='function')owGenX2(G);
 /* the lie of the land (0.9.377): smooth rolling hills like the battle royale's - a height at every cell corner, the ground sloped between them; how tall
    the hills get follows the land (mountains and snow the most, the swamp hardly at all), blended so a border is never a cliff; flat in and around towns and the ways down */
 {const kH=ri_(1,9999),AMP={canyon:1.6,mesa:1.8,flats:1,bone:1.4,grave:1.1,forest:2.2,pine:2.8,fields:1.7,mount:4.6,snow:4,savanna:1.3,swamp:.35,blight:2.8};
  const flat=(x,y)=>{let m=1;for(const T of G.towns){const dx=Math.max(T.x0-x,0,x-T.x1),dy=Math.max(T.y0-y,0,y-T.y1),d=Math.hypot(dx,dy);m=Math.min(m,Math.max(0,Math.min(1,(d-8)/34)))}for(const U of G.ents){const d=Math.hypot(U.cx-x,U.cy-y);m=Math.min(m,Math.max(0,Math.min(1,(d-10)/22)))}for(const o of G.flats||[]){const d=Math.hypot(o[0]-x,o[1]-y);m=Math.min(m,Math.max(0,Math.min(1,(d-o[2])/14)))}return m};
  const R16=n>>4,K=R16+1,FM=new Float32Array(K*K),AM=new Float32Array(K*K);
  for(let y=0;y<=R16;y++)for(let x=0;x<=R16;x++){FM[y*K+x]=flat(x*16,y*16);let a=0,c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x*16+dx*10,Y=y*16+dy*10;if(X<0||Y<0||X>=n||Y>=n)continue;a+=AMP[bioAt(X,Y)];c++}AM[y*K+x]=c?a/c:1}
  const bl=(A,x,y)=>{const fx=x/16,fy=y/16,x0=Math.min(R16-1,fx|0),y0=Math.min(R16-1,fy|0),a=A[y0*K+x0],b=A[y0*K+x0+1],c=A[(y0+1)*K+x0],d=A[(y0+1)*K+x0+1];
   let tx=fx-x0,ty=fy-y0;tx*=tx*(3-2*tx);ty*=ty*(3-2*ty);return(a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty};
  const vk=n+1,VH=new Float32Array(vk*vk);G.VH=VH;
  for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const m=bl(FM,x,y);if(m<=0)continue;const v=owVN(x/58,y/58,kH)*.72+owVN(x/21,y/21,kH+1)*.22+owVN(x/7,y/7,kH+2)*.06;VH[y*vk+x]=Math.round(Math.max(0,v-.18)*1.25*bl(AM,x,y)*m*100)/100}
  /* a building's floor and the ground at its doors stay level: every corner of a roofed cell and its neighbours is pulled to the lowest of them */
  for(let i=0;i<NN;i++){if(!G.CMASK[i])continue;const x=i%n,y=(i/n)|0;let lo=99;for(let p_=0;p_<2;p_++)for(let dy=-1;dy<=2;dy++)for(let dx=-1;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<=n&&Y<=n){if(p_)VH[Y*vk+X]=lo;else lo=Math.min(lo,VH[Y*vk+X])}}}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,o=y*vk+x,a=VH[o],b=VH[o+1],c=VH[o+vk],d=VH[o+vk+1];if(g_[i])WH[i]+=Math.max(a,b,c,d);else G.FH[i]+=(a+b+c+d)/4}}
 if(typeof owGenX4=='function')owGenX4(G);
 /* the picture of the world (minimap and map) */
 const WC={blight:[40,24,28],bog:[44,58,36],mesa:[150,90,66],stone:[92,88,84],ruin:[150,128,92],fence:[150,120,84],woods:[38,78,46],pines:[28,62,44],rock:[110,108,112],srock:[200,206,218],hedge:[70,110,56]},FC={1:[176,146,100],2:[216,186,132],3:[138,100,64],11:[204,176,124],13:[96,72,56],14:[110,106,100],15:[118,168,86],16:[92,138,70],17:[150,146,140],18:[236,240,246],19:[140,180,96],20:[196,180,104],21:[84,92,58],22:[70,58,56],23:[168,138,96],24:[138,132,86]};
 const wcol=G.td.map(d=>WC[d.k]||[124,96,70]),img=new Uint8ClampedArray(NN*4);
 for(let i=0;i<NN;i++){let c;if(g_[i]){c=wcol[g_[i]-1];if(G.td[g_[i]-1].k=='mesa'||G.td[g_[i]-1].k=='rock'){const h=WH[i];c=[c[0]+h*6,c[1]+h*4,c[2]+h*3]}}else if(G.CMASK[i])c=[122,90,58];else{c=FC[ct_[i]]||[200,170,120];const x=i%n,y=(i/n)|0,o=y*(n+1)+x,V=G.VH,h=G.FH[i],sl=(V[o]+V[o+n+1]-V[o+1]-V[o+n+2])*1.6+(V[o]+V[o+1]-V[o+n+1]-V[o+n+2])*.8,k=1+h*.05+sl;c=[c[0]*k,c[1]*k,c[2]*k]}const o=i*4;img[o]=c[0];img[o+1]=c[1];img[o+2]=c[2];img[o+3]=255}
 G.img=img;if(typeof owWaterImg=='function')owWaterImg(G);return G}
/* one settlement: its streets (one, two crossing, or a city's grid) with buildings along both sides of each; the layout, which buildings, their size, storeys,
   walls (planks, brick, stone, adobe, logs, whitewash), colours, signs and porches are all rolled */
const OWBN2={saloon:['SALOON','LUCKY STAR','RED DOG'],hotel:['HOTEL','GRAND HOTEL','TRAIL INN'],store:['GENERAL STORE','MERCANTILE','TRADING POST'],sheriff:['SHERIFF','JAIL','MARSHAL'],smith:['GUNSMITH','GUNS & AMMO','ARMS'],
 bank:['BANK','SAVINGS & LOAN'],under:['UNDERTAKER','FUNERALS'],livery:['LIVERY','STABLES'],assay:['ASSAY OFFICE','ASSAYER'],chapel:['CHAPEL','CHURCH'],post:['POST OFFICE','TELEGRAPH'],doctor:['DOCTOR','APOTHECARY'],barber:['BARBER','BATHS'],
 armor:['ARMORY','OUTFITTER','LEATHERWORKS'],food:['DINER','CAFE','CHOP HOUSE','EATERY','BAKERY'],furn:['FURNITURE','CABINETMAKER'],house:['FOR SALE']};
Object.assign(OWBT,{food:{nm:'DINER',w:8,sc:[180,80,60],tc:[240,230,200],wp:'stripe',fl:4,dr:[4]},armor:{nm:'ARMORY',w:8,sc:[120,90,70],tc:[220,200,160],wp:'plank',fl:8,dr:[4]},furn:{nm:'FURNITURE',w:9,sc:[150,110,80],tc:[236,226,206],wp:'stripe',fl:8,dr:[4]},house:{nm:'',w:7,sc:[180,160,130],tc:[110,70,50],wp:'damask',fl:5,dr:[3]}});
const OWMATS={d:['adobe','adobe','plank','white','brick'],w:['log','log','plank','white','brick'],c:['stone','log','stone','plank'],city:['brick','brick','stone','plank','white']};
const OWMC={plank:[[150,108,70],[120,84,56],[176,140,96],[96,92,104]],white:[[232,226,212],[214,220,226],[236,222,196]],brick:[[150,70,52],[128,60,46],[170,96,70]],stone:[[140,136,128],[118,112,106],[160,150,132]],adobe:[[212,170,120],[196,150,104],[222,190,146]],log:[[132,90,56],[110,74,46],[150,108,70]]};
const OWTC=[[236,226,196],[110,62,40],[60,90,120],[150,40,40],[214,170,82],[40,60,50]];
function owTownGen(G,T,F){const n=G.n,{open,ri_,pk_,shuf,r,wp}=F,city=T.city,sty=OWSTY[T.bio]||'d';
 /* the street plan: a list of street pieces {ax, c (the middle line), a0..a1 (its length), sides (which sides get buildings), j0/j1 (an end that joins another street)} */
 const lay=city?pk_(['grid','grid','gridplaza']):pk_(['line','tee','cross','branch','branch','plaza','plaza','loop','jog']);T.lay=lay;let S=[];const X=T.x,Y=T.y,both=ax=>ax=='x'?['n','s']:['w','e'];
 const st=(ax,c,a0,a1,o)=>{const s=Object.assign({ax,c,a0,a1,sides:both(ax)},o||{});S.push(s);return s};let PZ=null;
 if(lay=='line'){const L=ri_(40,64),hz=r()<.5;st(hz?'x':'y',hz?Y:X,(hz?X:Y)-(L>>1),(hz?X:Y)+(L>>1))}
 else if(lay=='cross'){const L1=ri_(40,58),L2=ri_(34,52),o1=ri_(-10,10),o2=ri_(-10,10);st('x',Y+o2,X-(L1>>1),X+(L1>>1));st('y',X+o1,Y-(L2>>1),Y+(L2>>1))}
 else if(lay=='tee'){const L=ri_(44,60),hz=r()<.5,at=ri_(-12,12),up=r()<.5,L2=ri_(22,34);if(hz){st('x',Y,X-(L>>1),X+(L>>1));st('y',X+at,up?Y-3-L2:Y+3,up?Y-3:Y+3+L2,{[up?'j1':'j0']:1})}else{st('y',X,Y-(L>>1),Y+(L>>1));st('x',Y+at,up?X-3-L2:X+3,up?X-3:X+3+L2,{[up?'j1':'j0']:1})}}
 else if(lay=='branch'){const L=ri_(48,70),hz=r()<.5,nb=ri_(2,3),used=[];const M=hz?st('x',Y,X-(L>>1),X+(L>>1)):st('y',X,Y-(L>>1),Y+(L>>1));
  for(let k=0;k<nb;k++){let at=0;for(let t=0;t<20;t++){at=ri_(-(L>>1)+6,(L>>1)-6);if(used.every(u=>Math.abs(u-at)>16))break}used.push(at);const up=r()<.5,L2=ri_(18,32);
   if(hz)st('y',X+at,up?Y-3-L2:Y+3,up?Y-3:Y+3+L2,{[up?'j1':'j0']:1});else st('x',Y+at,up?X-3-L2:X+3,up?X-3:X+3+L2,{[up?'j1':'j0']:1})}}
 else if(lay=='jog'){const L=ri_(26,34),o=ri_(9,12)*(r()<.5?-1:1);st('x',Y,X-L,X,{j1:1});st('x',Y+o,X,X+L,{j0:1});st('y',X,Math.min(Y,Y+o)-3,Math.max(Y,Y+o)+3,{sides:[],j0:1,j1:1})}
 else if(lay=='loop'){const W=ri_(40,52),H=ri_(32,38),x0=X-(W>>1),y0=Y-(H>>1),x1=x0+W,y1=y0+H;st('x',y0,x0-3,x1+3);st('x',y1,x0-3,x1+3);st('y',x0,y0+3,y1-3,{j0:1,j1:1});st('y',x1,y0+3,y1-3,{j0:1,j1:1})}
 else if(lay=='plaza'||lay=='gridplaza'){const s2=ri_(9,12);PZ={x0:X-s2,y0:Y-s2,x1:X+s2,y1:Y+s2};
  st('x',PZ.y0+3,PZ.x0,PZ.x1,{sides:['n'],j0:1,j1:1,pz:1});st('x',PZ.y1-2,PZ.x0,PZ.x1,{sides:['s'],j0:1,j1:1,pz:1});st('y',PZ.x0+3,PZ.y0,PZ.y1,{sides:['w'],j0:1,j1:1,pz:1});st('y',PZ.x1-2,PZ.y0,PZ.y1,{sides:['e'],j0:1,j1:1,pz:1});
  const dirs=shuf(['n','s','w','e']).slice(0,lay=='gridplaza'?4:ri_(2,4));for(const d of dirs){const L=ri_(20,34);if(d=='n')st('y',X,PZ.y0-L,PZ.y0,{j1:1});if(d=='s')st('y',X,PZ.y1,PZ.y1+L,{j0:1});if(d=='w')st('x',Y,PZ.x0-L,PZ.x0,{j1:1});if(d=='e')st('x',Y,PZ.x1,PZ.x1+L,{j0:1})}}
 if(lay=='grid'||lay=='gridplaza'){const L=ri_(76,96),gap=ri_(32,38),off=lay=='gridplaza'?22:0;for(const sy of[Y-(gap>>1)-off,Y+(gap>>1)+off])st('x',sy,X-(L>>1),X+(L>>1));for(const sx of[X-(L>>2),X+(L>>2)])st('y',sx,Y-(gap>>1)-off-18,Y+(gap>>1)+off+18)}
 /* outlying cabins along a lane leaving town */
 const lanes=city?0:ri_(0,2);
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const s of S){const A=[s.a0-7,s.a1+7],B=[s.c-3-15,s.c+2+15];if(s.ax=='x'){x0=Math.min(x0,A[0]);x1=Math.max(x1,A[1]);y0=Math.min(y0,B[0]);y1=Math.max(y1,B[1])}else{y0=Math.min(y0,A[0]);y1=Math.max(y1,A[1]);x0=Math.min(x0,B[0]);x1=Math.max(x1,B[1])}}
 Object.assign(T,{x0,y0,x1,y1,ends:[],b:[],npc:[],folk:[],sty,houses:[],pz:PZ});
 for(let y=y0-4;y<=y1+4;y++)for(let x=x0-4;x<=x1+4;x++)open(x,y);
 const occ=new Set(),key=(x,y)=>y*n+x;
 if(PZ){for(let y=PZ.y0;y<=PZ.y1;y++)for(let x=PZ.x0;x<=PZ.x1;x++){open(x,y,city?14:1);occ.add(key(x,y))}
  /* the square's middle: a statue on a plinth, lamps at the corners, a trough */wp(X,Y,20,{h:.7,pr:.42});const pm=OWG.props;for(const[dx,dy]of[[-4,-4],[4,-4],[-4,4],[4,4]]){wp(X+dx,Y+dy,23,{h:2.2,pr:.15});G.lamps.push([X+dx+.5,Y+dy+.5])}F.prop(X,Y+2,34,{yaw:0})}
 for(const s of S){if(s.pz)continue;for(let a=s.a0-(s.j0?0:6);a<=s.a1+(s.j1?0:6);a++)for(let b=s.c-3;b<=s.c+2;b++){const x=s.ax=='x'?a:b,y=s.ax=='x'?b:a;open(x,y,city&&r()<.0?14:1);occ.add(key(x,y))}
  if(!s.j0)T.ends.push(s.ax=='x'?[s.a0-8,s.c]:[s.c,s.a0-8]);if(!s.j1)T.ends.push(s.ax=='x'?[s.a1+8,s.c]:[s.c,s.a1+8])}
 if(!T.ends.length)T.ends.push([X,y0-2],[X,y1+2]);
 /* which buildings: the store, the hotel, the sheriff always; shops, a place to eat and houses often; the rest from the bag */
 const opt=k=>city||r()<({smith:.75,armor:.6,furn:.35,house:.8,food:.75}[k]||0);
 const extra=shuf(['saloon','assay','chapel','livery','post','under','barber','doctor','bank']);
 let need=['store','hotel','sheriff'];for(const k of['food','smith','armor','furn'])if(opt(k))need.push(k);const nh=city?ri_(2,4):opt('house')?ri_(1,2):0;for(let k=0;k<nh;k++)need.push('house');need=shuf(need.slice(3)).length?need.slice(0,3).concat(shuf(need.slice(3))):need;need=need.concat(extra);
 if(city)need=need.concat(shuf(['saloon','store','post','house','bank','food','doctor','chapel','assay','house','food']));
 let ni=0;const mats=city?OWMATS.city:OWMATS[sty];
 const place=(s,sd,kOver)=>{let u=s.a0+1;for(let guard=0;guard<80&&u<s.a1-4;guard++){if(!kOver&&ni>=need.length&&!city)break;const k=kOver||need[ni%need.length],t=OWBT[k];
   const w=Math.max(k=='house'?5:6,t.w+ri_(-1,2)),D=k=='house'?ri_(6,8):ri_(6,10);if(u+w-1>s.a1-1)break;
   const st_=k=='house'?pk_([1,1,2]):city?pk_([1,2,2,3]):pk_([1,1,1,2]),mat=k=='house'&&sty=='w'?'log':pk_(mats),mc=pk_(OWMC[mat].map((_,i)=>i)),tc=ri_(0,OWTC.length-1),nv=ri_(0,OWBN2[k].length-1);
   const b={k,t,u0:u,u1:u+w-1,sd,s,D,st:st_,mat,mc,tc,nv,porch:r()<.7};if(!owBldFits(b,occ,n)){u++;continue}if(!kOver)ni++;owBldGen(G,T,b,F,occ);u+=w+ri_(1,4)+(r()<.18?ri_(3,8):0);if(kOver)break}};
 /* the square first, then the streets (in a shuffled order so the important buildings are not always on the same one) */
 for(const s of S.filter(s=>s.pz))for(const sd of s.sides)place(s,sd);
 for(const s of shuf(S.filter(s=>!s.pz)))for(const sd of shuf(s.sides.slice()))place(s,sd);
 /* lanes out of town with a cabin or two */
 for(let k=0;k<lanes&&T.ends.length;k++){const e=pk_(T.ends),s0=S.find(s=>s.ax=='x'?Math.abs(s.c-e[1])<1:Math.abs(s.c-e[0])<1);if(!s0)continue;const out=s0.ax=='x'?(e[0]<s0.a0?-1:1):(e[1]<s0.a0?-1:1);
  const L=ri_(16,24),a0=out<0?s0.a0-6-L:s0.a1+6,a1=out<0?s0.a0-6:s0.a1+6+L,lane={ax:s0.ax,c:s0.c,a0,a1,sides:both(s0.ax)};for(let a=a0;a<=a1;a++)for(let b=s0.c-2;b<=s0.c+1;b++){const x=s0.ax=='x'?a:b,y=s0.ax=='x'?b:a;open(x,y,1);occ.add(key(x,y))}
  T.ends=T.ends.filter(q=>q!==e);T.ends.push(s0.ax=='x'?[out<0?a0-2:a1+2,s0.c]:[s0.c,out<0?a0-2:a1+2]);
  for(const sd of lane.sides)if(r()<.75)place(lane,sd,r()<.7?'house':'livery');
  if(s0.ax=='x'){T.x0=Math.min(T.x0,a0-2);T.x1=Math.max(T.x1,a1+2)}else{T.y0=Math.min(T.y0,a0-2);T.y1=Math.max(T.y1,a1+2)}}
 /* job givers: one per role whose building is in town */
 const roles=city?['marshal','curator','prospector','preacher','postmaster']:shuf(['sheriff','prospector','preacher','rancher','postmaster']);if(!city)roles.sort((a,b)=>(a=='sheriff'?-1:0)-(b=='sheriff'?-1:0));let nr=0,cap=city?5:ri_(2,4);
 for(const role of roles){if(nr>=cap)break;const bk=OWRB[role];const b=T.b.find(b=>b.k==bk)||(role=='prospector'||role=='rancher'?T.b.find(b=>b.k=='store'):null);if(!b)continue;const sp=b.spot.find(s=>!s.used);if(!sp)continue;sp.used=1;
  T.npc.push({role,nm:OWROLE[role]+' '+pk_(role=='sheriff'||role=='marshal'||role=='postmaster'?OWLAST:OWFIRST),x:sp.x,y:sp.y,fa:sp.fa});nr++}
 const fn=city?ri_(14,20):ri_(6,12);for(let k=0;k<fn*4&&T.folk.length<fn&&T.b.length;k++){const b=pk_(T.b),sp=b.spot.find(s=>!s.used);if(!sp)continue;sp.used=1;const out=k%3==0;T.folk.push({x:sp.x+(out?Math.cos(sp.fa)*1.4:0),y:sp.y+(out?Math.sin(sp.fa)*1.4:0),fa:out?r()*6.28:sp.fa})}}
/* a building's cells in the world: u along its street, v away from it (-1 the boardwalk, 0 the front wall, 1..D-1 inside, D the back wall) */
function owBXY(b,u,v){const s=b.s;if(b.sd=='n')return[u,s.c-5-v];if(b.sd=='s')return[u,s.c+4+v];if(b.sd=='w')return[s.c-5-v,u];return[s.c+4+v,u]}
function owBldFits(b,occ,n){for(let u=b.u0-1;u<=b.u1+1;u++)for(let v=-1;v<=b.D;v++){const[x,y]=owBXY(b,u,v);if(x<4||y<4||x>=n-4||y>=n-4)return false;if(v>=0&&occ.has(y*n+x))return false;if(v==-1&&u>=b.u0&&u<=b.u1&&occ.has(y*n+x))return false}return true}
function owFrontD(b,i,dr,nm){return{k:'front2',bk:b.k,mat:b.mat,mc:b.mc,tc:b.tc,i,w:b.u1-b.u0+1,dr,nm:nm!==undefined?nm:b.nm,wp:b.t.wp}}
function owBldGen(G,T,b,F,occ){const n=G.n,{open,wall,tid,prop,wp}=F,at=(x,y)=>y*n+x,t=b.t,D=b.D,nm=OWBN2[b.k][b.nv];
 const XY=(u,v)=>owBXY(b,u,v),out=b.sd=='n'?[0,1]:b.sd=='s'?[0,-1]:b.sd=='w'?[1,0]:[-1,0],yawS=b.sd=='n'?0:b.sd=='s'?Math.PI:b.sd=='w'?Math.PI/2:-Math.PI/2,fa=Math.atan2(out[1],out[0]);
 const w=b.u1-b.u0+1,ixOf=u=>b.sd=='n'||b.sd=='e'?u-b.u0:b.u1-u,mid_=b.u0+(w>>1),dr=b.k=='saloon'&&w>=8?[mid_-1,mid_]:[mid_],fh=b.st==1?2:b.st==2?3:4,sh=fh-.15;
 Object.assign(b,{spot:[],out,fa,nm,doors:[],fh,id:T.b.length,town:T.id});T.b.push(b);for(let u=b.u0;u<=b.u1;u++)for(let v=-1;v<=D;v++){const[x,y]=XY(u,v);occ.add(at(x,y))}
 const SIDE=tid({k:'side2',mat:b.mat,mc:b.mc,tc:b.tc,wp:t.wp});
 for(let u=b.u0;u<=b.u1;u++){const[x,y]=XY(u,-1);open(x,y,3);G.FH[at(x,y)]=.08}
 b.cells=[];for(let u=b.u0;u<=b.u1;u++)for(let v=0;v<=D;v++){const[x,y]=XY(u,v),edge=u==b.u0||u==b.u1||v==0||v==D;
  if(!edge){open(x,y,t.fl);G.CMASK[at(x,y)]=1;G.RFH[at(x,y)]=1.85;b.cells.push([u,v]);continue}
  if(v==0)wall(x,y,tid(owFrontD(b,ixOf(u),dr.includes(u+1)||dr.includes(u-1)?1:0)),fh);else wall(x,y,SIDE,sh)}
 for(const u of dr){const[x,y]=XY(u,0),i=at(x,y);open(x,y,t.fl);G.CMASK[i]=1;G.RFH[i]=fh;G.doors.push({i,ds:b.sd=='n'?3:b.sd=='s'?2:b.sd=='w'?1:0,id:tid(owFrontD(b,ixOf(u),0)),fh});b.doors.push([x+.5,y+.5])}
 if(b.porch&&b.k!='livery')for(let u=b.u0;u<=b.u1;u++){const[x,y]=XY(u,-1);wp(x,y,9,{nb:1,yaw:yawS,h:1.05,pr:.5})}
 for(let u=b.u0+1;u<=b.u1-1;u++){if(dr.some(d=>Math.abs(d-u)<=1))continue;const[x,y]=XY(u,-1);b.spot.push({x:x+.5,y:y+.5,fa})}
 {const h=owH(b.u0,b.s.c,71);const[x,y]=XY(b.u0+1,-2);if(h<.35)wp(x,y,(b.u0&1)?4:5,{yaw:yawS+Math.PI/2,h:.6,pr:.35});else if(h>.75){const[lx,ly]=XY(b.u1,-2);wp(lx,ly,23,{yaw:0,h:2.2,pr:.15});G.lamps.push([lx+.5,ly+.5])}}
 const ix0=b.u0+1,ix1=b.u1-1,bk=D-1,mid=D>>1,put=(u,v,m,o)=>{if(u<ix0||u>ix1||v<2||v>bk)return;const[x,y]=XY(u,v);wp(x,y,m,Object.assign({yaw:yawS},o||{}))},C=(u,v)=>{const[x,y]=XY(u,v);return{x:x+.5,y:y+.5}};
 b.C=C;b.XY=XY;b.yawS=yawS;
 if(b.k=='store'||b.k=='assay'||b.k=='smith'||b.k=='post'||b.k=='armor'||b.k=='furn'){for(let u=ix0+2;u<=ix1;u++)put(u,3,b.k=='post'?21:12,{h:.45,pr:.5});for(let u=ix0;u<=ix1;u++)put(u,bk,b.k=='smith'||b.k=='armor'?11:b.k=='furn'?(u&1?16:0):22,{h:1.2,pr:.4});b.keep=Object.assign(C(ix0+3,4),{fa})}
 if(b.k=='food'){for(let u=ix0+2;u<=ix1;u++)put(u,bk-1,2,{yaw:yawS-Math.PI/2,h:.48,pr:.5});for(let u=ix0;u<=ix1-2;u+=3){put(u,3,0,{h:.32,pr:.32});put(u+1,3,1,{yaw:yawS+Math.PI/2,h:.5,pr:.2})}put(ix1,bk,17,{h:1.1,pr:.3});b.keep=Object.assign(C(ix0+3,bk),{fa})}
 if(b.k=='saloon'){for(let k=0;k<3;k++)put(ix1-1,bk-k,2,{yaw:yawS-Math.PI/2,h:.48,pr:.5});put(ix0+2,mid,0,{h:.32,pr:.32});put(ix0+1,mid,1,{yaw:yawS+Math.PI/2,h:.5,pr:.2});put(ix0+4,mid+1,0,{h:.32,pr:.32});put(ix0,bk,3,{h:.7,pr:.45});b.keep=Object.assign(C(ix1,bk-1),{fa:fa+Math.PI})}
 if(b.k=='hotel'){put(ix1-1,mid,21,{h:.5,pr:.5});for(let u=ix0;u<=ix1;u+=3)put(u,bk,16,{h:.4,pr:.5});b.keep=Object.assign(C(ix1-1,mid+1),{fa})}
 if(b.k=='sheriff'){for(let u=ix0;u<=ix1;u++)if(u!=ix0+1)put(u,Math.max(3,bk-1),18,{h:1.5,pr:.5});put(ix1,2,0,{h:.32,pr:.32})}
 if(b.k=='under')for(let u=ix0;u<=ix1;u+=2)put(u,bk,8,{h:.95,pr:.25});
 if(b.k=='chapel')for(let v=bk;v>=3;v-=2)for(let u=ix0;u<=ix1;u++)if(u!=((ix0+ix1)>>1))put(u,v,1,{h:.5,pr:.2});
 if(b.k=='livery')for(const[u,v]of[[ix0,bk],[ix0+1,bk],[ix1,mid],[ix1,bk]])put(u,v,7,{h:.55,pr:.4});
 if(b.k=='bank'){put(ix0+1,mid,21,{h:.5,pr:.5});put(ix1-1,mid,21,{h:.5,pr:.5})}
 if(b.k=='doctor'){put(ix0,bk,16,{h:.4,pr:.5});put(ix1,bk,16,{h:.4,pr:.5})}
 if(b.k=='barber'){put(ix0+1,mid,1,{h:.5,pr:.2});put(ix0+3,mid,1,{h:.5,pr:.2})}
 if(b.k=='house'){b.price=0;b.hid=T.houses.length;T.houses.push(b.id);b.bed=C(ix0,bk);b.bedYaw=yawS;b.trunk=C(ix1,bk)}}
function owRg(x,y){return OWG.regs[OWG.rgAt(x|0,y|0)]}
function owTownAt(x,y){for(const T of OWG.towns)if(x>=T.x0&&x<=T.x1&&y>=T.y0&&y<=T.y1)return T;return null}
function owLvl(x,y){return OWG.lvlAt(x|0,y|0)}

/* ---------------- the window: what is built, spawned and drawn ---------------- */
function owWin(cx,cy){return{x0:Math.max(0,(cx-OWWR)*OWCS),y0:Math.max(0,(cy-OWWR)*OWCS),x1:Math.min(OWWS,(cx+OWWR+1)*OWCS),y1:Math.min(OWWS,(cy+OWWR+1)*OWCS),cx,cy}}
function owWinProps(w){const out=[];for(let cy=w.cy-OWWR;cy<=w.cy+OWWR;cy++)for(let cx=w.cx-OWWR;cx<=w.cx+OWWR;cx++){if(cx<0||cy<0||cx>=OWNC||cy>=OWNC)continue;const L=OWG.props.get(cy*OWNC+cx);if(L)for(const p of L)out.push(Object.assign({t:PS[0],s:.62,fl:0,fb:0},p))}return out}
/* index.html's startFloor, for the world: the grids are the world's own, built around where you arrive */
function owGenWild(){const G=OWG,a=OW.arrive;
 g=G.g;ct.set(G.ct);FH.set(G.FH);CMASK=G.CMASK;WHM=G.WHM;RFH=G.RFH;
 const cx=Math.floor(a.x/OWCS),cy=Math.floor(a.y/OWCS);OWB={cx,cy,job:null,ncx:cx,ncy:cy,spawned:new Set(),towns:new Set()};G3DWIN=owWin(cx,cy);OWBIG=1;
 rooms=[{x:(a.x|0)-1,y:(a.y|0)-1,w:3,h:3,cx:a.x|0,cy:a.y|0,gap:0,fc:[]}];for(let k=0;k<4;k++){const x=(a.x|0)+(k&1?12:-12),y=(a.y|0)+(k&2?12:-12);rooms.push({x:x-2,y:y-2,w:4,h:4,cx:x,cy:y,gap:0,fc:[]})}
 ex={x:-40,y:-40};OWVH=G.VH||null;OWDOORS=new Set(G.doors.map(d=>d.i));try{mg.putImageData(new ImageData(G.img,G.n,G.n),0,0)}catch(e){}}
function owWildSpawn(){E=[];OWB.spawned=new Set();OWB.towns=new Set();OWB.pend=[];owStreamIn(G3DWIN,1)}
function owWildProps(){blk.set(OWG.blk);PRP=owWinProps(G3DWIN);owChests(G3DWIN)}
function owChests(w){CH=CH.filter(c=>c.ow===undefined);for(let cy=w.cy-OWWR;cy<=w.cy+OWWR;cy++)for(let cx=w.cx-OWWR;cx<=w.cx+OWWR;cx++){if(cx<0||cy<0||cx>=OWNC||cy>=OWNC)continue;const ck=cy*OWNC+cx,c=OWG.chests.get(ck);if(!c||OW.chOpen[ck])continue;CH.push({x:c.x,y:c.y,ow:ck,z:owVz(c.x,c.y),bl:c.bl})}
 (OWG.xch||[]).forEach((c,k)=>{const key=100000+k;if(OW.chOpen[key]||c.x<w.x0||c.y<w.y0||c.x>=w.x1||c.y>=w.y1)return;CH.push({x:c.x,y:c.y,ow:key,z:owVz(c.x,c.y),bl:c.bl})})}
/* spawn what lives in the window, take away what has left it */
function owStreamIn(w,now){const inW=(x,y)=>x>=w.x0&&y>=w.y0&&x<w.x1&&y<w.y1;if(!OWB.pend)OWB.pend=[];const add=now?e=>E.push(e):e=>OWB.pend.push(e);
 const stay=e=>{if(e.owk===undefined&&e.owt===undefined&&e.owq===undefined)return true;if(e.dead)return true;const keep=e.owt!==undefined?owTownIn(OWG.towns[e.owt],w):inW(e.x,e.y);if(keep)return true;if(e.owk!==undefined)OWB.spawned.delete(e.owk);if(e.owq!==undefined)OWB.spawned.delete('q'+e.owq);return false};E=E.filter(stay);OWB.pend=OWB.pend.filter(stay);
 for(const T of OWG.towns){const on=owTownIn(T,w);if(on&&!OWB.towns.has(T.id)){OWB.towns.add(T.id);owTownPeople(T,add)}else if(!on)OWB.towns.delete(T.id)}
 for(let cy=w.cy-OWWR;cy<=w.cy+OWWR;cy++)for(let cx=w.cx-OWWR;cx<=w.cx+OWWR;cx++){if(cx<0||cy<0||cx>=OWNC||cy>=OWNC)continue;const ck=cy*OWNC+cx,L=OWG.spawn.get(ck);if(!L)continue;
  L.forEach((s,i)=>{const key=ck*8+i;if(OWB.spawned.has(key)||OW.dead[key])return;const svR=R,svF=fl;fl=owLvl(s.x,s.y);R=mul((OWG.sd^Math.imul(key+1,-1640531535))>>>0);let e;
   try{if(s.o){e=westHuman(s.x,s.y,{});e.name=pk(['Outlaw','Rustler','Desperado','Bandit','Road Agent'])+' '+pk(OWFIRST)}else e=genEnemy(s.x,s.y,fl)}finally{R=svR;fl=svF}
   if(s.bl){e.hp*=1.8;e.mhp=e.hp;e.dmg*=1.4;e.name='Blighted '+e.name;e.owbl=1}e.owk=key;e.z=owVz(s.x,s.y);add(e);OWB.spawned.add(key)})}
 for(const q of OW.q){if(q.type!='bounty'||q.st!='act'||!q.pos||OWB.spawned.has('q'+q.id))continue;if(inW(q.pos.x,q.pos.y)&&Math.hypot(q.pos.x-P.x,q.pos.y-P.y)>18){owBounty(q);OWB.spawned.add('q'+q.id)}}}
function owTownIn(T,w){const x=(T.x0+T.x1)/2,y=(T.y0+T.y1)/2;return x>=w.x0-8&&x<w.x1+8&&y>=w.y0-8&&y<w.y1+8}
function owTownPeople(T,add){add=add||(e=>E.push(e));T.npc.forEach((c,i)=>{const svR=R;R=mul((OWG.sd^(T.id*7349+i*31))>>>0);let e;try{e=westHuman(c.x,c.y,{pas:1,nm:c.nm,hat:c.role=='preacher'?102:c.role=='sheriff'||c.role=='marshal'?3:undefined,hatc:c.role=='sheriff'||c.role=='marshal'?[60,46,36]:c.role=='preacher'?[30,28,30]:undefined,cl:c.role=='preacher'?[36,34,40]:undefined,gun:c.role=='sheriff'||c.role=='marshal'?'pistol':'rifle'})}finally{R=svR}owCalm(e);e.fa=c.fa;e.ownpc={t:T.id,i};e.owt=T.id;add(e)});
 for(const b of T.b){if(!b.keep)continue;const svc=b.k=='hotel'?'inn':b.k=='saloon'?(T.b.some(o=>o.k=='hotel')?'bar':'inn'):b.k=='store'?'store':b.k=='smith'?'guns':b.k=='armor'?'armor':b.k=='furn'?'furn':b.k=='food'?'food':null;if(!svc)continue;if(E.concat(OWB.pend||[]).some(e=>e.owt==T.id&&e.owsvc==svc&&!e.dead))continue;
  const e=westHuman(b.keep.x,b.keep.y,{pas:1,nm:{inn:'Innkeeper',store:'Storekeeper',guns:'Gunsmith',armor:'Armorer',furn:'Cabinetmaker',food:'Cook',bar:'Bartender'}[svc],hat:0,cl:svc=='inn'?[236,232,220]:[226,220,200],pn:[60,54,50],gun:'shotgun'});owCalm(e);e.fa=b.keep.fa;e.owsvc=svc;e.owt=T.id;add(e)}
 T.folk.forEach((f,k)=>{const svR=R;R=mul((OWG.sd^(T.id*977+k*131))>>>0);let e;try{e=westHuman(f.x,f.y,{pas:1})}finally{R=svR}owCalm(e);e.fa=f.fa;e.owt=T.id;add(e)})}
function owCalm(e){e.pac=1;e.owc=1;e.aggro=0;e.shd=0;e.rev=0;e.ls=0;e.traits=[e.gun||'pistol','shooter'];const sp=e.fr&&e.fr.spec;if(sp){sp.pw=[];sp.gm=null;sp.m3=null;sp.c={}}e.z=owVz(e.x,e.y)}
/* every frame in the world: when you cross into another chunk, build the window round it a few rows at a time, then swap it in */
function owStream(){if(!OWBIG||!OWB||!SW||!SW.win)return;if(OWB.pend&&OWB.pend.length){/* new arrivals two at a time, so their models are made over several frames */for(let k=0;k<2&&OWB.pend.length;k++){const e=OWB.pend.shift();if(!e.owc&&Math.hypot(e.x-P.x,e.y-P.y)<10){OWB.pend.push(e);continue}E.push(e)}}const cx=Math.floor(P.x/OWCS),cy=Math.floor(P.y/OWCS);
 if(OWB.job){const t0=performance.now();try{while(performance.now()-t0<5){const r_=OWB.job.next();if(r_.done){owSwap(r_.value);break}}}catch(er){console.error(er);OWB.job=null;G3DWIN=owWin(OWB.cx,OWB.cy)}return}
 if(cx===OWB.cx&&cy===OWB.cy)return;
 const w=owWin(cx,cy);G3DWIN=w;OWB.ncx=cx;OWB.ncy=cy;OWB.t0=performance.now();PRP=owWinProps(w);OWB.job=owJob()}
function*owJob(){yield*owTexG(G3DWIN);const m=yield*g3dBuildG(1);yield*owPreG(m.sw);return m}
/* the vertices for the graphics card, grouped by texture, the same as glr.js's bspBuild would make them */
function*owPreG(S){const nF=S.FT0.length,cnt=new Map(),TPo=S.TPo,TUv=S.TUv,FNx=S.FNx;for(let f=0;f<nF;f++){const mi=S.FMat[f];cnt.set(mi,(cnt.get(mi)||0)+S.FTn[f])}yield;
 const A=new Map();for(const[mi,n]of cnt)A.set(mi,{a:new Float32Array(n*36),o:0});
 for(let f=0;f<nF;f++){if((f&1023)==0)yield;const B=A.get(S.FMat[f]),a=B.a,t0=S.FT0[f],tn=S.FTn[f],fl=S.FFl[f],sh0=S.FSh[f]||1,mode=(fl&2)?1:0;let nx=0,ny=0,nz=0,nd=0;
  if(S.bfc&&!(fl&26)){nx=FNx[f*3];ny=FNx[f*3+1];nz=FNx[f*3+2];nd=nx*TPo[t0*9]+ny*TPo[t0*9+1]+nz*TPo[t0*9+2]}
  let o=B.o;for(let t=t0;t<t0+tn;t++)for(let k=0;k<3;k++){const q=t*9+k*3,u=t*6+k*2;a[o++]=TPo[q];a[o++]=TPo[q+1];a[o++]=TPo[q+2];a[o++]=TUv[u];a[o++]=TUv[u+1];a[o++]=sh0/256;a[o++]=24*256/sh0;a[o++]=mode;a[o++]=nx;a[o++]=ny;a[o++]=nz;a[o++]=nd}B.o=o}
 S.__pre=A}
function owSwap(m,now){const w=G3DWIN;OWB.job=null;OWB.cx=OWB.ncx;OWB.cy=OWB.ncy;OWB.ms=Math.round(performance.now()-OWB.t0);swBuild(m);G3D.last=m;owStreamIn(w,now);owChests(w);owExplore()}
function owExplore(){if(!OW||!OW.exp)return;const cx=Math.floor(P.x/OWCS),cy=Math.floor(P.y/OWCS);for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++)if(x>=0&&y>=0&&x<OWNC&&y<OWNC)OW.exp[y*OWNC+x]=1}
/* door lintels in the window (g3d.js) */
function owG3d(o){if(!OWBIG||!OWG)return;const DH=typeof W_DH!='undefined'?W_DH:1.02,top=o.top;
 for(const d of OWG.doors){const x=d.i%N,y=(d.i/N)|0;if(x<o.WX0||y<o.WY0||x>=o.WX1||y>=o.WY1)continue;const k=d.id-1,ds=d.ds,di=ds^1,fh=d.fh||2;
  if(fh>2.2&&TUM&&TUM[k]){let f=o.bnd(x,y,ds,DH,fh-1,fh-1-DH,0,o.flipOf(ds));o.quad(f.p,f.u,o.mat(TUM[k]),.72,[o.DX[ds],o.DY[ds],0]);f=o.bnd(x,y,ds,fh-1,fh,1,0,o.flipOf(ds));o.quad(f.p,f.u,o.mat(TU[k]),.72,[o.DX[ds],o.DY[ds],0])}
  else{const f=o.bnd(x,y,ds,DH,2,1-DH,-1,o.flipOf(ds));o.quad(f.p,f.u,o.mat(TU[k]),.72,[o.DX[ds],o.DY[ds],0])}
  let f=o.bnd(x,y,di,DH,top,1-DH/top,0,o.flipOf(di));o.quad(f.p,f.u,o.mat(TIN[k]),.72,[o.DX[di],o.DY[di],0]);
  o.quad([[x,y,DH],[x+1,y,DH],[x+1,y+1,DH],[x,y+1,DH]],[[0,0],[1,0],[1,1],[0,1]],o.mat(RT),.55,[0,0,-1]);o.box(x,y,DH,x+1,y+1,Math.max(top,fh))}}
/* the textures: the land's are made once and kept; a building's are made when its town first comes near (a few per frame while the window builds) */
function owTexBase(){const k='o'+TSZ+(window.ANIME&&ANIME.on?'a':'');if(!window.OWTXC||OWTXC.k!==k)window.OWTXC={k,F:null,A:null,m:{}};const C=OWTXC;if(!C.F)C.F=wFloorTex();
 if(!C.A){let A=null;try{if(window.ANIME&&ANIME.on&&window.ANIMEART&&ANIMEART.rail&&TSZ==256)A=ANIMEART.rail()}catch(e){A=null}C.A=A||railTexC()}return C}
function owTexOf(d){const C=owTexBase(),F=C.F,A=C.A,M=C.m,memo=(key,f)=>M[key]||(M[key]=f());
 const mesa=bio=>memo('mesa'+bio,()=>mkT(g=>{const r=wRng(19+bio.length),band=OWPAL[bio]||OWPAL.mesa;let y=0,k=0;while(y<64){const h2=6+r()*9;g.fillStyle=wcss(band[k++%band.length]);g.fillRect(0,y,64,h2+1);y+=h2}
  for(let i=0;i<5;i++){const x=r()*64;g.strokeStyle='rgba(80,36,24,.55)';g.lineWidth=.9;g.beginPath();g.moveTo(x,0);g.lineTo(x+r()*6-3,20);g.lineTo(x+r()*8-4,44);g.lineTo(x+r()*6-3,64);g.stroke()}
  g.fillStyle='rgba(255,220,170,.18)';for(let i=0;i<12;i++)g.fillRect(r()*64,r()*64,6+r()*10,1.2)}));
 const wp_=wpk=>memo('wp'+wpk,()=>mkT(g=>wWallpaper(g,wpk,90)));
 switch(d.k){
  case'mesa':{const t=mesa(d.bio);return[t,t,F.cave]}
  case'stone':{const t=memo('stone',()=>mkT(g=>{g.fillStyle='#6e6a66';g.fillRect(0,0,64,64);const r=wRng(71);for(let y=0;y<64;y+=12)for(let x=(y/12&1)*10;x<64;x+=20){const c=96+r()*30|0;g.fillStyle=`rgb(${c},${c-4},${c-10})`;g.fillRect(x+1,y+1,18,10);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+1,y+1,18,1.5);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+1,y+10,18,1)}g.fillStyle='rgba(60,90,50,.35)';for(let i=0;i<14;i++)g.fillRect(r()*64,48+r()*16,2+r()*4,1+r()*3)}));return[t,t,t]}
  case'ruin':{const t=memo('ruin',()=>mkT(g=>{g.fillStyle='#a08a64';g.fillRect(0,0,64,64);const r=wRng(83);for(let y=0;y<64;y+=16)for(let x=(y/16&1)*12;x<64;x+=24){const c=150+r()*36|0;g.fillStyle=`rgb(${c},${c-22|0},${c-56|0})`;g.fillRect(x+1,y+1,22,14);g.strokeStyle='rgba(60,40,20,.5)';g.lineWidth=.8;g.strokeRect(x+1.5,y+1.5,21,13)}g.strokeStyle='rgba(50,30,16,.6)';g.lineWidth=1;g.beginPath();g.moveTo(10,0);g.lineTo(16,18);g.lineTo(12,34);g.lineTo(20,64);g.stroke();g.fillStyle='rgba(70,110,60,.4)';for(let i=0;i<18;i++)g.fillRect(r()*64,r()*20,1.5,2+r()*4)}));return[t,t,t]}
  case'fence':{const t=memo('fence',()=>mkT(g=>{g.fillStyle='#d8c08a';g.fillRect(0,0,64,64);wBoards(g,0,64,0,64,[132,112,92],13,10);g.fillStyle='#5a4a3a';g.fillRect(0,10,64,4);g.fillRect(0,46,64,4)}));return[t,t,t]}
  case'woods':return[A.woods,A.woods,A.woods];
  case'pines':{const t=memo('pines',()=>mkT(g=>{g.fillStyle='#0e1e1a';g.fillRect(0,0,64,64);const r=wRng(13);for(let i=0;i<9;i++){const x=r()*64,y=r()*40;g.fillStyle=['#1c3a2c','#22442e','#16302a'][i%3];g.beginPath();g.moveTo(x,y);g.lineTo(x-9,y+26);g.lineTo(x+9,y+26);g.closePath();g.fill()}for(let i=0;i<5;i++){g.fillStyle='#3a2c22';g.fillRect(r()*60,40+r()*10,2.5,24)}}));return[t,t,t]}
  case'rock':{const t=memo('rock',()=>{const sv=R;R=mul(8191);try{return tex2(3,30)}finally{R=sv}});return[t,t,t]}
  case'srock':{const t=memo('srock',()=>mkT(g=>{g.fillStyle='#7a7c86';g.fillRect(0,0,64,64);const r=wRng(29);for(let i=0;i<22;i++){const c=110+r()*40|0;g.fillStyle=`rgb(${c},${c+2},${c+10})`;g.beginPath();g.ellipse(r()*64,r()*64,4+r()*9,3+r()*6,r()*3,0,7);g.fill()}g.fillStyle='#eef2f8';for(let i=0;i<10;i++){const x=r()*64,y=r()*64;g.beginPath();g.ellipse(x,y,6+r()*8,2+r()*2,0,0,7);g.fill()}g.fillRect(0,0,64,6)}));return[t,t,t]}
  case'blight':{const t=memo('blight',()=>mkT(g=>{g.fillStyle='#1c1416';g.fillRect(0,0,64,64);const r=wRng(61);for(let i=0;i<18;i++){const c=30+r()*26|0;g.fillStyle=`rgb(${c},${c-8},${c-6})`;g.beginPath();g.moveTo(r()*64,r()*64);for(let k=0;k<4;k++)g.lineTo(r()*64,r()*64);g.closePath();g.fill()}g.strokeStyle='#ff5a2a';g.lineWidth=1.2;g.shadowColor='#ff7a3a';g.shadowBlur=4;for(let i=0;i<4;i++){g.beginPath();let x=r()*64,y=0;g.moveTo(x,y);while(y<64){x+=r()*10-5;y+=6+r()*8;g.lineTo(x,y)}g.stroke()}g.shadowBlur=0}));return[t,t,t]}
  case'bog':{const t=memo('bog',()=>mkT(g=>{g.fillStyle='#16201a';g.fillRect(0,0,64,64);const r=wRng(17);for(let i=0;i<14;i++){g.fillStyle=['#2a3a26','#324428','#22301e'][i%3];g.beginPath();g.ellipse(r()*64,r()*50,9,6,0,0,7);g.fill()}for(let i=0;i<6;i++){g.fillStyle='#4a4038';g.fillRect(r()*60,20+r()*20,2.5,44)}g.strokeStyle='rgba(120,140,100,.6)';g.lineWidth=.8;for(let i=0;i<10;i++){const x=r()*64;g.beginPath();g.moveTo(x,10+r()*20);g.lineTo(x+r()*2-1,40+r()*20);g.stroke()}}));return[t,t,t]}
  case'hedge':{const t=memo('hedge',()=>mkT(g=>{g.fillStyle='#2e5a2a';g.fillRect(0,0,64,64);const r=wRng(37);for(let i=0;i<40;i++){g.fillStyle=['#3e7234','#4a8a3e','#2a4e26'][i%3];g.beginPath();g.ellipse(r()*64,r()*64,5+r()*5,4+r()*4,0,0,7);g.fill()}}));return[t,t,t]}
  case'side':{const t=memo('side'+d.sc+d.wp,()=>mkT(g=>wSiding(g,{sc:d.sc},d.sc[0])));return[t,t,wp_(d.wp)]}
  case'side2':{const t=memo('s2'+d.mat+d.mc,()=>owSide(d));return[t,t,wp_(d.wp),null]}
  case'front2':{const kk=d.bk+'|'+d.mat+d.mc+'|'+d.tc+'|'+d.w;const lo=memo('f0'+kk+(d.dr?'d':d.i==0||d.i==d.w-1?'e':'w'),()=>owFront(d,0)),mi=memo('f2'+d.mat+d.mc+d.tc+(d.i==0?'L':d.i==d.w-1?'R':(d.i*7+d.w)%12),()=>owFront(d,2)),up=memo('f1'+kk+'|'+d.nm+'|'+d.i,()=>owFront(d,1));return[lo,up,wp_(d.wp),mi]}
  default:return[memo(wLoKey(d),()=>wFront(d,0,null)),memo(wUpKey(d),()=>wFront(d,1)),wp_(d.wp)]}}
/* the open world's own building walls: planks, whitewash, brick, stone, adobe or logs; the ground storey (windows, the lanterns by a door), the storeys
   above (a window each), the top (cornice and the sign, painted a slice per cell like the frontier town's), and the sides */
function owMatFill(g,mat,c,sd){const r=wRng(sd||7);
 if(mat=='plank'||mat=='white'){wPlanks(g,0,64,c,sd||7,{nails:1});return}
 if(mat=='log'){for(let y=0;y<64;y+=8){const k=.85+r()*.25;g.fillStyle=wcss(wdk(c,k));g.fillRect(0,y,64,8);g.fillStyle=wcss(wdk(c,k*1.18),.8);g.fillRect(0,y+1,64,2.5);g.fillStyle='rgba(30,18,10,.55)';g.fillRect(0,y+7,64,1.2)}return}
 if(mat=='brick'){g.fillStyle='#d8ccb8';g.fillRect(0,0,64,64);for(let y=0;y<64;y+=8)for(let x=(y/8&1)*8-8;x<64;x+=16){g.fillStyle=wcss(wdk(c,.85+r()*.3));g.fillRect(x+1,y+1,14,6)}return}
 if(mat=='stone'){g.fillStyle=wcss(wdk(c,.6));g.fillRect(0,0,64,64);let y=0;while(y<64){const h=8+r()*7;let x=-r()*10;while(x<64){const w2=10+r()*14;g.fillStyle=wcss(wdk(c,.8+r()*.35));g.fillRect(x+1,y+1,w2-2,h-2);x+=w2}y+=h}return}
 /* adobe: smooth plaster, a few cracks and bare patches */
 g.fillStyle=wcss(c);g.fillRect(0,0,64,64);for(let i=0;i<14;i++){g.fillStyle=wcss(wdk(c,.9+r()*.14),.5);g.beginPath();g.ellipse(r()*64,r()*64,6+r()*10,3+r()*6,0,0,7);g.fill()}g.strokeStyle=wcss(wdk(c,.6),.7);g.lineWidth=.8;for(let i=0;i<3;i++){g.beginPath();let x=r()*64,y=r()*64;g.moveTo(x,y);for(let k=0;k<4;k++){x+=r()*8-4;y+=r()*6;g.lineTo(x,y)}g.stroke()}}
function owFront(d,part){const c=OWMC[d.mat][d.mc]||OWMC.plank[0],tc=OWTC[d.tc]||OWTC[0],sd=d.bk.length*7+d.mat.length,b={sc:c,tc,nm:d.nm,k:d.bk},s0=Math.max(1,Math.floor((d.w-Math.min(d.w-2,7))/2)),s1=d.w-1-s0,inS=d.i>=s0&&d.i<=s1&&d.nm;
 const edge=g=>{g.fillStyle=wcss(wdk(c,.62));if(d.i==0)g.fillRect(0,0,3,64);if(d.i==d.w-1)g.fillRect(61,0,3,64)};
 if(part==0)return mkT(g=>{owMatFill(g,d.mat,c,sd);if(d.dr){g.fillStyle='#2a2420';g.fillRect(28,12,8,2);g.fillRect(31,12,2,6);g.fillStyle='#3a3430';g.fillRect(28,18,8,12);g.fillStyle='#ffcc66';g.fillRect(29.5,19.5,5,9);g.fillStyle='#3a3430';g.fillRect(27,17,10,2);g.fillRect(27,29,10,2)}
  else if(d.i>0&&d.i<d.w-1){const wide=d.bk=='store'||d.bk=='smith'||d.bk=='bank'||d.bk=='armor'||d.bk=='furn';if(wide)wWin(g,8,10,48,34,tc,{six:1,lit:(d.i%2==0)});else wWin(g,16,10,32,30,tc,{curt:d.bk=='saloon'?[150,30,40]:d.bk=='hotel'||d.bk=='house'?[230,220,190]:null,lit:d.bk=='saloon'||d.bk=='house'&&d.i%2==1})}edge(g)});
 if(part==2)return mkT(g=>{owMatFill(g,d.mat,c,sd+3);if(d.i>0&&d.i<d.w-1)wWin(g,18,14,28,30,tc,{curt:(d.i*7+d.w)%3==0?[200,190,160]:null,lit:(d.i*5+d.w)%4==0});g.fillStyle=wcss(wdk(c,.55));g.fillRect(0,60,64,4);edge(g)});
 return mkT(g=>{owMatFill(g,d.mat,c,sd+5);g.fillStyle=wcss(tc);g.fillRect(0,0,64,7);g.fillStyle=wcss(wdk(tc,.6));for(let x=2;x<64;x+=6)g.fillRect(x,7,3,3);g.fillRect(0,10,64,1.2);
  if(inS){g.save();g.translate(-(d.i-s0)*64,0);wSignBoard(g,(s1-s0+1)*64,b);g.restore()}else if(d.i>0&&d.i<d.w-1&&d.bk!='livery')wWin(g,22,22,20,24,tc,{});edge(g)})}
function owSide(d){const c=OWMC[d.mat][d.mc]||OWMC.plank[0];return mkT(g=>{owMatFill(g,d.mat,c,d.mat.length*5);g.fillStyle=wcss(wdk(c,.6));g.fillRect(0,0,3,64);g.fillRect(61,0,3,64)})}
/* the ids a window needs that have no texture yet */
function owTexNeed(w){const G=OWG,seen=new Set(),out=[];for(let y=w.y0;y<w.y1;y++){const o=y*OWWS;for(let x=w.x0;x<w.x1;x++){const v=G.g[o+x];if(v&&!TX[v-1]&&!seen.has(v)){seen.add(v);out.push(v)}}}
 for(const d of G.doors){const x=d.i%OWWS,y=(d.i/OWWS)|0;if(x>=w.x0&&y>=w.y0&&x<w.x1&&y<w.y1&&!TX[d.id-1]&&!seen.has(d.id)){seen.add(d.id);out.push(d.id)}}return out}
function owTexSet(id){const t=owTexOf(OWG.td[id-1]);TX[id-1]=t[0];TU[id-1]=t[1];TIN[id-1]=t[2];if(TUM)TUM[id-1]=t[3]||null}
function*owTexG(w){for(const id of owTexNeed(w)){owTexSet(id);yield}}
function owWildTex(hh){const G=OWG;if(!G)return;const C=owTexBase(),F=C.F,A=C.A,M=C.m,memo=(key,f)=>M[key]||(M[key]=f());
 TX=new Array(G.td.length).fill(null);TU=new Array(G.td.length).fill(null);TIN=new Array(G.td.length).fill(null);TUM=new Array(G.td.length).fill(null);
 for(let i=0;i<G.td.length;i++)if(!/^(front|side)/.test(G.td[i].k))owTexSet(i+1);for(const id of owTexNeed(G3DWIN))owTexSet(id);
 const sfl=memo('sfloor',()=>mkT(g=>{g.fillStyle='#5a5654';g.fillRect(0,0,64,64);for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)&1?'#6a6662':'#625e5a';g.fillRect(x*32+1,y*32+1,30,30)}}));
 const snow=memo('snow',()=>mkT(g=>{g.fillStyle='#e8eef6';g.fillRect(0,0,64,64);const r=wRng(41);for(let i=0;i<40;i++){g.fillStyle=r()<.5?'#d4dcea':'#f8fbff';g.beginPath();g.ellipse(r()*64,r()*64,3+r()*6,1.5+r()*3,0,0,7);g.fill()}g.fillStyle='#b8c2d4';for(let i=0;i<10;i++)g.fillRect(r()*64,r()*64,1.5,1.5)}));
 const meadow=memo('meadow',()=>mkT(g=>{g.fillStyle='#5a8a40';g.fillRect(0,0,64,64);const r=wRng(53);for(let i=0;i<160;i++){g.fillStyle=r()<.5?'#6e9e4c':'#4a7a38';g.fillRect(r()*64,r()*64,1,2+r()*2)}for(let i=0;i<26;i++){g.fillStyle=['#f2e04a','#f6f0e4','#d86aa0','#7aa6e8'][i%4];g.beginPath();g.arc(r()*64,r()*64,1.1,0,7);g.fill()}}));
 const dgrass=memo('dgrass',()=>mkT(g=>{g.fillStyle='#b8a45c';g.fillRect(0,0,64,64);const r=wRng(23);for(let i=0;i<200;i++){g.fillStyle=r()<.5?'#cbb86a':'#9c8a48';g.fillRect(r()*64,r()*64,1,2+r()*3)}}));
 const mud=memo('mud',()=>mkT(g=>{g.fillStyle='#4a4a30';g.fillRect(0,0,64,64);const r=wRng(31);for(let i=0;i<24;i++){g.fillStyle=r()<.4?'rgba(40,60,50,.7)':'rgba(90,86,56,.6)';g.beginPath();g.ellipse(r()*64,r()*64,3+r()*8,2+r()*5,r()*3,0,7);g.fill()}for(let i=0;i<60;i++){g.fillStyle='#5e7a3a';g.fillRect(r()*64,r()*64,1,2)}}));
 const ash=memo('ash',()=>mkT(g=>{g.fillStyle='#3a3232';g.fillRect(0,0,64,64);const r=wRng(43);for(let i=0;i<50;i++){const c=40+r()*30|0;g.fillStyle=`rgb(${c},${c-4},${c-4})`;g.fillRect(r()*64,r()*64,2+r()*5,1+r()*3)}for(let i=0;i<10;i++){g.fillStyle=r()<.5?'#ff6a2a':'#ffb04a';g.fillRect(r()*64,r()*64,1.2,1.2)}g.strokeStyle='rgba(255,90,40,.5)';g.lineWidth=.7;g.beginPath();g.moveTo(5,40);g.lineTo(20,36);g.lineTo(28,44);g.stroke()}));
 const hrise=memo('hrise',()=>mkT(g=>{g.fillStyle='#6a5236';g.fillRect(0,0,64,64);const r=wRng(3);for(let i=0;i<40;i++){g.fillStyle=r()<.5?'#5a4430':'#7a6040';g.fillRect(r()*64,8+r()*56,2+r()*4,1+r()*2)}g.fillStyle='#4e7e3c';g.fillRect(0,0,64,8);for(let x=0;x<64;x+=3){g.fillRect(x,8,1.5,2+(x*7%5))}}));
 const top=memo('top',()=>mkT(g=>{const b=OWPAL.mesa[1];g.fillStyle=wcss(b);g.fillRect(0,0,64,64);const r=wRng(5);for(let i=0;i<40;i++){g.fillStyle=wcss(wdk(b,.8+r()*.3),.6);g.fillRect(r()*64,r()*64,2+r()*6,1+r()*3)}}));
 const roof=memo('roof',()=>mkT(g=>{g.fillStyle='#5a4a42';g.fillRect(0,0,64,64);for(let y=0;y<64;y+=8)for(let x=((y/8)&1)*5;x<64;x+=10){g.fillStyle=`rgb(${88+(x*7+y)%20},${70+(x*3+y)%16},${58+(x+y)%14})`;g.fillRect(x,y,9,7.4)}}));
 const ceil=memo('ceil',()=>mkT(g=>{wBoards(g,0,64,0,64,[128,92,60],23,8);g.fillStyle='#4a3424';g.fillRect(0,26,64,10);g.fillStyle='#5e4430';g.fillRect(0,27,64,3)}));
 RT=memo('riser',()=>mkT(g=>wPlanks(g,0,64,[150,108,70],7,{clean:1})));
 const wroad=memo('wroad',()=>mkT(g=>{g.fillStyle='#b49668';g.fillRect(0,0,64,64);const r=wRng(71);for(let i=0;i<70;i++){const c=150+r()*40|0;g.fillStyle=`rgb(${c},${c-24|0},${c-58|0})`;g.fillRect(r()*64,r()*64,2+r()*5,1+r()*2)}
  for(let i=0;i<34;i++){const c=120+r()*60|0;g.fillStyle=`rgb(${c},${c-6},${c-14})`;g.beginPath();g.ellipse(r()*64,r()*64,1+r()*1.6,.8+r(),r()*3,0,7);g.fill()}g.fillStyle='rgba(90,66,40,.25)';for(let i=0;i<6;i++){const x=r()*64,y=r()*64;g.fillRect(x,y,10+r()*14,1.4)}}));
 const verge=memo('verge',()=>mkT(g=>{g.fillStyle='#8e8a56';g.fillRect(0,0,64,64);const r=wRng(73);for(let i=0;i<90;i++){g.fillStyle=r()<.5?'#a49264':'#7c8a48';g.fillRect(r()*64,r()*64,2+r()*4,1+r()*2)}for(let i=0;i<120;i++){g.fillStyle=r()<.5?'#6e8a42':'#5e7a3a';g.fillRect(r()*64,r()*64,1,2+r()*3)}}));
 CT=[null,F.road,F.sand,F.boards,F.saloon,F.hotel,F.bank,F.jail,F.store,F.barn,F.vault,F.sand2,F.grave,F.cave,sfl,A.grass,A.leaf,A.ballast,snow,meadow,dgrass,mud,ash,wroad,verge];FT=F.sand;RTS={0:F.grave};for(let h=20;h<=400;h+=20)RTS[h]=hrise;
 CEIL=[ceil,ceil];RAILV={vault:ceil,rock:top,portal:roof}}
function owLights(){const az=-1.1,el=1.18,D=900;LT.push({x:P.x+Math.cos(az)*D*Math.cos(el),y:P.y+Math.sin(az)*D*Math.cos(el),z:D*Math.sin(el),r:30000,c:[1,.92,.78],k:.7,dx:0,dy:0,fk:0,ph:0,sun:1});
 const w=SW&&SW.win;if(OWG&&w){for(const[x,y]of OWG.lamps)if(x>=w.x0&&y>=w.y0&&x<w.x1&&y<w.y1)LT.push({x,y,z:1.6+owVz(x,y),r:5,c:[1,.7,.38],k:1.1,dx:0,dy:0,fk:.08,ph:x*3+y});for(const[x,y]of OWG.blamps||[])if(x>=w.x0&&y>=w.y0&&x<w.x1&&y<w.y1)LT.push({x,y,z:.6+owVz(x,y),r:6,c:[1,.3,.12],k:1.4,dx:0,dy:0,fk:.2,ph:x*5+y})}}
function owMmc(){if(!OWBIG)return null;return[P.x-40,P.y-40,80]}

/* ---------------- arriving, the underground, travelling ---------------- */
function owStartAt(){const hb=OW.homeHouse&&owHouseB();if(hb){const f=OW.house.furn&&OW.house.furn.find(q=>q.k=='bed')||hb.bed,[x,y]=hb.XY(hb.u0+(hb.u1-hb.u0>>1),1);return{x:x+.5,y:y+.5,a:Math.atan2(hb.out[1],hb.out[0])+Math.PI}}return owStartAtT(OWG.towns[OW.home])}
function owEnterWorld(pos){OW.arrive=pos;OWA={k:'world',t:0,msg:null,msgT:0,ban:{t:0},items:[],gates:[],rg:-1,town:-2};OWK='wild';DBGT='wild';seed=OW.seed;fl=owLvl(pos.x,pos.y);OWBOSS=0;WOWT=0;
 if(typeof SHOPF!='undefined'&&SHOPF){SHOPF=null;SHOPK=0;SHOPRET=null}keys={};mdown=0;try{startFloor()}finally{OWBOSS=null}
 P.x=pos.x;P.y=pos.y;P.a=pos.a||0;P.z=owVz(P.x,P.y);P.vz=0;EZ=P.z+(SW?SW.EYE:.7);open=false;owExplore();owSave()}
/* teleport within the world (stagecoach, waking up): build the window there at once */
function owJump(pos){if(!OWBIG||!OWB){owEnterWorld(pos);return}P.x=pos.x;P.y=pos.y;P.a=pos.a||0;const cx=Math.floor(P.x/OWCS),cy=Math.floor(P.y/OWCS),w=owWin(cx,cy);G3DWIN=w;OWB.ncx=cx;OWB.ncy=cy;OWB.t0=performance.now();PRP=owWinProps(w);
 OWB.job=null;for(const id of owTexNeed(w))owTexSet(id);const it=g3dBuildG(0);let r_;while(!(r_=it.next()).done);owSwap(r_.value,1);while(OWB.pend.length)E.push(OWB.pend.shift());P.z=owVz(P.x,P.y);P.vz=0;EZ=P.z+SW.EYE;OWA.rg=-1;OWA.town=-2;B=[]}
function owEnterUnder(uid,depth,from){const U=OWG.ents[uid];if(from)OW.wpos={x:U.ax,y:U.ay,a:U.aa};OWBIG=0;G3DWIN=null;
 const st=owUSt(uid,depth);OWK='under';DBGT=OWUT[U.sub];seed=((OW.seed^Math.imul(uid+1,-1640531535)^Math.imul(depth+7,-2048144777))>>>0)%1000000000;fl=Math.max(1,Math.min(14,U.lvl+depth-1));
 OWA={k:'under',id:uid,depth,t:0,msg:null,msgT:0,ban:{t:0},items:[],gates:[],dead:new Set(st.dead)};OWBOSS=depth>=U.levels&&!st.clr?1:0;
 keys={};mdown=0;try{startFloor()}finally{OWBOSS=null}
 E.forEach((e,i)=>e.owi=i);E=E.filter(e=>!OWA.dead.has(e.owi));const r0=rooms[0];OWA.gates.push({up:1,x:r0.cx+.5,y:r0.cy+.5,arm:0});open=!!st.clr;
 for(const q of OW.q)if(q.type=='relic'&&q.st=='act'&&q.u==uid&&depth>=U.levels&&!q.got)owRelic(q);
 OWA.ban={t:3.6,nm:U.nm,sub:OWUK[U.sub]+'  -  Depth '+depth+' of '+U.levels+'  -  Level '+fl};owSave()}
function owUSt(uid,d){const k=uid+':'+d;return OW.us[k]||(OW.us[k]={dead:[]})}
function owRest(T){P.hp=P.mhp;P.oh=0;OW.dead={};OW.home=T.id;OW.days++;owSave()}

/* ---------------- people with work ---------------- */
function owNpcState(T,i){const qr=OW.q.find(q=>q.type=='courier'&&q.st=='act'&&q.rcv.t==T.id&&q.rcv.i==i);if(qr)return{k:'recv',q:qr};
 const q=OW.q.find(q=>q.giver.t==T.id&&q.giver.i==i&&q.st!='done');if(!q)return{k:'give'};return{k:q.st=='ready'?'done':'wait',q}}
function owMakeQuest(T,i){const c=T.npc[i],role=c.role,busy=new Set(OW.q.filter(q=>q.st!='done').map(q=>q.u!==undefined?'u'+q.u:'r'+q.rg)),pkr=a=>a[Math.floor(Math.random()*a.length)],tl=owLvl(T.x,T.y),d=(x,y)=>Math.hypot(x-T.x,y-T.y);
 const id=++OW.qn,giver={t:T.id,i};let q=null;
 const regs=OWG.regs.map((R_,k)=>({k,R_,d:d(R_.x,R_.y)})).filter(o=>o.d>60&&o.d<360&&owLvl(o.R_.x,o.R_.y)<=tl+5&&!busy.has('r'+o.k)).sort((a,b)=>a.d-b.d);
 const unders=subs=>OWG.ents.filter(U=>(!subs||subs.includes(U.sub))&&d(U.cx,U.cy)<450&&U.lvl<=tl+6&&!busy.has('u'+U.id)).sort((a,b)=>d(a.cx,a.cy)-d(b.cx,b.cy)).slice(0,4);
 const mkB=()=>{if(!regs.length)return null;const o=pkr(regs.slice(0,5));let pos=null;for(let t=0;t<600&&!pos;t++){const x=o.R_.x+Math.floor((Math.random()-.5)*110),y=o.R_.y+Math.floor((Math.random()-.5)*110);if(x<4||y<4||x>=OWWS-4||y>=OWWS-4)continue;const ii=y*OWWS+x;if(OWG.g[ii]||OWG.blk[ii]||OWG.CMASK[ii]||owTownAt(x,y)||OWG.rgAt(x,y)!=o.k)continue;pos={x:x+.5,y:y+.5}}if(!pos)return null;const beast=Math.random()<.45;
  return{id,giver,type:'bounty',rg:o.k,pos,beast,nm:beast?'The '+pkr(['Gila','Bone','Red','Night','Ash','Hollow','Rust'])+' '+pkr(NOUN):pkr(OWOUT),st:'act',lvl:owLvl(pos.x,pos.y)}};
 const mkU=(subs,ty)=>{const u=unders(subs);if(!u.length)return null;const U=pkr(u);if(ty=='lost'){const L=pkr(OWLOST);return{id,giver,type:'relic',lost:1,u:U.id,item:L[0],line:L[1],st:'act',lvl:U.lvl}}return ty=='relic'||(!ty&&Math.random()<.5)?{id,giver,type:'relic',u:U.id,item:pkr(OWRELIC),st:'act',lvl:U.lvl}:{id,giver,type:'clear',u:U.id,st:'act',lvl:U.lvl}};
 const mkC=()=>{if(!regs.length)return null;const o=pkr(regs.slice(0,5));return{id,giver,type:'cull',rg:o.k,n:6+Math.floor(Math.random()*5),have:0,st:'act',lvl:owLvl(o.R_.x,o.R_.y)}};
 const mkL=()=>{const ts=OWG.towns.filter(o=>o.id!=T.id&&o.npc.length).sort((a,b)=>d(a.x,a.y)-d(b.x,b.y)).slice(0,4);if(!ts.length)return null;const o=pkr(ts);return{id,giver,type:'courier',rcv:{t:o.id,i:Math.floor(Math.random()*o.npc.length)},st:'act',lvl:owLvl(o.x,o.y),dist:Math.round(d(o.x,o.y))}};
 if(role=='sheriff'||role=='marshal')q=(Math.random()<.45&&typeof owMkRaid=='function'?owMkRaid(T,id,giver):null)||mkB()||mkC();else if(role=='prospector')q=mkU(['mine','cavern'])||mkU(null);else if(role=='preacher')q=mkU(['crypt','ruin'])||mkU(null);else if(role=='curator')q=mkU(null,'relic')||mkU(null);
 else if(role=='rancher')q=(Math.random()<.3?mkU(null,'lost'):null)||mkC()||mkB();else q=(Math.random()<.45?mkU(null,'lost'):null)||mkL()||mkC();
 if(!q){OW.qn--;return null}q.money=Math.round({bounty:30,clear:45,relic:40,cull:22,courier:14,raid:120}[q.type]+q.lvl*{bounty:9,clear:11,relic:10,cull:6,courier:3,raid:22}[q.type]+(q.type=='courier'?q.dist/12:0));q.pow=q.type!='courier'&&q.type!='cull';return q}
function owQText(q){switch(q.type){
 case'bounty':{const rg=OWG.regs[q.rg].nm;return q.beast?q.nm+' has been tearing travelers apart in '+rg+'. Put it down.':'Wanted: '+q.nm+'. Hiding out somewhere in '+rg+'. Bring the outlaw down.'}
 case'clear':{const U=OWG.ents[q.u];return 'Something has nested at the bottom of '+U.nm+', out in '+owRg(U.cx,U.cy).nm+'. Go down and clear it out.'}
 case'raid':{const H=OWG.hides[q.h];return (H.gang[0].toUpperCase()+H.gang.slice(1))+' are holed up at '+H.nm+', out in '+owRg(H.x,H.y).nm+'. Clean out every last one of them.'}
 case'relic':{const U=OWG.ents[q.u];if(q.lost)return q.line.replace('{U}',U.nm)+' Out in '+owRg(U.cx,U.cy).nm+'.';return q.item[0].toUpperCase()+q.item.slice(1)+' was lost at the bottom of '+U.nm+', out in '+owRg(U.cx,U.cy).nm+'. Fetch it back.'}
 case'cull':return 'Monsters are overrunning '+OWG.regs[q.rg].nm+'. Kill '+q.n+' of them there.';
 case'courier':{const R_=OWG.towns[q.rcv.t];return 'Take this letter to '+R_.npc[q.rcv.i].nm+' in '+R_.nm+'.'}}return ''}
function owQShort(q,hud){if(q.st=='ready'){const G_=OWG.towns[q.giver.t],nm=G_.npc[q.giver.i].nm.split(' ').slice(-1)[0];return hud?'Get paid: '+nm:'Return to '+nm+' in '+G_.nm}switch(q.type){
 case'bounty':return 'Hunt '+q.nm.replace(/"[^"]*" /,'').replace(/^The /,'')+(hud?'':' in '+OWG.regs[q.rg].nm);case'clear':return 'Clear '+OWG.ents[q.u].nm;case'raid':{const H=OWG.hides[q.h];return 'Raid '+H.nm.replace(/^The /,'')+(hud?' '+(H.sp.length-owHideLeft(H))+'/'+H.sp.length:'')}case'relic':if(q.lost)return 'Find the '+q.item+(hud?'':' in '+OWG.ents[q.u].nm);return 'Fetch '+q.item.replace(/^(the|a) /,'')+(hud?'':' from '+OWG.ents[q.u].nm);
 case'cull':return 'Cull '+q.have+'/'+q.n+(hud?'':' in '+OWG.regs[q.rg].nm);case'courier':return 'Letter to '+OWG.towns[q.rcv.t].nm}return ''}
/* where a job sends you, for the map and the arrow */
function owQPos(q){if(q.st=='ready'){const c=OWG.towns[q.giver.t].npc[q.giver.i];return{x:c.x,y:c.y}}switch(q.type){case'raid':{const H=OWG.hides[q.h];return{x:H.x,y:H.y}}case'bounty':return q.pos;case'clear':case'relic':{const U=OWG.ents[q.u];return{x:U.ax,y:U.ay}}case'cull':{const R_=OWG.regs[q.rg];return{x:R_.x,y:R_.y}}
 case'courier':{const c=OWG.towns[q.rcv.t].npc[q.rcv.i];return{x:c.x,y:c.y}}}return null}
function owTalk(e){const T=OWG.towns[e.ownpc.t],i=e.ownpc.i,c=T.npc[i],s=owNpcState(T,i);keys={};mdown=0;snd(620,.12,'triangle',.06,200);
 if(s.k=='recv'){const q=s.q;q.st='done';P.money=Math.min(MAXM(),(P.money|0)+q.money);owMsg('LETTER DELIVERED  +$'+q.money,3);
  choose(c.nm,'"A letter from '+OWG.towns[q.giver.t].npc[q.giver.i].nm+'? Much obliged." You get $'+q.money+'.',[{n:'You\'re welcome',d:'Back to it.'}],()=>{state='play'});owSave();return}
 if(s.k=='wait'){choose(c.nm,'"'+owQText(s.q)+'"',[{n:'On my way',d:owQShort(s.q)},{n:'Give up the job',d:'Drop it. They will have other work later.'}],k=>{state='play';if(k==1){s.q.st='done';s.q.drop=1;owMsg('JOB DROPPED',2)}});return}
 if(s.k=='done'){const q=s.q;q.st='done';P.money=Math.min(MAXM(),(P.money|0)+q.money);try{moneySync()}catch(er){}OW.done=(OW.done|0)+1;owMsg('JOB DONE  +$'+q.money,3);snd(660,.15,'triangle',.08,200);setTimeout(()=>snd(990,.25,'triangle',.08,200),150);
  if(q.pow){const sv=R;R=mul((Math.random()*1e9)|0);const pw=rareSlip(sampleRew(POW.filter(powOk),1).map(rollP))[0];R=sv;const w=owGenW(q.lvl+1),w2=owGenW(q.lvl+1),a=owGenA(q.lvl+1);
   const cards=[{n:owWName(w),t:wtag(w),d:wdesc(w),w},{n:owWName(w2),t:wtag(w2),d:wdesc(w2),w:w2},{n:a.nm,d:'Armor ('+OWSLN[a.slot]+'): takes '+Math.round(a.def*100)+'% off every hit.'}].concat(pw?[pw]:[]).concat([{n:'$'+Math.round(q.money*.9)+' more instead',d:'Hard money. Spend it in the shops.'}]);
   choose(c.nm,'"'+(q.lost?'You found it! Bless you. ':'Fine work. ')+'Here\'s your $'+q.money+', and take something for the road."',cards,j=>{state='play';if(j<0)return;if(j==cards.length-1){P.money=Math.min(MAXM(),(P.money|0)+Math.round(q.money*.9));snd(880,.1,'triangle',.06,200)}else if(j<2){if(!owAddW(j?w2:w))P.money+=40}else if(j==2)owAddA(a);else{give(pw);if(P.dualPend)dualPick(()=>{state='play'})}},'Take none')}
  else choose(c.nm,'"'+(q.lost?'You found it! Bless you. ':'Fine work. ')+'Here\'s your $'+q.money+'."',[{n:'Thanks',d:'Back to it.'}],()=>{state='play'});owSave();return}
 const q=owMakeQuest(T,i);if(!q){choose(c.nm,'"Nothing for you right now, friend."',[{n:'Leave',d:''}],()=>{state='play'});return}
 const what=q.type=='raid'?'Raid':q.lost?'Lost and found':q.type=='bounty'?'Bounty':q.type=='clear'?'Clear it out':q.type=='relic'?'Fetch':q.type=='cull'?'Cull':'Courier';
 choose(c.nm,'"'+owQText(q)+'"',[{n:'Take the job',t:what+'  -  Level '+q.lvl,d:'Reward: $'+q.money+(q.pow?' and a pick of upgrades':'')+'.'},{n:'Not now',d:'Maybe later.'}],k=>{state='play';if(k===0){OW.q.push(q);owMsg('NEW JOB: '+owQShort(q,1).toUpperCase(),3);snd(520,.12,'triangle',.08,300)}else OW.qn--})}
/* the storekeeper and the innkeeper */
function owService(e){const T=OWG.towns[e.owt];keys={};mdown=0;snd(620,.12,'triangle',.06,200);if(e.owsvc=='guns')return owGuns(T);if(e.owsvc=='armor')return owArmory(T);if(e.owsvc=='furn')return owFurnShop(T);if(e.owsvc=='store')return owStore(T);if(e.owsvc=='food'||e.owsvc=='bar')return owFoodShop(T,e.owsvc);
 if(e.owsvc=='inn'){const cost=OW.days?5:0;choose('Innkeeper','"A bed for the night'+(cost?', $'+cost+'.':', the first night is free.')+'" Sleeping heals you, refills the badlands and saves the game. You have $'+(P.money|0)+'.',[{n:'Sleep here'+(cost?'  -  $'+cost:''),d:'If you are knocked out, you wake up here.'},{n:'Any news?',d:'Hear what folk are saying.'},{n:'Leave',d:''}],k=>{state='play';if(k==1){owRumour(T);return}if(k!==0)return;if((P.money|0)<cost){owMsg('"Money first, friend."',2.4);return}P.money-=cost;OW.homeHouse=0;owRest(T);owMsg('RESTED AND SAVED IN '+T.nm.toUpperCase(),3);snd(392,.4,'sine',.06,0)});return}
 const items=[{n:'Bandages  -  $8',d:'Heal 50 health.',c:8},{n:'A new gun  -  $45',d:'Pick one of three weapons to swap for the '+((Wp&&Wp.name)||'one you hold')+'.',c:45},{n:'A tonic  -  $90',d:'Pick one of three upgrades.',c:90},{n:'Leave',d:'',c:0}];
 choose('General Store','"Take a look, friend." You have $'+(P.money|0)+'.',items,k=>{state='play';const it=items[k];if(!it||!it.c)return;if((P.money|0)<it.c){owMsg('"You can\'t afford that."',2.4);snd(160,.2,'square',.06,-60);return}P.money-=it.c;
  if(k==0){P.hp=Math.min(P.mhp,P.hp+50*(typeof htMul=='function'?htMul():1));snd(700,.15,'sine',.06,300)}
  else if(k==1){const sv=R;R=Math.random;let ws;try{ws=runWeapons()}finally{R=sv}setTimeout(()=>choose('A new gun','Swap the '+((Wp&&Wp.name)||'one you hold')+' for:',ws.map(w=>({n:w.name,t:wtag(w),d:wdesc(w),w})),j=>{state='play';if(j>=0){Wp=ws[j];P.ammo=MG();P.reload=0}else P.money+=45},'Keep mine'),50)}
  else{const sv=R;R=mul((Math.random()*1e9)|0);const ps=rareSlip(sampleRew(POW.filter(powOk),3+(P.pw.opt|0)).map(rollP));R=sv;setTimeout(()=>choose('A tonic','Pick one.',ps,j=>{if(j>=0)give(ps[j]);else P.money+=90;state='play';if(P.dualPend)dualPick(()=>{state='play'})},'Take none'),50)}})}
/* a bounty: an outlaw or a beast where the job says */
function owBounty(q){const x=q.pos.x,y=q.pos.y;let e;const k=1+q.lvl*.08,svF=fl;fl=q.lvl;try{if(q.beast){e=genEnemy(x,y,fl,1);for(const kk of['hsk','hskL','lowb','pcd'])delete e[kk];e.hp*=5.5*k;e.mhp=e.hp;e.dmg*=1.35;e.sc=(e.sc||1)*1.35;e.name=q.nm;e.traits=(e.traits||[]).filter(t=>t!='splitter').concat(['summoner'])}
 else{e=westHuman(x,y,{gun:pk(['shotgun','rifle','pistol']),hat:101,hatc:[34,30,32],cl:[70,40,36],pn:[44,40,44],band:[150,30,34],nm:q.nm});e.hp*=5*k;e.mhp=e.hp;e.dmg*=1.3;e.sc=.92;e.traits=[e.gun,'shooter','armored']}}finally{fl=svF}
 e.boss=1;e.owq=q.id;e.aggro=0;e.z=owVz(x,y);E.push(e)}
function owRelic(q){const rs=rooms.slice(1).filter(r=>!r.gap);const r=rs.length?rs[Math.abs(q.id*7919)%rs.length]:rooms[0];let x=r.cx+.5,y=r.cy+.5;if(g[(y|0)*N+(x|0)]){x=ex.x+1;y=ex.y}OWA.items.push({x,y,q:q.id})}

/* ---------------- every frame ---------------- */
function owMsg(t,d){if(OWA){OWA.msg=t;OWA.msgT=d||2.5}}
const OWSVT={food:'ORDER SOMETHING TO EAT',bar:'ORDER A DRINK',inn:'TALK TO THE INNKEEPER',store:'BROWSE THE GENERAL STORE',guns:'BROWSE THE GUNSMITH',armor:'BROWSE THE ARMORY',furn:'BROWSE THE FURNITURE'};
function owNear(){if(!OWA||state!='play')return null;let best=null,bd=1.7;for(const e of E){if(e.dead||!e.owc||(!e.ownpc&&!e.owsvc))continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;best=e}}
 if(best){if(best.owsvc)return{e:best,t:OWSVT[best.owsvc]};const s=owNpcState(OWG.towns[best.ownpc.t],best.ownpc.i);return{e:best,t:s.k=='recv'?'GIVE THE LETTER TO '+best.name.toUpperCase():s.k=='done'?'COLLECT YOUR PAY FROM '+best.name.toUpperCase():'TALK TO '+best.name.toUpperCase()}}
 if(OWA.k!='world')return null;
 /* your house: the bed, the trunk, the furniture */
 const hb=owHouseB();if(hb&&OW.house.furn&&owInHouse()){let f0=null,fd=1.5;for(const f of OW.house.furn){const d=Math.hypot(f.x-P.x,f.y-P.y);if(d<fd){fd=d;f0=f}}
  if(f0){if(f0.k=='bed')return{bed:1,t:'SLEEP'};if(f0.k=='trunk')return{trunk:1,t:'OPEN YOUR TRUNK'};const F=OWFURN.find(q=>q.k==f0.k);return{pick:f0,t:'PICK UP THE '+(F?F.nm:'THING').toUpperCase()}}}
 /* a house for sale: at its door */
 const T=owTownAt(P.x,P.y);if(T)for(const bi of T.houses){const b=T.b[bi];if(OW.house&&OW.house.t==T.id&&OW.house.b==b.id)continue;for(const d of b.doors)if(Math.hypot(d[0]-P.x,d[1]-P.y)<1.4)return{house:b,t:'BUY THIS HOUSE  -  $'+owHousePrice(b)}}
 return null}
function owUse(){const q=owNear();if(!q)return false;keys={};mdown=0;if(q.bed){choose('Your bed','Sleep: heal, refill the badlands, save. You wake up here if you are knocked out.',[{n:'Sleep',d:'Free, it is your bed.'},{n:'Not now',d:''}],k=>{state='play';if(k!==0)return;OW.homeHouse=1;owRest(OWG.towns[OW.house.t],1);owMsg('RESTED AND SAVED AT HOME',3);snd(392,.4,'sine',.06,0)});return true}
 if(q.trunk){owInv(1);return true}if(q.pick){owPickUp(q.pick);return true}if(q.house){owBuyHouse(q.house);return true}
 if(q.e.owsvc)owService(q.e);else owTalk(q.e);return true}
function owStep(dt){if(!OW||!OWA||state!='play')return;OWA.t+=dt;if(OWA.msgT>0)OWA.msgT-=dt;if(OWA.ban.t>0)OWA.ban.t-=dt;OWA.near=owNear();if(OWFADE)return;
 if(OWA.k=='world'){owStream();
  /* where you are: a town or a region */
  const T=owTownAt(P.x,P.y),tid_=T?T.id:-1;if(tid_!==OWA.town){OWA.town=tid_;if(T){if(!OW.vis.includes(T.id))OW.vis.push(T.id);OWA.ban={t:3.4,nm:T.nm,sub:(T.city?'City':'Town')+'  -  safe'}}else OWA.rg=-1}
  if(!T){const rg=OWG.rgAt(P.x|0,P.y|0);if(rg!==OWA.rg){OWA.rg=rg;const R_=OWG.regs[rg];OWA.ban={t:3,nm:R_.nm,sub:OWBN[R_.bio]+'  -  Level '+owLvl(P.x,P.y)}}}
  OWA.ex=(OWA.ex||0)+dt;if(OWA.ex>1){OWA.ex=0;owExplore()}
  /* the ways down */
  for(const U of OWG.ents){if(Math.abs(P.x-U.x)>2||Math.abs(P.y-U.y)>2)continue;if(Math.hypot(P.x-U.x,P.y-U.y)<.6){OWA.busy=1;snd(300,.3,'sine',.06,-200);OWFADE={t:0,go:()=>owEnterUnder(U.id,1,1)};return}}
  OWA.sv=(OWA.sv||0)+dt;if(OWA.sv>30){OWA.sv=0;owSave()}return}
 if(OWA.k=='under'){for(const gt of OWA.gates){const d=Math.hypot(P.x-gt.x,P.y-gt.y);if(!gt.arm){if(d>2.6)gt.arm=1;continue}if(d<.75){OWA.busy=1;snd(520,.3,'sine',.06,300);OWFADE={t:0,go:()=>owEnterWorld(OW.wpos)};return}}
  for(const it of OWA.items){if(it.got)continue;if(Math.hypot(P.x-it.x,P.y-it.y)<.7){it.got=1;const q=OW.q.find(q=>q.id==it.q);if(q){q.got=1;q.st='ready';owMsg('FOUND '+q.item.toUpperCase()+'!',3.4);snd(880,.12,'triangle',.08,300);setTimeout(()=>snd(1320,.2,'triangle',.08,200),120);owSave()}}}}}
function owFadeStep(dt){if(!OWFADE)return;OWFADE.t+=dt;if(OWFADE.t>=.32&&!OWFADE.done){OWFADE.done=1;try{OWFADE.go()}catch(er){console.error(er)}OWFADE.t2=0}if(OWFADE.done){OWFADE.t2+=dt;if(OWFADE.t2>.4)OWFADE=null}}
function owKill(e){if(!OW||!OWA)return;
 if(e.owk!==undefined){OW.dead[e.owk]=1}
 if(OWA.k=='under'&&typeof e.owi=='number'){OWA.dead.add(e.owi);const st=owUSt(OWA.id,OWA.depth);st.dead=[...OWA.dead];if(!E.some(o=>!o.dead&&!o.pac&&o!==e&&!o.tur))st.clr=1}
 if(e.owq!==undefined){const q=OW.q.find(q=>q.id==e.owq);if(q&&q.st=='act'){q.st='ready';owMsg('BOUNTY: '+q.nm.toUpperCase()+' IS DEAD',3.4);snd(660,.15,'triangle',.08,200)}}
 if(OWA.k=='world'&&!e.pac&&!e.tur){const rg=OWG.rgAt(e.x|0,e.y|0);for(const q of OW.q)if(q.type=='cull'&&q.st=='act'&&q.rg==rg){q.have++;if(q.have>=q.n){q.st='ready';owMsg('CULL DONE: '+OWG.regs[rg].nm.toUpperCase(),3)}}}}
/* a chest out in the world (index.html's chest() opens it; this keeps it opened) */
function owChestOpened(c){if(c&&c.ow!==undefined&&OW){OW.chOpen[c.ow]=1;if(OWG)OWG.blk[(c.y|0)*OWWS+(c.x|0)]=0}}
/* the portal at the end of a level underground */
function owNext(){if(!OW)return false;if(!OWA||OWA.k!='under'){open=false;return true}const U=OWG.ents[OWA.id],d=OWA.depth,last=d>=U.levels,st=owUSt(U.id,d);st.clr=1;
 const first=!st.rew;st.rew=1;P.hp=Math.min(P.mhp,P.hp+P.mhp*.25);
 if(last&&!OW.udone[U.id]){OW.udone[U.id]=1;for(const q of OW.q)if(q.type=='clear'&&q.st=='act'&&q.u==U.id)q.st='ready'}
 const go=()=>{if(last)owEnterWorld(OW.wpos);else owEnterUnder(U.id,d+1)};
 if(!first){go();return true}
 R=mul(seed+fl*7);const ps=rareSlip(sampleRew(POW.filter(powOk),(last?4:3)+(P.pw.opt|0)).map(rollP));
 if(last&&U.cit){const Q=owUniq();choose('The Black Citadel falls','Among the ashes of its master:',[Object.assign({n:Q.w?Q.w.name:Q.a.nm,d:'Unique. Nobody else in the territory has one.'},Q.w?{t:wtag(Q.w),w:Q.w}:{})],()=>{if(Q.w){if(!owAddW(Q.w))OW.stash.w.push(Q.w)}else owAddA(Q.a);go()});return true}
 choose(last?U.nm+' cleared':'Depth '+d+' cleared',last?'The way back up is open. Take one upgrade.':'The way down is open. Take one upgrade.',ps,i=>{if(i>=0)give(ps[i]);const g_=()=>{go();if(Wp&&!Wp.m){P.ammo=MG();P.reload=0}if(W2)W2.am=-1};if(P.dualPend)dualPick(g_);else g_()},'Take none');return true}
/* knocked out: wake up at the last inn you slept at */
function owDie(){if(!OW)return false;if(OW.ko)return true;OW.ko=1;const lost=Math.floor((P.money|0)*.25);P.money=(P.money|0)-lost;P.hp=P.mhp;P.falling=0;P.dv=0;P.down=0;state='pick';document.exitPointerLock?.();
 const H=OWG.towns[OW.home];setTimeout(()=>{choose('Knocked out','You come to at the inn in '+H.nm+'.'+(lost?' $'+lost+' of your money is gone.':''),[{n:'Get up',d:'Your upgrades, weapon and jobs are kept. The badlands fill up again while you are out.'}],()=>{OW.ko=0;OW.dead={};const p=owStartAt();if(OWBIG&&OWA&&OWA.k=='world')owJump(p);else owEnterWorld(p);P.hp=P.mhp;P.inv=2;B=[];state='play';owSave()})},600);return true}

/* ---------------- drawing ---------------- */
let OWS=null;
function owSpr(){if(OWS)return OWS;const mark=(ch,col)=>mk(g=>{g.font='bold 52px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#1a1424';g.strokeText(ch,32,34);g.fillStyle=col;g.fillText(ch,32,34)});
 OWS={ex:mark('!','#ffd24a'),qu:mark('?','#ffd24a'),wt:mark('?','#b8b0a0'),lt:mark('!','#7ad0ff'),
  relic:mk(g=>{const gr=g.createRadialGradient(32,32,2,32,32,28);gr.addColorStop(0,'rgba(255,250,200,.95)');gr.addColorStop(.4,'rgba(255,210,80,.6)');gr.addColorStop(1,'rgba(255,180,40,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);g.fillStyle='#ffe27a';g.strokeStyle='#5a3a10';g.lineWidth=2;g.beginPath();g.moveTo(32,14);g.lineTo(46,32);g.lineTo(32,50);g.lineTo(18,32);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(28,24,4,6)})};return OWS}
function owList(L){if(!OW||!OWA)return;const S_=owSpr(),z=(x,y)=>{if(!SW)return 0;const f=swNearFloor(x,y,P.z);return f===f?f:P.z};
 for(const gt of OWA.gates)L.push(SW?{q:8,x:gt.x,y:gt.y,zb:z(gt.x,gt.y)}:{q:8,x:gt.x,y:gt.y});
 for(const it of OWA.items){if(it.got)continue;const b=Math.sin(T*3)*.06;L.push(SW?{x:it.x,y:it.y,t:S_.relic,s:.38,zb:z(it.x,it.y)+.35+b,fb:1}:{x:it.x,y:it.y,t:S_.relic,s:.38,fl:.35+b,fb:1})}
 if(OWA.k!='world')return;for(const e of E){if(e.dead||!e.ownpc)continue;if((e.x-P.x)**2+(e.y-P.y)**2>900)continue;const s=owNpcState(OWG.towns[e.ownpc.t],e.ownpc.i),t=s.k=='give'?S_.ex:s.k=='done'?S_.qu:s.k=='recv'?S_.lt:S_.wt,b=Math.sin(T*3+e.ownpc.i)*.04;
  L.push(SW?{x:e.x,y:e.y,t,s:.2,zb:z(e.x,e.y)+1.25+b,fb:1}:{x:e.x,y:e.y,t,s:.2,fl:1.25+b,fb:1})}}
function owTxt(c,t,x,y,col){c.fillStyle='#000';c.fillText(t,x+1,y+1);c.fillStyle=col;c.fillText(t,x,y)}
const OWDIR=['E','SE','S','SW','W','NW','N','NE'];
function owBear(p){const a=Math.atan2(p.y-P.y,p.x-P.x),d=Math.hypot(p.x-P.x,p.y-P.y);return d<6?'here':OWDIR[((Math.round(a/(Math.PI/4))%8)+8)%8]+' '+Math.round(d)}
function owHud(){if(!OW||!OWA)return;const c=ctx;c.save();c.textAlign='center';c.textBaseline='alphabetic';
 if(OWA.ban.t>0){const a=Math.min(1,OWA.ban.t*1.4,(3.6-OWA.ban.t)*3);c.globalAlpha=Math.max(0,a);c.font='bold 16px "DotGothic16",monospace';owTxt(c,OWA.ban.nm.toUpperCase(),LW/2,LH*.15,'#ffe9b0');c.font='8px "DotGothic16",monospace';owTxt(c,OWA.ban.sub,LW/2,LH*.15+11,'#e8d8c0');c.globalAlpha=1}
 c.font='8px "DotGothic16",monospace';
 const q=OWA.near;if(q)owTxt(c,'['+kbName(KBC('use'))+'] '+q.t,LW/2,LH*.3,'#ffe9b0');
 else if(OWA.k=='world'){let best=null,bd=4.5;for(const U of OWG.ents){const d=Math.hypot(U.ax-P.x,U.ay-P.y);if(d<bd){bd=d;best=U}}if(best)owTxt(c,'DOWN INTO '+best.nm.toUpperCase()+'  (LEVEL '+best.lvl+')',LW/2,LH*.3,'#bfe8ff')}
 else if(OWA.k=='under'){for(const gt of OWA.gates)if(Math.hypot(gt.x-P.x,gt.y-P.y)<4)owTxt(c,'BACK UP TO THE SURFACE',LW/2,LH*.3,'#bfe8ff')}
 if(OW.inv&&OW.inv.w.length>1){const I=OW.inv;c.textAlign='right';c.font='8px "DotGothic16",monospace';for(let i=0;i<I.w.length;i++)owTxt(c,(i+1)+' '+(I.w[i].fist?'Fists':I.w[i].gs?'Greatsword':I.w[i].k)+(I.w[i].epic?' ★★':''),LW-5,LH*.62-(I.w.length-1-i)*9,i==I.cur?'#ffd24a':'#b8b4c4');c.textAlign='center'}
 if(OWA.msgT>0&&OWA.msg){c.globalAlpha=Math.min(1,OWA.msgT*1.2);c.font='bold 11px "DotGothic16",monospace';owTxt(c,OWA.msg,LW/2,LH*.4,'#ffd24a');c.globalAlpha=1}
 if(OWFADE){const t=OWFADE.done?Math.max(0,1-OWFADE.t2/.4):Math.min(1,OWFADE.t/.32);c.globalAlpha=t;c.fillStyle='#000';c.fillRect(0,0,LW,LH);c.globalAlpha=1}
 c.restore()}
/* the top-left panel's lines */
function owTop(Ls,W,D,G_){if(OWA.k=='under'){const U=OWG.ents[OWA.id],left=E.filter(e=>!e.dead&&!e.pac&&!fz[(e.y|0)*N+(e.x|0)]).length;Ls.push([[U.nm,W]]);const l=[['Depth '+OWA.depth+'/'+U.levels+'  ',D],[open?'Portal open':left+' left',open?G_:W]];l.ic='skull';Ls.push(l)}
 else{const T=owTownAt(P.x,P.y);if(T){Ls.push([[T.nm,W]]);Ls.push([['Safe  -  '+(T.city?'City':'Town'),G_]])}else{const R_=owRg(P.x,P.y);Ls.push([[R_.nm,W]]);const l=[['Level '+owLvl(P.x,P.y)+'  ',D],[OWBN[R_.bio],D]];l.ic='skull';Ls.push(l)}}
 const qs=OW.q.filter(q=>q.st!='done');for(const q of qs.slice(0,2)){let t=owQShort(q,1);if(t.length>20)t=t.slice(0,19)+'.';const p=OWA.k=='world'?owQPos(q):null;Ls.push([['> '+t,q.st=='ready'?'#7dff9a':'#ffd24a']].concat(p?[['  '+owBear(p),D]]:[]))}if(qs.length>2)Ls.push([['  +'+(qs.length-2)+' more (M)',D]])}

/* ---------------- the map ---------------- */
function owMapKey(){if(!OW||!OWA)return;if(OWMAP)owMapClose();else owMap()}
let OWMCV=null;
function owMap(){if(state!='play'||OWFADE)return;OWMAP=1;state='pick';document.exitPointerLock?.();keys={};mdown=0;ov.style.display='flex';
 const inT=OWA.k=='world'?owTownAt(P.x,P.y):null,qs=OW.q.filter(q=>q.st!='done');
 const coach=inT?OW.vis.map(i=>OWG.towns[i]).filter(T=>T.id!=inT.id):[],cost=T=>Math.round(6+Math.hypot(T.x-inT.x,T.y-inT.y)/25);
 ov.innerHTML=`<div style="display:flex;flex-direction:column;align-items:center;gap:1.2vmin;max-width:96vw"><h1 class="pkh" style="margin:0">The Territory</h1>
 <div style="display:flex;gap:2vmin;align-items:flex-start;justify-content:center"><canvas id="owmc" width="720" height="720" style="width:min(56vw,74vh);height:auto;background:#1a1424;border:3px solid #1a1424;border-radius:6px"></canvas>
 <div style="width:min(30vw,300px);max-height:74vh;overflow:auto;text-align:left;font-size:min(2.3vmin,15px);line-height:1.35;color:#f7eed6"><b style="color:#ffd24a">Jobs</b><br>${qs.length?qs.map(q=>`<div style="margin:.6vmin 0;${q.st=='ready'?'color:#7dff9a':''}">&#9733; ${esc_(owQShort(q))}<br><small style="opacity:.75">${esc_(owQText(q))}</small></div>`).join(''):'<small style="opacity:.7">None. Look for people with a ! in towns.</small>'}
 <br><b style="color:#ffd24a">You</b><br><small>$${P.money|0}  &middot;  ${OW.vis.length} of ${OWG.towns.length} towns visited  &middot;  ${Object.keys(OW.udone).length} places cleared  &middot;  ${OW.done|0} jobs done</small>
 ${coach.length?`<br><br><b style="color:#ffd24a">Stagecoach</b><div id="owcoach" style="display:flex;flex-direction:column;gap:.6vmin;margin-top:.6vmin">${coach.map(T=>`<button data-id="${T.id}" style="min-width:0;padding:.6vmin 1.4vmin;text-align:left;font-size:min(2.2vmin,14px)">${esc_(T.nm)}  -  $${cost(T)}</button>`).join('')}</div>`:inT?'':'<br><br><small style="opacity:.7">The stagecoach leaves from towns, for towns you have been to.</small>'}</div></div>
 <button id="owmx" style="min-width:0;padding:1vmin 4vmin">Close (M)</button></div>`;
 document.getElementById('owmx').onclick=owMapClose;
 for(const b of ov.querySelectorAll('#owcoach button'))b.onclick=()=>{const T=OWG.towns[+b.dataset.id],cst=cost(T);if((P.money|0)<cst){b.textContent='Not enough money';return}P.money-=cst;owMapClose();OWFADE={t:0,go:()=>{const p_=T.ends[0],q_=T.ends[1];owJump({x:p_[0]+(q_[0]-p_[0])*.25+.5,y:p_[1]+(q_[1]-p_[1])*.25+.5,a:Math.atan2(q_[1]-p_[1],q_[0]-p_[0])});owSave()}}};
 owMapDraw(document.getElementById('owmc'))}
function esc_(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function owMapDraw(cv){const c=cv.getContext('2d'),S=cv.width,k=S/OWWS,ex_=(x,y)=>OW.exp[((y/OWCS)|0)*OWNC+((x/OWCS)|0)];
 if(!OWMCV||OWMCV.sd!==OWG.sd){const b=document.createElement('canvas');b.width=b.height=OWWS;b.getContext('2d').putImageData(new ImageData(OWG.img,OWWS,OWWS),0,0);OWMCV={sd:OWG.sd,c:b}}
 c.imageSmoothingEnabled=true;c.drawImage(OWMCV.c,0,0,S,S);
 /* the parts not yet seen: old paper */
 const cs=OWCS*k;c.fillStyle='#e6d4a8';for(let y=0;y<OWNC;y++)for(let x=0;x<OWNC;x++)if(!OW.exp[y*OWNC+x])c.fillRect(Math.floor(x*cs),Math.floor(y*cs),Math.ceil(cs)+1,Math.ceil(cs)+1);
 c.strokeStyle='rgba(120,90,50,.18)';c.lineWidth=1;for(let i=1;i<8;i++){c.beginPath();c.moveTo(i*S/8,0);c.lineTo(i*S/8,S);c.stroke();c.beginPath();c.moveTo(0,i*S/8);c.lineTo(S,i*S/8);c.stroke()}
 /* roads everyone knows about (dashed where you have not been) */c.setLineDash([5,5]);c.strokeStyle='rgba(110,70,30,.55)';c.lineWidth=2;for(const[a,b]of OWG.roads){const A=OWG.towns[a],B=OWG.towns[b];if(ex_(A.x,A.y)&&ex_(B.x,B.y))continue;c.beginPath();c.moveTo(A.x*k,A.y*k);c.lineTo(B.x*k,B.y*k);c.stroke()}c.setLineDash([]);
 c.textAlign='center';c.textBaseline='middle';
 for(const R_ of OWG.regs){if(!ex_(R_.x,R_.y))continue;c.font='italic 13px serif';c.fillStyle='rgba(60,30,20,.8)';c.fillText(R_.nm,R_.x*k,R_.y*k)}
 for(const U of OWG.ents){if(!ex_(U.cx,U.cy)&&!OW.q.some(q=>q.st!='done'&&q.u==U.id))continue;const x=U.cx*k,y=U.cy*k;c.fillStyle=OW.udone[U.id]?'#4a7a3a':'#6a1a10';c.beginPath();c.moveTo(x-6,y-5);c.lineTo(x+6,y-5);c.lineTo(x,y+5);c.closePath();c.fill();c.font='10px sans-serif';c.fillStyle='#2a1208';c.fillText(U.nm,x,y+12)}
 for(const T of OWG.towns){const x=(T.x0+T.x1)/2*k,y=(T.y0+T.y1)/2*k,v=OW.vis.includes(T.id),s=T.city?9:6;c.fillStyle=T.city?'#7ab8e8':'#ffcf5a';c.strokeStyle='#1a1424';c.lineWidth=2;c.beginPath();c.rect(x-s,y-s,s*2,s*2);c.fill();c.stroke();c.font=(v?'bold ':'')+(T.city?'16px':'14px')+' sans-serif';c.fillStyle='#fff8e0';c.fillText(T.nm,x+1,y-15);c.fillStyle='#1a1424';c.fillText(T.nm,x,y-16);if(T.id==OW.home){c.font='10px sans-serif';c.fillText('(your bed)',x,y+16)}}
 for(const q of OW.q){if(q.st=='done')continue;const p=owQPos(q);if(!p)continue;c.font='bold 22px sans-serif';c.fillStyle='#1a1424';c.fillText('★',p.x*k+1,p.y*k+1);c.fillStyle=q.st=='ready'?'#7dff9a':'#ffd24a';c.fillText('★',p.x*k,p.y*k)}
 const w_=OWA.k=='world',px=(w_?P.x:OW.wpos.x)*k,py=(w_?P.y:OW.wpos.y)*k;c.save();c.translate(px,py);c.rotate(w_?P.a:0);c.fillStyle='#ff3a5a';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(10,0);c.lineTo(-7,-7);c.lineTo(-3,0);c.lineTo(-7,7);c.closePath();c.fill();c.stroke();c.restore();
 c.textAlign='left';c.font='12px sans-serif';c.fillStyle='#2a1a10';c.fillText('★ a job   ▼ a way down   arrow: you',10,S-10)}
function owMapClose(){if(!OWMAP)return;OWMAP=0;ov.style.display='none';ov.innerHTML='';state='play';keys={};mdown=0;try{lockPtr()}catch(e){}}

/* ---------------- start, save, continue ---------------- */
function owHasSave(){try{return !!localStorage.getItem(OWSAVE)}catch(e){return false}}
function owPlain(v,d){if(v==null||typeof v=='number'||typeof v=='string'||typeof v=='boolean')return true;if(d>2||typeof v!='object')return false;if(Array.isArray(v))return v.every(x=>owPlain(x,d+1));if(Object.getPrototypeOf(v)!==Object.prototype)return false;if('fr' in v||'hp' in v&&'x' in v)return false;return Object.keys(v).every(k=>owPlain(v[k],d+1))}
function owSave(){if(!OW)return;try{const P_={};for(const k in P){const v=P[k];if(!owPlain(v,0))continue;P_[k]=v}delete P_.mq;
 const O=Object.assign({},OW,{ko:0,exp:Array.from(OW.exp).join(''),arrive:null});localStorage.setItem(OWSAVE,JSON.stringify({v:2,OW:O,P:P_,Wp,W2:W2||null,kills,ver:typeof GAME_VER!='undefined'?GAME_VER:''}))}catch(e){console.warn('ow save',e)}}
function owReset(){try{ledSave('left')}catch(er){}ALLY=null;ALLYMSG=null;DBGT='';SHOPSAVE={};TIXRUN=0;TRIBT={};ARCP={};LOYAL=0;initAudio();musicStart();RUNMT='';MAPT='';CFG.mode='classic';seed=Math.random()*1e9|0;R=mul(seed);kills=0;fl=1;cause='';rsReset();
 W2=null;CURS=0;P={x:0,y:0,a:0,hp:100,mhp:100,dm:1,rf:1,sp:1,pw:{},cd:0,kick:0,hurt:0,last:0,hit:0,dash:0,chrono:0,chronoCd:0,nova:0,novaCd:0,dv:0,inv:0,bob:0,adr:0,ag:0,rl:1,mm:1,cdr:1,reload:0,sf:0,sh:0,zoom:0,pt:0,money:0};OWA=null;OWBIG=0;G3DWIN=null;OWFADE=null}
function owNewState(sd){return{v:3,inv:owInvNew(),stash:{w:[],arm:[]},house:null,homeHouse:0,shop:{},seed:sd,home:0,q:[],qn:0,dead:{},chOpen:{},us:{},udone:{},vis:[0],exp:new Uint8Array(OWNC*OWNC),done:0,days:0,wpos:null}}
/* making the world takes a moment: a card while it happens */
function owLoading(t,then){state='pick';ov.style.display='flex';ov.innerHTML=`<h1 class="pkh">${t}</h1><p class="pkp">Raising mesas, laying roads, building towns...</p>`;setTimeout(()=>{try{then()}catch(er){console.error(er);ov.innerHTML='<h1 class="pkh">Something went wrong</h1><p class="pkp">'+esc_(er&&er.message||er)+'</p>'}},60)}
function owStart(){if(gpuBad()){gpuBlock();return}const fresh=()=>{owReset();const sd=(Math.random()*2e9)|0;OW=owNewState(sd);Wp=OW.inv.w[0];P.ammo=MG();P.money=40;P.mhp=200;P.hp=200;
 owLoading('Making the territory',()=>{owWorldGen(OW.seed);ov.style.display='none';ov.innerHTML='';owEnterWorld(owStartAt());OWA.ban={t:6,nm:OWG.towns[0].nm,sub:'One life, 200 health. Esc to save.  M map  I inventory  B eat'};OWA.town=0;state='play';try{lockPtr()}catch(e){}})};
 if(owHasSave())choose('Open World','One huge territory of badlands, forests, fields, mountains, towns and places underground, made new for every world. Continue the one you have, or start a new world (the old one is lost).',[{n:'Continue',d:owSaveInfo()},{n:'New world',d:'A new territory: fists, $40, 200 health. One life - die and the world is gone.'}],k=>{if(k===0)owContinue();else fresh()});else fresh()}
function owSaveInfo(){try{const s=JSON.parse(localStorage.getItem(OWSAVE));return 'Carry on where you saved. '+(s.P.hp|0)+' health, $'+(s.P.money|0)+', '+(s.OW.done|0)+' jobs done, '+((s.Wp&&s.Wp.name)||'')+'.'}catch(e){return 'Carry on where you slept last.'}}
function owContinue(){let s=null;try{s=JSON.parse(localStorage.getItem(OWSAVE))}catch(e){}if(!s||!s.OW){owStart();return}owReset();OW=Object.assign(owNewState(s.OW.seed),s.OW);OW.exp=Uint8Array.from(String(s.OW.exp||'').padEnd(OWNC*OWNC,'0').split('').map(Number));OW.ko=0;
 Object.assign(P,s.P);P.mhp=Math.max(P.mhp|0,200);if(!(P.hp>0))P.hp=P.mhp;if(!OW.inv||!OW.inv.w){OW.inv=owInvNew();if(s.Wp&&!s.Wp.fist)OW.inv.w.push(s.Wp)}OW.inv.cur=Math.min(OW.inv.cur|0,OW.inv.w.length-1);Wp=OW.inv.w[OW.inv.cur];W2=null;kills=s.kills|0;if(Wp&&!Wp.m){P.ammo=MG();P.reload=0}if(W2)W2.am=-1;
 owLoading('Back to the territory',()=>{if(!OWG||OWG.sd!==(OW.seed|0))owWorldGen(OW.seed);owHouseApply();ov.style.display='none';ov.innerHTML='';owEnterWorld(OW.spos&&OW.spos.x?OW.spos:owStartAt());state='play';try{lockPtr()}catch(e){}})}
function owStartAtT(T){const b=T.b.find(b=>b.k=='hotel')||T.b[0],d=b.doors[0];return{x:d[0]+b.out[0]*3.5,y:d[1]+b.out[1]*3.5,a:Math.atan2(-b.out[1],-b.out[0])}}

/* ---------------- 0.9.375: inventory, weapons, armor, loot, shops, a house of your own ----------------
   You start with your fists. Weapons come from jobs, chests and the gunsmith; you carry up to 8 (1-8 or the scroll wheel to switch, I for the inventory).
   Armor (head, body, legs, feet) from the armory and chests takes a share off every hit (60% at most). Houses are for sale in most towns: a bed (sleep for
   free, wake up there), a trunk for what you don't carry, and room for the furniture the cabinetmaker sells. */
const OWFISTS=()=>Object.assign({},BRFIST,{am:-1,ow:1,lv:0});
const OWAT=['Leather','Hide','Studded','Iron','Steel','Gilded'],OWAS={head:['Hat','Cap','Helm'],body:['Duster','Vest','Coat','Cuirass'],legs:['Chaps','Breeches','Greaves'],feet:['Boots','Spurred Boots']},OWAD={head:.03,body:.05,legs:.035,feet:.02},OWSLN={head:'Head',body:'Body',legs:'Legs',feet:'Feet'};
const OWFURN=[{k:'bed',nm:'Bed',m:3016,p:40,h:.4,pr:.5},{k:'table',nm:'Round table',m:3000,p:25,h:.32,pr:.32},{k:'chair',nm:'Chair',m:3001,p:10,h:.5,pr:.2},{k:'stool',nm:'Stool',m:3038,p:8,h:.3,pr:.15},{k:'desk',nm:'Desk',m:3021,p:40,h:.5,pr:.5},
 {k:'shelf',nm:'Shelves',m:3022,p:35,h:1.2,pr:.4},{k:'bottles',nm:'Bottle shelf',m:3017,p:30,h:1.1,pr:.3},{k:'rack',nm:'Gun rack',m:3011,p:45,h:1,pr:.4},{k:'bar',nm:'Bar counter',m:3002,p:60,h:.48,pr:.5},{k:'piano',nm:'Piano',m:3003,p:160,h:.7,pr:.45},
 {k:'dart',nm:'Dartboard',m:3024,p:20,h:1.1,pr:.3},{k:'wheel',nm:'Wagon wheel',m:3019,p:15,h:.9,pr:.3},{k:'counter',nm:'Glass counter',m:3012,p:55,h:.45,pr:.5},{k:'hay',nm:'Hay bale',m:25,p:6},{k:'coffin',nm:'Coffin',m:3008,p:30,h:.95,pr:.25},{k:'roul',nm:'Roulette table',m:3037,p:320,h:.35,pr:.5}];
function owInvNew(){return{w:[OWFISTS()],cur:0,arm:[],eq:{head:-1,body:-1,legs:-1,feet:-1},band:0,furn:{},food:{bread:2}}}
function owGenW(lvl){const sv=R;R=Math.random;let w;try{w=genW(WT.filter(x=>x.m||WM[x.t])[Math.floor(Math.random()*WT.filter(x=>x.m||WM[x.t]).length)])}finally{R=sv}lvl=Math.max(1,lvl|0);w.dmg=Math.max(1,Math.round(w.dmg*(1+(lvl-1)*.06)));w.lv=lvl;w.price=Math.round((38+lvl*11)*(.85+Math.random()*.3));return w}
function owGenA(lvl,slot){slot=slot||['head','body','body','legs','feet'][Math.floor(Math.random()*5)];const tier=Math.max(0,Math.min(5,Math.floor((lvl-1)/2.4+Math.random()*1.3))),ns=OWAS[slot];
 return{slot,tier,nm:OWAT[tier]+' '+ns[Math.floor(Math.random()*ns.length)],def:Math.round(OWAD[slot]*(tier+1)*1000)/1000,price:Math.round((22+tier*34)*(slot=='body'?1.4:1)*(.9+Math.random()*.2))}}
function owArmor(){if(!OW||!OW.inv)return 1;let s=0;for(const k in OW.inv.eq){const i=OW.inv.eq[k];if(i>=0&&OW.inv.arm[i])s+=OW.inv.arm[i].def}return 1-Math.min(.6,s)}
function owWName(w){return(w.name||w.k)+(w.lv?' (Lv '+w.lv+')':'')}
function owAddW(w){const I=OW.inv;if(I.w.length>=8){owMsg('YOU CAN\'T CARRY MORE WEAPONS (8)',2.6);return false}w.am=-1;I.w.push(w);owMsg('NEW WEAPON: '+owWName(w).toUpperCase()+'  ['+I.w.length+']',3);return true}
function owAddA(a){OW.inv.arm.push(a);owMsg('NEW ARMOR: '+a.nm.toUpperCase(),3);/* wear it if that slot is empty */const I=OW.inv;if(I.eq[a.slot]<0)I.eq[a.slot]=I.arm.length-1}
function owSlot(i){const I=OW&&OW.inv;if(!I||i<0||i>=I.w.length||i==I.cur||P.deadT>0)return;if(Wp)Wp.am=P.ammo;I.cur=i;Wp=I.w[i];W2=null;P.ammo=Wp.m?0:(Wp.am<0||Wp.am==null?MG():Math.min(Wp.am,MG()));P.reload=0;P.cd=P.cdMax=.35;ads=0;P.zoom=0;snd(420,.07,'square',.05,120)}
function owCycle(d){const I=OW&&OW.inv;if(!I||I.w.length<2)return;owSlot((I.cur+d+I.w.length)%I.w.length)}
function owDropW(i){const I=OW.inv;if(i<=0||i>=I.w.length)return;if(I.cur==i)owSlot(0);I.w.splice(i,1);if(I.cur>i)I.cur--;Wp=I.w[I.cur]}
/* a chest: money and one thing */
function owLoot(c){const lv=OWA&&OWA.k=='under'?fl:owLvl(P.x,P.y),bl=c&&c.bl||OWA&&OWA.k=='under'&&OWG.ents[OWA.id]&&OWG.ents[OWA.id].cit,m=8+Math.floor(Math.random()*10)+lv*4+(bl?40:0),r=Math.random();P.money=Math.min(MAXM(),(P.money|0)+m);snd(500,.3,'sine',.08,500);
 if(bl&&Math.random()<.4){const U=owUniq();const nm=U.w?U.w.name:U.a.nm;choose('A blighted chest','$'+m+' and something nobody else has:',[Object.assign({n:nm,d:U.w?'A unique weapon. Far stronger than anything sold.':'Unique armor ('+OWSLN[U.a.slot]+'): takes '+Math.round(U.a.def*100)+'% off every hit.'},U.w?{t:wtag(U.w),w:U.w}:{})],()=>{state='play';if(U.w){if(!owAddW(U.w))OW.stash.w.push(U.w)}else owAddA(U.a)});snd(990,.4,'triangle',.08,300);return}
 let it,txt;if(r<.4){it=owGenW(lv+1);txt=owWName(it)}else if(r<.72){it=owGenA(lv+1);txt=it.nm+' ('+OWSLN[it.slot]+', -'+Math.round(it.def*100)+'% damage)'}else if(r<.9){it={band:1+Math.floor(Math.random()*3)};txt=it.band+' bandage'+(it.band>1?'s':'')}else it=null;
 if(!it){const ps=rareSlip(sampleRew(POW.filter(p=>!p.stat&&powOk(p)),3+(P.pw.opt|0)));choose('A chest','$'+m+' and something stranger. Pick one.',ps,i=>{if(i>=0)give(ps[i]);state='play'},'Take none');return}
 choose('A chest','You find $'+m+' and:',[Object.assign({n:txt,d:it.slot?'Armor. Wear it from the inventory (I).':it.band?'Heal 50 health each, from the inventory (I).':'A weapon for your inventory (I, or 1-8).'},it.k?{t:wtag(it),w:it}:{})],()=>{state='play';if(it.band)OW.inv.band+=it.band;else if(it.slot)owAddA(it);else if(!owAddW(it))P.money+=Math.round(it.price/2)})}
/* the inventory (I): weapons, armor, bandages, furniture; at your trunk, the trunk too */
function owInv(trunk){if(state!='play'&&!OWMAP)return;OWMAP=1;state='pick';document.exitPointerLock?.();keys={};mdown=0;ov.style.display='flex';const I=OW.inv,inH=owInHouse(),ST=OW.stash||(OW.stash={w:[],arm:[]});
 const B=(id,t,dis)=>`<button data-a="${id}" style="min-width:0;padding:.3vmin 1.2vmin;margin-left:.6vmin;font-size:min(1.9vmin,12px)"${dis?' disabled':''}>${t}</button>`;
 const row=(l,r)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:1vmin;margin:.4vmin 0;padding:.4vmin .8vmin;background:#ffffff10;border-radius:4px"><span>${l}</span><span style="white-space:nowrap">${r}</span></div>`;
 const col=(h,body)=>`<div style="flex:1;min-width:min(28vw,260px);max-width:340px;max-height:70vh;overflow:auto;text-align:left;font-size:min(2.1vmin,14px);color:#f7eed6"><b style="color:#ffd24a">${h}</b>${body}</div>`;
 const wl=I.w.map((w,i)=>row((i+1)+'. '+esc_(owWName(w))+(i==I.cur?' <i style="color:#7dff9a">(in hand)</i>':''),(i!=I.cur?B('eq'+i,'Hold'):'')+(i>0?B(trunk?'sw'+i:'dw'+i,trunk?'To trunk':'Drop'):''))).join('');
 const al=I.arm.map((a,i)=>{const on=I.eq[a.slot]==i;return row(esc_(a.nm)+' <small style="opacity:.7">'+OWSLN[a.slot]+' -'+Math.round(a.def*100)+'%</small>'+(on?' <i style="color:#7dff9a">(worn)</i>':''),(on?B('ao'+i,'Take off'):B('aw'+i,'Wear'))+B(trunk?'sa'+i:'da'+i,trunk?'To trunk':'Drop'))}).join('')||'<br><small style="opacity:.7">None yet. The armory sells it; chests have it.</small>';
 const fu=Object.keys(I.furn).filter(k=>I.furn[k]>0).map(k=>{const f=OWFURN.find(q=>q.k==k);return row(esc_(f.nm)+' x'+I.furn[k],B('pf'+k,'Place',!inH))}).join('');
 let html=`<div style="display:flex;flex-direction:column;align-items:center;gap:1.2vmin;max-width:96vw"><h1 class="pkh" style="margin:0">${trunk?'Your Trunk':'Inventory'}</h1><div style="display:flex;gap:2.4vmin;flex-wrap:wrap;justify-content:center">`;
 html+=col('Weapons ('+I.w.length+'/8)',wl);
 const fl_=OWFOOD.filter(f=>(I.food||{})[f.k]>0).map(f=>row(esc_(f.nm)+' x'+I.food[f.k]+' <small style="opacity:.7">+'+f.h+'</small>',B('fo'+f.k,'Eat',P.hp>=P.mhp))).join('');
 html+=col('Armor  -  '+Math.round((1-owArmor())*100)+'% less damage',al+`<br><b style="color:#ffd24a">Things</b>`+row('Bandages x'+I.band,B('band','Use',!I.band||P.hp>=P.mhp))+fl_+(fu?`<br><b style="color:#ffd24a">Furniture</b>${inH?'':'<br><small style="opacity:.7">Place it inside your house.</small>'}`+fu:''));
 if(trunk)html+=col('In the trunk',ST.w.map((w,i)=>row(esc_(owWName(w)),B('tw'+i,'Take'))).join('')+ST.arm.map((a,i)=>row(esc_(a.nm)+' <small style="opacity:.7">'+OWSLN[a.slot]+'</small>',B('ta'+i,'Take'))).join('')||'<br><small style="opacity:.7">Empty.</small>');
 html+=`</div><small style="opacity:.6;color:#f7eed6">$${P.money|0}  &middot;  1-8 or the scroll wheel switch weapons</small><button id="owmx" style="min-width:0;padding:1vmin 4vmin">Close (I)</button></div>`;
 ov.innerHTML=html;document.getElementById('owmx').onclick=owMapClose;
 for(const b of ov.querySelectorAll('button[data-a]'))b.onclick=()=>{const a=b.dataset.a,c=a.slice(0,2),i=a.slice(2);
  if(a=='band'){I.band--;P.hp=Math.min(P.mhp,P.hp+50*(typeof htMul=='function'?htMul():1));snd(700,.15,'sine',.06,300)}
  else if(c=='eq')owSlot(+i);else if(c=='dw')owDropW(+i);
  else if(c=='sw'){const w=I.w[+i];owDropW(+i);w.am=-1;ST.w.push(w)}
  else if(c=='tw'){if(I.w.length<8){I.w.push(ST.w.splice(+i,1)[0])}}
  else if(c=='aw'){const A=I.arm[+i];I.eq[A.slot]=+i}else if(c=='ao'){I.eq[I.arm[+i].slot]=-1}
  else if(c=='da'||c=='sa'){const A=I.arm[+i];for(const k in I.eq){if(I.eq[k]==+i)I.eq[k]=-1;else if(I.eq[k]>+i)I.eq[k]--}I.arm.splice(+i,1);if(c=='sa')ST.arm.push(A)}
  else if(c=='ta'){I.arm.push(ST.arm.splice(+i,1)[0])}
  else if(c=='pf'){owMapClose();owPlace(i);return}
  else if(c=='fo'){OWA.eatT=0;owEat(i)}
  OWMAP=0;owInv(trunk)}}
/* ---------------- shops ---------------- */
function owStock(T,kind,n,mk){const k=kind+T.id,S=OW.shop||(OW.shop={});if(!S[k]||S[k].day!==OW.days){S[k]={day:OW.days,items:Array.from({length:n},()=>mk())}}return S[k].items}
function owGuns(T){const lv=owLvl(T.x,T.y)+1,stock=owStock(T,'g',5,()=>owGenW(lv+Math.floor(Math.random()*3)-1));
 const items=stock.map(w=>({n:owWName(w)+'  -  $'+w.price,t:wtag(w),d:wdesc(w),w}));items.push({n:'Sell a weapon',d:'Half what it is worth.'},{n:'Leave',d:''});
 choose('Gunsmith','"Finest irons in the territory." You have $'+(P.money|0)+'.',items,k=>{state='play';if(k<0||k>=items.length-1)return;
  if(k==items.length-2){const ws=OW.inv.w.map((w,i)=>({w,i})).filter(o=>o.i>0);if(!ws.length){owMsg('"Nothing there I want."',2.2);return}setTimeout(()=>choose('Sell a weapon','"Let\'s see what you\'ve got."',ws.map(o=>({n:owWName(o.w)+'  -  $'+Math.round((o.w.price||40)/2),t:wtag(o.w),d:wdesc(o.w),w:o.w})),j=>{state='play';if(j<0)return;const o=ws[j];P.money=Math.min(MAXM(),(P.money|0)+Math.round((o.w.price||40)/2));owDropW(o.i);snd(880,.08,'triangle',.06,200)},'Keep them'),50);return}
  const w=stock[k];if((P.money|0)<w.price){owMsg('"Come back with the money."',2.4);snd(160,.2,'square',.06,-60);return}if(OW.inv.w.length>=8){owMsg('YOU CAN\'T CARRY MORE WEAPONS (8)',2.6);return}P.money-=w.price;stock.splice(k,1);owAddW(w);snd(520,.12,'triangle',.08,300)})}
function owArmory(T){const lv=owLvl(T.x,T.y)+1,stock=owStock(T,'a',5,()=>owGenA(lv)),I=OW.inv;
 const worn=s=>{const i=I.eq[s];return i>=0?I.arm[i].nm+' (-'+Math.round(I.arm[i].def*100)+'%)':'nothing'};
 const items=stock.map(a=>({n:a.nm+'  -  $'+a.price,d:OWSLN[a.slot]+'. Takes '+Math.round(a.def*100)+'% off every hit. You wear: '+worn(a.slot)+'.'}));items.push({n:'Leave',d:''});
 choose('Armory','"Leather, iron, steel - whatever keeps you breathing." You have $'+(P.money|0)+'.',items,k=>{state='play';if(k<0||k>=stock.length)return;const a=stock[k];if((P.money|0)<a.price){owMsg('"Come back with the money."',2.4);snd(160,.2,'square',.06,-60);return}P.money-=a.price;stock.splice(k,1);I.arm.push(a);I.eq[a.slot]=I.arm.length-1;owMsg('WEARING '+a.nm.toUpperCase(),2.6);snd(520,.12,'triangle',.08,300)})}
function owFurnShop(T){const items=OWFURN.map(f=>({n:f.nm+'  -  $'+f.p,d:OW.house?'Goes in your inventory; place it inside your house (I).':'You need a house to put it in.'}));items.push({n:'Leave',d:''});
 choose('Cabinetmaker','"Every home needs a little something." You have $'+(P.money|0)+'.',items,k=>{state='play';if(k<0||k>=OWFURN.length)return;const f=OWFURN[k];if((P.money|0)<f.p){owMsg('"Come back with the money."',2.4);return}P.money-=f.p;OW.inv.furn[f.k]=(OW.inv.furn[f.k]||0)+1;owMsg('BOUGHT: '+f.nm.toUpperCase(),2.4);snd(520,.12,'triangle',.08,300)})}
function owStore(T){const items=[{n:'Bandages  -  $8',d:'Heal 50 health. Kept in your inventory (I).',c:8},{n:'Five bandages  -  $35',d:'Heal 50 health each.',c:35},{n:'A tonic  -  $90',d:'Pick one of three upgrades.',c:90},{n:'Leave',d:'',c:0}];
 choose('General Store','"Take a look, friend." You have $'+(P.money|0)+'.',items,k=>{state='play';const it=items[k];if(!it||!it.c)return;if((P.money|0)<it.c){owMsg('"You can\'t afford that."',2.4);snd(160,.2,'square',.06,-60);return}P.money-=it.c;
  if(k==0)OW.inv.band++;else if(k==1)OW.inv.band+=5;else{const sv=R;R=mul((Math.random()*1e9)|0);const ps=rareSlip(sampleRew(POW.filter(powOk),3+(P.pw.opt|0)).map(rollP));R=sv;setTimeout(()=>choose('A tonic','Pick one.',ps,j=>{if(j>=0)give(ps[j]);else P.money+=90;state='play'},'Take none'),50)}snd(700,.15,'sine',.06,300)})}
/* ---------------- your house ---------------- */
function owHouseB(){if(!OW||!OW.house||!OWG)return null;const T=OWG.towns[OW.house.t];return T&&T.b[OW.house.b]}
function owHousePrice(b){const T=OWG.towns[b.town];return Math.round((180+owLvl(T.x,T.y)*35)*(T.city?1.5:1)*(1+(b.u1-b.u0-5)*.08)*(b.st>1?1.3:1))}
function owInHouse(){const b=owHouseB();if(!b||!OWA||OWA.k!='world')return false;return b.cells.some(([u,v])=>{const[x,y]=b.XY(u,v);return(P.x|0)==x&&(P.y|0)==y})}
/* the house's sign, bed, trunk and furniture are put into the world (after it is made, and again when anything changes) */
function owHouseApply(){const b=owHouseB();if(!b)return;const G=OWG,tid=d=>{const k=JSON.stringify(d);if(G.tdk[k])return G.tdk[k];G.td.push(d);G.tdk[k]=G.td.length;if(TX&&TX.length<G.td.length){TX.push(null);TU.push(null);TIN.push(null);if(TUM)TUM.push(null)}return G.tdk[k]};
 for(let u=b.u0;u<=b.u1;u++){const[x,y]=b.XY(u,0),i=y*G.n+x,v=G.g[i];if(v&&G.td[v-1].k=='front2'){const d=Object.assign({},G.td[v-1],{nm:'HOME'});G.g[i]=tid(d)}}
 for(const d of G.doors){const x=d.i%G.n,y=(d.i/G.n)|0;if(b.doors.some(q=>(q[0]|0)==x&&(q[1]|0)==y)){d.id=tid(Object.assign({},G.td[d.id-1],{nm:'HOME'}))}}
 if(!OW.house.furn){OW.house.furn=[{k:'bed',x:b.bed.x,y:b.bed.y,yaw:b.yawS},{k:'trunk',x:b.trunk.x,y:b.trunk.y,yaw:b.yawS}]}
 for(const f of OW.house.furn)owFurnProp(f,1)}
function owFurnProp(f,add){const G=OWG,ck=((f.y/OWCS)|0)*OWNC+((f.x/OWCS)|0),i=((f.y|0)*G.n+(f.x|0));let L=G.props.get(ck);if(!L)G.props.set(ck,L=[]);
 if(!add){const k=L.findIndex(p=>p.owf===f);if(k>=0)L.splice(k,1);G.blk[i]=0;if(typeof blk!='undefined'&&blk&&blk.length==G.blk.length)blk[i]=0;return}
 if(L.some(p=>p.owf===f))return;const F=f.k=='trunk'?{m:3021,h:.5,pr:.5}:OWFURN.find(q=>q.k==f.k)||{m:3000};const m=F.m;L.push({x:f.x,y:f.y,m,yaw:f.yaw||0,h:F.h||(m<1000?PROP_H[m]:.6),pr:F.pr||(m<1000?PROP_R[m]:.35),cell:i,owf:f});G.blk[i]=1;if(typeof blk!='undefined'&&blk&&blk.length==G.blk.length)blk[i]=1}
function owRebuild(){if(!OWBIG||!OWB||!SW)return;const w=owWin(OWB.cx,OWB.cy);G3DWIN=w;OWB.job=null;OWB.ncx=OWB.cx;OWB.ncy=OWB.cy;PRP=owWinProps(w);for(const id of owTexNeed(w))owTexSet(id);const it=g3dBuildG(0);let r_;while(!(r_=it.next()).done);swBuild(r_.value);G3D.last=r_.value}
function owBuyHouse(b){const pr=owHousePrice(b),T=OWG.towns[b.town];if(OW.house){choose('Land agent','"You own a house in '+OWG.towns[OW.house.t].nm+' already. Sell that one first?"',[{n:'Sell it and buy this one  -  $'+(pr-Math.round(owHousePrice(owHouseB())*.6)),d:'Your furniture comes with you (to your inventory); the trunk\'s contents too.'},{n:'Leave',d:''}],k=>{state='play';if(k!==0)return;const cost=pr-Math.round(owHousePrice(owHouseB())*.6);if((P.money|0)<cost){owMsg('"Money first."',2.4);return}P.money-=cost;owSellHouse();owTakeHouse(b)});return}
 choose('A house for sale','"'+(b.st>1?'Two storeys, ':'')+'sound walls, a bed and a trunk. Yours for $'+pr+'." You have $'+(P.money|0)+'.',[{n:'Buy it  -  $'+pr,d:'Sleep here for free and wake up here. Furnish it from the cabinetmaker.'},{n:'Leave',d:''}],k=>{state='play';if(k!==0)return;if((P.money|0)<pr){owMsg('"Come back with the money."',2.4);snd(160,.2,'square',.06,-60);return}P.money-=pr;owTakeHouse(b)})}
function owTakeHouse(b){OW.house={t:b.town,b:b.id,furn:null};owHouseApply();OW.homeHouse=1;owRebuild();owMsg('THE HOUSE IS YOURS',3.4);snd(660,.15,'triangle',.08,200);setTimeout(()=>snd(990,.3,'triangle',.08,200),150);owSave()}
function owSellHouse(){const b=owHouseB();if(!b)return;for(const f of OW.house.furn){owFurnProp(f,0);if(f.k!='bed'&&f.k!='trunk')OW.inv.furn[f.k]=(OW.inv.furn[f.k]||0)+1}const G=OWG;for(let u=b.u0;u<=b.u1;u++){const[x,y]=b.XY(u,0),i=y*G.n+x,v=G.g[i];if(v&&G.td[v-1].k=='front2'){const k=JSON.stringify(Object.assign({},G.td[v-1],{nm:'FOR SALE'}));if(G.tdk[k])G.g[i]=G.tdk[k]}}OW.house=null;OW.homeHouse=0}
function owPlace(k){const b=owHouseB();if(!owInHouse()){owMsg('PLACE FURNITURE INSIDE YOUR HOUSE',2.4);return}const x=Math.floor(P.x+Math.cos(P.a)*1.2),y=Math.floor(P.y+Math.sin(P.a)*1.2);
 const ok=b.cells.some(([u,v])=>{const[cx,cy]=b.XY(u,v);return cx==x&&cy==y});const i=y*OWWS+x;if(!ok||OWG.blk[i]||OWG.g[i]||b.doors.some(d=>Math.abs(d[0]-x-.5)+Math.abs(d[1]-y-.5)<2)){owMsg('NO ROOM THERE - FACE AN EMPTY SPOT',2.4);return}
 const f={k,x:x+.5,y:y+.5,yaw:Math.atan2(P.x-(x+.5),P.y-(y+.5))};OW.inv.furn[k]--;OW.house.furn.push(f);owFurnProp(f,1);owRebuild();snd(300,.15,'square',.05,-60);owSave()}
function owPickUp(f){owFurnProp(f,0);OW.house.furn=OW.house.furn.filter(q=>q!==f);OW.inv.furn[f.k]=(OW.inv.furn[f.k]||0)+1;owRebuild();snd(500,.1,'square',.05,100);owSave()}

/* ---------------- 0.9.376: food, unique things ---------------- */
const OWFOOD=[{k:'coffee',nm:'Coffee',h:6,p:2},{k:'bread',nm:'Bread',h:10,p:3},{k:'jerky',nm:'Jerky',h:12,p:4},{k:'beer',nm:'Beer',h:5,p:2},{k:'whiskey',nm:'Whiskey',h:9,p:4},{k:'stew',nm:'Bowl of stew',h:20,p:6},{k:'pie',nm:'Apple pie',h:25,p:9},{k:'steak',nm:'Steak and beans',h:40,p:14}];
const OWMENU={food:['coffee','bread','stew','pie','steak'],bar:['beer','whiskey','jerky'],store:['jerky','bread']};
function owFoodShop(T,kind){const ks=OWMENU[kind],items=ks.map(k=>{const f=OWFOOD.find(q=>q.k==k);return{n:f.nm+'  -  $'+f.p,d:'Heals '+f.h+'. Kept in your inventory; B eats.',f}});items.push({n:'Leave',d:''});
 choose(kind=='bar'?'Bartender':'Cook',kind=='bar'?'"What\'ll it be?" You have $'+(P.money|0)+'.':'"Hungry? Sit, eat, or take it with you." You have $'+(P.money|0)+'.',items,k=>{state='play';const it=items[k];if(!it||!it.f)return;if((P.money|0)<it.f.p){owMsg('"That\'s not enough, friend."',2.2);return}P.money-=it.f.p;const F=OW.inv.food||(OW.inv.food={});F[it.f.k]=(F[it.f.k]||0)+1;owMsg('BOUGHT: '+it.f.nm.toUpperCase()+'  (B TO EAT)',2.4);snd(700,.12,'sine',.06,200)})}
/* B: eat the thing that fills the hole best (or the smallest if you are nearly full) */
function owEat(k){const F=OW.inv.food||{};if(P.hp>=P.mhp&&!k){owMsg('YOU\'RE NOT HUNGRY',1.6);return}if(OWA.eatT>OWA.t)return;let best=null;const miss=P.mhp-P.hp;
 if(k)best=OWFOOD.find(f=>f.k==k&&F[k]>0);else for(const f of OWFOOD){if(!(F[f.k]>0))continue;if(!best||(f.h<=miss?(best.h>miss||f.h>best.h):(best.h>miss&&f.h<best.h)))best=f}
 if(!best){owMsg('NOTHING TO EAT  -  RESTAURANTS SELL FOOD',2.2);return}F[best.k]--;P.hp=Math.min(P.mhp,P.hp+best.h);OWA.eatT=OWA.t+.8;owMsg('ATE '+best.nm.toUpperCase()+'  +'+best.h,1.6);snd(500,.08,'sine',.05,-100);setTimeout(()=>snd(420,.08,'sine',.05,-100),110)}
/* unique things: named weapons stronger than anything in a shop, armor better than steel; they come out of the Blight (its chests and the Black Citadel) */
const OWUNIQ=[{nm:'Hellmouth',t:'Scattergun'},{nm:'Widowmaker',t:'Sniper'},{nm:'Ashen Reaper',t:'Reaper axe'},{nm:'The Last Word',t:'Hand cannon'},{nm:'Cinderstorm',t:'Flamethrower'},{nm:'Grave Bell',t:'Quake hammer'},{nm:'Nightfang',t:'Twin daggers'},{nm:'Black Lance',t:'Lance'},{nm:'Hornet Queen',t:'Needler'},{nm:'Brimstone',t:'Grenade launcher'},{nm:'Old Thunder',t:'Minigun'},{nm:'Moonblade',t:'Ninja sword'}];
const OWUNIQA=[{slot:'head',nm:'Crown of Cinders',def:.13},{slot:'body',nm:'Blackiron Cuirass',def:.22},{slot:'legs',nm:'Ashwalker Greaves',def:.15},{slot:'feet',nm:'Ember-Shod Boots',def:.1},{slot:'body',nm:'Duster of the Damned',def:.2},{slot:'head',nm:'Hangman\'s Hood',def:.12}];
function owUniq(){const have=new Set((OW.inv.w.concat((OW.stash||{w:[]}).w)).map(w=>w.uq)),pool=OWUNIQ.filter(u=>!have.has(u.nm)&&WT.some(x=>x.t==u.t));if(Math.random()<.35||!pool.length){const ha=new Set(OW.inv.arm.map(a=>a.nm)),pa=OWUNIQA.filter(a=>!ha.has(a.nm));if(pa.length){const a=Object.assign({tier:6,price:600,uq:1},pa[Math.floor(Math.random()*pa.length)]);return{a}}}
 const u=pool[Math.floor(Math.random()*pool.length)]||OWUNIQ[0],sv=R;R=Math.random;let w;try{w=genW(WT.find(x=>x.t==u.t))}finally{R=sv}w.dmg=Math.round(w.dmg*1.85);w.rate*=1.15;w.lv=15;w.uq=u.nm;w.name='★ '+u.nm;w.price=600;return{w}}
/* 0.9.377 the main menu's secret way in: type O then W */
let OWSEC=0;window.addEventListener('keydown',e=>{try{if(!ov||ov.style.display=='none'||!document.getElementById('go'))return;const k=(e.key||'').toLowerCase();
 if(k=='o'){OWSEC=performance.now();return}if(k=='w'&&OWSEC&&performance.now()-OWSEC<2500){OWSEC=0;e.preventDefault();owStart();return}OWSEC=0}catch(er){}},true);
