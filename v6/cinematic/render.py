"""Blender entry point. Run with blender --background --python-exit-code 1."""
import argparse
import json
import math
from pathlib import Path
import sys
import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
from geometry import MATERIALS, box, disc, group, material, phone, ring, sign, storefront, text
from timeline import CAMERA_PRESETS, STYLES, crossings, interpolate, validate

parser=argparse.ArgumentParser()
parser.add_argument("config",type=Path)
parser.add_argument("scene")
parser.add_argument("output",type=Path)
parser.add_argument("--format",choices=("vertical","wide","square"),default="vertical")
parser.add_argument("--quality",choices=("review","preview","production"),default="preview")
parser.add_argument("--fps",type=int,choices=(24,30,60))
parser.add_argument("--at",type=float,help="Render one still at this time in seconds")
args=parser.parse_args(sys.argv[sys.argv.index("--")+1:])
project=validate(json.loads(args.config.read_text()))
shot=next((item for item in project["scenes"] if item["id"]==args.scene),None)
if shot is None:
    raise ValueError("Scene ID is not in the project")
palette={**STYLES[project["style"]],**project.get("palette",{})}
fps=args.fps or (30 if args.quality=="production" else 24)
length=round(shot["seconds"]*fps)
args.output.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
MATERIALS.clear()
scene=bpy.context.scene
scene.render.engine="CYCLES"
scene.cycles.device="CPU"
scene.cycles.samples={"review":8,"preview":16,"production":48}[args.quality]
scene.cycles.use_denoising=False
scene.cycles.seed=41
scene.render.threads_mode="FIXED"
scene.render.threads=4
scene.world=bpy.data.worlds.new("Studio environment")
scene.world.use_nodes=True
scene.world.node_tree.nodes["Background"].inputs[0].default_value=(.25,.34,.48,1)
scene.world.node_tree.nodes["Background"].inputs[1].default_value=.32
scene.view_settings.view_transform="AgX"
scene.view_settings.exposure=palette["exposure"]
width,height={"vertical":(1080,1920),"wide":(1920,1080),"square":(1080,1080)}[args.format]
divisor={"review":3,"preview":1.5,"production":1}[args.quality]
scene.render.resolution_x=round(width/divisor)
scene.render.resolution_y=round(height/divisor)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.fps=fps
scene.frame_start=1
scene.frame_end=length

def light(name,pos,color,power,size):
    data=bpy.data.lights.new(name,"AREA")
    data.energy=power
    data.color=color
    data.shape="DISK"
    data.size=size
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.location=pos
    obj.rotation_euler=(-obj.location).to_track_quat("-Z","Y").to_euler()

for spec in shot.get("lights",[
    {"name":"Key","pos":[-4,-6,8],"color":palette["temperature"],"power":1450,"size":5},
    {"name":"Rim","pos":[4,3,6],"color":[.56,.75,1],"power":1900,"size":4},
    {"name":"Soft front","pos":[1,-4,4],"color":[1,.88,.77],"power":500,"size":3},
]):
    light(spec["name"],spec["pos"],spec["color"],spec["power"],spec["size"])

box("Studio ground",(0,0,-.19),(200,200,.13),material(palette["floor"],.22,.34),bevel=0)
objects={}
for spec in shot.get("objects",[]):
    root=group(spec["id"])
    settings=spec.get("content",{})
    extra=None
    if spec["kind"]=="store":
        storefront(root,settings,palette)
    elif spec["kind"]=="phone":
        extra=phone(root,settings,palette)
    elif spec["kind"]=="nfc":
        extra=sign(root,settings,palette)
    elif spec["kind"]=="marker":
        disc("Illustrative location marker",(0,0,.045),.19,.09,material(palette["accent"],glow=.9),root)
        ring("Location halo",.30,(0,0,.035),material(palette["accent"],glow=1.3),root,.014)
    elif spec["kind"]=="model":
        folder=args.config.resolve().parent
        resolved=(folder/spec["file"]).resolve()
        if not resolved.is_relative_to(folder) or resolved.suffix.lower() not in (".gltf",".glb"):
            raise ValueError("Models must be GLTF/GLB assets inside the project folder")
        before=set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(resolved))
        for child in set(bpy.data.objects)-before:
            if child.parent is None:
                child.parent=root
    objects[spec["id"]]=(root,extra,spec)
camera=bpy.data.objects.new("Shot camera",bpy.data.cameras.new("Shot lens"))
scene.collection.objects.link(camera)
scene.camera=camera
cam={**CAMERA_PRESETS[shot["camera"]["preset"]],**shot["camera"]}
camera.data.type="ORTHO" if cam.get("projection")=="orthographic" else "PERSP"
camera.data.ortho_scale=cam.get("scale",13)
camera.data.lens=cam.get("lens",48)
if "fStop" in cam:
    camera.data.dof.use_dof=True
    camera.data.dof.aperture_fstop=cam["fStop"]
boundary=shot.get("boundary")
events=[]
if boundary:
    center=boundary.get("center",[0,0,.04])
    radius=boundary["radius"]
    mat=material(boundary.get("color",palette["accent"]),glow=1.7)
    ring("Illustrative proximity area",radius,center,mat,tube=.04)
    pulse=ring("Signal pulse",radius,center,mat,tube=.013)
    _,_,tracked=objects[boundary["object"]]
    track=tracked.get("positionKeys") or [{"at":0,"value":tracked.get("position",[0,0,0])}]
    events=crossings(track,center,radius,length,fps)

def pose(frame):
    t=frame/fps
    eye=interpolate(cam.get("eyeKeys"),t,cam["eye"])
    target=Vector(interpolate(cam.get("targetKeys"),t,cam["target"]))
    camera.location=eye
    direction=target-camera.location
    camera.rotation_euler=direction.to_track_quat("-Z","Y").to_euler()
    camera.data.dof.focus_distance=direction.length
    for root,extra,spec in objects.values():
        root.location=interpolate(spec.get("positionKeys"),t,spec.get("position",[0,0,0]))
        root.rotation_euler=[math.radians(v) for v in interpolate(spec.get("rotationKeys"),t,spec.get("rotation",[0,0,0]))]
        root.scale=interpolate(spec.get("scaleKeys"),t,spec.get("scale",[1,1,1]))
        if extra and spec["kind"]=="nfc":
            progress=max(0,(t-spec.get("pulseAt",0))%1.25/1.25)
            extra.scale=(1+2*progress,1+2*progress,1)
        if extra and spec["kind"]=="phone":
            appear=spec.get("revealAt",0)
            if spec.get("revealOnEntry"):
                appear=next((event["frame"]/fps for event in events if event["type"]=="enter"),math.inf)
            extra.location.y=-max(0,.55-(t-appear)*.9) if t>=appear else -.55
            extra.hide_render=t<appear
    if boundary:
        k=.83+.17*((t*boundary.get("speed",.7))%1)
        pulse.scale=(k,k,1)

scene.render.filepath=str(args.output.resolve())+"/"
def update(_scene):
    pose(_scene.frame_current-1)
bpy.app.handlers.frame_change_pre.append(update)
(args.output/"events.json").write_text(json.dumps(events,indent=2))
if args.at is not None:
    if not 0<=args.at<shot["seconds"]:
        raise ValueError("Still time is outside the scene")
    scene.frame_set(min(length,round(args.at*fps)+1))
    scene.render.filepath=str(args.output.resolve()/"review.png")
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
