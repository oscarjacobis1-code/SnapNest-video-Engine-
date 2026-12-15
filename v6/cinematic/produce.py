"""Orchestrate Blender shots and FFmpeg delivery without touching other renderers."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
from timeline import validate

HERE=Path(__file__).resolve().parent

def stamp(seconds):
    ms=round(seconds*1000)
    return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"

def call(*command,cwd=None):
    subprocess.run(list(map(str,command)),cwd=cwd,check=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--scene",help="Render only this scene ID")
    parser.add_argument("--language",choices=("en","es"),default="en")
    parser.add_argument("--voice",choices=("female","male","bright","off"),default="off")
    parser.add_argument("--format",choices=("vertical","wide","square"),default="vertical")
    parser.add_argument("--quality",choices=("review","preview","production"),default="preview")
    parser.add_argument("--fps",type=int,choices=(24,30,60))
    parser.add_argument("--stills",action="store_true")
    args=parser.parse_args()
    root=args.project.resolve()
    project=validate(json.loads(root.read_text()))
    shots=[s for s in project["scenes"] if args.scene in (None,s["id"])]
    if not shots:
        parser.error("Scene ID is not in the project")
    args.output.mkdir(parents=True,exist_ok=True)
    output=args.output.resolve()
    start=time.monotonic()
    report=[]
    fps=args.fps or (30 if args.quality=="production" else 24)
    # Video intermediates live outside the artifact directory.
    with tempfile.TemporaryDirectory(prefix="snapnest-cinematic-") as temp:
        work=Path(temp)
        if args.voice!="off" and not args.stills:
            (work/"public").mkdir()
            plan=[{"id":s["id"],"seconds":s["seconds"],"voice":s["narration"][args.language]} for s in shots]
            (work/"public/plan.json").write_text(json.dumps(plan))
            call(sys.executable,HERE.parent/"voice.py","--voice",args.voice,"--lang",args.language,cwd=work)
        cues=[]
        offset=0
        concat=[]
        for index,shot in enumerate(shots):
            shot_start=time.monotonic()
            stage=work/f"shot-{index:02d}"
            stage.mkdir()
            invocation=[os.environ.get("BLENDER_PATH","blender"),"-b","-t","4","--python-exit-code","1","--python",
                HERE/"render.py","--",root,shot["id"],stage,"--quality",args.quality,"--format",args.format,"--fps",fps]
            call(*invocation,"--at",shot["seconds"]*.58)
            (output/f"review-{index+1:02d}.png").write_bytes((stage/"review.png").read_bytes())
            if not args.stills:
                call(*invocation)
                clip=work/f"shot-{index:02d}.mp4"
                call("ffmpeg","-v","error","-y","-framerate",fps,"-i",stage/"%04d.png",
                    "-vf","pad=ceil(iw/2)*2:ceil(ih/2)*2","-an","-c:v","libx264","-crf","19","-pix_fmt","yuv420p",clip)
                concat.append(f"file '{clip.name}'")
            cues.append(f"{index+1}\n{stamp(offset)} --> {stamp(offset+shot['seconds'])}\n{shot['narration'][args.language]}\n")
            offset+=shot["seconds"]
            report.append({"id":shot["id"],"wallSeconds":round(time.monotonic()-shot_start,2),
                "events":json.loads((stage/"events.json").read_text())})
        (output/"subtitles.srt").write_text("\n".join(cues))
        if not args.stills:
            (work/"concat.txt").write_text("\n".join(concat)+"\n")
            command=["ffmpeg","-v","error","-y","-f","concat","-safe","1","-i","concat.txt"]
            if args.voice!="off":
                command+=["-i","public/narration.wav","-map","0:v","-map","1:a","-af","loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-c:a","aac","-b:a","192k","-ar","48000"]
            # Encode disclosure into every frame. Scene text remains available in SRT.
            localized=args.language=="es"
            brand=project.get("brand",{})
            disclosure=("Concepto tecnológico · Simulación ilustrativa" if localized else
                        brand.get("disclosure","Technology concept · Illustrative experience"))
            (work/"disclosure.txt").write_text(disclosure)
            (work/"brand.txt").write_text(brand.get("name","")+" · "+brand.get("site",""))
            vf=("drawtext=textfile=disclosure.txt:expansion=none:fontsize=h/44:fontcolor=white:"
                "x=(w-tw)/2:y=h*.072:box=1:boxcolor=black@0.7:boxborderw=8,"
                "drawtext=textfile=brand.txt:expansion=none:fontsize=h/40:fontcolor=white:"
                "x=(w-tw)/2:y=h*.89:box=1:boxcolor=black@0.7:boxborderw=8")
            call(*command,"-vf",vf,"-c:v","libx264","-crf","19","-pix_fmt","yuv420p",
                 "-movflags","+faststart",output/"video.mp4",cwd=work)
    (output/"performance.json").write_text(json.dumps({"backend":"Blender Cycles CPU","fps":fps,
        "quality":args.quality,"format":args.format,"seconds":offset,
        "wallSeconds":round(time.monotonic()-start,2),"shots":report},indent=2))

if __name__=="__main__":
    main()
