# Original synthesized backing track.
import numpy as np
import soundfile as sf
sr=24000
t=np.arange(sr*30,dtype=np.float64)/sr
a=np.zeros_like(t)
for beat in range(60):
    i=int(beat*.5*sr); n=min(int(.40*sr),len(a)-i)
    x=np.arange(n)/sr
    bass=[55,65.406,73.416,82.407][(beat//4)%4]
    a[i:i+n]+=.095*np.sin(2*np.pi*bass*x)*np.exp(-x*11)
    if beat%2==0:a[i:i+n]+=.07*np.sin(2*np.pi*48*x+3*(1-np.exp(-x*38)))*np.exp(-x*25)
    for f in [bass*4,bass*5,bass*6]:
        a[i:i+n]+=.012*np.sin(2*np.pi*f*x)*np.minimum(x/.035,1)*np.exp(-x*7)
fade=np.minimum(np.minimum(t/.5,(30-t)/.7),1).clip(0,1)
sf.write("public/music.wav",(a*fade).astype(np.float32),sr)
