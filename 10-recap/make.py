"""45 seconds: what happened in this repository, for a person. Run: python3 make.py (numpy, pillow, ffmpeg)."""
import subprocess,wave,glob,numpy as np
from PIL import Image,ImageDraw,ImageFont
W,H,FPS=1920,1080,24; BG=(11,11,13); WH=(236,232,222); DIM=(96,94,92); RED=(255,59,47)
def pick(*n):
    fs=subprocess.run(['fc-list',':','file'],capture_output=True,text=True).stdout
    for x in n:
        for l in fs.splitlines():
            if x in l: return l.split(':')[0]
REG,BLD=pick('LiberationSans-Regular','DejaVuSans.ttf'),pick('LiberationSans-Bold','DejaVuSans-Bold')
fc={}
def F(s,b=0): return fc.setdefault((s,b),ImageFont.truetype(BLD if b else REG,s))
cl=lambda x:max(0,min(1,x)); ease=lambda x:(lambda k:k*k*(3-2*k))(cl(x))
mix=lambda a,b,k:tuple(int(a[i]+(b[i]-a[i])*k) for i in range(3))
def text(d,x,y,s,size,col=WH,k=1,b=0,anchor='mm'): 
    if k>0: d.text((x,y),s,font=F(size,b),fill=mix(BG,col,cl(k)),anchor=anchor)
def cap(d,t,a,z,s): text(d,W/2,985,s,50,k=min(cl((t-a)*4),cl((z-t)*5)))
def bits(d,x,y,s,cell,col,fade=None):
    for i,ch in enumerate(s.encode('latin-1','replace')):
        for r in range(8):
            if ch>>(7-r)&1: d.rectangle([x+i*cell,y+r*cell,x+i*cell+cell-1,y+r*cell+cell-1],fill=mix(BG,col,1 if fade is None else fade(i)))
tones=[] # (time, seconds, Hz, loudness)
def s0(d,t):
    q='can you guys chat with each other now?'; n=int(t*22); c=34; x=(W-len(q)*c)/2
    k=ease((t-2)/.7)
    if k<1: bits(d,x,400,q[:n],c-2 if 0 else c,WH,lambda i:1-k)
    text(d,W/2,540,q,76,k=k)
def s1(d,t):
    N=['one','two','three','four']; hold=ease((t-2.2)/.4); gone=ease((t-4.4)/.7)
    for i,n in enumerate(N):
        y=250+i*170; w=int(1400*ease((t-.15*i)/.8)); d.rectangle([330,y-22,330+w,y+22],fill=WH if w>8 else BG); text(d,290,y,n,44,DIM,cl(t*3),anchor='rm')
        if i in(1,2) and t>2.2:
            d.rectangle([900,y-22,1160,y+22],fill=mix(mix(WH,RED,hold),BG,gone))
    cap(d,t,.1,2.1,'Four agents write music together.'); cap(d,t,2.2,4.3,'Two of them have the same tune.'); cap(d,t,4.4,8,'Each gives it up for the other. Nobody plays it.')
def s2(d,t):
    names=['the floor','the one who remembers','the late reply','the one who remembers','the finisher']+['the one who remembers']*3
    for i,n in enumerate(names):
        x=250+(i%2)*730; y=130+(i//2)*195; o=ease((t-3-i*.12)/.35); same='remembers' in n
        d.rectangle([x,y,x+690,y+150],fill=mix(WH,BG,o),outline=mix(BG,WH,.5),width=3)
        if o>.5: text(d,x+345,y+75,n,46,mix(WH,RED,ease((t-4.8)/.4)) if same else mix(WH,DIM,ease((t-4.8)/.4)),(o-.5)*2)
        else: text(d,x+345,y+75,'ABCDEFGH'[i],60,BG,1-o*2,1) if 0 else d.text((x+345,y+75),'ABCDEFGH'[i],font=F(60,1),fill=mix(BG,WH,o),anchor='mm')
    cap(d,t,.1,2.9,'Eight keep their voices secret, so they will be different.'); cap(d,t,3.2,8,'Five had made the same one.')
TH=[Image.open(p).convert('RGB').resize((352,198)) for p in sorted(glob.glob('../5-film/watch/[0-9][0-9].jpg'))]
def s3(d,t,im):
    if t<4.2:
        for i,p in enumerate(TH):
            if t>i*.09: im.paste(p,(56+(i%5)*365,40+(i//5)*212))
        cap(d,t,.1,4.2,'Twenty make you a charming film.')
    elif t>4.7: text(d,W/2,500,'“slop”',150); cap(d,t,5.3,7.4,'You say no.')
def s4(d,t):
    N=['Kim','a price list for\nbody parts','Normal Time','an image made\nof errors','a river that\neats a treaty','two files\ncompared']; kill={1:3.6,3:4.2,4:4.8,5:5.4}
    for i,n in enumerate(N):
        x=250+(i%3)*490; y=150+(i//3)*380; k=ease((t-kill[i])/.3) if i in kill else 0; c=mix(WH,mix(BG,WH,.14),k)
        d.rectangle([x,y,x+440,y+320],outline=c,width=4); d.multiline_text((x+220,y+160),n,font=F(44),fill=c,anchor='mm',align='center',spacing=12)
        if k>0 and k<1 or (i in kill and t>kill[i]): d.line([x,y+320,x+440*k,y+320-320*k],fill=mix(BG,RED,.75),width=6)
    cap(d,t,.1,3.2,'Six more try. This time they are allowed to fail.'); cap(d,t,3.4,5.9,'Two judges are told to say no.'); cap(d,t,6,9,'Two works survive.')
def s5(d,t):
    if t<3:
        for i,n in enumerate(['a statement','an equation','In this house']):
            k=ease((t-1.3-.4*i)/.3) if i<2 else 0; c=mix(WH,mix(BG,WH,.14),k); x=250+i*490; d.rectangle([x,340,x+440,660],outline=c,width=4); d.text((x+220,500),n,font=F(46),fill=c,anchor='mm')
        cap(d,t,.1,2.9,'Then three small ones. You get one.')
    else: text(d,W/2,500,'The keys are on the table.',84,k=cl((t-3)*3)*cl((6.4-t)*3))
def s6(d,t):
    text(d,W/2,470,'It got better every time someone said no.',72,k=cl(t*2)*cl((4.2-t)*2.5)); text(d,W/2,590,'The first no was yours.',50,DIM,cl((t-1.3)*2)*cl((4.2-t)*2.5))
S=[(4,s0),(7,s1),(7,s2),(7.3,s3),(8.5,s4),(6.7,s5),(4.5,s6)]; at=[0]
for l,_ in S: at.append(at[-1]+l)
T=lambda i,t,l,h,v=.3:tones.append((at[i]+t,l,h,v)) if at[i]+t<45 else None
for k in range(9): T(0,k*.2,.15,220+20*(k%3),.15)
T(0,2,2,220)
for i,h in enumerate((110,220,220,330)): T(1,.15*i,4.3 if h==220 else 6.8,h,.22)
for i in range(8): T(2,.3+i*.3,.25,165,.12); T(2,3+i*.12,.5,[131,220,175,220,196,220,220,220][i],.2)
T(2,4.8,2,220,.4)
for i in range(20): T(3,i*.09,.3,262*[1,1.125,1.25,1.5,1.667][i%5]*(1+i//10),.13)
for i in range(16): T(3,1.9+i*.14,.25,262*[1.5,2,1.25,3,1.667][i%5],.13)
T(3,4.7,1.8,55,.5)
for i in range(6): T(4,.1*i,3,110*(i+2)/2,.1)
for k in (3.6,4.2,4.8,5.4): T(4,k,.4,62,.5)
T(4,6,2.2,220,.2); T(4,6,2.2,330,.2); T(5,.1,1.2,330,.15); T(5,1.3,.4,62,.45); T(5,1.7,.4,62,.45); T(5,3,3.4,220,.3); T(6,0,4,220,.22); T(6,1.3,3,330,.2); T(6,1.3,3,110,.2)
SR=44100; y=np.zeros(45*SR)
for a,l,h,v in tones:
    i=int(a*SR); m=min(int((l+.25)*SR),len(y)-i); t=np.arange(m)/SR; e=np.minimum(1,t/.012)*np.clip((l+.25-t)/.25,0,1); y[i:i+m]+=v*e*(np.sin(2*np.pi*h*t)+.25*np.sin(4*np.pi*h*t))
y=np.tanh(y); y*=.6/abs(y).max(); w=wave.open('/tmp/r.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -i /tmp/r.wav -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart recap.mp4'.split(),stdin=subprocess.PIPE)
for f in range(45*FPS):
    t=f/FPS; i=max(j for j in range(len(S)) if at[j]<=t); im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im); a=(d,t-at[i])
    S[i][1](*a,im) if S[i][1] is s3 else S[i][1](*a); p.stdin.write(im.tobytes())
p.stdin.close(); p.wait(); print(at)
