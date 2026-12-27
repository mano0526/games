# さいごの 一音を、効果音の 束の うしろに 足す（sfx.py を やり直したら これも 1回）：python3 last1.py ../../uranone/s ../web/fx.json
import sys,json,subprocess,os,numpy as np
D,J=sys.argv[1:3]; SR=44100
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
j=json.load(open(J)); assert 'last1' not in j
y=rd(D+'/fx.mp3'); q=rd(D+'/owari_a.mp3'); a=int((162*60/88-.02)*SR); n=q[a:a+int(8*SR)].copy(); T=np.arange(len(n))/SR; n*=np.clip(T/.012,0,1)*np.clip((8-T)/3.2,0,1)
rms=lambda x:float(np.sqrt((x**2).mean())); k=y[int(j['k8'][0]*SR):][:int(.6*SR)]; print('k8',rms(k),abs(k).max(),'last1',rms(n[:int(.6*SR)]),abs(n).max()); n*=min(.8/abs(n).max(),1.5*rms(k)/rms(n[:int(.6*SR)]))
i=int(np.argmax(np.abs(y[:int(.4*SR)])>=.25)); print('頭の 合図',i/SR,'元の長さ',len(y)/SR)
g=np.zeros(int(.12*SR),np.float32); s=(len(y)+len(g)-i)/SR
np.concatenate([y,g,n.astype(np.float32),g]).tofile('/tmp/fx_.f32'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','/tmp/fx_.f32','-c:a','libmp3lame','-q:a','2',D+'/fx.mp3'],check=True); os.remove('/tmp/fx_.f32')
j['last1']=[round(s,4),7.9]; json.dump(j,open(J,'w'))
