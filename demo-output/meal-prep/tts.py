import wave,json
from lines import L
from piper_tts import PiperVoice,SynthesisConfig
v=PiperVoice.load('../voice/ar_JO-kareem-medium.onnx');v.use_tashkeel=False
t=0.5;prev=0;cues=[]
for i,(s,c,x) in enumerate(L):
    with wave.open(f'{i:02d}.wav','wb') as w: v.synthesize_wav(x,w,syn_config=SynthesisConfig(length_scale=0.96))
    d=wave.open(f'{i:02d}.wav');d=d.getnframes()/d.getframerate()
    if s!=prev:t+=.7;prev=s
    cues.append(dict(s=s,c=c,a=round(t,3),b=round(t+d,3)));t+=d+.45
json.dump(cues,open('cues.json','w'),ensure_ascii=False);open('cues.js','w').write('const Q='+json.dumps(cues,ensure_ascii=False)+',END='+str(round(t+1.5,2)))
print(t+1.5)
