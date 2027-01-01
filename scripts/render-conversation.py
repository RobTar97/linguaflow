"""From the repo root: blender -b -t 4 -P scripts/render-conversation.py"""
from pathlib import Path
from math import radians
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 20
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 1050, 840
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 92
scene.view_settings.view_transform = "Standard"
scene.world = bpy.data.worlds.new("Sky")
scene.world.color = (.48, .55, .72)


def paint(name, color):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.roughness = .56
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = .56
    return mat


blue = paint("Cobalt", (.024, .09, .76))
ink = paint("Ink", (.008, .014, .06))
cream = paint("Paper", (.99, .9, .69))
mint = paint("Mint", (.06, .74, .45))
gold = paint("Mango", (1, .51, .035))
coral = paint("Coral", (.96, .12, .06))
white = paint("Porcelain", (1, 1, 1))
blush = paint("Blush", (1, .35, .35))


def shape(position, size, material, bevel=0, roll=0, yaw=0):
    if bevel:
        bpy.ops.mesh.primitive_cube_add(size=1, location=position)
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=position)
    ob = bpy.context.object
    ob.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        edge = ob.modifiers.new("Pillow edge", "BEVEL")
        edge.width, edge.segments = bevel, 10
        ob.modifiers.new("Soft normals", "WEIGHTED_NORMAL")
    for face in ob.data.polygons:
        face.use_smooth = True
    ob.data.materials.append(material)
    ob.rotation_euler = (0, radians(roll), radians(yaw))
    return ob


def book(z, width, angle, color):
    for offset in (-.24, .24):
        shape((0, 0, z + offset), (width, 3.1, .15), color, .07, yaw=angle)
    shape((0, 0, z), (width-.22, 2.95, .42), cream, .075, yaw=angle)


book(-.82, 5.55, -10, blue)
book(-.19, 5.32, 6, coral)
book(.44, 5.12, -3, gold)
shape((1.38, -1.58, .48), (.37, .64, .05), blue, .02, yaw=-3)


def speaker(x, y, z, color, sign):
    shape((x, y, z), (2.2, 1.1, 1.75), color, .54)
    shape((x+.5*sign, y, z-.77), (.63, .54, .61), color, .15, roll=-32*sign)
    for side in (-1, 1):
        dx = x + .35*side + .07*sign
        shape((dx, y-.555, z+.1), (.086, .05, .155), ink)
        shape((dx+.018, y-.6, z+.16), (.023, .014, .027), white)
        shape((x+.61*side, y-.529, z-.12), (.125, .045, .074), blush)
    for i in range(-10, 11):
        shape((x+.07*sign+i*.017, y-.554, z-.21+.001*i*i), (.031, .025, .031), ink)


speaker(-1.26, .03, 2.35, blue, 1)
speaker(1.27, .12, 2.02, mint, -1)
for x, y, z, size in [(-2.54, .6, 1.17, .43), (2.43, .9, 1.18, .55),
                       (-1.92, -.84, .94, .31), (2.13, -.61, .98, .23)]:
    for side in (-1, 1):
        shape((x+.13*side, y, z), (size*.56, size*.6, size), mint, roll=side*27)
for i in range(3):
    shape((-.44+.43*i, -.08, 3.72+.13*(i == 1)), (.15, .15, .15), coral)


def aim(ob, target):
    ob.rotation_euler = (Vector(target)-ob.location).to_track_quat("-Z", "Y").to_euler()


bpy.ops.object.camera_add(location=(3.8, -16, 7))
scene.camera = bpy.context.object
scene.camera.data.type = "ORTHO"
scene.camera.data.ortho_scale = 8.25
aim(scene.camera, (0, 0, 1.24))
for position, watts, size in [((-4, -5, 8), 720, 5), ((3, 2, 6), 400, 4)]:
    bpy.ops.object.light_add(type="AREA", location=position)
    lamp = bpy.context.object
    lamp.data.energy, lamp.data.size = watts, size
    aim(lamp, (0, 0, 1))

scene.render.filepath = str(Path(__file__).resolve().parents[1] / "public/images/conversation.webp")
bpy.ops.render.render(write_still=True)
