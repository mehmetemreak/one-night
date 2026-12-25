// A sheet, upper half white, lower half black, turned one degree at a time about its centre.
// Each turn is three shears, each shear rounded to whole pixels: a bijection of the grid, no pixel is ever lost, mixed or invented.
// usage: turn W H stepsPerTurn turns outprefix t1 t2 ...   writes 1-bit PBM after t1, t2.. full turns; prints per-turn reach
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <immintrin.h>
int main(int c,char**v){int W=atoi(v[1]),H=atoi(v[2]);int st=atoi(v[3]),N=atoi(v[4]);int ns=c-6;
 double a=2*M_PI/st;double t=tan(a/2),s=sin(a);long rb=(W+7)/8;
 unsigned char**im=malloc(sizeof(*im)*ns);for(int q=0;q<ns;q++)im[q]=calloc(rb,H);
 int*reach=calloc(N+1,sizeof(int)); // farthest row from the horizon holding a displaced pixel
 #pragma omp parallel
 {float*X=aligned_alloc(64,4*((W+127)/16*16)),*Y=aligned_alloc(64,4*((W+127)/16*16));int*r=calloc(N+1,sizeof(int));float ft=t,fs=s;
 #pragma omp for schedule(dynamic,4)
 for(int j=0;j<H/2;j++){float y0=j-H/2+.5f;for(int i=0;i<W;i++){X[i]=i-W/2+.5f;Y[i]=y0;}
  int d=abs((int)floorf(fabsf(y0)));
  for(int n=1;n<=N;n++){
   #define M 6
   for(int i=0;i<W;i+=8*M){__m256 x[M],y[M],T=_mm256_set1_ps(ft),S=_mm256_set1_ps(fs);
    for(int m=0;m<M;m++){x[m]=_mm256_loadu_ps(X+i+8*m);y[m]=_mm256_loadu_ps(Y+i+8*m);}
    #define RN(z) _mm256_round_ps(z,_MM_FROUND_TO_NEAREST_INT|_MM_FROUND_NO_EXC)
    for(int k=0;k<st;k++){
     #pragma GCC unroll 6
     for(int m=0;m<M;m++)x[m]=_mm256_add_ps(x[m],RN(_mm256_mul_ps(T,y[m])));
     #pragma GCC unroll 6
     for(int m=0;m<M;m++)y[m]=_mm256_sub_ps(y[m],RN(_mm256_mul_ps(S,x[m])));
     #pragma GCC unroll 6
     for(int m=0;m<M;m++)x[m]=_mm256_add_ps(x[m],RN(_mm256_mul_ps(T,y[m])));}
    for(int m=0;m<M;m++){_mm256_storeu_ps(X+i+8*m,x[m]);_mm256_storeu_ps(Y+i+8*m,y[m]);}}
   int bad=0;for(int i=0;i<W;i++)bad|=(Y[i]>0)!=(y0>0);if(bad&&d>r[n])r[n]=d;
   for(int q=0;q<ns;q++)if(atoi(v[6+q])==n)for(int i=0;i<W;i++)if(Y[i]>0)im[q][j*rb+(i>>3)]|=128>>(i&7);else{int u=W-1-i;im[q][(H-1-j)*rb+(u>>3)]|=128>>(u&7);}
  }}
 #pragma omp critical
 for(int n=1;n<=N;n++)if(r[n]>reach[n])reach[n]=r[n];
 }
 for(int n=1;n<=N;n++)printf("%d:%d ",n,reach[n]);puts("");
 for(int q=0;q<ns;q++){char f[200];sprintf(f,"%s%s.pbm",v[5],v[6+q]);FILE*o=fopen(f,"wb");fprintf(o,"P4\n%d %d\n",W,H);fwrite(im[q],rb,H,o);fclose(o);}
}
