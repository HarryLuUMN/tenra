// Freestanding wasm32 raster kernel. All offsets are into the instance's memory.
typedef unsigned char byte;
typedef unsigned int u32;
typedef struct { float x, y; } point;

static inline int min(int a,int b) {return a<b?a:b;}
static inline int max(int a,int b) {return a>b?a:b;}
static inline int nearest(float x) {return (int)__builtin_floorf(x+0.5f);}

// A 46,080 byte table reproduces the original 8-bit source-over rounding.
static byte alpha_lookup[180][256];
static int stamp_width;
static inline void over(byte *p, int alpha) {
    *p = alpha_lookup[alpha][*p];
}

// Antialiased line with 16.16 steps. Clip against both axes before the
// interior loop and handle the two rows with partial coverage separately.
static inline __attribute__((always_inline))
void line(byte *mask, int major, int minor, int along, int across,
          float x, float y, float u, float v) {
    if(x>u) {float t=x;x=u;u=t;t=y;y=v;v=t;}
    if(x==u || u<=0 || x>=major || (y<-.5f && v<-.5f) ||
       (y>minor+.5f && v>minor+.5f))return;
    float slope=(v-y)/(u-x);
    int first=max(0,(int)x), last=min(major,(int)__builtin_ceilf(u));
    int step=nearest(slope*65536);
    int pos=nearest((y+(first+.5f-x)*slope-.5f)*65536);

    int base=first*along, count=last-first;
    if(count<=0)return;
    int limit=(minor-1)<<16;
    if(y<2 || y>=minor-2 || v<2 || v>=minor-2) {
        // Very distant live coordinates can wrap the 16.16 accumulator.
        // Preserve per-sample checks in this rare case instead of assuming
        // monotonicity across an overflow (maximum stride is 4096 + 256).
        if(pos < -0x60000000 || pos > 0x60000000){
            for(int i=0;i<count;++i, pos+=step, base+=along){
                int row=pos>>16, a=((pos&65535)*179)>>16;
                if((u32)row<(u32)minor)over(mask+base+row*across,179-a);
                if((u32)(row+1)<(u32)minor)over(mask+base+(row+1)*across,a);
            }
            return;
        }
        // Sort clipped strokes by minor coordinate, preserving the 16.16 samples.
        if(step<0){
            pos+=step*(count-1);
            base+=along*(count-1);
            along=-along;
            step=-step;
        }
        if(pos>=limit+65536)return;
        if(pos < -65536){
            if(pos+step*(count-1)<-65536)return;
            int skip=(-65536-pos+step-1)/step;
            pos+=skip*step;
            base+=skip*along;
            count-=skip;
        }
        while(count>0 && pos<0){
            over(mask+base,((pos&65535)*179)>>16);
            count--; pos+=step; base+=along;
        }
        if(count<=0)return;
        int end=pos+step*(count-1);
        if(end>=limit){
            if(pos>=limit+65536)return;
            if(end>=limit+65536){
                count=(limit+65535-pos)/step+1;
                end=pos+step*(count-1);
            }
            while(count>0 && end>=limit){
                over(mask+base+(count-1)*along+(minor-1)*across,179-(((end&65535)*179)>>16));
                count--; end-=step;
            }
        }
    }
    for(int i=0;i<count;++i, pos+=step, base+=along){
        int a=((pos&65535)*179)>>16;
        byte *p=mask+base+(pos>>16)*across;
        over(p,179-a);
        over(p+across,a);
    }
}

static inline u32 blend(u32 bg, u32 fg, u32 a) {
    const u32 rb=0xff00ff, g=0xff00;
    u32 b=256-a;
    u32 x=(((bg&rb)*b+(fg&rb)*a+0x800080)>>8)&rb;
    u32 y=(((bg&g)*b+(fg&g)*a+0x8000)>>8)&g;
    return 0xff000000|x|y;
}

// Precompute 16 by 16 subpixel translations. Approximate the circle edge
// by a one-pixel coverage ramp instead of reading back 256 Canvas paths.
void atlas(byte *tiles, int tile, float radius) {
    stamp_width=0;
    for(int i=0;i<180;++i)for(int p=0;p<256;++p)
        alpha_lookup[i][p]=p+(((255-p)*i+128)>>8);
    for(int t=0;t<256;t++){
        float x0=tile/2+(t&15)/16.f-.5f, y0=tile/2+(t>>4)/16.f-.5f;
        for(int j=0;j<tile;j++)for(int i=0;i<tile;i++){
            float dx=i-x0, dy=j-y0;
            float a=radius+.5f-__builtin_sqrtf(dx*dx+dy*dy);
            *tiles++ = a<=0.f ? 0 : a>=1.f ? 255 : (byte)(a*255.f+.5f);
        }
    }
}

// Precompute opaque and edge samples separately, including their relative
// offsets for this row stride. Interior markers need no clipping or alpha tests.
// Size <= 2 gives at most 12x12 samples. Even the last row on a padded
// 4096-pixel canvas fits a 16-bit offset (11 * 4352 + 11).
enum { MAX_SAMPLES=12*12 };
typedef struct {unsigned short offset,alpha;} sample;
typedef struct {int full,partial;sample pixel[MAX_SAMPLES];} stamp;
static stamp stamps[256];
static void prepare(int w,const byte *tiles,int tile){
    if(w==stamp_width)return;
    stamp_width=w;
    for(int t=0;t<256;t++){
        stamp *s=stamps+t;
        s->full=0; s->partial=MAX_SAMPLES;
        for(int j=0;j<tile;j++)for(int i=0;i<tile;i++){
            u32 a=*tiles++;
            if(!a)continue;
            int k=a==255?s->full++:--s->partial;
            s->pixel[k]=(sample){j*w+i,a+(a>>7)};
        }
    }
}

void paint(point *p, int n, const u32 *links, int m, byte *mask, u32 *out,
           int w, int h, u32 bg, u32 edge, u32 node, const u32 *colors,
           const byte *tiles, int tile) {
    __builtin_memset(mask,0,w*h);
    for(int i=0;i<2*m;i+=2){
        point a=p[links[i]], b=p[links[i+1]];
        if(__builtin_fabsf(b.y-a.y)>__builtin_fabsf(b.x-a.x))
            line(mask,h,w,w,1,a.y,a.x,b.y,b.x);
        else
            line(mask,w,h,1,w,a.x,a.y,b.x,b.y);
    }
    u32 palette[256];
    for(int i=0;i<256;i++)palette[i]=blend(bg,edge,i+(i>>7));
    for(int i=0;i<w*h;i++)out[i]=palette[mask[i]];
    int use_stamps=n>=2048 && tile<=12 && w<=4352;
    if(use_stamps)prepare(w,tiles,tile);
    for(int k=0;k<n;k++){
        int x=nearest(p[k].x*16), y=nearest(p[k].y*16);
        int left=(x>>4)-tile/2, top=(y>>4)-tile/2;
        if(left>=w || top>=h || left+tile<=0 || top+tile<=0)continue;
        const byte *src=tiles+((y&15)*16+(x&15))*tile*tile;
        u32 fg=colors?colors[k]:node;
        if(use_stamps && left>=0 && top>=0 && left+tile<=w && top+tile<=h){
            stamp *s=stamps+((y&15)*16+(x&15));
            u32 *dst=out+top*w+left;
            for(int i=0;i<s->full;i++)dst[s->pixel[i].offset]=fg;
            for(int i=s->partial;i<MAX_SAMPLES;i++){
                u32 *q=dst+s->pixel[i].offset;
                *q=blend(*q,fg,s->pixel[i].alpha);
            }
            continue;
        }
        int start=max(0,-left), end=min(tile,w-left);
        for(int j=max(0,-top);j<min(tile,h-top);j++){
            int offset=(top+j)*w+left;
            for(int i=start;i<end;i++){
                u32 a=src[j*tile+i];
                if(a==255)out[offset+i]=fg;
                else if(a)out[offset+i]=blend(out[offset+i],fg,a+(a>>7));
            }
        }
    }
}
