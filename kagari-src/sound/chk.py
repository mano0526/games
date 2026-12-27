# 曲の 和音が 狙いどおりか：1小節ごとの 音の 名前の 強さを 書く
import sys,json,subprocess,numpy as np
D=sys.argv[1]
for a in sys.argv[2:]:
    n,bar,C=a.split(':');bar=float(bar);x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/m_{n}.mp3','-f','f32le','-ac','1','-ar','22050','-'],capture_output=True).stdout,np.float32);o=json.load(open(f'{D}/m_{n}.json'))[0]+.03;r=[]
    for i,c in enumerate(C.split(',')):
        y=x[int((o+i*bar)*22050):int((o+(i+1)*bar)*22050)];F=np.abs(np.fft.rfft(y*np.hanning(len(y)),1<<17))**1.0;q=np.fft.rfftfreq(1<<17,1/22050);h=np.zeros(12)
        for m in range(36,84):v=440*2**((m-69)/12);h[m%12]+=F[(q>v*.975)&(q<v*1.025)].max()
        r.append(c+'='+''.join(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][j]+' ' for j in np.argsort(-h)[:3]).strip())
    print(n,' | '.join(r))
