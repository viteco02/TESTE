import json, subprocess, numpy as np, soundfile as sf, re
from edl import E
SR=48000; FPS=30
# voz: denoise suave + EQ de presença + compressão
subprocess.run(['ffmpeg','-v','error','-y','-i','df20/raw48.wav','-af',"highpass=f=85,lowpass=f=12500,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3000:t=q:w=1.3:g=3,equalizer=f=6500:t=q:w=1.5:g=1.5,acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=4,alimiter=limit=0.89",'-ac','1','-ar','48000','voz.wav'],check=True)
v,_=sf.read('voz.wav')
segs=[];words=[];chunks=[];t=0.0; parts=[]
for k,(a,b,txt) in enumerate(E):
    f0=round(a*FPS); n=round((b-a)*FPS); a2=f0/FPS; d=n/FPS
    seg=v[int(a2*SR):int(a2*SR)+int(round(d*SR))].copy(); fl=int(0.012*SR); seg[:fl]*=np.linspace(0,1,fl); seg[-fl:]*=np.linspace(1,0,fl)
    chunks.append(seg)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{a2:.4f}','-i','src30.mp4','-frames:v',str(n),'-an','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',f'p{k:02d}.mp4'],check=True)
    parts.append(f"file 'p{k:02d}.mp4'")
    # palavras: distribui pelos trechos de fala (energia) proporcional ao nº de letras
    h=int(0.01*SR); m=len(seg)//h; e=20*np.log10(np.sqrt((seg[:m*h]**2).reshape(m,h).mean(1))+1e-9)
    thr=max(np.percentile(e,25)+6,-55); sp=np.where(e>thr)[0]
    s0=(sp[0] if len(sp) else 0)/100; s1=(sp[-1]+1 if len(sp) else m)/100
    ws=txt.split(); L=np.array([max(2,len(re.sub(r'\W','',w))) for w in ws],float); cum=np.concatenate([[0],np.cumsum(L)])/L.sum()
    # tempo de fala acumulado (só quadros acima do limiar) para não colocar palavras nas pausas
    act=(e>thr).astype(float); ca=np.cumsum(act); tot=ca[-1] if ca[-1]>0 else 1
    def at(fr):
        idx=np.searchsorted(ca,fr*tot); return min(m-1,idx)/100
    for i,w in enumerate(ws): words.append({'w':w,'t':round(t+at(cum[i]),3),'seg':k})
    segs.append([round(t,3),round(t+d,3)]); t+=d
open('list.txt','w').write('\n'.join(parts))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','list.txt','-c','copy','corte_raw.mp4'],check=True)
sf.write('voz_cut.wav',np.concatenate(chunks),SR)
json.dump({'dur':round(t,3),'segs':segs,'words':words},open('cut_words.json','w'),ensure_ascii=False)
print('dur',round(t,2),'words',len(words))
