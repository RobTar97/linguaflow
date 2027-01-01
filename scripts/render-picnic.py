"""Render the scroll-driven picnic for the public homepage.

Run from the repository root (Blender 5.2, Cycles on the CPU):

    blender -b -t 0 -P scripts/render-picnic.py -- all
    blender -b -t 0 -P scripts/render-picnic.py -- near --draft

Jobs: clouds, far, mid, near, front, cast, props, all.
Add --frames=13-18 to redo part of the cast, or --groups=food,culture for some props.
PNG output goes to .vite/picnic. `python scripts/pack-picnic.py` turns it into
the WebP files under public/images/picnic.

Every depth layer uses the same camera and is rendered on its own with a
transparent background. Nothing is cut out where another layer covers it, so
the browser can slide the layers apart without revealing holes.
"""
from math import cos, pi, radians, sin, sqrt
from pathlib import Path
import random
import sys

import bpy
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["all"]
DRAFT = "--draft" in ARGS
JOBS = [a for a in ARGS if not a.startswith("--")] or ["all"]
ONLY = next((tuple(map(int, a[9:].split("-"))) for a in ARGS if a.startswith("--frames=")), None)
OUT = Path(__file__).resolve().parents[1] / ".vite/picnic"
W, H = 2240, 1260
FRAMES = 30
# Crop of the full frame that holds both speakers and the apple, as fractions
# (left, bottom, right, top). scripts/seo-static-pages.ts uses the same numbers.
CAST = (.46, .11, .86, .68)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 12 if DRAFT else 48
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = W, H
scene.render.resolution_percentage = 40 if DRAFT else 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.world = bpy.data.worlds.new("Sky")
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes["Background"]
sky.inputs["Color"].default_value = (.62, .74, 1, 1)
sky.inputs["Strength"].default_value = .62

CAM = Vector((0, -18, 5.7))
AIM = Vector((0, 0, 2.55))
LENS = 42
bpy.ops.object.camera_add(location=CAM)
camera = scene.camera = bpy.context.object
camera.data.lens = LENS
camera.rotation_euler = (AIM - CAM).to_track_quat("-Z", "Y").to_euler()
bpy.context.view_layer.update()
bpy.ops.object.light_add(type="SUN", location=(-8, -8, 14))
sun = bpy.context.object
sun.data.energy, sun.data.angle = 3.1, radians(7)
sun.data.color = (1, .93, .82)
sun.rotation_euler = (Vector((.62, .72, -1))).to_track_quat("-Z", "Y").to_euler()


def at(u, v, y):
    """World x and z seen at frame position (u, v) on the plane at depth y."""
    hw = 18 / LENS
    ray = camera.matrix_world.to_3x3() @ Vector(((u * 2 - 1) * hw, (v * 2 - 1) * hw * H / W, -1))
    p = CAM + ray * ((y - CAM.y) / ray.y)
    return p.x, p.z


def paint(name, color, rough=.58, glow=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes["Principled BSDF"]
    node.inputs["Base Color"].default_value = (*color, 1)
    node.inputs["Roughness"].default_value = rough
    if glow:
        node.inputs["Emission Color"].default_value = (*color, 1)
        node.inputs["Emission Strength"].default_value = glow
    return mat


blue = paint("Cobalt", (.03, .11, .82), .42)
mint = paint("Mint", (.05, .62, .38), .42)
ink = paint("Ink", (.008, .014, .06), .3)
white = paint("Porcelain", (.96, .96, .96))
blush = paint("Blush", (1, .33, .33))
cream = paint("Paper", (.95, .84, .62))
coral = paint("Coral", (.94, .11, .05), .35)
gold = paint("Mango", (1, .5, .04))
grass = paint("Grass", (.2, .56, .17), .85)
grass2 = paint("Grass light", (.36, .68, .22), .85)
leaf = paint("Leaf", (.07, .42, .19), .7)
leaf2 = paint("Leaf light", (.18, .56, .22), .7)
bark = paint("Bark", (.27, .12, .06), .8)
wicker = paint("Wicker", (.62, .33, .11), .7)
apple_green = paint("Green apple", (.42, .74, .08), .35)
mouth = paint("Mouth", (.3, .012, .03), .5)
tongue = paint("Tongue", (1, .2, .22), .5)
haze1 = paint("Haze blue", (.34, .47, .92), .9)
haze2 = paint("Haze lilac", (.5, .55, .96), .9)
snow = paint("Snow", (.93, .95, 1), .9)
meadow = paint("Meadow", (.3, .64, .42), .9)
meadow2 = paint("Meadow pale", (.46, .74, .5), .9)
river = paint("River", (.2, .5, .95), .2)
cloud = paint("Cloud", (1, 1, 1), .95, .12)


def finish(ob, mat, smooth=True):
    if smooth:
        for face in ob.data.polygons:
            face.use_smooth = True
    if mat:
        ob.data.materials.append(mat)
    return ob


def ball(pos, size, mat, roll=0, yaw=0, pitch=0, detail=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=detail, ring_count=detail // 2, location=pos)
    ob = bpy.context.object
    ob.scale = size if hasattr(size, "__len__") else (size,) * 3
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.rotation_euler = (radians(pitch), radians(roll), radians(yaw))
    return finish(ob, mat)


def box(pos, size, mat, bevel=.05, roll=0, yaw=0, pitch=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    ob = bpy.context.object
    ob.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    edge = ob.modifiers.new("Soft edge", "BEVEL")
    edge.width, edge.segments = bevel, 8
    ob.modifiers.new("Normals", "WEIGHTED_NORMAL")
    ob.rotation_euler = (radians(pitch), radians(roll), radians(yaw))
    return finish(ob, mat)


def tube(points, width, mat, taper=None):
    data = bpy.data.curves.new("Tube", "CURVE")
    data.dimensions, data.bevel_depth, data.bevel_resolution = "3D", width, 6
    data.use_fill_caps = True
    line = data.splines.new("POLY")
    line.points.add(len(points) - 1)
    for i, p in enumerate(points):
        line.points[i].co = (*p, 1)
        line.points[i].radius = taper[i] if taper else 1
    ob = bpy.data.objects.new("Tube", data)
    scene.collection.objects.link(ob)
    data.materials.append(mat)
    for s in data.splines:
        s.use_smooth = True
    return ob


def cylinder(pos, radius, depth, mat, top=None, bevel=.04, pitch=0, roll=0):
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=radius, radius2=radius if top is None else top,
                                    depth=depth, location=pos, rotation=(radians(pitch), radians(roll), 0))
    ob = bpy.context.object
    edge = ob.modifiers.new("Soft edge", "BEVEL")
    edge.width, edge.segments = bevel, 6
    ob.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return finish(ob, mat)


class Hill:
    """An ellipsoid that can report its own surface height."""

    def __init__(self, crest, radius, mat):
        self.r = Vector(radius)
        self.c = Vector(crest) - Vector((0, 0, self.r.z))
        self.ob = ball(self.c, radius, mat, detail=128)

    def z(self, x, y):
        k = 1 - ((x - self.c.x) / self.r.x) ** 2 - ((y - self.c.y) / self.r.y) ** 2
        return self.c.z + self.r.z * sqrt(max(k, 0))


def tree(x, y, z, size, mats=(leaf, leaf2), fruit=0, seed=1):
    rng = random.Random(seed)
    tube([(x, y, z - .2 * size), (x + .06 * size, y, z + .7 * size), (x, y, z + 1.5 * size)],
         .15 * size, bark, [1.35, .9, .7])
    for i in range(9):
        a = i * 2.4
        d = .62 * size * sqrt(i / 9)
        ball((x + cos(a) * d, y + sin(a) * d * .7, z + (1.9 + .5 * cos(i * 1.7) * .7) * size),
             (.52 + rng.random() * .2) * size, mats[i % 2], detail=32)
    for _ in range(fruit):
        a = rng.uniform(pi, 2 * pi)
        ball((x + cos(a) * .9 * size, y + sin(a) * .78 * size, z + rng.uniform(1.45, 2.3) * size),
             .1 * size, coral, detail=24)


def apple(pos, size, mat):
    """Returns an empty that carries a whole apple, ready to animate."""
    bpy.ops.object.empty_add(location=pos)
    root = bpy.context.object
    parts = [ball((0, 0, 0), (size, size, size * .9), mat),
             ball((size * .38, 0, size * .12), (size * .66, size * .8, size * .76), mat),
             ball((-size * .38, 0, size * .12), (size * .66, size * .8, size * .76), mat),
             tube([(0, 0, size * .7), (size * .06, 0, size * 1.05), (size * .18, 0, size * 1.3)], size * .075, bark),
             ball((size * .42, 0, size * 1.14), (size * .33, size * .17, size * .1), leaf2, roll=-24)]
    for p in parts:
        p.parent = root
    return root


def flower(x, y, z, size, mat, face=12):
    tube([(x, y, z - .05), (x + .03 * size, y, z + .5 * size), (x, y, z + size)], .035 * size, leaf2)
    for i in range(6):
        a = i * pi / 3
        ball((x + cos(a) * .2 * size, y - .03 * size, z + size + sin(a) * .2 * size),
             (.16 * size, .05 * size, .13 * size), mat, roll=-i * 60, detail=20)
    ball((x, y - .07 * size, z + size), (.12 * size, .07 * size, .12 * size), gold, detail=20)


def tuft(x, y, z, size, mat, rng):
    for i in range(4):
        lean = (i - 1.5) * .2 + rng.uniform(-.08, .08)
        tube([(x, y, z - .05), (x + lean * .4 * size, y, z + .5 * size), (x + lean * size, y, z + .95 * size)],
             .05 * size, mat, [1, .75, .1])


def basket(x, y, z, s=1):
    for i in range(7):
        r = (.56 + .035 * i) * s
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.065 * s, major_segments=64,
                                         location=(x, y, z + (.08 + .1 * i) * s))
        bpy.context.object.scale.y = .78
        finish(bpy.context.object, wicker)
    bpy.ops.mesh.primitive_torus_add(major_radius=.8 * s, minor_radius=.085 * s, major_segments=64,
                                     location=(x, y, z + .76 * s))
    bpy.context.object.scale.y = .78
    finish(bpy.context.object, cream)
    cylinder((x, y, z + .3 * s), .5 * s, .55 * s, wicker)
    tube([(x + cos(a * pi / 24) * .78 * s, y, z + (.7 + sin(a * pi / 24) * .95) * s) for a in range(25)],
         .065 * s, wicker)
    for dx, dy, mat in [(-.33, -.18, coral), (.3, -.2, apple_green), (0, .2, coral), (.02, -.3, coral)]:
        apple((x + dx * s, y + dy * s, z + .82 * s), .23 * s, mat)


def book(x, y, z, angle, mat, s=1):
    for dz in (0, .24):
        box((x, y, z + dz * s), (1.5 * s, 1.1 * s, .07 * s), mat, .03, yaw=angle)
    box((x, y, z + .12 * s), (1.42 * s, 1.03 * s, .2 * s), cream, .03, yaw=angle)


def house(x, y, z, s, wall, roof, yaw=0):
    body = box((x, y, z + .4 * s), (1 * s, .9 * s, 1 * s), wall, .05 * s, yaw=yaw)
    mesh = bpy.data.meshes.new("Roof")
    a, b, h = .64 * s, .58 * s, .56 * s
    mesh.from_pydata([(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (0, -b, h), (0, b, h)], [],
                     [(0, 1, 4), (2, 3, 5), (0, 4, 5, 3), (1, 2, 5, 4), (0, 3, 2, 1)])
    top = bpy.data.objects.new("Roof", mesh)
    scene.collection.objects.link(top)
    top.location = (x, y, z + .86 * s)
    top.rotation_euler.z = radians(yaw)
    edge = top.modifiers.new("Soft edge", "BEVEL")
    edge.width, edge.segments = .06 * s, 6
    finish(top, roof, False)
    for dx in (-.22, .22):
        pane = box((dx * s, -.46 * s, .1 * s), (.2 * s, .05 * s, .26 * s), gold, .02 * s)
        pane.parent = body


def puff(x, y, z, s, seed):
    rng = random.Random(seed)
    for i in range(7):
        k = (i - 3) / 3
        ball((x + k * 1.5 * s, y + rng.uniform(-.2, .2), z + rng.uniform(0, .25) * s),
             (.72 * s * (1.15 - abs(k) * .62)), cloud, detail=36)
    ball((x, y, z - .18 * s), (1.9 * s, .6 * s, .36 * s), cloud)


# The hilltop is shared by two layers: `near` shows it, `cast` catches shadows on it.
ground = {}


def hilltop():
    hill = Hill((1, 3.2, .1), (36, 15, 13), grass)
    ground["hill"] = hill
    size, n = (7.4, 3.7), 72
    cx, cy = 2.15, -.1
    verts, faces = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            x = cx + (i / n - .5) * size[0] + .25 * (j / n - .5)
            y = cy + (j / n - .5) * size[1]
            edge = max(abs(i / n - .5), abs(j / n - .5)) * 2
            wave = .035 * sin(x * 2.3 + y) * edge ** 3
            verts.append((x, y, hill.z(x, y) + .05 + wave))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    mesh = bpy.data.meshes.new("Blanket")
    mesh.from_pydata(verts, [], faces)
    cloth = bpy.data.objects.new("Blanket", mesh)
    scene.collection.objects.link(cloth)
    for mat in (white, paint("Gingham light", (1, .47, .36)), coral):
        mesh.materials.append(mat)
    for k, face in enumerate(mesh.polygons):
        i, j = k % n, k // n
        face.material_index = (i // 4 % 2) + (j // 6 % 2)
        face.use_smooth = True
    thick = cloth.modifiers.new("Cloth", "SOLIDIFY")
    thick.thickness, thick.offset = .05, 1
    ground["cloth"] = cloth
    return hill


def near():
    hill = hilltop()
    rng = random.Random(8)
    basket(.1 - 1.05, .75, hill.z(-.9, .75) + .06, .82)
    for i, (mat, angle) in enumerate([(blue, 12), (gold, -6), (mint, 7)]):
        book(5.25, -.5, hill.z(5.25, -.5) + .12 + i * .31, angle, mat, .78)
    x, y = 7.9, 1.9
    z = hill.z(x, y)
    tube([(x + .2, y, z - .5), (x, y, z + 1.2), (x - .15, y, z + 2.6), (x + .25, y, z + 4.4)], .44, bark,
         [1.5, 1, .9, .7])
    tube([(x - .1, y, z + 2.5), (x - 1, y - .2, z + 3.4), (x - 1.9, y - .3, z + 4)], .2, bark, [1, .8, .5])
    for i in range(34):
        a, d = i * 2.4, 2.75 * sqrt(i / 34)
        ball((x - .1 + cos(a) * d * 1.18, y + sin(i * 3.1) * .9, z + 5.3 + sin(a) * d * .66),
             rng.uniform(.72, 1.02), (leaf, leaf2, leaf)[i % 3], detail=36)
    for dx, dz in [(-2.9, 4.5), (-1.9, 3.75), (-.7, 3.9), (-2.1, 5.5), (-.9, 5.1), (.7, 3.8)]:
        apple((x + dx, y - 1.45, z + dz), .2, coral)
    for _ in range(95):
        x, y = rng.uniform(-10.5, 10.5), rng.uniform(-3.4, 3)
        if -2.3 < x < 6.4 and -2.4 < y < 2:
            continue
        tuft(x, y, hill.z(x, y), rng.uniform(.28, .5), rng.choice([grass2, leaf2]), rng)
    for i in range(26):
        x, y = rng.uniform(-9.5, 9), rng.uniform(-2.7, 2.4)
        if -2.2 < x < 6.4 and -2.5 < y < 2:
            continue
        flower(x, y, hill.z(x, y), rng.uniform(.38, .62), [white, gold, blush, white][i % 4])


def mid():
    rng = random.Random(4)
    hills = []
    for u, v, y, r, mat in [(.29, .4, 24, (21, 9, 12), meadow), (.86, .49, 27, (19, 9, 12), meadow),
                            (.56, .385, 17, (17, 7, 10), meadow2)]:
        x, z = at(u, v, y)
        hills.append(Hill((x, y, z), r, mat))
    left, right, front = hills
    walls = [white, cream, paint("Rose wall", (1, .66, .5))]
    roofs = [coral, blue, gold, paint("Plum", (.32, .12, .45))]
    # The page sets its text over the left third, so the village stays clear of it.
    for i, (x, dy) in enumerate([(-9.2, -5), (-7.2, -6), (-5.4, -4.6), (-3.3, -5.7), (-1.5, -4.4), (-6.4, -3), (-3.9, -2.5)]):
        house(x, left.c.y + dy, left.z(x, left.c.y + dy), 1.15 + .25 * (i % 2), walls[i % 3], roofs[i % 4], (-14, 9, 20, -6)[i % 4])
    tower = -4.7
    box((tower, left.c.y - 1, left.z(tower, left.c.y - 1) + 1), (.9, .9, 2.6), white, .05)
    cylinder((tower, left.c.y - 1, left.z(tower, left.c.y - 1) + 2.95), .78, 1.5, blue, .03)
    for i, (x, dy) in enumerate([(9.5, -5), (11.6, -5.6), (14, -4.6)]):
        house(x, right.c.y + dy, right.z(x, right.c.y + dy), 1.25, walls[(i + 1) % 3], roofs[(i + 1) % 4], (10, -12, 6)[i])
    for i in range(30):
        hill = hills[i % 3]
        x = hill.c.x + rng.uniform(-.85, .85) * (12 if hill is not front else 13)
        y = hill.c.y + rng.uniform(-4.6, -.5)
        if hill is left and -10.2 < x < -.6 and y < hill.c.y - 1.5:
            continue
        tree(x, y, hill.z(x, y), rng.uniform(.55, .95), seed=i)
    path = []
    for i in range(40):
        t = i / 39
        x = front.c.x + 2.2 * sin(t * 5.2) + 5 * (t - .5)
        y = front.c.y - 5.6 + t * 5.4
        path.append((x, y, front.z(x, y) - .12))
    tube(path, .36, cream, [1.25 - .6 * i / 39 for i in range(40)])


def far():
    for u, v, y, w, mat in [(.04, .5, 62, 20, haze2), (.24, .53, 70, 22, haze2), (.5, .55, 60, 22, haze2),
                            (.72, .74, 74, 27, haze2), (.97, .61, 62, 22, haze2)]:
        x, z = at(u, v, y)
        bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=w, radius2=1.4, depth=w * .95, location=(x, y, z - w * .475))
        peak = bpy.context.object
        edge = peak.modifiers.new("Soft peak", "BEVEL")
        edge.width, edge.segments = 1.2, 8
        finish(peak, mat)
        if v > .7:
            bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=w * .285, radius2=1.5, depth=w * .24,
                                            location=(x, y - .25, z - w * .11))
            cap = bpy.context.object
            edge = cap.modifiers.new("Soft cap", "BEVEL")
            edge.width, edge.segments = 1.1, 8
            finish(cap, snow)
    for u, v, y, r in [(.1, .43, 46, (26, 9, 14)), (.45, .45, 48, (24, 9, 12)), (.85, .52, 50, (30, 9, 15))]:
        x, z = at(u, v, y)
        Hill((x, y, z), r, haze1)


def clouds():
    for i, (u, v, s) in enumerate([(.05, .6, 1.1), (.4, .92, 1.0), (.63, .84, 1.6), (.95, .9, 1.35), (.45, .7, .7)]):
        x, z = at(u, v, 30)
        puff(x, 30, z, s * 1.35, i)


def front():
    """Close to the lens: grass and flowers that the camera pushes through."""
    rng = random.Random(21)
    y = -10
    for side in (0, 1):
        for i in range(13):
            k = i / 12
            u = (.02 + .25 * k) if side == 0 else (.98 - .2 * k)
            x, z = at(u, -.16, y + rng.uniform(-.5, .8))
            tall = (1 - k) * 1.25 + .6 + rng.uniform(-.12, .2)
            bend = (.34 if side == 0 else -.34) * rng.uniform(.5, 1.4)
            tube([(x, y, z), (x + bend * .3, y, z + tall * .5), (x + bend, y, z + tall)], .085,
                 (leaf, leaf2, grass2)[i % 3], [1, .9, .1])
        blooms = [(.03, 1.22, blush), (.095, .84, white), (.15, .6, gold)], [(.965, 1.05, white), (.9, .72, blush)]
        for u, tall, mat in blooms[side]:
            x, z = at(u, -.12, y - .3)
            flower(x, y - .3, z, tall, mat)


def rest(ob, catcher):
    ob.is_shadow_catcher = catcher


def speaker(x, y, z, mat, sign):
    """A speech bubble with a face. The empty at its foot carries the acting."""
    bpy.ops.object.empty_add(location=(x, y, z))
    root = bpy.context.object
    body = box((0, 0, 1.42), (2.16, 1.16, 1.7), mat, .52)
    tail = box((.5 * sign, 0, .5), (.62, .52, .62), mat, .14, roll=-32 * sign)
    face = []
    parts = [body, tail]
    for side in (-1, 1):
        dx = .36 * side + .1 * sign
        eye = ball((dx, -.58, 1.56), (.095, .05, .17), ink)
        glint = ball((.02, -.046, .065), (.026, .014, .032), white)
        glint.parent = eye
        parts += [eye, ball((dx * 1.0 + .3 * side, -.555, 1.3), (.13, .045, .078), blush)]
        face.append(eye)
    smile = tube([(.1 * sign + i * .018, -.6, 1.2 + .0011 * i * i) for i in range(-10, 11)], .032, ink)
    jaw = ball((.1 * sign, -.575, 1.17), (.19, .06, .2), mouth)
    lick = ball((0, -.03, -.09), (.12, .045, .09), tongue)
    lick.parent = jaw
    parts += [smile, jaw]
    for p in parts:
        p.parent = root
    return {"root": root, "eyes": face, "smile": smile, "jaw": jaw, "z": z}


def ease(t, a, b):
    k = min(max((t - a) / (b - a), 0), 1)
    return k * k * (3 - 2 * k)


def bump(t, a, b):
    return sin(pi * min(max((t - a) / (b - a), 0), 1))


def pose(who, t, turn, lean, hop, squash, talk, blink, gaze=0):
    root = who["root"]
    root.location.z = who["z"] + hop
    root.rotation_euler = (0, radians(lean), radians(turn))
    root.scale = (1 + squash * .55, 1 + squash * .3, 1 - squash)
    for eye in who["eyes"]:
        eye.scale = (1 + blink * .2, 1, 1 - .88 * blink)
        eye.rotation_euler = (0, 0, radians(gaze))
    speaking = talk > .25
    who["jaw"].scale = (talk ** .5, 1, talk) if speaking else (.001, .001, .001)
    who["smile"].scale = (.001, .001, .001) if speaking else (1, 1, 1)


def act(t, a, b, red, green, hand, catch):
    """Scroll position 0..1 to one pose. A asks, throws, B answers, A follows up."""
    chat = lambda s, e, n: abs(sin(pi * n * min(max((t - s) / (e - s), 0), 1))) ** .7 if s < t < e else 0
    face_a = 24 * ease(t, .06, .18) - 8 * ease(t, .9, 1)
    face_b = -26 * ease(t, .1, .24) + 8 * ease(t, .9, 1)
    throw = bump(t, .34, .46)
    fly = min(max((t - .42) / .2, 0), 1)
    grab = bump(t, .6, .72)
    laugh = bump(t, .88, .98)
    pose(a, t, face_a, 5 * ease(t, .1, .2) - 9 * bump(t, .32, .42) + 9 * throw - 4 * bump(t, .62, .8),
         .22 * bump(t, .12, .2) + .3 * bump(t, .4, .5) + .2 * bump(t, .79, .87) + .24 * laugh,
         .1 * bump(t, .3, .38) - .07 * throw + .07 * bump(t, .49, .55) + .05 * bump(t, .87, .9),
         max(chat(.14, .3, 3), chat(.8, .92, 2), .8 * laugh), max(bump(t, .03, .07), bump(t, .56, .6), laugh))
    pose(b, t, face_b, -4 * ease(t, .16, .28) - 7 * bump(t, .5, .64) + 6 * grab,
         .24 * bump(t, .55, .64) + .2 * bump(t, .7, .77) + .28 * bump(t, .9, 1),
         .1 * bump(t, .62, .68) - .05 * bump(t, .55, .62),
         max(chat(.66, .8, 2.5), .55 * bump(t, .5, .6), .8 * laugh), max(bump(t, .26, .3), bump(t, .84, .87), laugh))
    red.location = Vector(hand).lerp(Vector(catch), fly) + Vector((0, 0, 2.75 * sin(pi * fly)))
    red.location.z += .3 * bump(t, .12, .2) * (fly == 0) + .28 * bump(t, .9, 1) * (fly == 1)
    # A shadow crossing a face reads as a bruise, so the apple drops it in the air.
    for part in red.children:
        part.visible_shadow = fly in (0, 1)
    red.rotation_euler = (0, radians(470 * ease(fly, 0, 1)), radians(20))
    pop = ease(t, .78, .88)
    green.location = (hand[0] + .1, hand[1], hand[2] - .3 + .3 * pop + .5 * bump(t, .78, .92))
    green.scale = (max(pop, .001),) * 3
    green.rotation_euler = (0, radians(-40 + 52 * pop), 0)


def cast():
    hill = hilltop()
    rest(ground["hill"].ob, True)
    rest(ground["cloth"], True)
    ay, by = -.35, -.15
    a = speaker(1.0, ay, hill.z(1.0, ay) + .14, blue, 1)
    b = speaker(3.95, by, hill.z(3.95, by) + .14, mint, -1)
    hand = (2.05, -1.25, hill.z(2.05, -1.25) + .38)
    catch = (3.0, -1.3, hill.z(3.0, -1.3) + .36)
    red, green = apple(hand, .3, coral), apple(hand, .3, apple_green)
    scene.render.use_border = scene.render.use_crop_to_border = True
    r = scene.render
    r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = CAST
    for i in range(0, FRAMES, 5 if DRAFT else 1):
        if ONLY and not ONLY[0] <= i <= ONLY[1]:
            continue
        act(i / (FRAMES - 1), a, b, red, green, hand, catch)
        shoot(f"cast/{i:02d}")
    scene.render.use_border = False


def shoot(name):
    scene.render.filepath = str(OUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)


def clear():
    keep = {camera, sun}
    for ob in list(bpy.data.objects):
        if ob not in keep:
            bpy.data.objects.remove(ob, do_unlink=True)


# Small objects for the activity groups, lit by the same sun.
def prop_everyday():
    basket(0, 0, -.25, 1.62)


def prop_play():
    ball((0, .2, .35), 1.35, paint("Moon", (.98, .86, .48), .8))
    crater = paint("Crater", (.86, .66, .3), .9)
    for x, z, size in [(-.95, .45, .2), (.3, .8, .2), (.95, -.1, .26), (-.5, -.75, .22), (.35, -.95, .14)]:
        normal = Vector((x, -sqrt(max(1.35 ** 2 - x * x - z * z, 0)), z)).normalized()
        dent = ball(Vector((0, .2, .35)) + normal * 1.34, (size, size, .035), crater)
        dent.rotation_euler = normal.to_track_quat("Z", "Y").to_euler()
    for side in (-1, 1):
        tube([(.38 * side + .25 + i * .03, -1.13 + .03 * abs(side - 1), .42 - .004 * (25 - i * i)) for i in range(-5, 6)], .035, ink)
    tube([(.25 + i * .02, -1.2, .1 + .0016 * i * i) for i in range(-9, 10)], .035, ink)
    cylinder((0, .1, 1.76), .62, .07, white)
    cylinder((0, .1, 2.08), .3, .56, blue, .42)
    cylinder((0, .1, 2.35), .36, .03, bark)
    tube([(.38 + .2 * sin(i * pi / 12), .1, 1.9 + .36 * i / 12) for i in range(13)], .06, blue)
    for x in (-.12, .12):
        tube([(x + .07 * sin(i), .1, 2.5 + i * .08) for i in range(7)], .035, white, [.3, .8, 1, 1, .8, .5, .1])


def prop_travel():
    cylinder((0, 0, -.28), 1.75, .2, river)
    hull = box((0, 0, .15), (2.5, 1.05, .8), blue, .2)
    for v in hull.data.vertices:
        if v.co.z < 0:
            v.co.x *= .72
    box((0, 0, .52), (2.55, 1.1, .12), white, .05)
    box((-.1, 0, .92), (1.5, .8, .7), white, .1)
    box((-.1, 0, 1.33), (1.7, .95, .12), coral, .05)
    for x in (-.55, -.1, .35):
        cylinder((x, -.41, .95), .14, .06, gold, pitch=90, bevel=.01)
    cylinder((.1, 0, 1.75), .2, .75, coral)
    cylinder((.1, 0, 2.0), .215, .16, white)
    for i in range(3):
        ball((.28 + .28 * i, 0, 2.35 + .2 * i), .14 + .07 * i, cloud)
    for x, y in [(-1.25, -.6), (1.2, -.7), (.2, -1.1)]:
        ball((x, y, -.16), (.36, .1, .07), white)


def prop_civic():
    for i in range(3):
        box((0, 0, -.35 + .16 * i), (2.9 - .24 * i, 1.7 - .2 * i, .17), cream, .04)
    box((0, .2, .72), (2.1, .9, 1.3), white, .05)
    for x in (-.9, -.3, .3, .9):
        cylinder((x, -.45, .72), .13, 1.3, white)
    box((0, -.1, 1.46), (2.5, 1.5, .18), cream, .04)
    mesh = bpy.data.meshes.new("Gable")
    mesh.from_pydata([(-1.3, -.8, 0), (1.3, -.8, 0), (1.3, .7, 0), (-1.3, .7, 0), (0, -.8, .75), (0, .7, .75)], [],
                     [(0, 1, 4), (2, 3, 5), (0, 4, 5, 3), (1, 2, 5, 4), (0, 3, 2, 1)])
    roof = bpy.data.objects.new("Gable", mesh)
    scene.collection.objects.link(roof)
    roof.location = (0, 0, 1.55)
    edge = roof.modifiers.new("Soft edge", "BEVEL")
    edge.width, edge.segments = .06, 6
    finish(roof, blue, False)
    cylinder((0, -.83, 1.85), .2, .05, gold, pitch=90, bevel=.01)
    box((0, -.28, .5), (.42, .1, .86), coral, .04)
    tube([(0, 0, 2.2), (0, 0, 3.05)], .04, white)
    box((.32, 0, 2.85), (.62, .05, .36), coral, .02)


def prop_work():
    box((0, 0, 0), (2.5, 1.6, .13), white, .06)
    for r in range(3):
        for c in range(9):
            box((-.92 + c * .23, .32 - r * .24, .085), (.18, .18, .05), blue, .02)
    box((0, -.5, .075), (.7, .32, .03), cream, .01)
    box((0, .84, .92), (2.5, .12, 1.75), white, .06, pitch=-10)
    box((0, .765, .93), (2.26, .05, 1.48), blue, .03, pitch=-10)
    for x, z, w, mat in [(-.35, 1.2, 1.1, white), (.35, .72, 1.1, mint)]:
        box((x, .70 + (z - .93) * .18, z), (w, .06, .36), mat, .03, pitch=-10)
    cylinder((1.75, -.35, .3), .28, .6, coral)
    cylinder((1.75, -.35, .6), .24, .02, bark)
    tube([(2.02 + .2 * sin(i * pi / 12), -.35, .12 + .36 * i / 12) for i in range(13)], .05, coral)


def prop_feelings():
    heart = ball((0, 0, 1.0), 1, coral, detail=96)
    for v in heart.data.vertices:
        x, y, z = v.co
        v.co = (x * 1.22, y * .52 * (1.1 - .25 * abs(x)), z * 1.02 + .62 * sqrt(x * x + .012) - .12)
    for side in (-1, 1):
        eye = ball((.3 * side, -.57, 1.3), (.095, .05, .17), ink)
        glint = ball((.02, -.046, .065), (.026, .014, .032), white)
        glint.parent = eye
        ball((.6 * side, -.5, 1.06), (.14, .045, .08), blush)
    tube([(i * .018, -.59, .98 + .0011 * i * i) for i in range(-10, 11)], .034, ink)
    for x, z, s in [(-1.55, 2.1, .17), (1.6, 1.75, .22), (1.3, 2.45, .12)]:
        ball((x, 0, z), s, [gold, mint, blue][int(s * 100) % 3])


def prop_food():
    cylinder((0, 0, .42), 1.12, 1.15, coral, bevel=.16)
    cylinder((0, 0, 1.0), 1.18, .1, white, bevel=.05)
    cylinder((0, 0, 1.03), 1.03, .1, gold, bevel=.02)
    for side in (-1, 1):
        tube([(side * (1.1 + .34 * sin(i * pi / 12)), .3 * cos(i * pi / 12), .72) for i in range(13)], .085, white)
    for x, y, size, mat in [(-.5, -.35, .2, leaf2), (.1, -.6, .17, coral), (.5, -.2, .22, white), (-.1, .1, .18, leaf2), (-.55, .35, .16, coral)]:
        ball((x, y, 1.07), (size, size, size * .6), mat)
    tube([(.35, .25, 1.05), (.75, .3, 1.75), (1.1, .35, 2.4)], .075, blue, [1, 1, 1.5])
    for x, lean in [(-.45, 0), (.05, 1.4)]:
        tube([(x + .12 * sin(i * .8 + lean), 0, 1.45 + i * .15) for i in range(8)], .07, white, [.3, .8, 1, 1, 1, .8, .5, .1])
    ball((-1.42, -.75, .1), (.3, .3, .26), coral)
    ball((-1.42, -.75, .36), (.13, .13, .05), leaf2)


def prop_culture():
    wood = paint("Guitar", (1, .42, .03), .35)
    for z, r in [(.35, 1.0), (1.35, .74)]:
        cylinder((0, 0, z), r, .46, wood, pitch=90, bevel=.12)
        cylinder((0, -.215 - .004 * (z > 1), z), r * .9, .06, cream, pitch=90, bevel=.02)
    box((0, -.01, .9), (1.2, .44, .6), wood, .1)
    box((0, -.211, .9), (1.05, .06, .6), cream, .02)
    cylinder((0, -.25, 1.02), .33, .04, bark, pitch=90, bevel=.01)
    box((0, -.27, .22), (.72, .1, .15), bark, .03)
    box((0, -.2, 1.95), (.3, .16, 1.3), blue, .04)
    box((0, -.2, 2.72), (.46, .16, .46), blue, .07)
    for side in (-1, 1):
        for dz in (-.12, .12):
            ball((.3 * side, -.2, 2.72 + dz), .075, white, detail=20)
    for x in (-.09, 0, .09):
        tube([(x, -.335, .22), (x, -.31, 2.6)], .012, white)
    for x, z, mat in [(-1.35, 1.95, coral), (1.3, 1.6, mint)]:
        ball((x, 0, z), (.24, .15, .18), mat, roll=-20)
        tube([(x + .2, 0, z + .04), (x + .2, 0, z + .78), (x + .48, 0, z + .6)], .05, mat)


def props():
    names = ["everyday", "play", "travel", "civic", "work", "feelings", "food", "culture"]
    only = next((a[9:].split(",") for a in ARGS if a.startswith("--groups=")), names)
    lens = camera.data.lens
    where, rot = camera.location.copy(), camera.rotation_euler.copy()
    size = scene.render.resolution_x, scene.render.resolution_y
    scene.render.resolution_x = scene.render.resolution_y = 560
    camera.location = (2.6, -11, 4.6)
    camera.rotation_euler = (Vector((0, 0, .95)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = 88
    for name in only:
        clear()
        globals()[f"prop_{name}"]()
        shoot(f"props/{name}")
    camera.location, camera.rotation_euler, camera.data.lens = where, rot, lens
    scene.render.resolution_x, scene.render.resolution_y = size


LAYERS = {"clouds": clouds, "far": far, "mid": mid, "near": near, "front": front}


def main():
    for job in (list(LAYERS) + ["cast", "props"]) if "all" in JOBS else JOBS:
        clear()
        if job in LAYERS:
            LAYERS[job]()
            shoot(job)
        else:
            {"cast": cast, "props": props}[job]()


if __name__ == "__main__":
    main()
