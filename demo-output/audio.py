import numpy as np,wave
R=48000;D=51;N=R*D;t=np.arange(N)/R;r=np.random.default_rng(1);out=np.zeros((N,2))
def add(x,at,g=1,p=0):
    i=int(at*R);x=x[:max(0,N-i)];out[i:i+len(x),0]+=x*g*(1-p);out[i:i+len(x),1]+=x*g*(1+p)
def noise(d,lo,hi):
    n=int(d*R);f=np.fft.rfft(r.standard_normal(n));q=np.fft.rfftfreq(n,1/R);f[(q<lo)|(q>hi)]=0;x=np.fft.irfft(f,n);return x/abs(x).max()
ch=[[220,277.2,329.6],[185,220,277.2],[146.8,220,293.7],[164.8,246.9,329.6]]
for k in range(13):
    c=ch[k%4];n=int(5*R);u=np.arange(n)/R;e=np.minimum(1,u/1.2)*np.minimum(1,(5-u)/1.2)
    add(sum(np.sin(2*np.pi*f*u)+.3*np.sin(4*np.pi*f*u) for f in c)*e,k*4,.018)
    for j in range(8):
        f=c[[0,1,2,1,0,2,1,2][j]]*2;v=np.arange(int(1.2*R))/R;add(np.sin(2*np.pi*f*v)*np.exp(-4*v),k*4+j*.5,.035,(-1)**j*.25)
def env(x,a,b):
    u=np.arange(len(x))/R;return x*np.minimum(1,u/a)*np.minimum(1,(len(x)/R-u)/b)
def tick(at,f=900,g=.12):
    v=np.arange(int(.15*R))/R;add(np.sin(2*np.pi*f*v)*np.exp(-30*v),at,g)
def thud(at,g=.3):
    v=np.arange(int(.25*R))/R;add(np.sin(2*np.pi*90*v)*np.exp(-18*v),at,g)
o=4.5
tick(o+1.5);thud(o+4);tick(o+4.9,1300)
o=12.5
for i in range(17): add(env(noise(.13,3000,9000),.02,.09),o+.6+i*.3,.07)
o=19.5
s=env(noise(8.6,1800,11000),.15,.5);w=1+.5*np.interp(np.arange(len(s))/R,np.arange(0,9,.05),r.random(180));add(s*w,o+1.3,.06)
for i in range(130):add(env(noise(.02,2000,9000),.001,.015),o+1.4+r.random()*8.2,.08*r.random(),r.random()-.5)
thud(o+1.3);thud(o+6.3)
o=29.5
for i in range(8):tick(o+1.7+i*.34,700,.05)
tick(o+4.4,1320,.16);tick(o+4.55,1760,.16)
o=37
for i in range(7):thud(o+1.2+(i+.5)*3.9/7,.25)
for i,f in enumerate([880,1108,1318]):tick(44.3+i*.14,f,.13)
out*=np.minimum(1,np.minimum(t/.8,(D-t)/2))[:,None];out*=.7/abs(out).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((out*32767).astype('<i2').tobytes())
