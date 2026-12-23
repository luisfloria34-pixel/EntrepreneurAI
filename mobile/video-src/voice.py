"""Free fallback voice, not used in the app now (see cut.py). Speaks every line of lessons.js. Voice: Thorsten (Piper, CC0). Swap say() to use another voice.
usage: voice.py lines.json modeldir outdir"""
import sys,json,os,hashlib,re,subprocess,wave
lines,md,out=sys.argv[1:];os.makedirs(out,exist_ok=True)
m=[f for f in os.listdir(md) if f.endswith('.onnx')][0]
from piper_tts import PiperVoice,SynthesisConfig
tts=PiperVoice.load(f'{md}/{m}');cfg=SynthesisConfig(length_scale=1.12,noise_scale=.6,noise_w_scale=.75)
SAY=[(': ','. '),(' €',' Euro'),('2.000','zweitausend'),('Screenshot','Skrienschott'),('SMS','S M S'),('App','Äpp')]
def spoken(t):
    for a,b in SAY:t=t.replace(a,b)
    return t
key=lambda t:hashlib.md5(t.encode()).hexdigest()[:10]
part=int(os.environ.get('PART',0));of=int(os.environ.get('OF',1))
for t in sorted({x for v in json.load(open(lines)).values() for x in v})[part::of]:
    f=f'{out}/{key(t)}'
    if os.path.exists(f+'.mp3'):continue
    
    with wave.open(f+'.wav','wb') as w:tts.synthesize_wav(spoken(t),w,syn_config=cfg)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f+'.wav','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=7','-ar','24000','-ac','1','-b:a','32k',f+'.mp3'],check=True)
