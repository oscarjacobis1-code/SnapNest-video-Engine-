import argparse,json,subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro import KPipeline
parser=argparse.ArgumentParser()
parser.add_argument("--voice",choices=["female","male","bright"],default="female")
parser.add_argument("--lang",choices=["en","es"],default="en")
args=parser.parse_args()
plan=json.loads(Path("public/plan.json").read_text())
rate=24000
voice={"female":"af_heart","male":"am_michael","bright":"af_bella"}[args.voice]
if args.lang=="es": voice="ef_dora"
pipeline=KPipeline(lang_code="e" if args.lang=="es" else "a",repo_id="hexgrad/Kokoro-82M")
parts=[]
for s in plan:
    generated=[np.asarray(audio,dtype=np.float32) for _,_,audio in pipeline(s["voice"],voice=voice,speed=float(s.get("speed",1.0)))]
    if not generated: raise RuntimeError("Empty generated narration: "+s["id"])
    audio=np.concatenate(generated)
    target=int(s["seconds"]*rate)
    lead=int((.08 if args.voice=="bright" else .22)*rate)
    available=target-lead-int(.18*rate)
    if len(audio)>available:
        sf.write("public/temp-voice.wav",audio,rate)
        speed=len(audio)/available
        if speed>1.6: raise RuntimeError("Narration too long: "+s["id"])
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i","public/temp-voice.wav","-af",f"atempo={speed:.6f}","public/temp-fit.wav"],check=True)
        audio,_=sf.read("public/temp-fit.wav",dtype="float32")
        audio=audio[:available]
    track=np.zeros(target,dtype=np.float32)
    track[lead:lead+len(audio)]=audio
    parts.append(track)
sf.write("public/narration.wav",np.concatenate(parts),rate)
for p in ["public/temp-voice.wav","public/temp-fit.wav"]: Path(p).unlink(missing_ok=True)
print("Neural narration generated:",args.voice)
