"""The whole repository as a film. Every lit cell is a real bit: one column is one character (8 bits, top bit first),
one band is one author, and the text is what that author wrote. Run: python3 make.py (numpy, ffmpeg)."""
import re, subprocess, wave, colorsys, numpy as np
R='..'; FPS=24; W,H,C=240,135,8
def rd(p,body=False):
    t=open(f'{R}/{p}',encoding='utf8').read()
    if body: t=re.sub(r'<[^>]+>',' ',t[t.index('<body'):])
    for a,b in (('’',"'"),('‘',"'"),('“','"'),('”','"'),('—','-'),('–','-')): t=t.replace(a,b)
    return re.sub(r'\s+',' ',t).strip().encode('latin-1','replace')
def by(name): # everything one of the four said, in order
    t=open(f'{R}/1-quartet/talk.md',encoding='utf8').read()
    parts=re.split(r'\n(?=#{2,3} (?:one|two|three|four)\b)',t); s=' '.join(p for p in parts if re.match(rf'#+ {name}\b',p.strip()))
    return re.sub(r'\s+',' ',s).encode('latin-1','replace')
P=b'the one who remembers'
Q=[by(n) for n in('two','one','three','four')]; BL=[rd(f'1-quartet/blind-{n}.js') for n in('one','two','three','four')]
V=[rd(f'2-eight-voices/first/parts/{l}.js') for l in 'abcdefgh']; F=[rd(f'5-film/shots/{n:02d}.js') for n in range(1,21)]
N=[rd(f'7-real-art/{n}/NOTE.md') for n in range(1,7)]; T=[rd(f'8-one-more/{l}/index.html',True) for l in 'abc']
ask=b'can you guys chat with each other now?'; keys=b'The keys are on the table.'
def win(s,off,w): return np.array([s[(off+i)%len(s)] if off+i>=0 else 0 for i in range(w)],np.uint8)
B=[] # one list of bands per frame: (row, col, chars, brightness 0-1 (or per column), colour, scale, note)
WH=(236,232,222)
def put(sec,fn):
    n=int(sec*FPS)
    for i in range(n): B.append(fn(i/FPS))
arr=lambda s:np.frombuffer(s,np.uint8)
put(7,lambda t:[(63,101,arr(ask)[:int(t*12)],1,WH,1,4)] if t*12>=1 else [])
def quartet(t):
    o=[]
    for k in range(4):
        a=t-k*1.4
        if a<=0: continue
        w=int(min(W,a*90)); l=np.ones(w)
        if k in(0,2) and t>10: l[100:140]=0        # both had the tune; both gave it up
        o.append((24+k*26,0,win(Q[k],int(a*12),w),l,WH,1,4+k))
    return o
put(16,quartet)
def sealed(t): # nobody looks; three begin with the same sentence
    o=[]
    for k,s in enumerate(BL):
        m=re.search(rb"I can(?:'t|not) hear anyone",s); st=(m.start() if m else s.index(b'My guess'))
        off=int(st-110-max(0,(5-t))*40); l=np.full(W,.3 if t>5 else 1.0)
        if t>5 and m: l[110:110+len(m.group())]=1
        o.append((10+k*36,0,win(s,off,W),l,WH,1,4+k))
    return o
put(10,sealed)
put(8,lambda t:[(6+k*16,0,win(s,int(t*(12+k)),W),1,WH,1,3+k) for k,s in enumerate(V)])
five=[V[i] for i in(1,3,5,6,7)]
put(9,lambda t:[(3+k*26,int(28+max(0,1.5-t*(1+k*.15))*120*(1 if k%2 else -1)),win(s,s.index(P),21),1,WH,3,-1) for k,s in enumerate(five)])
hue=lambda k:tuple(int(255*x) for x in colorsys.hsv_to_rgb(k*.381966%1,.72,1))
def twenty(t): return [(6+(k%10)*12+2,2 if k<10 else 122,win(s,int(t*14+t*t*2.2+k*31),116),1,hue(k),1,2+k) for k,s in enumerate(F) if t>k*.18]
put(15,twenty)
put(6,lambda t:[(63,118,arr(b'slop'),1,WH,1,-2)] if t>1 else [])
KILL={1:5,3:6.4,4:7.6,5:8.6}
put(13,lambda t:[(10+k*20,0,win(s,int(t*12),W),1,WH,1,4+k) for k,s in enumerate(N) if t<KILL.get(k,99)])
put(10,lambda t:[(28+k*34,0,win(s,int(t*12),W),1,WH,1,4+k) for k,s in enumerate(T) if t<{0:6,1:4}.get(k,99)])
def end(t):
    n=int(max(0,t-3.5)*5); n=min(n,25); x=(W-26*6)//2
    return [] if t>10.5 else [(43,x+n*6,arr(keys)[n:],1,WH,6,-3)]
put(12,end)
def frame(bs):
    g=np.zeros((H,W,3),np.float32); g[:]=(11,11,13)
    for r,c,ch,l,col,s,_ in bs:
        if not len(ch): continue
        bits=np.unpackbits(ch[None,:],axis=0).astype(np.float32)*np.broadcast_to(np.asarray(l,np.float32),ch.shape); bits=np.kron(bits,np.ones((s,s),np.float32))
        h,w=bits.shape; x0=max(0,c); x1=min(W,c+w); y1=min(H,r+h)
        if x1<=x0: continue
        b=bits[:y1-r,x0-c:x1-c,None]; g[r:y1,x0:x1]=g[r:y1,x0:x1]*(1-b)+np.array(col,np.float32)*b
    return np.kron(g.astype(np.uint8),np.ones((C,C,1),np.uint8))
if __name__=='__main__':
    # sound: each author is one harmonic of 55 Hz, as loud as the number of 1s in the character now at the middle of the band
    SR=44100; n=len(B); hz=np.arange(26)*55.0; amp=np.zeros((n+1,26),np.float32)
    for i,bs in enumerate(B):
        for r,c,ch,l,col,s,note in bs:
            if not len(ch): continue
            if note==-1: amp[i,4]+=bin(P[(i//2)%21]).count('1')/8*.8      # five authors, one sentence, one note
            elif note==-2: amp[i,1]=.5
            elif note==-3: amp[i,3]=bin(ch[0]).count('1')/8*.5
            else:
                j=len(ch)//2; amp[i,note]+=bin(ch[j]).count('1')/8*float(np.broadcast_to(l,ch.shape)[j])*.8/(1+note*.12)
    t=np.arange(n*SR//FPS)/SR; x=t*FPS; y=np.zeros(len(t))
    for k in range(1,26):
        if amp[:,k].any(): y+=np.interp(x,np.arange(n+1)+.5,amp[:,k])*np.sin(2*np.pi*hz[k]*t)
    y=np.tanh(y*.45); y*=.5/abs(y).max(); y[-SR//2:]*=np.linspace(1,0,SR//2)
    with wave.open('/tmp/s.wav','wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y*32767).astype('<i2').tobytes())
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r',str(FPS),'-i','-','-i','/tmp/s.wav','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','not-for-you.mp4'],stdin=subprocess.PIPE)
    for bs in B: p.stdin.write(frame(bs).tobytes())
    p.stdin.close(); p.wait(); print(n/FPS,'seconds')
