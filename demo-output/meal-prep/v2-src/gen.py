import sys,time,torch,torchaudio,soundfile as sf
import importlib.resources as ir
from omegaconf import OmegaConf
from f5_tts.model import DiT
from f5_tts.infer.utils_infer import load_model,load_vocoder
from habibi_tts.infer.utils_infer import infer_process
torch.set_num_threads(int(sys.argv[2]) if len(sys.argv)>2 else 4)
cfg=OmegaConf.load(str(ir.files('f5_tts').joinpath('configs/F5TTS_v1_Base.yaml')))
voc=load_vocoder(is_local=True,local_path='vocos',device='cpu')
m=load_model(DiT,cfg.model.arch,'sau.safetensors',vocab_file='vocab.txt',device='cpu')
REF="كان اللعيب حاضرًا في العديد من الأنشطة والفعاليات المرتبطة بكأس العالم."
import json
for j in json.load(open(sys.argv[1])):
    t=time.time();torch.manual_seed(j.get('seed',7))
    w,sr,_=infer_process('ref.wav',REF+' ',j['x'],m,voc,nfe_step=j.get('nfe',16),speed=j.get('sp',1.0),device='cpu',show_info=lambda *a:None,progress=None)
    sf.write(j['o'],w,sr);print(j['o'],round(len(w)/sr,1),'s audio',round(time.time()-t),'s',flush=True)
