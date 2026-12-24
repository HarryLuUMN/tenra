#ifdef __wasm_simd128__
#include <wasm_simd128.h>
#endif
// Screen-space springs, velocities and repulsion. Each level covers the cells
// outside the finer level's 3x3 neighborhood, so no source is counted twice.
typedef struct { float x, y; } point;
typedef struct { float x, y; int mass, head; } cell;
typedef struct { int a, b; float bias, stiffness; } spring;

static inline int imin(int x,int y){ return x<y ? x:y; }
static inline int imax(int x,int y){ return x>y ? x:y; }

void prepare(int *links, int m, int *degree, spring *edges) {
    for(int i=0;i<2*m;i++)degree[links[i]]++;
    for(int i=0;i<m;i++){
        int a=links[2*i], b=links[2*i+1], na=degree[a], nb=degree[b];
        edges[i]=(spring){a,b,(float)na/(na+nb),1.f/imin(na,nb)};
    }
}

static inline void repel(point *f, float dx, float dy, float weight, int id) {
    float r=dx*dx+dy*dy;
    if(r<1.f){
        if(r<1e-12f) {
            dx=(id&1)?.6f:-.6f;
            dy=(id&2)?.8f:-.8f;
            r=1.f;
        } else r=__builtin_sqrtf(r);
    }
    float k=weight/r;
    f->x+=dx*k;
    f->y+=dy*k;
}

static inline int ix(float x,float lo,float scale,int w) {
    return imin(w-1,imax(0,(int)((x-lo)*scale)));
}

static void charge(point *p, point *v, int n, cell *grid, int *next, int w, float q) {
    float x0=p[0].x, y0=p[0].y, x1=x0, y1=y0;
    for(int i=1;i<n;i++) {
        if(p[i].x<x0)x0=p[i].x;
        if(p[i].x>x1)x1=p[i].x;
        if(p[i].y<y0)y0=p[i].y;
        if(p[i].y>y1)y1=p[i].y;
    }
    float span=x1-x0>y1-y0?x1-x0:y1-y0;
    float scale=w/(span<1.f?1.f:span);
    __builtin_memset(grid,0,w*w*sizeof(cell));
    for(int i=0;i<n;i++) {
        int x=ix(p[i].x,x0,scale,w), y=ix(p[i].y,y0,scale,w);
        cell *c=grid+y*w+x;
        next[i]=c->head;
        c->head=i+1;
        c->mass++;
        c->x+=p[i].x;
        c->y+=p[i].y;
    }
    cell *g=grid;
    for(int d=w;d>2;d/=2){
        cell *parent=g+d*d;
        for(int y=0;y<d;y+=2)for(int x=0;x<d;x+=2){
            cell *a=g+y*d+x, *b=a+d;
            parent[(y/2)*(d/2)+x/2]=(cell){a[0].x+a[1].x+b[0].x+b[1].x,
                a[0].y+a[1].y+b[0].y+b[1].y,a[0].mass+a[1].mass+b[0].mass+b[1].mass,0};
        }
        g=parent;
    }
    for(cell *c=grid;c<g+4;c++)if(c->mass>1){
        c->x/=c->mass;
        c->y/=c->mass;
    }
    // Assign each cell a contiguous range in Morton order by propagating
    // parent offsets down the mass hierarchy. Keep the leaf lists intact
    // until all exact near-field interactions have used them.
    float *sx=(float *)(g+4), *sy=sx+n, *fx=sy+n, *fy=fx+n;
    int *ids=(int *)(fy+n), *leaves=ids+n;
    int offset=0;
    for(int i=0;i<4;i++){
        if(w>2)g[i].head=offset;
        else leaves[i]=offset;
        offset+=g[i].mass;
    }
    for(int d=4;d<=w;d*=2){
        cell *child=g-d*d;
        for(int y=0;y<d;y+=2)for(int x=0;x<d;x+=2){
            int start=g[(y/2)*(d/2)+x/2].head;
            for(int a=0;a<2;a++)for(int b=0;b<2;b++){
                int idx=(y+a)*d+x+b;
                if(d==w)leaves[idx]=start;
                else child[idx].head=start;
                start+=child[idx].mass;
            }
        }
        g=child;
    }
    for(int cy=0;cy<w;cy++)for(int cx=0;cx<w;cx++){
        int row=cy*w+cx, j0=leaves[row];
        for(int i=grid[row].head-1;i>=0;i=next[i]-1){
            float x=p[i].x,y=p[i].y;
            point f={0,0};
            for(int a=imax(0,cy-1);a<=imin(w-1,cy+1);a++)
                for(int b=imax(0,cx-1);b<=imin(w-1,cx+1);b++){
                    const cell *c=grid+a*w+b;
                    if(c->mass>128){
                        int self=(cx==b && cy==a);
                        repel(&f,x-c->x,y-c->y,c->mass-self,i);
                    } else for(int j=c->head-1;j>=0;j=next[j]-1){
                        if(i!=j)repel(&f,x-p[j].x,y-p[j].y,1.f,i);
                    }
                }
            ids[j0]=i;
            sx[j0]=x;sy[j0]=y;
            fx[j0]=f.x;fy[j0]=f.y;
            j0++;
        }
    }
    cell *cells=grid;
    for(int d=w;d>2;d/=2){
        cell *parent=cells+d*d;
        for(int cy=0;cy<d;cy++)for(int cx=0;cx<d;cx++){
            cell target=cells[cy*d+cx];
            if(!target.mass)continue;
            int ymin=imax(0,(cy&~1)-2), ymax=imin(d,(cy&~1)+4);
            int xmin=imax(0,(cx&~1)-2), xmax=imin(d,(cx&~1)+4);
            // All targets here share a 6x6 source window minus the
            // 3x3 neighborhood already evaluated on the finer level.
            // Keep row order, compacting away empty cells in place.
            struct {float x,y,m;} src[27];
            int len=0;
            for(int a=ymin;a<ymax;a++){
                const cell *row=cells+a*d;
                int end=(a>=cy-1 && a<=cy+1)?cx-1:xmax;
                for(int b=xmin;b<end;b++){
                    src[len].x=row[b].x;
                    src[len].y=row[b].y;
                    src[len].m=row[b].mass;
                    len+=(row[b].mass!=0);
                }
                for(int b=end+3;b<xmax;b++){
                    src[len].x=row[b].x;
                    src[len].y=row[b].y;
                    src[len].m=row[b].mass;
                    len+=(row[b].mass!=0);
                }
            }
            int start=d==w?leaves[cy*d+cx]:target.head;
            int end=start+target.mass;
            int i=start;
#ifdef __wasm_simd128__
            // One target per SIMD lane preserves scalar summation order.
            for(;i+4<=end;i+=4){
                v128_t x=wasm_v128_load(sx+i),y=wasm_v128_load(sy+i);
                v128_t ax=wasm_v128_load(fx+i),ay=wasm_v128_load(fy+i);
                for(int t=0;t<len;t++){
                    v128_t dx=wasm_f32x4_sub(x,wasm_f32x4_splat(src[t].x));
                    v128_t dy=wasm_f32x4_sub(y,wasm_f32x4_splat(src[t].y));
                    v128_t r=wasm_f32x4_add(wasm_f32x4_mul(dx,dx),wasm_f32x4_mul(dy,dy));
                    if(wasm_v128_any_true(wasm_f32x4_lt(r,wasm_f32x4_splat(1)))){
                        v128_t small=wasm_f32x4_lt(r,wasm_f32x4_splat(1.e-12f));
                        if(wasm_v128_any_true(small)){
                            v128_t lanes=wasm_v128_load(ids+i);
                            v128_t mx=wasm_i32x4_eq(wasm_v128_and(lanes,wasm_i32x4_splat(1)),wasm_i32x4_splat(1));
                            v128_t my=wasm_i32x4_eq(wasm_v128_and(lanes,wasm_i32x4_splat(2)),wasm_i32x4_splat(2));
                            dx=wasm_v128_bitselect(wasm_v128_bitselect(wasm_f32x4_splat(.6f),wasm_f32x4_splat(-.6f),mx),dx,small);
                            dy=wasm_v128_bitselect(wasm_v128_bitselect(wasm_f32x4_splat(.8f),wasm_f32x4_splat(-.8f),my),dy,small);
                            r=wasm_v128_bitselect(wasm_f32x4_splat(1),r,small);
                        }
                        r=wasm_f32x4_max(r,wasm_f32x4_sqrt(r));
                    }
                    v128_t m=wasm_f32x4_div(wasm_f32x4_splat(src[t].m),r);
                    ax=wasm_f32x4_add(ax,wasm_f32x4_mul(dx,m));
                    ay=wasm_f32x4_add(ay,wasm_f32x4_mul(dy,m));
                }
                wasm_v128_store(fx+i,ax);
                wasm_v128_store(fy+i,ay);
            }
#endif
            for(;i<end;i++){
                float x=sx[i],y=sy[i];
                point f={fx[i],fy[i]};
                for(int t=0;t<len;t++)repel(&f,x-src[t].x,y-src[t].y,src[t].m,ids[i]);
                fx[i]=f.x;
                fy[i]=f.y;
            }
        }
        cells=parent;
    }
    for(int i=0;i<n;i++){
        v[ids[i]].x+=fx[i]*q;
        v[ids[i]].y+=fy[i]*q;
    }
}

void tick(point *p, point *v, int n, spring *edges, int m, int *next, cell *grid, int w,
          float alpha, float strength, float distance, float ox, float oy, int pinned) {
    for(int i=0;i<m;i++){
        spring e=edges[i];
        int a=e.a,b=e.b;
        float x=p[b].x+v[b].x-p[a].x-v[a].x, y=p[b].y+v[b].y-p[a].y-v[a].y;
        float r=__builtin_sqrtf(x*x+y*y);
        if(r<1e-6f){x=(i&1)?1.f:-1.f;y=0;r=1.f;}
        float k=alpha*e.stiffness*(1-distance/r);
        x*=k;y*=k;
        v[b].x-=x*e.bias;v[b].y-=y*e.bias;
        v[a].x+=x*(1-e.bias);v[a].y+=y*(1-e.bias);
    }
    if(strength>0)charge(p,v,n,grid,next,w,alpha*strength);
    double mx=0,my=0;
    for(int i=0;i<n;i++){mx+=p[i].x;my+=p[i].y;}
    float dx=mx/n-ox, dy=my/n-oy;
    for(int i=0;i<n;i++){
        if(i==pinned){v[i]=(point){0,0};continue;}
        v[i].x*=.6f;v[i].y*=.6f;
        p[i].x+=v[i].x-dx;
        p[i].y+=v[i].y-dy;
    }
}
