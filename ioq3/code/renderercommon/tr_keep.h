/* Arberia: pictures out of the paks stay on the graphics card from one floor to the next, so a new floor only reads what it doesn't have yet.
   Included by both renderers' tr_image.c. GPL v2 or later. */
#define KEEP_MAX 6144
#define KEEP_AGE 6					// floors a picture may go unused
#define KEEP_BYTES 268435456.0		// and what the unused ones may take up
typedef struct { image_t im; int age, next; } keep_t;
static keep_t	*keep;
static int		keepN, keepHash[1024], keepAge;
static float	keepKey[8];

static unsigned KeepSlot( const char *n ) { unsigned h = 0; while ( *n ) h = h * 31 + (unsigned char)*n++; return h & 1023; }

static void KeepRehash( void ) {
	int i, n = 0;
	for ( i = 0; i < 1024; i++ ) keepHash[i] = -1;
	for ( i = 0; i < keepN; i++ ) {
		unsigned h;
		if ( !keep[i].im.texnum ) continue;
		if ( n != i ) keep[n] = keep[i];
		h = KeepSlot( keep[n].im.imgName ); keep[n].next = keepHash[h]; keepHash[h] = n++;
	}
	keepN = n;
}

static void KeepClear( void ) {
	int i;
	for ( i = 0; i < keepN; i++ ) if ( keep[i].im.texnum ) { qglDeleteTextures( 1, &keep[i].im.texnum ); keep[i].im.texnum = 0; }
	keepN = 0; KeepRehash();
}

// what goes into a picture besides its file: a change means reading everything again
static void KeepCheck( void ) {
	float k[8];
	memset( k, 0, sizeof k );
	k[0] = r_picmip->value; k[1] = r_roundImagesDown->value; k[2] = r_texturebits->value; k[3] = r_greyscale->value + 2 * gl_filter_min;
	k[4] = r_intensity->value; k[5] = glConfig.deviceSupportsGamma ? -1 : r_gamma->value; k[6] = tr.overbrightBits; k[7] = r_simpleMipMaps->value + 2 * r_colorMipLevels->value;
	if ( memcmp( k, keepKey, sizeof k ) ) {
		int i;
		// ones in use on this floor belong to tr.images as well: leave those alone and just forget them
		for ( i = 0; i < keepN; i++ ) if ( keep[i].im.texnum && keep[i].age != keepAge ) qglDeleteTextures( 1, &keep[i].im.texnum );
		for ( i = 0; i < keepN; i++ ) keep[i].im.texnum = 0;
		KeepRehash(); memcpy( keepKey, k, sizeof k );
	}
}

static qboolean KeepInPak( const char *name ) {
	static const char *const E[3] = { "png", "jpg", "tga" };
	char b[MAX_QPATH]; int i;
	if ( ri.FS_FileIsInPAK( name, NULL ) == 1 ) return qtrue;
	COM_StripExtension( name, b, sizeof b );
	for ( i = 0; i < 3; i++ ) if ( ri.FS_FileIsInPAK( va( "%s.%s", b, E[i] ), NULL ) == 1 ) return qtrue;
	return qfalse;
}

static keep_t *KeepFind( const char *name, imgType_t type, imgFlags_t flags ) {
	int i;
	if ( !keep ) return NULL;
	for ( i = keepHash[KeepSlot( name )]; i >= 0; i = keep[i].next )
		if ( keep[i].im.texnum && keep[i].im.type == type && keep[i].im.flags == flags && !strcmp( keep[i].im.imgName, name ) ) return &keep[i];
	return NULL;
}

static image_t *KeepUse( const char *name, imgType_t type, imgFlags_t flags ) {
	keep_t *k; image_t *im; long hash;
	KeepCheck();
	k = KeepFind( name, type, flags );
	if ( !k || tr.numImages == MAX_DRAWIMAGES ) return NULL;
	k->age = keepAge;
	im = tr.images[tr.numImages++] = ri.Hunk_Alloc( sizeof( image_t ), h_low );
	*im = k->im; im->frameUsed = 0;
	hash = generateHashValue( name ); im->next = hashTable[hash]; hashTable[hash] = im;
	return im;
}

static void KeepAdd( const image_t *im, imgFlags_t asked ) {
	keep_t *k; unsigned h;
	if ( !keep ) { keep = calloc( KEEP_MAX, sizeof *keep ); if ( !keep ) return; keepN = 0; KeepRehash(); }
	if ( keepN >= KEEP_MAX || im->flags != asked || KeepFind( im->imgName, im->type, im->flags ) ) return;
	k = &keep[keepN]; k->im = *im; k->age = keepAge;
	h = KeepSlot( im->imgName ); k->next = keepHash[h]; keepHash[h] = keepN++;
}

static qboolean KeepHas( GLuint tex ) {
	static byte bits[8192]; static int at = -1; int i;
	if ( tex == 0 ) { at = -1; return qfalse; }
	if ( at != keepAge ) { at = keepAge; memset( bits, 0, sizeof bits ); for ( i = 0; i < keepN; i++ ) if ( keep[i].im.texnum < 65536 ) bits[keep[i].im.texnum >> 3] |= 1 << ( keep[i].im.texnum & 7 ); }
	if ( tex < 65536 ) return ( bits[tex >> 3] >> ( tex & 7 ) ) & 1;
	for ( i = 0; i < keepN; i++ ) if ( keep[i].im.texnum == tex ) return qtrue;
	return qfalse;
}

// a floor is over: what hasn't been needed for a while goes
static void KeepSweep( void ) {
	int i, a; double sum = 0;
	for ( a = 0; a <= KEEP_AGE; a++ ) for ( i = 0; i < keepN; i++ ) {
		if ( !keep[i].im.texnum || keepAge - keep[i].age != a ) continue;
		sum += keep[i].im.uploadWidth * (double)keep[i].im.uploadHeight * 5.34;
		if ( a > 0 && sum > KEEP_BYTES ) { qglDeleteTextures( 1, &keep[i].im.texnum ); keep[i].im.texnum = 0; }
	}
	for ( i = 0; i < keepN; i++ ) if ( keep[i].im.texnum && keepAge - keep[i].age > KEEP_AGE ) { qglDeleteTextures( 1, &keep[i].im.texnum ); keep[i].im.texnum = 0; }
	KeepRehash(); keepAge++;
}

