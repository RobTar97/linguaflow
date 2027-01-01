"""Render the scroll-driven characters and objects below the homepage story.

Run from the repository root (Blender 5.2):

    blender -b -P scripts/render-sections.py -- stuck turns class
    blender -b -P scripts/render-sections.py -- stuck --draft
    python scripts/pack-sections.py

stuck   Mint goes from puzzled to delighted beside the practice card
turns   the eight activity objects, turning in place
class   three students who listen and answer

The speakers, objects and light come from scripts/render-picnic.py. PNG output
goes to .vite/sections.
"""
import importlib.util
import sys
from math import pi, radians, sin
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("picnic_set", ROOT / "scripts/render-picnic.py")
stage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(stage)

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
DRAFT = "--draft" in ARGS
OUT = ROOT / ".vite/sections"
STUCK, TURN, LISTEN = 24, 12, 8

scene, camera = stage.scene, stage.camera
scene.render.engine = "BLENDER_EEVEE"
scene.eevee.taa_render_samples = 8 if DRAFT else 48
scene.render.resolution_x = scene.render.resolution_y = 560
scene.render.resolution_percentage = 50 if DRAFT else 100
ease, bump = stage.ease, stage.bump


def look(position, target, lens):
    camera.location, camera.data.lens = position, lens
    camera.rotation_euler = (Vector(target) - Vector(position)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()


def shoot(name, i):
    scene.render.filepath = str(OUT / name / f"{i:02d}.png")
    bpy.ops.render.render(write_still=True)


def chat(t, a, b, syllables):
    return abs(sin(pi * syllables * (t - a) / (b - a))) ** .7 if a < t < b else 0


def stuck():
    """Puzzled, peeks at the card, understands, says it, celebrates."""
    stage.clear()
    who = stage.speaker(0, 0, 0, stage.mint, -1)
    root = who["root"]
    look((0, -12, 2.5), (0, 0, 1.66), 132)
    doubt = stage.tube([(-.1 + i * .02, -.6, 1.17 + .022 * sin(i * .95)) for i in range(-9, 10)], .032, stage.ink)
    brows = [stage.tube([(-.1 + .36 * side + i * .02, -.585, 1.86 - .0016 * i * i) for i in range(-6, 7)], .03, stage.ink)
             for side in (-1, 1)]
    for part in [doubt, *brows]:
        part.parent = root
    for i in range(STUCK):
        t = i / (STUCK - 1)
        puzzled = 1 - ease(t, .34, .44)
        stage.pose(who, t,
                   turn=-6 - 30 * ease(t, .2, .34) + 26 * ease(t, .74, .84),
                   lean=7 * sin(t * 15) * puzzled - 8 * bump(t, .24, .42) + 5 * bump(t, .46, .6) - 6 * bump(t, .6, .74),
                   hop=.34 * bump(t, .4, .49) + .5 * bump(t, .8, .92),
                   squash=.1 * bump(t, .35, .41) - .05 * bump(t, .41, .48) + .12 * bump(t, .73, .81) - .06 * bump(t, .82, .9),
                   talk=max(chat(t, .48, .7, 3), .85 * bump(t, .8, .98)),
                   blink=max(bump(t, .1, .16), bump(t, .7, .75), bump(t, .84, .94)),
                   gaze=0)
        # Thinking eyes drift up and to the side, then come down to the card.
        for eye in who["eyes"]:
            eye.location.z = 1.56 + .045 * puzzled
            eye.rotation_euler.x = radians(-16 * puzzled)
        if puzzled > .5:
            who["smile"].scale = (.001,) * 3
        doubt.scale = (1, 1, 1) if puzzled > .5 else (.001,) * 3
        for side, brow in zip((-1, 1), brows):
            brow.location.z = (.1 if side < 0 else -.02) * puzzled + .05 * (1 - puzzled)
            brow.rotation_euler.y = 0
            brow.scale = (1, 1, 1) if t < .5 else (.001,) * 3
        shoot("stuck", i)


def turns():
    groups = ["everyday", "play", "travel", "civic", "work", "feelings", "food", "culture"]
    for name in next((a[9:].split(",") for a in ARGS if a.startswith("--groups=")), groups):
        stage.clear()
        before = set(bpy.data.objects)
        getattr(stage, f"prop_{name}")()
        bpy.ops.object.empty_add(location=(0, 0, 0))
        pivot = bpy.context.object
        for ob in set(bpy.data.objects) - before - {pivot}:
            if not ob.parent:
                ob.parent = pivot
        look((0, -11, 4.6), (0, 0, .95), 84)
        for i in range(TURN):
            t = i / (TURN - 1)
            # The moon's face sits off centre, so its turn starts further round.
            pivot.rotation_euler.z = radians(-38 - 26 * (name == "play") + 62 * t)
            shoot(f"turn-{name}", i)


def classroom():
    """Three learners. Each one listens, then answers in a different part of the scroll."""
    colors = {"mint": stage.mint, "coral": stage.paint("Student coral", (.96, .2, .09), .42),
              "mango": stage.paint("Student mango", (1, .47, .03), .42)}
    for k, (name, mat) in enumerate(colors.items()):
        stage.clear()
        sign = -1 if k % 2 else 1
        who = stage.speaker(0, 0, 0, mat, sign)
        look((0, -12, 2.4), (0, 0, 1.52), 148)
        for i in range(LISTEN):
            t = i / (LISTEN - 1)
            turn = bump(t, .12 + .2 * k, .62 + .18 * k)
            stage.pose(who, t, turn=14 * sign - 20 * sign * t, lean=4 * sin(t * 6 + k), hop=.3 * turn,
                       squash=-.03 * turn, talk=.9 * turn if turn > .4 else 0, blink=1 if i == (1, 6, 7)[k] else 0)
            shoot(f"class-{name}", i)


SHOTS = {"stuck": stuck, "turns": turns, "class": classroom}
for shot in [a for a in ARGS if not a.startswith("--")] or SHOTS:
    SHOTS[shot]()
