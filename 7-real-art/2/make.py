# Computes sound.wav, sample by sample. One week = one second.
import numpy as np, wave
SR=24000; T=312; C=353.0            # speed of sound in air at 37 C, m/s
H=1.683                             # mean adult stature, US men and women (CDC)
# length of the part in metres, weeks in 5 U.S.C. 8107(c)
# arm, leg, hand, foot: Drillis & Contini segment ratios. fingers: PMC11184424. toes: PMC4995814. eye: PMC6358075
PARTS=[('arm',.440*H,312),('leg',.530*H,288),('hand',.108*H,244),('foot',.152*H,205),('eye',.0233,160),
 ('thumb',.0495,75),('first finger',.0639,46),('great toe',.04916,38),('second finger',.0707,30),
 ('third finger',.0655,25),('toe 2',.03682,16),('toe 3',.03088,16),('toe 4',.02613,16),('toe 5',.02246,16),
 ('fourth finger',.0533,15)]
ONE_EAR,BOTH_EARS=52,200            # not synthesised: these are the listener's
# ISO 226:2003
F=[20,25,31.5,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500]
AF=[.532,.506,.480,.455,.432,.409,.387,.367,.349,.330,.315,.301,.288,.276,.267,.259,.253,.250,.246,.244,.243,.243,.243,.242,.242,.245,.254,.271,.301]
LU=[-31.6,-27.2,-23.0,-19.1,-15.9,-13.0,-10.3,-8.1,-6.2,-4.5,-3.1,-2.0,-1.1,-.4,0,.3,.5,0,-2.7,-4.1,-1.0,1.7,2.5,1.2,-2.1,-7.1,-11.2,-10.7,-3.1]
TF=[78.5,68.7,59.5,51.1,44.0,37.5,31.5,26.5,22.1,17.9,14.4,11.4,8.6,6.2,4.4,3.0,2.2,2.4,3.5,1.7,-1.3,-4.2,-6.0,-5.4,-1.5,6.0,12.6,13.9,12.3]
lf=np.log(F)
def phon(f,L):
    a,u,t=(np.interp(np.log(f),lf,v) for v in (AF,LU,TF))
    B=(.4*10**((L+u)/10-9))**a-(.4*10**((t+u)/10-9))**a+.005135
    return 40*np.log10(max(B,1e-9))+94
def sone(p): return 2**((p-40)/10) if p>40 else (max(p,0)/40)**2.642
def modes(L):
    f=C/(4*L); n=np.arange(1,99,2); n=n[(n*f<4000)]; return f,n
def level(L,target=4.0):            # every part the same loudness, as every part is paid the same per week
    f,n=modes(L); lo,hi=0,110
    for _ in range(60):
        m=(lo+hi)/2
        band={}                     # partials within a third octave add as energy, bands add by Stevens Mark VI
        for k in n: band.setdefault(round(3*np.log2(k*f/1000)),[]).append(k)
        S=[sone(phon(f*np.mean(b),m+10*np.log10(sum(1/k**2 for k in b)))) for b in band.values()]
        s=max(S)+.15*(sum(S)-max(S))
        lo,hi=(m,hi) if s<target else (lo,m)
    return m
t=np.arange(SR*T)/SR; x=np.zeros_like(t); ref=None
def gate(end,ms=6):
    g=np.ones_like(t); r=int(SR*ms/1000); e=int(end*SR)
    g[e-r:e]=.5+.5*np.cos(np.pi*np.arange(r)/r); g[e:]=0; return g
for name,L,w in PARTS:
    f,n=modes(L); A=10**((level(L)-100)/20); y=np.zeros_like(t)
    for k in n: y+=A/k*np.sin(2*np.pi*k*f*t)
    x+=y*gate(w); print(f'{name:14s}{w:4d} wk {L*1000:6.1f} mm {f:7.1f} Hz modes {len(n):2d} {20*np.log10(A):6.1f} dB')
r=SR//2; x[:r]*=.5-.5*np.cos(np.pi*np.arange(r)/r)
x*=10**(-15/20)/np.abs(x).max()
s=np.stack([x*gate(BOTH_EARS),x*gate(ONE_EAR)],1)
with wave.open('sound.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.round(s*32767).astype('<i2').tobytes())
