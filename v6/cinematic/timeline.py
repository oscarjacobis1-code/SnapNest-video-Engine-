"""Pure scene timeline, shared by rendering and tests."""
import math

CAMERA_PRESETS = {
    "establishing": {"eye": [10,-13,7], "target": [0,0,1.5], "lens": 52},
    "tracking": {"eye": [7,-14,4], "target": [0,-1,1.4], "lens": 45},
    "overhead": {"eye": [0,-.2,19], "target": [0,0,0], "projection": "orthographic", "scale": 15},
    "countertop": {"eye": [3,-5,4.6], "target": [0,0,.3], "lens": 49},
    "phone": {"eye": [1.8,-2.8,7.8], "target": [0,0,0], "lens": 58},
    "hero": {"eye": [2.7,-3.3,8.4], "target": [0,0,0], "lens": 55},
}
STYLES = {
    "premium": {"floor": [.035,.054,.083], "wall": [.16,.23,.29], "accent": [.03,.56,.52], "temperature": [.8,.9,1], "exposure": 0},
    "warm": {"floor": [.19,.17,.14], "wall": [.29,.24,.18], "accent": [.70,.25,.07], "temperature": [1,.79,.62], "exposure": .2},
    "miniature": {"floor": [.18,.24,.27], "wall": [.31,.32,.30], "accent": [.2,.51,.5], "temperature": [.89,.96,1], "exposure": .35},
}

def interpolate(keys, time, default):
    if not keys:
        return default
    if time <= keys[0]["at"]:
        return keys[0]["value"]
    for left, right in zip(keys, keys[1:]):
        if time <= right["at"]:
            t=(time-left["at"])/(right["at"]-left["at"])
            if right.get("ease","smooth")=="smooth":
                t=t*t*(3-2*t)
            return [a+(b-a)*t for a,b in zip(left["value"],right["value"])]
    return keys[-1]["value"]

def crossings(track, center, radius, frames, fps):
    results=[]
    previous=None
    for frame in range(frames):
        x,y,_=interpolate(track,frame/fps,center)
        inside=math.hypot(x-center[0],y-center[1])<=radius
        if previous is not None and inside!=previous:
            results.append({"frame":frame,"type":"enter" if inside else "exit"})
        previous=inside
    return results

def channels(track, duration, label):
    last=-1
    for item in track:
        at=item["at"]
        if not isinstance(at,(int,float)) or not math.isfinite(at) or not last<at<=duration or at<0:
            raise ValueError(f"{label}: keyframes must increase from 0 to the scene duration")
        if item.get("ease","smooth") not in ("linear","smooth"):
            raise ValueError(f"{label}: use linear or smooth easing")
        values=item["value"]
        if len(values)!=3 or not all(isinstance(v,(int,float)) and math.isfinite(v) for v in values):
            raise ValueError(f"{label}: keyframes must contain three finite numbers")
        last=at

def validate(project):
    if project.get("style") not in STYLES:
        raise ValueError("Choose premium, warm or miniature")
    scenes=project.get("scenes",[])
    if not scenes or len(scenes)>24:
        raise ValueError("Provide 1–24 scenes")
    ids=set()
    for scene in scenes:
        duration, ident=scene["seconds"],scene["id"]
        if not isinstance(duration,(int,float)) or not math.isfinite(duration) or not 1<=duration<=30 or duration*2%1:
            raise ValueError("Scenes must last 1–30 seconds in half-second steps")
        if not isinstance(ident,str) or not ident or ident in ids:
            raise ValueError("Scene IDs must be unique nonempty strings")
        ids.add(ident)
        cam=scene["camera"]
        if cam["preset"] not in CAMERA_PRESETS:
            raise ValueError(f"Unknown camera preset: {cam['preset']}")
        for key in ("eyeKeys","targetKeys"):
            channels(cam.get(key,[]),duration,f"{ident} camera")
        objects=scene.get("objects",[])
        object_ids=set()
        for obj in objects:
            if obj["id"] in object_ids:
                raise ValueError(f"{ident}: repeat object ID")
            object_ids.add(obj["id"])
            if obj["kind"] not in ("store","phone","nfc","marker","model"):
                raise ValueError(f"{ident}: unknown asset kind")
            for key in ("positionKeys","rotationKeys","scaleKeys"):
                channels(obj.get(key,[]),duration,f"{ident}/{obj['id']}")
        if "boundary" in scene:
            boundary=scene["boundary"]
            if boundary["object"] not in object_ids or not math.isfinite(boundary["radius"]) or boundary["radius"]<=0:
                raise ValueError(f"{ident}: invalid boundary target or radius")
    return project
