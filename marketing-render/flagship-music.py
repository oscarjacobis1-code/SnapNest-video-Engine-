# Original 120 BPM instrumental + synthesized UI sound effects. No third-party music.
import json
from pathlib import Path
import numpy as np
import soundfile as sf
sr=24000
plan=json.loads(Path("public/plan.json").read_text()); duration=sum(s["seconds"] for s in plan)
t=np.arange(sr*duration)/sr; a=np.zeros_like(t); fx=np.zeros_like(t); rng=np.random.default_rng(42)
def add(track,start,wave):
    i=int(start*sr); end=min(len(track),i+len(wave))
    if i>=0 and end>i:track[i:end]+=wave[:end-i]
for beat in range(duration*2):
    x=np.arange(int(.48*sr))/sr; bass=[55,65.406,73.416,82.407][(beat//4)%4]
    add(a,beat*.5,.12*np.sin(2*np.pi*bass*x)*np.exp(-x*8))
    add(a,beat*.5,.095*np.sin(2*np.pi*46*x+4*(1-np.exp(-x*35)))*np.exp(-x*28))
    for f in [bass*4,bass*5,bass*6]:add(a,beat*.5,.018*np.sin(2*np.pi*f*x)*np.minimum(x/.024,1)*np.exp(-x*7))
    y=np.arange(int(.09*sr))/sr
    add(a,beat*.5+.25,.028*rng.normal(0,1,len(y))*np.exp(-y*45))
for event in json.loads(Path("public/events.json").read_text()):
    start=event["time"]; typ=event["type"]
    if typ=="typing":
        for k in range(event["length"]):
            x=np.arange(int(.025*sr))/sr; add(fx,start+k*1.15/max(1,event["length"]-1),.10*rng.normal(0,1,len(x))*np.exp(-x*180))
    else:
        x=np.arange(int(.16*sr))/sr; f={"click":1000,"confirm":730,"notification":1120}[typ]
        add(fx,start,.16*np.sin(2*np.pi*f*x)*np.exp(-x*37)+.06*np.sin(2*np.pi*f*1.5*x)*np.exp(-x*25))
fade=np.minimum(np.minimum(t/.22,(duration-t)/.55),1).clip(0,1)
sf.write("public/music.wav",(a*fade).astype(np.float32),sr);sf.write("public/sfx.wav",fx.astype(np.float32),sr)
