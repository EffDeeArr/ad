/*
"Copy Run as Image": draws the run as a picture of its own (logo, stat tiles, powers, weapons), the way runshare.js
did it before the engine change. Nothing on the screen is used, so the picture is the same at every resolution.
The game leaves the run in the cvar arb_rc, one item per line, fields split by tabs.
arb_copied: 1 copied, 2 kept as screenshots/arberia-run-*.png, 3 neither
*/
#include "client.h"
#include <zlib.h>

int Sys_SetClipboardImage( const byte *bgr, int width, int height );

typedef struct { int w, h; byte *p; } rcimg_t;	// rgba

static byte *rcB;	// bgr, bottom row first
static byte *rcC;	// coverage while a line is drawn
static int rcW, rcH;
static float rcX, rcY, rcCos = 1, rcSin;
static rcimg_t rcFont;

static void At( float x, float y, float deg ) { rcX = x; rcY = y; rcCos = cos( deg ); rcSin = sin( deg ); }
static void Flat( void ) { At( 0, 0, 0 ); }

static void Mix( int x, int y, int rgb, float a ) {
	byte *d;
	if ( x < 0 || y < 0 || x >= rcW || y >= rcH || a <= 0 )
		return;
	if ( a > 1 )
		a = 1;
	d = rcB + ( ( rcH - 1 - y ) * rcW + x ) * 3;
	d[0] += (int)floor( ( ( rgb & 255 ) - d[0] ) * a + .5f );
	d[1] += (int)floor( ( ( rgb >> 8 & 255 ) - d[1] ) * a + .5f );
	d[2] += (int)floor( ( ( rgb >> 16 & 255 ) - d[2] ) * a + .5f );
}

static void Put( float (*t)[2], int n ) {
	int i;
	for ( i = 0; i < n; i++ ) {
		float x = t[i][0], y = t[i][1];
		t[i][0] = rcX + x * rcCos - y * rcSin;
		t[i][1] = rcY + x * rcSin + y * rcCos;
	}
}

static void Fill( float (*t)[2], int n, int rgb, float a ) {
	float *acc = calloc( rcW + 2, sizeof( float ) ), lo = 1e9f, hi = -1e9f, xs[32];
	int i, j, k, y, s, m;
	if ( !acc )
		return;
	for ( i = 0; i < n; i++ ) {
		lo = MIN( lo, t[i][1] );
		hi = MAX( hi, t[i][1] );
	}
	for ( y = MAX( 0, (int)lo ); y <= hi && y < rcH; y++ ) {
		memset( acc, 0, ( rcW + 2 ) * sizeof( float ) );
		for ( s = 0; s < 5; s++ ) {
			float Y = y + ( s + .5f ) / 5;
			for ( m = i = 0; i < n && m < 32; i++ ) {
				const float *p = t[i], *q = t[( i + 1 ) % n];
				if ( ( p[1] <= Y ) != ( q[1] <= Y ) )
					xs[m++] = p[0] + ( Y - p[1] ) * ( q[0] - p[0] ) / ( q[1] - p[1] );
			}
			for ( i = 1; i < m; i++ )
				for ( j = i; j && xs[j] < xs[j - 1]; j-- ) {
					float v = xs[j]; xs[j] = xs[j - 1]; xs[j - 1] = v;
				}
			for ( i = 0; i + 1 < m; i += 2 ) {
				float l = MAX( 0, xs[i] ), r = MIN( rcW, xs[i + 1] );
				for ( k = (int)l; k < r; k++ )
					acc[k] += MIN( r, k + 1 ) - MAX( l, k );
			}
		}
		for ( k = 0; k < rcW; k++ )
			if ( acc[k] > 0 )
				Mix( k, y, rgb, a * acc[k] / 5 );
	}
	free( acc );
}

static void Line( float (*t)[2], int n, int closed, float w, int rgb, float a ) {
	int i, x, y, x0 = rcW, y0 = rcH, x1 = 0, y1 = 0;
	for ( i = 0; i < n - !closed; i++ ) {
		const float *p = t[i], *q = t[( i + 1 ) % n];
		float dx = q[0] - p[0], dy = q[1] - p[1], l = dx * dx + dy * dy;
		int l0 = MAX( 0, (int)( MIN( p[0], q[0] ) - w ) - 1 ), r0 = MIN( rcW - 1, (int)( MAX( p[0], q[0] ) + w ) + 1 );
		int u0 = MAX( 0, (int)( MIN( p[1], q[1] ) - w ) - 1 ), b0 = MIN( rcH - 1, (int)( MAX( p[1], q[1] ) + w ) + 1 );
		x0 = MIN( x0, l0 ); x1 = MAX( x1, r0 ); y0 = MIN( y0, u0 ); y1 = MAX( y1, b0 );
		for ( y = u0; y <= b0; y++ )
			for ( x = l0; x <= r0; x++ ) {
				float X = x + .5f - p[0], Y = y + .5f - p[1], k = l > 0 ? ( X * dx + Y * dy ) / l : 0, d;
				k = k < 0 ? 0 : k > 1 ? 1 : k;
				X -= k * dx; Y -= k * dy;
				d = w * .5f + .5f - sqrt( X * X + Y * Y );
				if ( d > 0 ) {
					int v = d >= 1 ? 255 : (int)( d * 255 );
					if ( v > rcC[y * rcW + x] )
						rcC[y * rcW + x] = v;
				}
			}
	}
	for ( y = y0; y <= y1; y++ )
		for ( x = x0; x <= x1; x++ )
			if ( rcC[y * rcW + x] ) {
				Mix( x, y, rgb, a * rcC[y * rcW + x] / 255.f );
				rcC[y * rcW + x] = 0;
			}
}

// the hand-cut paper corners
static int Card( float (*t)[2], float x, float y, float w, float h, float k ) {
	static const float R[4][2] = { { 3, 11 }, { 12, 3 }, { 3, 10 }, { 10, 3 } };
	int c, i, n = 0;
	for ( c = 0; c < 4; c++ ) {
		float rx = R[c][0] * k, ry = R[c][1] * k, X = c < 2 ? x + w - rx : x + rx, Y = c == 1 || c == 2 ? y + h - ry : y + ry;
		for ( i = 0; i <= 8; i++, n++ ) {
			float a = ( c - 1 + i / 8.f ) * M_PI / 2;
			t[n][0] = X + cos( a ) * rx;
			t[n][1] = Y + sin( a ) * ry;
		}
	}
	Put( t, n );
	return n;
}

static void Paper( float x, float y, float w, float h, float k, float sx, float sy, int shade, int col, float lw ) {
	float t[40][2];
	int n = Card( t, x + sx, y + sy, w, h, k );
	Fill( t, n, shade, 1 );
	n = Card( t, x, y, w, h, k );
	Fill( t, n, col, 1 );
	Line( t, n, 1, lw, 0x1a1424, 1 );
}

static int Unpack( byte *out, int on, byte *in, int n ) {
	z_stream s;
	int r;
	memset( &s, 0, sizeof( s ) );
	s.next_in = in; s.avail_in = n; s.next_out = out; s.avail_out = on;
	if ( inflateInit( &s ) != Z_OK )
		return 0;
	r = inflate( &s, Z_FINISH );
	inflateEnd( &s );
	return r == Z_STREAM_END && s.total_out == (uLong)on;
}

static rcimg_t Load( const char *name ) {
	rcimg_t o = { 0, 0, NULL };
	void *file = NULL;
	byte *b, *z = NULL, *raw = NULL;
	int len = FS_ReadFile( name, &file ), i, x, y, zn = 0, bpp = 0, type = 0, stride;
	int rn;
	b = file;
	if ( len < 57 || !b )
		goto done;
	if ( !( z = malloc( len ) ) )
		goto done;
	for ( i = 8; i + 12 <= len; ) {
		unsigned n = (unsigned)b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3];
		const byte *d = b + i + 8;
		if ( n > (unsigned)( len - i - 12 ) )
			break;
		if ( !memcmp( b + i + 4, "IHDR", 4 ) ) {
			o.w = d[2] << 8 | d[3];
			o.h = d[6] << 8 | d[7];
			type = d[9];
			bpp = type == 6 ? 4 : type == 2 ? 3 : type == 0 ? 1 : 0;
			if ( d[8] != 8 || d[12] )
				bpp = 0;
		} else if ( !memcmp( b + i + 4, "IDAT", 4 ) ) {
			memcpy( z + zn, d, n );
			zn += n;
		}
		i += n + 12;
	}
	if ( !bpp || !zn || o.w < 1 || o.h < 1 || o.w > 2048 || o.h > 2048 )
		goto done;
	stride = o.w * bpp;
	rn = ( stride + 1 ) * o.h;
	if ( !( raw = malloc( rn ) ) || !Unpack( raw, rn, z, zn ) || !( o.p = malloc( o.w * o.h * 4 ) ) )
		goto done;
	for ( y = 0; y < o.h; y++ ) {
		byte *r = raw + y * ( stride + 1 ) + 1, *u = y ? r - stride - 1 : NULL;
		for ( x = 0; x < stride; x++ ) {
			int A = x >= bpp ? r[x - bpp] : 0, B = u ? u[x] : 0, C = u && x >= bpp ? u[x - bpp] : 0, p, pa, pb, pc;
			switch ( r[-1] ) {
			case 1: r[x] += A; break;
			case 2: r[x] += B; break;
			case 3: r[x] += ( A + B ) / 2; break;
			case 4:
				p = A + B - C; pa = abs( p - A ); pb = abs( p - B ); pc = abs( p - C );
				r[x] += pa <= pb && pa <= pc ? A : pb <= pc ? B : C;
			}
		}
		for ( x = 0; x < o.w; x++ ) {
			byte *d = o.p + ( y * o.w + x ) * 4;
			const byte *s = r + x * bpp;
			if ( bpp == 1 ) {
				d[0] = d[1] = d[2] = 255;
				d[3] = s[0];
			} else {
				d[0] = s[0]; d[1] = s[1]; d[2] = s[2];
				d[3] = bpp == 4 ? s[3] : 255;
			}
		}
	}
done:
	if ( file )
		FS_FreeFile( file );
	free( z );
	free( raw );
	if ( !o.p )
		o.w = o.h = 0;
	return o;
}

// a part of a picture, scaled into x,y,w,h under the current tilt; tint < 0 keeps its own colours
static void Pic( const rcimg_t *g, float sx, float sy, float sw, float sh, float x, float y, float w, float h, int tint ) {
	float t[4][2] = { { x, y }, { x + w, y }, { x + w, y + h }, { x, y + h } }, l = 1e9f, r = -1e9f, u = 1e9f, b = -1e9f;
	int i, j, X, Y, n = 4;
	if ( !g->p || w <= 0 || h <= 0 )
		return;
	Put( t, 4 );
	for ( i = 0; i < 4; i++ ) {
		l = MIN( l, t[i][0] ); r = MAX( r, t[i][0] ); u = MIN( u, t[i][1] ); b = MAX( b, t[i][1] );
	}
	for ( Y = MAX( 0, (int)u ); Y <= b && Y < rcH; Y++ )
		for ( X = MAX( 0, (int)l ); X <= r && X < rcW; X++ ) {
			float c[4] = { 0, 0, 0, 0 };
			for ( j = 0; j < n; j++ )
				for ( i = 0; i < n; i++ ) {
					float px = X + ( i + .5f ) / n - rcX, py = Y + ( j + .5f ) / n - rcY;
					float qx = ( px * rcCos + py * rcSin - x ) / w, qy = ( py * rcCos - px * rcSin - y ) / h, fx, fy;
					int ix, iy, k;
					if ( qx < 0 || qy < 0 || qx >= 1 || qy >= 1 )
						continue;
					fx = sx + qx * sw - .5f; fy = sy + qy * sh - .5f;
					ix = floor( fx ); iy = floor( fy ); fx -= ix; fy -= iy;
					for ( k = 0; k < 4; k++ ) {
						int ax = ix + ( k & 1 ), ay = iy + ( k >> 1 );
						float m = ( k & 1 ? fx : 1 - fx ) * ( k >> 1 ? fy : 1 - fy );
						const byte *s;
						ax = MAX( (int)sx, MIN( ax, (int)( sx + sw ) - 1 ) );
						ay = MAX( (int)sy, MIN( ay, (int)( sy + sh ) - 1 ) );
						s = g->p + ( ay * g->w + ax ) * 4;
						m *= s[3] / 255.f;
						c[0] += s[0] * m; c[1] += s[1] * m; c[2] += s[2] * m; c[3] += m;
					}
				}
			if ( c[3] > 0 )
				Mix( X, Y, tint >= 0 ? tint : (int)( c[0] / c[3] + .5f ) << 16 | (int)( c[1] / c[3] + .5f ) << 8 | (int)( c[2] / c[3] + .5f ), c[3] / ( n * n ) );
		}
}

#define ADV .60205f
static float Wide( const char *s, float px ) { return strlen( s ) * ADV * px; }

// y is the line the letters stand on; al 0 left, 1 centre
static void Say( float x, float y, float px, const char *s, int al, int rgb ) {
	float k = px / 52;
	if ( al )
		x -= Wide( s, px ) / 2;
	for ( ; *s; s++, x += ADV * px ) {
		int c = *s == '\x1f' ? 0 : (byte)*s - 32;
		if ( c < 0 || c > 95 || *s == ' ' )
			continue;
		Pic( &rcFont, c % 16 * 36, c / 16 * 64, 36, 64, x - 2 * k, y - 48 * k, 36 * k, 64 * k, rgb );
	}
}

static const char *Cut( const char *s, float px, float w ) {
	static char b[128];
	int n = (int)( w / ( ADV * px ) );
	Q_strncpyz( b, s, sizeof( b ) );
	if ( (int)strlen( b ) > n && n > 1 ) {
		b[n - 1] = 0x7f;
		b[n] = 0;
	}
	return b;
}

static void Head( const char *s, float y ) {
	At( 68, y, -.015f );
	Paper( 0, 0, Wide( s, 22 ) + 34, 40, .9f, 4, 5, 0x1a1424, 0xffc24a, 2.5f );
	Say( 17, 28, 22, s, 0, 0x1a1424 );
	Flat();
}

static const char *Num( double v ) {
	return v >= 1e6 ? va( v >= 1e7 ? "%.0fM" : "%.1fM", v / 1e6 ) : v >= 1e4 ? va( v >= 1e5 ? "%.0fk" : "%.1fk", v / 1e3 ) : va( "%.0f", v );
}

// a small PNG writer: runs of the same pixel, or of the row above, with the fixed code table
typedef struct { byte *p; int n, cap; unsigned bits; int nb; } pw_t;
static void Bits( pw_t *w, unsigned v, int n ) {
	w->bits |= v << w->nb;
	for ( w->nb += n; w->nb >= 8; w->nb -= 8, w->bits >>= 8 )
		if ( w->n < w->cap )
			w->p[w->n++] = w->bits;
}
static void Huff( pw_t *w, unsigned v, int n ) {
	unsigned r = 0;
	int i;
	for ( i = 0; i < n; i++ )
		r |= ( v >> i & 1 ) << ( n - 1 - i );
	Bits( w, r, n );
}
static void Sym( pw_t *w, int s ) {
	if ( s < 144 ) Huff( w, 48 + s, 8 );
	else if ( s < 256 ) Huff( w, 400 + s - 144, 9 );
	else if ( s < 280 ) Huff( w, s - 256, 7 );
	else Huff( w, 192 + s - 280, 8 );
}
static void Dist( pw_t *w, int d ) {
	int e = 0, c, v = d - 1;
	if ( d <= 4 ) {
		Huff( w, d - 1, 5 );
		return;
	}
	while ( v >> ( e + 2 ) )
		e++;
	c = 2 * e + 2 + ( v >> e & 1 );
	Huff( w, c, 5 );
	Bits( w, v & ( ( 1 << e ) - 1 ), e );
}
static void Be( byte *p, unsigned v ) { p[0] = v >> 24; p[1] = v >> 16; p[2] = v >> 8; p[3] = v; }
static void Chunk( FILE *f, const char *type, const byte *d, int n ) {
	byte b[4];
	uLong c = crc32( crc32( 0, (const Bytef *)type, 4 ), d ? d : (const byte *)"", n );
	Be( b, n ); fwrite( b, 1, 4, f );
	fwrite( type, 1, 4, f );
	if ( n )
		fwrite( d, 1, n, f );
	Be( b, c ); fwrite( b, 1, 4, f );
}
static int SavePng( const char *ospath ) {
	int row = rcW * 3 + 1, raw = row * rcH, i, x, y, ok = 0;
	byte *o = malloc( raw ), head[13] = { 0,0,0,0, 0,0,0,0, 8,2,0,0,0 };
	pw_t w = { NULL, 0, 0, 0, 0 };
	FILE *f;
	w.cap = raw + raw / 4 + 64;
	w.p = malloc( w.cap );
	if ( o && w.p && ( f = fopen( ospath, "wb" ) ) != NULL ) {
		for ( y = 0; y < rcH; y++ ) {
			byte *d = o + y * row;
			const byte *s = rcB + ( rcH - 1 - y ) * rcW * 3;
			*d++ = 0;
			for ( x = 0; x < rcW; x++, s += 3, d += 3 ) {
				d[0] = s[2]; d[1] = s[1]; d[2] = s[0];
			}
		}
		w.p[w.n++] = 0x78; w.p[w.n++] = 1;
		Bits( &w, 1, 1 ); Bits( &w, 1, 2 );
		for ( i = 0; i < raw; ) {
			int a = 0, b = 0, m = MIN( 258, raw - i );
			if ( i >= 3 ) while ( a < m && o[i + a] == o[i + a - 3] ) a++;
			if ( i >= row ) while ( b < m && o[i + b] == o[i + b - row] ) b++;
			m = MAX( a, b );
			if ( m >= 6 ) {
				static const short base[29] = { 3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258 };
				static const byte ext[29] = { 0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0 };
				int c = 28;
				while ( base[c] > m ) c--;
				Sym( &w, 257 + c );
				Bits( &w, m - base[c], ext[c] );
				Dist( &w, b >= a ? row : 3 );
				i += m;
			} else
				Sym( &w, o[i++] );
		}
		Sym( &w, 256 );
		if ( w.nb )
			Bits( &w, 0, 8 - w.nb );
		if ( w.n + 4 <= w.cap ) {
			Be( w.p + w.n, adler32( 1, o, raw ) );
			w.n += 4;
			Be( head, rcW ); Be( head + 4, rcH );
			ok = fwrite( "\x89PNG\r\n\x1a\n", 1, 8, f ) == 8;
			Chunk( f, "IHDR", head, 13 );
			Chunk( f, "IDAT", w.p, w.n );
			Chunk( f, "IEND", NULL, 0 );
			ok = ok && !ferror( f );
		}
		if ( fclose( f ) )
			ok = 0;
	}
	free( o );
	free( w.p );
	return ok;
}

#define MAXROW 128
void CL_RunCard_f( void ) {
	static char buf[16384];
	static const float rot[6] = { -1.2f, .8f, -.5f, 1.1f, -.9f, .6f };
	static const char *const mon[12] = { "Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec" };
	static const char *const lab[6] = { "FLOOR REACHED","KILLS","DAMAGE DEALT","BEST HIT","ACCURACY","TIME" };
	char *pw[MAXROW][5], *wp[MAXROW][4], *st[11], *p, *e, big[6][24], sub[6][48];
	int np = 0, nw = 0, i, k, x, y, r = 3, secs, pr, wr, lf, ef, start = Sys_Milliseconds();
	float t[40][2], cy = 170, ch, tw = ( 1104 - 40 - 80 ) / 6.f, Y;
	rcimg_t g;
	qtime_t q;

	memset( st, 0, sizeof( st ) );
	Q_strncpyz( buf, Cvar_VariableString( "arb_rc" ), sizeof( buf ) );
	Cvar_Set( "arb_rc", "" );
	for ( p = buf; *p; p = e ) {
		char *a[12], *f = p;
		int n = 0;
		if ( ( e = strchr( p, '\n' ) ) != NULL )
			*e++ = 0;
		else
			e = p + strlen( p );
		while ( f && n < 12 ) {
			a[n++] = f;
			if ( ( f = strchr( f, '\t' ) ) != NULL )
				*f++ = 0;
		}
		if ( a[0][0] == 'S' && n >= 11 ) {
			for ( i = 0; i < 10; i++ )
				st[i] = a[i + 1];
		} else if ( a[0][0] == 'P' && n >= 5 && np < MAXROW ) {
			for ( i = 0; i < 4; i++ )
				pw[np][i] = a[i + 1];
			np++;
		} else if ( a[0][0] == 'W' && n >= 4 && nw < MAXROW ) {
			for ( i = 0; i < 3; i++ )
				wp[nw][i] = a[i + 1];
			nw++;
		}
	}
	if ( !st[0] ) {
		Cvar_Set( "arb_copied", "3" );
		return;
	}
	pr = MAX( 1, ( np + 7 ) / 8 );
	wr = MAX( 1, ( nw + 3 ) / 4 );
	rcW = 1200;
	rcH = 170 + 28 + 150 + 62 + ( np ? pr * 150 : 60 ) + 8 + 62 + ( nw ? wr * 190 - 14 : 60 ) + 64;
	rcB = malloc( rcW * rcH * 3 );
	rcC = calloc( rcW, rcH );
	rcFont = Load( "ui/f2.png" );
	if ( !rcB || !rcC || !rcFont.p )
		goto done;
	Flat();
	// night, a dot screen and a few speed lines
	for ( i = 0; i < rcW * rcH; i++ ) {
		rcB[i * 3] = 0x27; rcB[i * 3 + 1] = 0x17; rcB[i * 3 + 2] = 0x19;
	}
	for ( y = 0; y < rcH; y += 14 )
		for ( x = y / 14 % 2 * 7; x < rcW; x += 14 )
			for ( i = -2; i <= 2; i++ )
				for ( k = -2; k <= 2; k++ )
					Mix( x + k, y + i, 0x2a2440, 1.6f + .5f - sqrt( Square( k + .5f ) + Square( i + .5f ) ) );
	for ( i = 0; i < 14; i++ ) {
		float l[2][2];
		y = i * 97 % rcH;
		l[0][0] = rcW * .55f + i * 53 % 300; l[0][1] = y; l[1][0] = rcW; l[1][1] = y - 40;
		Line( l, 2, 0, 3, 0xffffff, .05f );
	}
	g = Load( "ui/logo.png" );
	if ( g.p )
		Pic( &g, 0, 0, g.w, g.h, 42, 26, 440, 440.f * g.h / g.w, -1 );
	free( g.p );
	Com_RealTime( &q );
	At( rcW - 48 - 250, 60, .02f );
	Paper( 0, 0, 250, 74, 1, 6, 7, 0x5e4f86, 0xffc24a, 3 );
	Say( 125, 34, 28, atoi( st[0] ) ? "RUN COMPLETE" : "RUN SUMMARY", 1, 0x1a1424 );
	Say( 125, 60, 16, va( "%s %d, %d  \x1f  v%s", mon[q.tm_mon % 12], q.tm_mday, q.tm_year + 1900, st[9] ), 1, 0x1a1424 );
	Flat();
	// the paper card
	ch = rcH - cy - 40;
	i = Card( t, 48 + 9, cy + 10, 1104, ch, 1.6f );
	Fill( t, i, 0x5e4f86, 1 );
	i = Card( t, 48, cy, 1104, ch, 1.6f );
	Fill( t, i, 0xefe5cf, 1 );
	{
		float s[12][2];
		s[0][0] = 48 + 1104 * .62f; s[0][1] = cy + ch;
		s[1][0] = 1152; s[1][1] = cy + ch * .45f;
		memcpy( s + 2, t + 9, 9 * sizeof( s[0] ) );
		Fill( s, 11, 0x6b58a0, .12f );
	}
	Line( t, i, 1, 4, 0x1a1424, 1 );
	// the six tiles
	memset( sub, 0, sizeof( sub ) );
	Q_strncpyz( big[0], st[1], 24 );
	Q_strncpyz( big[1], Num( atof( st[2] ) ), 24 );
	Q_strncpyz( big[2], Num( atof( st[3] ) ), 24 );
	Q_strncpyz( big[3], Num( atof( st[4] ) ), 24 );
	Q_strncpyz( sub[3], st[5], 48 );
	if ( ( p = strstr( sub[3], " [" ) ) != NULL )
		*p = 0;
	if ( atoi( st[7] ) > 0 ) {
		Com_sprintf( big[4], 24, "%d%%", (int)( atof( st[6] ) / atof( st[7] ) * 100 + .5 ) );
		Com_sprintf( sub[4], 48, "%d / %d shots", atoi( st[6] ), atoi( st[7] ) );
	} else
		strcpy( big[4], "-" );
	secs = MAX( 0, atoi( st[8] ) );
	if ( secs >= 3600 )
		Com_sprintf( big[5], 24, "%d:%02d:%02d", secs / 3600, secs / 60 % 60, secs % 60 );
	else
		Com_sprintf( big[5], 24, "%d:%02d", secs / 60, secs % 60 );
	for ( lf = 19; lf > 12 && Wide( lab[0], lf ) > tw - 26; lf-- ) ;
	for ( ef = 16; ef > 12 && Wide( sub[4], ef ) > tw - 26; ef-- ) ;
	Y = cy + 28;
	for ( i = 0; i < 6; i++ ) {
		float b = 44;
		At( 68 + i * ( tw + 16 ) + tw / 2, Y + 56, rot[i] * M_PI / 180 );
		Paper( -tw / 2, -56, tw, 112, 1, 4, 5, 0x1a1424, 0xfffaf0, 2.5f );
		while ( Wide( big[i], b ) > tw - 24 )
			b--;
		Say( -tw / 2 + 14, -8, b, big[i], 0, 0x1a1424 );
		Say( -tw / 2 + 14, 18, lf, lab[i], 0, 0x4a4462 );
		if ( sub[i][0] )
			Say( -tw / 2 + 14, 42, ef, Cut( sub[i], ef, tw - 24 ), 0, 0x1a1424 );
	}
	Flat();
	Y += 150;
	Head( "Powers taken", Y );
	Y += 62;
	if ( !np ) {
		Say( 78, Y + 30, 18, "None", 0, 0x4a4462 );
		Y += 60;
	} else {
		for ( i = 0; i < np; i++ ) {
			float X = 88 + i % 8 * 128 + 64, yy = Y + i / 8 * 150;
			g = Load( va( "ui/pw_%s.png", pw[i][0] ) );
			if ( g.p )
				Pic( &g, 0, 0, g.w, g.h, X - 42, yy, 84, 84.f * g.h / g.w, -1 );
			free( g.p );
			Say( X, yy + 104, 14, Cut( pw[i][1], 14, 122 ), 1, atoi( pw[i][2] ) ? 0xa0142c : 0x3a3150 );
			Say( X, yy + 122, 13, va( "Floor %s", pw[i][3] ), 1, 0xb4690e );
		}
		Y += pr * 150;
	}
	Y += 8;
	Head( "Weapons used", Y );
	Y += 62;
	if ( !nw )
		Say( 78, Y + 30, 18, "None", 0, 0x4a4462 );
	for ( i = 0; i < nw; i++ ) {
		float X = 78 + i % 4 * 261 + 130.5f, yy = Y + i / 4 * 190;
		g = Load( va( "ui/w_%s.png", wp[i][0] ) );
		if ( g.p ) {
			float h = 200.f * g.h / g.w;
			Pic( &g, 0, 0, g.w, g.h, X - 100, yy + MAX( 0, ( 110 - h ) / 2 ), 200, MIN( h, 120 ), -1 );
		}
		free( g.p );
		Say( X, yy + 140, 15, Cut( wp[i][1], 15, 251 ), 1, 0x3a3150 );
		Say( X, yy + 160, 13, va( "from floor %s", wp[i][2] ), 1, 0xb4690e );
	}
	r = !Cvar_VariableIntegerValue( "arb_rcfile" ) && Sys_SetClipboardImage( rcB, rcW, rcH ) ? 1 : 3;
	if ( r == 3 ) {
		char name[MAX_QPATH], os[MAX_OSPATH];
		Com_sprintf( name, sizeof( name ), "screenshots/arberia-run-%04d%02d%02d-%02d%02d%02d.png", q.tm_year + 1900, q.tm_mon + 1, q.tm_mday, q.tm_hour, q.tm_min, q.tm_sec );
		Q_strncpyz( os, FS_BuildOSPath( Cvar_VariableString( "fs_homedatapath" ), "", name ), sizeof( os ) );
		FS_CreatePath( os );
		if ( SavePng( os ) ) {
			r = 2;
			Com_Printf( "Wrote %s\n", name );
		}
	}
	Com_DPrintf( "Run picture: %d x %d, %d ms\n", rcW, rcH, Sys_Milliseconds() - start );
done:
	free( rcB );
	free( rcC );
	free( rcFont.p );
	rcB = rcC = rcFont.p = NULL;
	Cvar_Set( "arb_copied", va( "%d", r ) );
}
