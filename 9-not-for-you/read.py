"""Reads the film back: python3 read.py SECOND ROW [COL] [SCALE]. Works from the compressed video, not from the source."""
import sys,subprocess,numpy as np
t,row,*o=sys.argv[1:]; row=int(row); col=int(o[0]) if o else 0; s=int(o[1]) if len(o)>1 else 1
g=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',t,'-i','not-for-you.mp4','-frames:v','1','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(1080,1920)[4::8,4::8]
b=g[row:row+8*s:s,col::s]>42; print(bytes(np.packbits(b,axis=0)[0]).decode('latin-1').strip('\0'))
