import json,os,numpy as np,subprocess,sys
sys.path.insert(0,'../hb')
from lines import L
R=24000
def rd(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-17:TP=-2,aresample=24000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    k=240;x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);return x
t=.5;p=0;Q=[];X=[]
for i,l in enumerate(L):
    b=f'../hb/{i:02d}b.wav';x=rd(b if os.path.exists(b) else f'../hb/{i:02d}.wav')
    if l[0]!=p:t+=.5;p=l[0]
    Q.append(dict(s=l[0],c=l[1],a=round(t,3),b=round(t+len(x)/R,3)));X.append(x);t+=len(x)/R+.45
END=round(t+1.5,2);N=int(END*R);v=np.zeros(N);m=np.zeros(N)
for q,x in zip(Q,X):a=int(q['a']*R);v[a:a+len(x)]+=x
ch=[[220,277.2,329.6],[185,220,277.2],[146.8,220,293.7],[164.8,246.9,329.6]]
for k in range(int(END)//4+1):
    u=np.arange(5*R)/R;x=sum(np.sin(2*np.pi*f*u) for f in ch[k%4])*np.minimum(1,u/1.2)*np.minimum(1,(5-u)/1.2)*.008;i=k*4*R;x=x[:max(0,N-i)];m[i:i+len(x)]+=x
o=v+m;o*=.9/abs(o).max();(o*32767).astype('<i2').tofile('a.raw')
subprocess.run('ffmpeg -v error -y -f s16le -ar 24000 -ac 1 -i a.raw a.wav',shell=True)
open('cues.js','w').write('const Q='+json.dumps(Q,ensure_ascii=False)+',END='+str(END))
def ts(s):return f'{int(s//3600):02d}:{int(s//60%60):02d}:{int(s%60):02d},{int(s%1*1000):03d}'
open('s.srt','w').write('\n'.join(f"{i+1}\n{ts(q['a'])} --> {ts(q['b'])}\n{q['c']}\n" for i,q in enumerate(Q)))
print(END)
