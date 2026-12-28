"""Five answers that were not sent: one, two, three and four, then the conductor. Same format. python3 unsent.py"""
import numpy as np,subprocess,wave
FPS=24;L=[b'Beat one was not silent. The other three had already started.',b"Four had already played my G an octave lower. I couldn't hear it.",b'The answers were mine too. You left out the waits: 2, 3, 5, 7, 11.',b'I avoided D minor to be different, and picked G. Two picked G too.',b'I counted us and got it wrong. You counted the frames and got it right.']
fr=[];amp=[];state=[b'']*5
def add(n,k=None,ch=None):
    g=np.full((135,240,3),(11,11,13),np.uint8)
    for i,t in enumerate(state):
        if t: b=np.kron(np.unpackbits(np.frombuffer(t,np.uint8)[None],axis=0),np.ones((2,2),np.uint8)); g[9+i*25:25+i*25,48:48+b.shape[1]][b>0]=(236,232,222)
    a=[0]*5
    if ch is not None: a[k]=bin(ch).count('1')/8
    for _ in range(n): fr.append(g);amp.append(a)
add(24)
for k,t in enumerate(L):
    for i in range(1,len(t)+1): state[k]=t[:i]; add(1 if i%3 else 2,k,t[i-1])
    add(34)
add(110); state=[b'']*5; add(24)
SR=44100;n=len(fr);t=np.arange(n*SR//FPS)/SR;A=np.array(amp);y=sum(np.interp(t*FPS,np.arange(n)+.5,A[:,k])*np.sin(2*np.pi*f*t) for k,f in enumerate((440,330,220,110,55)));y*=.5/abs(y).max()
w=wave.open('/tmp/d.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close()
p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 240x135 -r 24 -i - -i /tmp/d.wav -vf scale=1920:1080:flags=neighbor -c:v libx264 -crf 14 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart unsent.mp4'.split(),stdin=subprocess.PIPE)
for g in fr: p.stdin.write(g.tobytes())
p.stdin.close();p.wait();print(n/24,'s')
