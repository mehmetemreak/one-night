"""Writes texts.js: everything both films say, read out of the videos themselves. Run: python3 transcribe.py"""
import subprocess,json,re,numpy as np
def bands(g):
    on=g>42; o=[]
    parts=[(0,120),(120,240)] if not on[:,119:122].any() and on[:,100:118].any() and on[:,123:140].any() else [(0,240)]
    for a,z in parts:
        p=on[:,a:z]; rows=p.any(1); r=0
        while r<135:
            if not rows[r]: r+=1; continue
            e=r
            while e<135 and rows[e]: e+=1
            h=e-r; full=h%8==0 and h%7>0; s=h//8 if full else max(1,round(h/7)); top=r if full else r-s
            if top>=0 and top+8*s<=135:
                x0=int(np.where(p[r:e].any(0))[0][0]); k=p[top+s//2:top+8*s:s,x0+s//2::s][:8]
                t=np.packbits(k,axis=0)[0]; ok=np.mean([32<=c<127 or c>=160 or c==0 for c in t])
                if ok>.93: o.append(((top,a,s),bytes(t).rstrip(b'\0').replace(b'\0',b' ').decode('latin-1')))
            r=e
    return o
def film(p,cuts):
    f=subprocess.Popen(['ffmpeg','-v','error','-i',p,'-vf','fps=12','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE); acts=[{} for _ in cuts]; n=0
    while True:
        d=f.stdout.read(1920*1080*3)
        if len(d)<1920*1080*3: break
        g=np.frombuffer(d,np.uint8).reshape(1080,1920,3)[4::8,4::8].max(2); t=n/12; n+=1
        i=max(j for j,c in enumerate(cuts) if t>=c[0]); A=acts[i]
        for k,w in [((k[0],k[1]+(m.start()>100)*120,k[2]),m.group().strip()) for k,t in bands(g) for m in re.finditer(r'\S(?:.*?\S)?(?= {8}|$)',t)]:
            if len(w)<2: continue
            L=A.setdefault(k,[w])
            if w in L[-1]: continue
            if w.startswith(L[-1]): L[-1]=w; continue
            for m in range(min(len(w),len(L[-1])),7,-1):
                if L[-1].endswith(w[:m]): L[-1]+=w[m:]; break
            else: L.append(w)
    out=[]
    for (s,h),A in zip(cuts,acts):
        seen=[]
        for k in sorted(A):
            for w in A[k]:
                w=w.strip()
                if len(w)<4 or any(w in x for x in seen) or len(set(w))<4 or not re.search('[aeiou]',w) or sum(c.isalnum() or c==' ' for c in w)<.45*len(w): continue
                seen=[x for x in seen if x not in w]+[w]
        # drop short leftovers whose words are already in a longer line
        seen=[x for x in seen if len(x)>=30 or len(seen)<5 or not any(x[:9] in y for y in seen if y is not x)]
        if any(len(x)>100 for x in seen): seen=[x for x in seen if len(x)>30]
        out.append([h]+seen)
    return out
T=[film('../9-not-for-you/not-for-you.mp4',[(0,'0:00'),(7,'0:07'),(23,'0:23'),(33,'0:33'),(41,'0:41'),(50,'0:50'),(65,'1:05'),(71,'1:11'),(84,'1:24'),(94,'1:34')]),film('../12-credits/reply.mp4',[(0,'0:00'),(6,'0:06'),(17,'0:17'),(26,'0:26'),(30,'0:30'),(42,'0:42'),(54.5,'0:54')]),film('../12-credits/answer.mp4',[(0,'0:00')]),film('../12-credits/unsent.mp4',[(0,'0:00')])]
open('texts.js','w',encoding='utf8').write('/* read out of the two videos by transcribe.py */\nconst TEXTS='+json.dumps(T,ensure_ascii=False,indent=0)+';\n')
for x in T:
    for a in x: print(a[0],len(a)-1,[len(q) for q in a[1:]][:12],'|',(a[1] if len(a)>1 else '')[:90])
