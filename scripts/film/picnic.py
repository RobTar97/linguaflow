"""Animate the picnic for the launch film (Blender 5.2, EEVEE).

    blender -b -P scripts/film/picnic.py -- picnic helper polish japanese sunset
    blender -b -P scripts/film/picnic.py -- picnic --at=12,90 --draft

Run `python scripts/film/sound.py cues` first: the mouths follow the recorded
voices. The set, the speakers and the light come from scripts/render-picnic.py,
so the film and the homepage always show the same place.
Frames go to .vite/film/3d/<shot>, with the screen position of both speakers.
Existing frames are kept; add --redo to render them again.
"""
import importlib.util
import json
import sys
from math import pi, radians, sin
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("picnic_set", ROOT / "scripts/render-picnic.py")
stage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(stage)

ARGS = sys.argv[sys.argv.index("--") + 1:]
DRAFT = "--draft" in ARGS
AT = next(([int(n) for n in a[5:].split(",")] for a in ARGS if a.startswith("--at=")), None)
OUT = ROOT / ".vite/film" / ("draft" if DRAFT else "3d")
CUES = json.loads((ROOT / ".vite/film/cues.json").read_text(encoding="utf8"))
FPS = CUES["fps"]

scene, camera, sun = stage.scene, stage.camera, stage.sun
scene.render.engine = "BLENDER_EEVEE"
scene.eevee.taa_render_samples = 8 if DRAFT else 24
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.resolution_percentage = 50 if DRAFT else 100
scene.render.image_settings.quality = 96
scene.render.film_transparent = False


def linear(hex_color):
    channels = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*(c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels), 1)


def sky(top, middle, bottom, light, strength):
    """The homepage sky behind the set. Only the camera sees it; `light` does the lighting."""
    nodes, links = scene.world.node_tree.nodes, scene.world.node_tree.links
    nodes.clear()
    where, split = nodes.new("ShaderNodeTexCoord"), nodes.new("ShaderNodeSeparateXYZ")
    ramp, path = nodes.new("ShaderNodeValToRGB"), nodes.new("ShaderNodeLightPath")
    seen, lit = nodes.new("ShaderNodeBackground"), nodes.new("ShaderNodeBackground")
    blend, out = nodes.new("ShaderNodeMixShader"), nodes.new("ShaderNodeOutputWorld")
    stops = ramp.color_ramp.elements
    stops[0].position, stops[0].color = .38, linear(bottom)
    stops[1].position, stops[1].color = 1, linear(top)
    stops.new(.68).color = linear(middle)
    lit.inputs["Color"].default_value, lit.inputs["Strength"].default_value = (*light, 1), strength
    links.new(where.outputs["Window"], split.inputs[0])
    links.new(split.outputs["Y"], ramp.inputs[0])
    links.new(ramp.outputs[0], seen.inputs["Color"])
    links.new(path.outputs["Is Camera Ray"], blend.inputs[0])
    links.new(lit.outputs[0], blend.inputs[1])
    links.new(seen.outputs[0], blend.inputs[2])
    links.new(blend.outputs[0], out.inputs[0])


def ease(t, a, b):
    """Quintic ease in and out between two moments."""
    k = min(max((t - a) / (b - a), 0), 1)
    return k * k * k * (k * (6 * k - 15) + 10)


def bump(t, a, b):
    return sin(pi * min(max((t - a) / (b - a), 0), 1)) ** 2


def hop(t, start, height, air=.36):
    """Height and squash of one jump: crouch, fly, land, settle."""
    fly = min(max((t - start) / air, 0), 1)
    crouch, land = bump(t, start - .2, start + .04), bump(t, start + air - .03, start + air + .2)
    return height * 4 * fly * (1 - fly), .1 * crouch + .12 * land - .07 * bump(t, start, start + air * .7)


def talk(t, names):
    for name in names:
        line = CUES["lines"][name]
        level, i = line["talk"], round((t - line["start"]) * FPS)
        if 0 <= i < len(level):
            near = [level[min(max(i + n, 0), len(level) - 1)] for n in (-1, 0, 1)]
            return .3 + .75 * (.25 * near[0] + .5 * near[1] + .25 * near[2]) ** .8
    return 0


def perform(who, t, lines, turn, hops, blinks, lean=0, phase=0):
    voice = talk(t, lines)
    height, squash = 0, .012 * sin(t * 4.4 + phase) - .02 * voice
    for start, size in hops:
        up, press = hop(t, start, size)
        height, squash = height + up, squash + press
    stage.pose(who, t, turn, lean + 1.5 * sin(t * 2.2 + phase), height, squash, voice,
               max(bump(t, b, b + .16) for b in blinks))


def arc(start, end, height, k):
    k = min(max(k, 0), 1)
    return Vector(start).lerp(Vector(end), k) + Vector((0, 0, height * 4 * k * (1 - k)))


def look(position, target, lens=42):
    camera.location, camera.data.lens = position, lens
    camera.rotation_euler = (Vector(target) - Vector(position)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()


def on_head(who, lift=0):
    root = who["root"]
    return root.location + Vector((0, 0, 2.27 * root.scale.z + .25 + lift))


class Meadow:
    """The whole set, with both speakers and the two apples they talk about."""

    def __init__(self, view):
        stage.clear()
        # The flowers by the lens frame this camera; the rest keeps the homepage composition.
        for position, target, layers in ((*view, [stage.front]),
                                         ((0, -18, 5.7), stage.AIM, [stage.far, stage.mid, stage.near])):
            look(position, target)
            stage.CAM = Vector(position)
            for layer in layers:
                layer()
        # The village tower would stand right behind Blue's head in the close shot.
        for part in bpy.data.objects:
            if part.location.y > 15 and abs(part.location.x + 4.7) < .01:
                part.location.x -= 4
        known = set(bpy.data.objects)
        stage.clouds()
        puffs = set(bpy.data.objects) - known
        bpy.ops.object.empty_add()
        self.clouds = bpy.context.object
        for puff in puffs:
            puff.parent = self.clouds
        self.height = stage.ground["hill"].z
        self.blue = stage.speaker(1.0, -.35, self.height(1.0, -.35) + .14, stage.blue, 1)
        self.mint = stage.speaker(3.95, -.15, self.height(3.95, -.15) + .14, stage.mint, -1)
        self.red = stage.apple((0, 0, 0), .3, stage.coral)
        self.green = stage.apple((0, 0, 0), .3, stage.apple_green)

    def on_ground(self, x, y):
        return Vector((x, y, self.height(x, y) + .36))


def picnic():
    sky("#a8ceff", "#dcebff", "#eef5ff", (.62, .74, 1), .62)
    wide = (1.1, -18.8, 4.9), (1.1, 0, 3.75)
    pair = (2.45, -11.2, 3.9), (2.45, 0, 1.95)
    world = Meadow(wide)
    blue, mint, red, green = world.blue, world.mint, world.red, world.green
    branch, middle = Vector((4.5, .35, 5.75)), world.on_ground(2.8, -1.12)
    basket, side = Vector((-.7, .6, 1.3)), world.on_ground(2.12, -1.12)

    def frame(t):
        perform(blue, t, ["b1", "b2"], 26 * ease(t, 2.3, 2.8) - 12 * ease(t, 9.0, 9.4),
                [(.9, .26), (2.62, .3), (6.55, .24), (8.95, .16)], (.5, 4.2, 5.75, 8.2), 3 * ease(t, 2.4, 2.9))
        perform(mint, t, ["m1", "m2"], -26 * ease(t, 2.45, 2.95) + 14 * bump(t, 5.6, 6.6),
                [(1.25, .26), (4.66, .28), (8.34, .36)], (1.9, 3.7, 5.7, 7.6, 9.1), -3 * ease(t, 2.5, 3), 1.7)
        mint["root"].scale.z *= 1 - .12 * bump(t, 5.7, 5.98)
        bpy.context.view_layer.update()
        # The red apple drops on "apples", bounces off Mint and lands between them.
        head = on_head(mint)
        if t < 5.2:
            red.location = branch + Vector((.03 * sin(t * 3), 0, 0))
        elif t < 5.72:
            red.location = branch.lerp(head, ((t - 5.2) / .52) ** 2)
        elif t < 6.24:
            red.location = arc(head, middle, .5, (t - 5.72) / .52)
        else:
            red.location = middle + Vector((0, 0, hop(t, 6.24, .22, .26)[0] + hop(t, 6.8, .4, .34)[0]))
        red.rotation_euler = (0, radians(-380 * ease(t, 5.6, 6.5)), radians(20))
        # The green one answers from the basket, then goes to whoever picked it.
        if t < 8.62:
            green.location = arc(basket, side, 2.5, (t - 6.8) / .54)
            green.location.z += hop(t, 7.34, .2, .24)[0]
        else:
            green.location = arc(side, head, .9, (t - 8.62) / .42)
            green.location.z += hop(t, 9.04, .16, .22)[0]
        green.scale = (max(ease(t, 6.74, 6.88), .001),) * 3
        green.rotation_euler = (0, radians(360 * ease(t, 6.84, 7.5) + 360 * ease(t, 8.62, 9.06)), 0)
        for apple, flying in ((red, 5.2 < t < 6.2), (green, t > 8.62)):
            for part in apple.children:
                part.visible_shadow = not flying
        world.clouds.location.x = .12 * t
        # One camera move: drift, come closer, then dive into Blue's forehead.
        near, dive = ease(t, 2.35, 3.55), min(max((t - 9.2) / .7, 0), 1) ** 3
        drift = Vector((0, .16 * min(t, 2.9) + .07 * max(t - 3.2, 0), 0))
        where, aim = Vector(wide[0]).lerp(Vector(pair[0]), near) + drift, Vector(wide[1]).lerp(Vector(pair[1]), near)
        spot = blue["root"].location + Vector((.05, -.58, 1.98))
        look(where.lerp(spot + Vector((0, -.42, 0)), dive), aim.lerp(spot, min(dive * 2.2, 1)))

    film("picnic", 0, 10.0, frame, world)


def solo(name, mat, sign, line, start, end):
    """One speaker on a clear background, for the flat color fields."""
    stage.clear()
    sky("#ffffff", "#ffffff", "#ffffff", (.78, .84, 1), .8)
    who = stage.speaker(0, 0, 0, mat, sign)
    look((0, -7, 2.3), (0, 0, 1.9))
    speaks = CUES["lines"][line]["start"]

    def frame(t):
        perform(who, t, [line], -10 * sign + 20 * sign * ease(t, speaks, speaks + 1.4),
                [(speaks - .12, .2), (speaks + .95, .14)], (speaks + .7, speaks + 1.9), 4 * sin((t - start) * 3))

    scene.render.film_transparent = True
    film(name, start, end, frame)
    scene.render.film_transparent = False


def helper():
    """Mint reads along beside the app and reacts to every tap."""
    stage.clear()
    sky("#ffffff", "#ffffff", "#ffffff", (.78, .84, 1), .8)
    who = stage.speaker(0, 0, 0, stage.mint, -1)
    look((0, -10.4, 2.6), (0, 0, 1.5))

    def frame(t):
        curious = bump(t, 12.9, 14.9)
        perform(who, t, [], -34 + 20 * bump(t, 16.1, 17.3), [(11.25, .22), (12.3, .3), (14.0, .2), (16.1, .42)],
                (11.9, 13.3, 14.9, 15.7), -4 - 5 * curious + 5 * bump(t, 14.9, 16.0))

    scene.render.film_transparent = True
    film("helper", 10.8, 17.7, frame)
    scene.render.film_transparent = False


def sunset():
    sky("#b7b5ff", "#f3cdf0", "#ffdcc4", (.8, .66, .9), .66)
    sun.data.color, sun.data.energy = (1, .66, .42), 3.0
    sun.rotation_euler = Vector((.95, .62, -.72)).to_track_quat("-Z", "Y").to_euler()
    far, near = ((1.3, -16.8, 4.7), (1.3, 0, 3.6)), ((1.1, -18.8, 4.9), (1.1, 0, 3.75))
    world = Meadow(near)
    world.red.location = world.on_ground(2.45, -.95)

    def frame(t):
        perform(world.blue, t, ["b3"], 20 - 14 * ease(t, 22.1, 22.6),
                [(21.5, .2), (22.66, .5), (23.9, .22)], (22.3, 23.5, 25.0), 2)
        perform(world.mint, t, ["m3"], -20 + 14 * ease(t, 22.15, 22.65),
                [(21.75, .2), (22.72, .5), (24.15, .22)], (22.4, 23.6, 24.7), -2, 1.7)
        bpy.context.view_layer.update()
        world.green.location = on_head(world.mint, .5 * bump(t, 22.85, 23.4))
        world.clouds.location.x = 1.5 + .12 * (t - 21)
        k = 1 - (1 - min(max((t - 21.1) / 5.1, 0), 1)) ** 3
        look(Vector(far[0]).lerp(Vector(near[0]), k), Vector(far[1]).lerp(Vector(near[1]), k))

    film("sunset", 21.1, 26.2, frame, world)


def film(name, start, end, frame, world=None):
    alpha = scene.render.film_transparent
    scene.render.image_settings.file_format = "PNG" if alpha else "JPEG"
    scene.render.image_settings.color_mode = "RGBA" if alpha else "RGB"
    heads = {}
    for n in range(round(start * FPS), round(end * FPS)):
        frame(n / FPS)
        bpy.context.view_layer.update()
        if world:
            points = [world_to_camera_view(scene, camera, on_head(who)) for who in (world.blue, world.mint)]
            heads[n] = [[round(p.x, 4), round(1 - p.y, 4)] for p in points]
        file = OUT / name / f"{n:04d}.{'png' if alpha else 'jpg'}"
        if AT and n not in AT or file.exists() and not DRAFT and "--redo" not in ARGS:
            continue
        scene.render.filepath = str(file)
        bpy.ops.render.render(write_still=True)
    if world:
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / f"{name}.json").write_text(json.dumps(heads))


SHOTS = {
    "picnic": picnic,
    "helper": helper,
    "polish": lambda: solo("polish", stage.mint, -1, "pl", 19.3, 21.55),
    "japanese": lambda: solo("japanese", stage.blue, 1, "ja", 17.0, 19.65),
    "sunset": sunset,
}
for shot in [a for a in ARGS if not a.startswith("--")] or SHOTS:
    SHOTS[shot]()
