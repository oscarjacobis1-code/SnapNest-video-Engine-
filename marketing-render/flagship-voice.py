# Preserve the approved voice. Trim only silence at each outer edge, retain phrase rhythm.
import json, subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro import KPipeline
rate=24000
plan=json.loads(Path("public/plan.json").read_text())
pipeline=KPipeline(lang_code="a",repo_id="hexgrad/Kokoro-82M")
parts=[]; report=[]
for s in plan:
    audio=np.concatenate([np.asarray(a,dtype=np.float32) for _,_,a in pipeline(s["voice"],voice="af_heart",speed=s.get("speed",1.0))])
    active=np.flatnonzero(np.abs(audio)>0.012)
    if not len(active): raise RuntimeError("No speech in "+s["id"])
    audio=audio[max(0,active[0]-480):min(len(audio),active[-1]+960)]
    length=int(s["seconds"]*rate); lead=int(.09*rate); tail=int(.12*rate)
    available=length-lead-tail
    ratio=len(audio)/available
    # Fit by changing tempo, not pitch. Avoid a slow, artificially dragged delivery.
    tempo=max(.87,min(1.45,ratio))
    if ratio>1.45: raise RuntimeError("Script too long for natural delivery: "+s["id"])
    sf.write("public/raw.wav",audio,rate)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i","public/raw.wav","-af",f"atempo={tempo:.6f},acompressor=threshold=0.10:ratio=2.0:attack=8:release=90","public/fit.wav"],check=True)
    audio,_=sf.read("public/fit.wav",dtype="float32")
    if len(audio)>available+int(.08*rate): raise RuntimeError("Narration exceeds scene: "+s["id"])
    audio=audio[:available]
    # Peak normalization, consistent loudness; leave headroom for music and SFX.
    audio=audio*min(2.0,.74/max(.001,np.max(np.abs(audio))))
    track=np.zeros(length,dtype=np.float32);track[lead:lead+len(audio)]=audio;parts.append(track)
    report.append({"scene":s["id"],"speech_seconds":round(len(audio)/rate,3),"lead_seconds":.09,"tail_seconds":round((length-lead-len(audio))/rate,3),"tempo":round(tempo,3)})
sf.write("public/narration.wav",np.concatenate(parts),rate)
Path("public/raw.wav").unlink();Path("public/fit.wav").unlink()
Path("public/voice-report.json").write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
