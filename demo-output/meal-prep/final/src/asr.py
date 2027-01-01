import sys,numpy as np,subprocess,re
from lines import L
from faster_whisper import WhisperModel
m=WhisperModel('small',compute_type='int8',cpu_threads=4)
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
    print(f,round(len(a)/16000,1),'|',L[int(re.search(r'\d+',f)[0])][1],'\n =>',' '.join(x.text for x in m.transcribe(a,language='ar',beam_size=5)[0]),flush=True)
