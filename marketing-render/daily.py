"""SnapNest vertical studio. Python 3.10+, Pillow, numpy, ffmpeg, fontconfig.
python daily.py batch.json output_dir
Supply four public, fictional briefs. Each has brand (Languages twice, Tech
twice), style (story, demo, cinema, founder), slug (unique), beats (4-6
arrays of [headline, detail, narration]). One beat lasts four seconds.
Optional 'art' for story: clock, chat, parcel. 'founder' is a voiceover
canvas, never a simulated endorsement. No network access or publishing.
"""
from pathlib import Path
from functools import lru_cache
import json, math, re, subprocess as sp, sys, wave
from PIL import Image, ImageDraw, ImageFont
import numpy as np

FPS=30
INK='#102f3e'
TEAL='#006b62'
PAPER='#fffaf0'
GOLD='#ffb366'
ORANGE='#b64212'
@lru_cache(None)
def face(name):
    return sp.check_output(['fc-match','-f','%{file}',name],text=True)
@lru_cache(None)
def font(n,italic=False):
    return ImageFont.truetype(face('Liberation Serif:italic' if italic else 'DejaVu Sans:bold'),n)

def label(d,x,y,s,width,size,color,italic=False,lines=2):
    for n in range(size,31,-2):
        f=font(n,italic)
        rows=['']
        for word in s.split():
            candidate=(rows[-1]+' '+word).strip()
            if f.getlength(candidate)<=width:
                rows[-1]=candidate
            else:
                rows.append(word)
        if len(rows)<=lines and all(rows) and all(f.getlength(row)<=width for row in rows):
            for j,row in enumerate(rows):
                d.text((x,y+j*int(n*1.18)),row,font=f,anchor='mt',fill=color)
            return
    raise ValueError('Shorten copy: '+s)

def art(d,kind,p,fg,accent):
    y=900-round(18*math.sin(p*math.pi))
    if kind=='clock':
        d.ellipse((298,y-212,722,y+212),fill=PAPER,outline=TEAL,width=18)
        for j in range(12):
            a=j*math.pi/6
            x,b=510+175*math.sin(a),y-175*math.cos(a)
            d.ellipse((x-6,b-6,x+6,b+6),fill=INK)
        for a,r,c in [(p*math.pi*2,145,ORANGE),(1.1+p*.52,95,INK)]:
            d.line((510,y,510+r*math.sin(a),y-r*math.cos(a)),c,14)
    elif kind=='parcel':
        for i in range(3):
            x=185+225*i
            b=y+int(38*math.sin(6*p+i))
            d.rounded_rectangle((x,b-96,x+205,b+96),16,'#df6727')
            d.rectangle((x+85,b-96,x+120,b-4),GOLD)
            d.rectangle((x+20,b+20,x+97,b+60),PAPER)
    else:
        for i,c in enumerate([TEAL,'#d8591a']):
            x,b=205+i*220,y-206+i*202
            d.rounded_rectangle((x,b,x+386,b+170),62,c)
            t=x+(65 if not i else 270)
            d.polygon([(t,b+148),(t+60,b+148),(t+65*i,b+207)],c)
            for k in range(3):
                u,v=x+120+74*k,b+86-15*math.sin(12*p-k)
                d.ellipse((u-16,v-16,u+16,v+16),PAPER)

def frame(job,i,p):
    brand,style=job['brand'],job['style']
    title,detail,_=job['beats'][i]
    dark=style=='cinema' or (style=='story' and i%2)
    bg,fg,accent=(INK,PAPER,GOLD) if dark else (PAPER,INK,ORANGE)
    im=Image.new('RGB',(1080,1920),bg)
    d=ImageDraw.Draw(im)
    f=font(43)
    w=f.getlength('SnapNest')+f.getlength(brand)+52
    x=510-w/2
    d.text((x,207),'SnapNest',font=f,fill=fg)
    x+=f.getlength('SnapNest')
    d.line((x+26,214,x+26,254),accent,3)
    d.text((x+52,207),brand,font=f,fill=accent)
    rise=round(42*max(0,1-p*6)**3)
    label(d,510,372+rise,title,860,84,fg,style=='story')
    if style=='story':
        art(d,job.get('art','chat'),p,fg,accent)
        label(d,510,1270,detail,850,62,accent)
    elif style=='founder':
        d.text((150,630),'“',font=font(212,True),fill=accent)
        label(d,510,835,detail,810,80,TEAL,True,3)
        for j in range(49):
            h=10+abs(math.sin(16*p+j*.42))*54*math.sin(math.pi*j/49)
            d.rounded_rectangle((170+j*14,1320-h,178+j*14,1320+h),4,accent)
    else:
        y=684+round(16*math.sin(p*5)) if dark else 684
        if dark:
            for r in (388,342,296):
                d.ellipse((510-r,y+348-r,510+r,y+348+r),outline='#245064',width=3)
        d.rounded_rectangle((192,y+18,846,y+740),72,'#33515d' if dark else '#e3ded3')
        d.rounded_rectangle((180,y,834,y+722),74,'#071821')
        d.rounded_rectangle((196,y+16,818,y+706),60,'white')
        d.rounded_rectangle((420,y+34,594,y+60),16,INK)
        label(d,507,y+135,'DEMO   /   %02d'%(i+1),520,34,TEAL)
        label(d,507,y+244,detail,548,58,INK,False,3)
        done=p>.63
        d.rounded_rectangle((276,y+513,738,y+627),55,TEAL if done else INK)
        label(d,507,y+550,'✓' if done else ('Next' if i+1<len(job['beats']) else 'Finish'),410,40,'white')
        r=24+round(65*max(0,1-abs(p-.63)*8))
        if .4<p<.85:
            d.ellipse((696-r,y+600-r,696+r,y+600+r),outline='#f68b40',width=8)
    for k in range(len(job['beats'])):
        step=790/len(job['beats'])
        x=115+k*step
        d.rounded_rectangle((x,1510,x+step-12,1520),5,'#53717c' if dark else '#dedbd5')
        if k<=i:
            d.rounded_rectangle((x,1510,x+(step-12)*(1 if k<i else p),1520),4,accent)
    return im

def music(path,seed,total):
    sr=44100
    data=np.zeros(sr*total)
    for j in range(total*4-2):
        t=np.arange(sr//2)/sr
        note=[0,7,12,16,9,7,4,7][(j+seed)%8]
        hz=220*2**((note+seed%4)/12)
        tone=np.sin(2*np.pi*hz*t)+.2*np.sin(4*np.pi*hz*t)
        if j%4==0: tone+=np.sin(2*np.pi*(98+50*np.exp(-18*t))*t)
        start=j*sr//4
        data[start:start+len(t)]+=tone*np.minimum(1,t*60)*np.exp(-9*t)*(.12 if j%2==0 else .05)
    with wave.open(str(path),'wb') as out:
        out.setparams((1,2,sr,0,'NONE','NONE'))
        out.writeframes((data*32767).astype('<i2').tobytes())

def render(job,out):
    base=out/job['slug']
    beats=job['beats']
    music(base.with_suffix('.wav'),sum(map(ord,base.name)),4*len(beats))
    cmd=['ffmpeg','-v','error','-nostdin','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',str(base.with_suffix('.wav')),'-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',str(base.with_suffix('.mp4'))]
    with sp.Popen(cmd,stdin=sp.PIPE) as proc:
        for i in range(len(beats)):
            for k in range(120):
                proc.stdin.write(frame(job,i,k/119).tobytes())
    if proc.returncode: raise RuntimeError(base)
    base.with_suffix('.wav').unlink()
    base.with_suffix('.srt').write_text(''.join(f'{i+1}\n00:00:{4*i:02},000 --> 00:00:{4*i+4:02},000\n{beat[2]}\n\n' for i,beat in enumerate(beats)),encoding='utf8')

def main(jobs,out):
    assert sorted(j['brand'] for j in jobs)==['Languages']*2+['Tech']*2
    assert len({j['slug'] for j in jobs})==4
    for j in jobs:
        assert re.fullmatch('[a-zA-Z0-9-]+',j['slug'])
        assert j['style'] in ('story','demo','cinema','founder')
        assert 4<=len(j['beats'])<=6
        for i,b in enumerate(j['beats']):
            assert len(b)==3 and all(s.strip() for s in b)
            frame(j,i,.5)
    out.mkdir(parents=True,exist_ok=False)
    for j in jobs: render(j,out)

if __name__=='__main__':
    main(json.loads(Path(sys.argv[1]).read_text(encoding='utf8')),Path(sys.argv[2]))
