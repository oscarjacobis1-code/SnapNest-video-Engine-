# Original synthesized dawn theme with subtle scene-synchronized chimes.
import json
from pathlib import Path
import numpy as np
import soundfile as sf
scenes=json.loads(Path('public/plan.json').read_text())
sr=24000
duration=sum(s['seconds'] for s in scenes)
t=np.arange(round(sr*duration),dtype=np.float64)/sr
audio=np.zeros_like(t)
def note(at,freq,seconds,volume,decay=3):
    i=round(at*sr)
    n=min(round(seconds*sr),len(audio)-i)
    if n<=0:return
    x=np.arange(n)/sr
    env=np.minimum(x/.035,1)*np.exp(-x*decay)
    audio[i:i+n]+=volume*env*(np.sin(2*np.pi*freq*x)+.22*np.sin(4*np.pi*freq*x))
chords=[(130.81,164.81,196),(110,130.81,164.81),(146.83,174.61,220),(98,123.47,146.83)]
for k in range(int(duration*2)):
    at=k*.5
    c=chords[(k//8)%4]
    lift=.55+.45*min(1,at/12)
    note(at,c[0]/2,.43,.05*lift,5)
    if k%2==0:
        for f in c:note(at,f,1.5,.015*lift,1.7)
    if k%4==2:note(at,c[2]*2,.24,.018*lift,8)
cursor=0
for i,s in enumerate(scenes):
    if i:note(cursor+.15,659.25,.42,.026,8);note(cursor+.27,880,.42,.018,8)
    cursor+=s['seconds']
fade=np.minimum(np.minimum(t/.6,(duration-t)/.8),1).clip(0,1)
sf.write('public/music.wav',(audio*fade).astype(np.float32),sr)
