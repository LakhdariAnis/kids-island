import sys,json,wave,subprocess
from piper import PiperVoice, SynthesisConfig
lang,model,slow=sys.argv[1],sys.argv[2],float(sys.argv[3])
v=PiperVoice.load(f'voices/{model}.onnx')
for k,t in json.load(open(lang+'.json')).items():
    w=f'{lang}-{k}.wav'
    with wave.open(w,'wb') as f: v.synthesize_wav(t,f,syn_config=SynthesisConfig(length_scale=slow))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','loudnorm=I=-16','-ar','24000','-b:a','48k',f'../game/sound/{k}.mp3'],check=True)
