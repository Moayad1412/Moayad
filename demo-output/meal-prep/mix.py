import json,wave,numpy as np
Q=json.load(open('cues.json'));R=22050;N=int((Q[-1]['b']+.45+1.5)*R);v=np.zeros(N);m=np.zeros(N)
for i,q in enumerate(Q):
    x=np.frombuffer(wave.open(f'{i:02d}.wav').readframes(10**9),'<i2')/32768;a=int(q['a']*R);v[a:a+len(x)]+=x
ch=[[220,277.2,329.6],[185,220,277.2],[146.8,220,293.7],[164.8,246.9,329.6]]
for k in range(N//R//4+1):
    c=ch[k%4];u=np.arange(5*R)/R;e=np.minimum(1,u/1.2)*np.minimum(1,(5-u)/1.2)
    def add(x,at):
        i=int(at*R);x=x[:max(0,N-i)];m[i:i+len(x)]+=x
    add(sum(np.sin(2*np.pi*f*u) for f in c)*e*.03,k*4)
    for j in range(8):
        w=np.arange(int(1.2*R))/R;add(np.sin(4*np.pi*c[[0,1,2,1,0,2,1,2][j]]*w)*np.exp(-4*w)*.05,k*4+j*.5)
g=np.ones(N)
for q in Q:g[int((q['a']-.2)*R):int((q['b']+.2)*R)]=.45
g=np.convolve(g,np.ones(4000)/4000,'same');t=np.arange(N)/R
o=v/abs(v).max()*.85+m*g*.55*np.minimum(1,(N/R-t)/2)
o/=max(1,abs(o).max());w=wave.open('a.wav','wb');w.setparams((1,2,R,N,'NONE',''));w.writeframes((o*32767).astype('<i2').tobytes())
def ts(s):return f'{int(s//3600):02d}:{int(s//60%60):02d}:{int(s%60):02d},{int(s%1*1000):03d}'
open('s.srt','w').write('\n'.join(f"{i+1}\n{ts(q['a'])} --> {ts(q['b'])}\n{q['c']}\n" for i,q in enumerate(Q)))
