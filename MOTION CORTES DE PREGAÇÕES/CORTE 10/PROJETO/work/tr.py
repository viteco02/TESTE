import sherpa_onnx, soundfile as sf, numpy as np, json, soxr, glob
D='/home/claude/tools/sherpa-onnx-whisper-turbo'
enc=sorted(glob.glob(f'{D}/*encoder.int8.onnx'))[0]; dec=sorted(glob.glob(f'{D}/*decoder.int8.onnx'))[0]; tok=sorted(glob.glob(f'{D}/*tokens.txt'))[0]
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=enc,decoder=dec,tokens=tok,language='pt',task='transcribe',num_threads=6)
c,sr=sf.read('df20/raw48.wav'); c=c if c.ndim==1 else c.mean(1)
h=int(0.02*sr); n=len(c)//h; e=20*np.log10(np.sqrt((c[:n*h]**2).reshape(n,h).mean(1))+1e-9)
thr=np.percentile(e,30)+8; v=e>thr
segs=[];i=0
while i<n:
    if v[i]:
        j=i
        while j<n and (v[j] or v[j:j+15].any()): j+=1
        if j-i>8: segs.append([i*0.02,j*0.02])
        i=j
    else: i+=1
G=[];cur=None
for a,b in segs:
    if cur and b-cur[0]<=12 and a-cur[1]<1.5: cur[1]=b
    else:
        if cur: G.append(cur)
        cur=[a,b]
G.append(cur)
x,sr0=sf.read('raw48.wav'); x=soxr.resample(x,sr0,16000)
res=[]
for a,b in G:
    s=r.create_stream(); s.accept_waveform(16000,x[int(max(0,a-0.15)*16000):int((b+0.2)*16000)]); r.decode_stream(s)
    t=s.result.text.strip(); res.append({'start':round(a,2),'end':round(b,2),'text':t}); print(f"{a:6.2f}-{b:6.2f} {t}",flush=True)
json.dump({'segs':segs,'groups':res},open('tr.json','w'),ensure_ascii=False)
