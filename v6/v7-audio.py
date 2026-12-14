# Original rhythm and action-synchronized UI effects, no third-party music.
import json
from pathlib import Path
import numpy as np
import soundfile as sf
sr=24000
plan=json.loads(Path('public/plan.json').read_text())
duration=sum(s['seconds'] for s in plan); n=round(sr*duration)
t=np.arange(n)/sr; music=np.zeros(n); fx=np.zeros(n); rng=np.random.default_rng(77)
def add(track,at,w):
 i=round(at*sr); end=min(n,i+len(w))
 if 0<=i<end:track[i:end]+=w[:end-i]
for k in range(int(duration*2)):
 x=np.arange(int(.42*sr))/sr; at=k*.5; b=[55,65.4,73.4,82.4][(k//8)%4]
 add(music,at,.10*np.sin(2*np.pi*b*x)*np.exp(-x*7))
 add(music,at,.12*np.sin(2*np.pi*(48*x+2*(1-np.exp(-x*28))))*np.exp(-x*25))
 y=np.arange(int(.08*sr))/sr
 add(music,at+.25,.019*rng.normal(0,1,len(y))*np.exp(-y*48))
 for f in [b*4,b*5,b*6]:add(music,at,.015*np.sin(2*np.pi*f*x)*np.minimum(x/.025,1)*np.exp(-x*6))
at=0
for s in plan:
 for delay in ([.45,.9,1.35] if s['id'] in ['hook','interrupt'] else [0.55,1.5,2.7] if s['id'] in ['connect','organize','track'] else [.6]):
  if delay>=s['seconds']:continue
  x=np.arange(int(.12*sr))/sr
  add(fx,at+delay,.075*np.sin(2*np.pi*660*x)*np.exp(-x*32))
 at+=s['seconds']
fade=np.minimum(np.minimum(t/.25,(duration-t)/.65),1).clip(0,1)
sf.write('public/music.wav',(music*fade).astype('float32'),sr)
sf.write('public/sfx.wav',fx.astype('float32'),sr)
