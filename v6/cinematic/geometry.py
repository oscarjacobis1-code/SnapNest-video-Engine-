"""Reusable procedural commercial assets. Dimensions are in scene units."""
import math
import bpy

MATERIALS = {}

def material(color, metal=0, roughness=.42, glow=0):
    key = (tuple(color), metal, roughness, glow)
    if key in MATERIALS:
        return MATERIALS[key]
    mat = bpy.data.materials.new("Surface")
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Emission Color"].default_value = (*color, 1)
    shader.inputs["Emission Strength"].default_value = glow
    MATERIALS[key] = mat
    return mat

def finish(obj, name, mat, parent):
    obj.name = name
    obj.parent = parent
    obj.data.materials.append(mat)
    return obj

def group(name, parent=None):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    return obj

def box(name, pos, dims, mat, parent=None, bevel=.035):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new("Rounded edges", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return finish(obj, name, mat, parent)

def disc(name, pos, radius, depth, mat, parent=None, vertical=False):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radius, depth=depth,
                                       location=pos, rotation=(math.pi/2 if vertical else 0, 0, 0))
    return finish(bpy.context.object, name, mat, parent)

def text(body, pos, size, mat, parent=None, front=False):
    bpy.ops.object.text_add(location=pos, rotation=(math.pi/2 if front else 0, 0, 0))
    obj = bpy.context.object
    obj.data.body = body
    obj.data.size = size
    obj.data.align_x = "CENTER"
    obj.data.extrude = .001
    return finish(obj, "Lettering", mat, parent)

def ring(name, radius, pos, mat, parent=None, tube=.022):
    bpy.ops.mesh.primitive_torus_add(major_segments=64, minor_segments=8,
        location=pos, major_radius=radius, minor_radius=tube)
    return finish(bpy.context.object, name, mat, parent)

def washer(parent, x, y, z):
    steel = material((.61,.66,.7), .6, .24)
    dark = material((.035,.06,.08), .3, .14)
    box("Washer housing",(x,y,z),(.76,.63,.79),steel,parent)
    disc("Machined door rim",(x,y-.33,z-.09),.255,.075,steel,parent,True)
    disc("Glass door",(x,y-.375,z-.09),.205,.042,dark,parent,True)
    box("Status display",(x+.16,y-.33,z+.25),(.24,.025,.08),material((.1,.65,.6),glow=.4),parent)
    disc("Cycle dial",(x-.2,y-.346,z+.25),.063,.05,dark,parent,True)

def storefront(obj, settings, palette):
    accent=material(palette["accent"])
    wall=material(settings.get("wall",palette["wall"]))
    trim=material((.10,.14,.16),.58,.27)
    warm=material((.91,.77,.49),glow=.38)
    ink=material((.92,.94,.9),glow=.15)
    box("Foundation",(0,0,.13),(7.5,4.9,.26),trim,obj)
    box("Interior floor",(0,0,.29),(7.1,4.5,.08),wall,obj)
    box("Rear masonry wall",(0,2.15,1.7),(7.1,.32,2.9),wall,obj)
    for x in (-3.42,3.42):
        box("Side masonry wall",(x,.04,1.7),(.31,4.3,2.9),wall,obj)
        box("Facade column",(x,-2.15,1.74),(.4,.4,2.95),trim,obj)
    box("Flat roof",(0,.03,3.25),(7.5,4.85,.2),trim,obj)
    box("Roof parapet front",(0,-2.28,3.42),(7.45,.19,.23),wall,obj)
    box("Roof coping",(0,-2.28,3.56),(7.54,.25,.08),trim,obj)
    for x in (-3.59,3.59):
        box("Side roof parapet",(x,0,3.42),(.17,4.51,.22),wall,obj)
    box("Rear roof parapet",(0,2.21,3.42),(7.1,.17,.22),wall,obj)
    box("Sign fascia",(0,-2.37,2.9),(7.24,.34,.59),accent,obj)
    text(settings.get("sign","STOREFRONT"),(0,-2.56,2.77),.32,ink,obj,True)
    box("Projecting canopy",(0,-2.53,2.51),(7.4,.9,.105),trim,obj)
    for x in (-2.7,-1.45,0,1.45,2.7):
        box("Window mullion",(x,-2.14,1.42),(.078,.09,2.2),trim,obj)
    box("Window base",(0,-2.14,.49),(6.75,.16,.36),wall,obj)
    box("Canopy underside light",(0,-2.67,2.446),(6.64,.065,.025),warm,obj,.007)
    box("Continuous transom",(0,-2.16,2.28),(6.76,.09,.085),trim,obj,.015)
    for x in (-.54,.54):
        box("Entry door upright",(x,-2.26,1.47),(.064,.1,1.93),trim,obj,.011)
    box("Entry door top rail",(0,-2.25,2.39),(1.13,.10,.073),trim,obj,.01)
    box("Threshold",(0,-2.37,.34),(1.3,.65,.08),material((.65,.63,.58)),obj,.012)
    box("Entry handle",(.26,-2.29,1.31),(.048,.12,.32),material((.59,.61,.65),.88,.24),obj,.012)
    for x in (-3.23,3.23):
        box("Planter",(x,-2.71,.28),(.56,.4,.32),trim,obj,.04)
        for k in range(5):
            leaf=box("Planter foliage",(x+(k-2)*.072,-2.71,.52+k%2*.056),(.072,.18,.28),
                material((.06,.21+.02*k,.115)),obj,.026)
            leaf.rotation_euler.y=(k-2)*.24
    for x in (-2.75,-1.82,-.9,.9,1.82,2.75):
        if settings.get("category")=="laundromat":
            washer(obj,x,-.83,.73)
        else:
            box("Display cabinet",(x,-.2,.71),(.7,.68,.74),accent,obj)
            box("Display top",(x,-.2,1.11),(.74,.72,.075),warm,obj)
    for x in (-2.2,0,2.2):
        box("Recessed ceiling light",(x,-.4,3.12),(1.25,.26,.035),warm,obj)
    for i in range(9):
        box("Sidewalk seam",(i*.85-3.4,-3,.08),(.82,1.25,.16),material((.37,.40,.43)),obj,.012)

def phone(obj, settings, palette):
    metal=material((.46,.53,.62),.86,.22)
    glass=material((.022,.035,.056),.24,.15)
    face=material((.040,.065,.10),glow=.16)
    accent=material(palette["accent"],glow=.27)
    white=material((.93,.96,1),glow=.55)
    box("Machined metal frame",(0,0,0),(1.55,3.04,.19),metal,obj,.09)
    box("Cover glass",(0,0,.101),(1.49,2.98,.068),glass,obj,.03)
    box("Display",(0,0,.139),(1.39,2.77,.013),face,obj,.005)
    box("Camera island",(0,1.23,.151),(.44,.12,.01),glass,obj,.005)
    box("Volume rocker",(-.78,.47,0),(.05,.35,.05),metal,obj,.02)
    card=group("Screen card",obj)
    box("Pass background",(0,.17,.154),(1.24,1.10,.016),accent,card,.008)
    text(settings.get("title","Membership"),(0,.43,.17),.13,glass,card)
    text(settings.get("message","Member rewards"),(0,.16,.17),.094,glass,card)
    text(settings.get("detail",""),(0,-.14,.17),.08,glass,card)
    text(settings.get("action",""),(0,-.89,.16),.103,white,obj)
    return card

def sign(obj, settings, palette):
    base=material((.038,.06,.08),.45,.33)
    accent=material(palette["accent"],glow=.35)
    white=material((.98,.97,.91),glow=.35)
    box("Counter",(0,0,-.54),(3.6,2.4,.97),base,obj,.08)
    box("Countertop",(0,0,-.03),(3.66,2.44,.12),material((.5,.42,.32)),obj)
    box("Sign pedestal",(0,0,.11),(1.22,.49,.17),base,obj)
    plate=group("NFC placard",obj)
    plate.location=(0,.06,.6)
    plate.rotation_euler.x=math.radians(69)
    box("Enamel placard",(0,0,0),(1.13,.96,.1),accent,plate,.043)
    text("NFC",(0,.12,.065),.20,base,plate)
    text(settings.get("label","Tap here"),(0,-.19,.065),.12,base,plate)
    text(settings.get("brand",""),(0,-.37,.065),.10,base,plate)
    return ring("NFC pulse",.25,(0,0,.68),white,obj,.012)
