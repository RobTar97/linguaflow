"""Voices, effects and the final mix for the launch film.

    python scripts/film/sound.py make   # ask ElevenLabs for any missing voice or effect
    python scripts/film/sound.py cues   # write the timing for the animation, and the captions
    python scripts/film/sound.py mix    # write .vite/film/mix.wav

`make` needs ELEVENLABS_API_KEY and spends credits. Files that already exist are
kept, so a second run costs nothing. The music is not generated and not in the
repository: download it from the page in THIRD_PARTY_NOTICES.md and save it as
.vite/film/audio/music.mp3. Needs numpy, scipy, librosa, soundfile, pyloudnorm.
"""
import json
import os
import sys
import urllib.request
from pathlib import Path

import librosa
import numpy as np
import pyloudnorm
import soundfile
from scipy.signal import butter, resample_poly, sosfilt

AUDIO = Path(__file__).resolve().parents[2] / ".vite/film/audio"
SR, FPS, LENGTH = 48000, 30, 26.2
# The last bar of the song starts here, and rings out under the closing title.
MUSIC_START = 113.39

WILL, JESSICA, ALICE = "bIHbv24MWmeRgasZH58o", "cgSgspJ2msm6clMCkdW9", "Xb7hH8MSUJpSbSDYk0k2"
HANNA, HARU = "NacdHGUYR1k3M0FAbAia", "GwO130spypDujqzJqG1g"

# name: (voice, language, seed, second the speech starts, pan, text)
LINES = {
    "n1": (ALICE, "en", 101, .42, 0, "[warmly] Practise a language with a partner."),
    "b1": (WILL, "en", 101, 3.05, -.22, "[cheerful] What fruit should we bring?"),
    "m1": (JESSICA, "en", 100, 4.86, .22, "[excited] Let's bring apples!"),
    "b2": (WILL, "en", 100, 6.72, -.22, "[curious] Red or green?"),
    "m2": (JESSICA, "en", 100, 8.5, .22, "[delighted] Green!"),
    "n2": (ALICE, "en", 100, 10.12, 0, "[warmly] Stuck? Peek at an example."),
    "n3": (ALICE, "en", 101, 12.72, 0, "[warmly] Check the translation."),
    "n4": (ALICE, "en", 100, 14.5, 0, "[warmly] Then draw the next question."),
    "ja": (HARU, "ja", 100, 17.14, 0, "[cheerful] 果物は何を持っていこうか？"),
    "pl": (HANNA, "pl", 100, 19.48, 0, "[cheerful] Jakie owoce zabierzemy?"),
    "n6": (ALICE, "en", 100, 21.2, 0, "[warmly] Ask and Talk."),
    "b3": (WILL, "en", 100, 22.72, -.3, "[cheerful] Your turn!"),
    "m3": (JESSICA, "en", 100, 22.74, .3, "[cheerful] Your turn!"),
}

# name: (seconds, prompt)
EFFECTS = {
    "chirp": (1.5, "Two short cheerful songbird chirps in a quiet meadow, close and clean"),
    "pop": (.5, "One single soft round bubble pop, small, dry, clean interface sound"),
    "rustle": (1, "Short leaf rustle as one apple drops from a tree branch"),
    "bonk": (.6, "One single soft hollow bonk, an apple bouncing off a rubber toy, cute, dry"),
    "thud": (.5, "One single soft small thump of an apple landing on a blanket over grass"),
    "whoosh": (1, "One fast soft airy whoosh passing close to the camera, no tone"),
    "slide": (.8, "One smooth paper card sliding onto a wooden table"),
    "tap": (.5, "One single soft fingertip tap on a phone screen, clean, dry"),
    "flip": (.6, "One single playing card flipped over on a table, crisp, close"),
}

# (second the picture moves, effect, level against the speech in dB, pan)
HITS = [
    (.3, "chirp", -13, .5),
    (3.0, "pop", -7, -.2), (4.82, "pop", -7, .2), (6.68, "pop", -7, -.2), (8.46, "pop", -7, .2),
    (5.2, "rustle", -7, .5), (5.72, "bonk", -3, .25), (6.24, "thud", -6, .05),
    (7.34, "thud", -9, 0), (9.04, "bonk", -7, .2),
    (9.84, "whoosh", -4, 0), (10.84, "slide", -5, 0),
    (12.1, "tap", -3, 0), (13.77, "tap", -3, 0), (15.9, "tap", -3, 0), (16.02, "flip", -3, 0),
    (17.04, "whoosh", -8, -.2), (19.28, "whoosh", -8, .2), (21.2, "whoosh", -7, 0),
]


def ask(path, body):
    request = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/{path}", json.dumps(body).encode(),
        {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    return urllib.request.urlopen(request, timeout=90).read()


def make():
    for kind in ("voice", "fx"):
        (AUDIO / kind).mkdir(parents=True, exist_ok=True)
    for name, (voice, language, seed, _, _, text) in LINES.items():
        file = AUDIO / f"voice/{name}.mp3"
        if not file.exists():
            file.write_bytes(ask(f"text-to-speech/{voice}?output_format=mp3_44100_192", {
                "text": text, "model_id": "eleven_v4", "language_code": language, "seed": seed,
                "voice_settings": {"stability": .5, "similarity_boost": .8}}))
    for name, (seconds, prompt) in EFFECTS.items():
        file = AUDIO / f"fx/{name}.mp3"
        if not file.exists():
            file.write_bytes(ask("sound-generation?output_format=mp3_44100_192", {
                "text": prompt, "model_id": "eleven_text_to_sound_v3",
                "duration_seconds": seconds, "prompt_influence": .7}))


def load(file, mono=True):
    sound, rate = librosa.load(file, sr=None, mono=mono)
    return resample_poly(sound, 160, 147, axis=-1) if rate == 44100 else librosa.resample(sound, orig_sr=rate, target_sr=SR)


def envelope(sound, step):
    """Loudness per step, 0..1."""
    frames = len(sound) // step
    level = np.sqrt((sound[:frames * step].reshape(frames, step) ** 2).mean(1))
    return level / level.max()


def speech(name):
    """The line from its first audible moment to its last."""
    sound = load(AUDIO / f"voice/{name}.mp3")
    loud = np.flatnonzero(envelope(sound, 240) > .03)
    return sound[max(loud[0] * 240 - 240, 0):(loud[-1] + 12) * 240]


def effect(name):
    """The effect, cut so its first sample is the moment it is heard."""
    sound = load(AUDIO / f"fx/{name}.mp3")
    level = envelope(sound, 48)
    # A whoosh is placed by its loudest moment, everything else by its attack.
    lead = int(level.argmax()) if name == "whoosh" else int(np.flatnonzero(level > .25)[0])
    first = max(lead - (400 if name == "whoosh" else 4), 0)
    return sound[first * 48:], (lead - first) * 48


def cues():
    frames = round(LENGTH * FPS)
    out = {"fps": FPS, "frames": frames, "lines": {}}
    for name, (_, _, _, start, _, _) in LINES.items():
        sound = speech(name)
        out["lines"][name] = {"start": start, "end": round(start + len(sound) / SR, 3),
                              "talk": [round(float(v), 3) for v in envelope(sound, SR // FPS)]}
    (AUDIO.parent / "cues.json").write_text(json.dumps(out), encoding="utf8")
    write_captions(out["lines"])
    for name, line in out["lines"].items():
        print(f"{name} {line['start']:6.2f} - {line['end']:.2f}")


def write_captions(lines):
    clock = lambda s: f"00:00:{s:06.3f}"
    blocks = ["WEBVTT"]
    spoken = [name for name in lines if name != "m3"]  # m3 is spoken together with b3.
    for name, following in zip(spoken, [*spoken[1:], None]):
        line = lines[name]
        end = min(line["end"] + .15, lines[following]["start"] if following else LENGTH)
        text = LINES[name][5].split("] ", 1)[1].replace("'", "’")
        if LINES[name][1] != "en":
            text += "\n(What fruit should we bring?)"
        blocks.append(f"{clock(line['start'])} --> {clock(end)}\n{text}")
    (AUDIO.parents[2] / "public/media/ask-and-talk.en.vtt").write_text("\n\n".join(blocks) + "\n", encoding="utf8", newline="\n")


def place(track, sound, start, pan):
    first = round(start * SR)
    skip = max(-first, 0)
    sound = sound[skip:][:track.shape[1] - max(first, 0)]
    angle = (pan + 1) * np.pi / 4
    for side, gain in enumerate((np.cos(angle), np.sin(angle))):
        track[side, max(first, 0):max(first, 0) + len(sound)] += sound * gain


def loudness(sound):
    # Short sounds are repeated so the meter has enough to measure.
    sound = np.atleast_2d(sound)
    return pyloudnorm.Meter(SR).integrated_loudness(np.tile(sound, (1, max(1, int(SR / sound.shape[1]) + 1))).T)


def gain(db):
    return 10 ** (db / 20)


def limit(sound, ceiling):
    """Look-ahead peak limiter, 3 ms attack and 80 ms release."""
    over = np.maximum(np.abs(sound).max(0) / ceiling, 1)
    look = int(.003 * SR)
    held = np.lib.stride_tricks.sliding_window_view(np.pad(over, (look, look), mode="edge"), 2 * look + 1).max(1)
    release, level, curve = np.exp(-1 / (.08 * SR)), 1.0, np.empty(len(held))
    for i, peak in enumerate(held):
        level = max(peak, 1 + (level - 1) * release)
        curve[i] = level
    smooth = np.convolve(np.pad(curve, (look, look), mode="edge"), np.ones(2 * look + 1) / (2 * look + 1), "valid")
    return sound / np.maximum(smooth, 1)


def mix():
    size = round(LENGTH * SR)
    music, voice, hits = np.zeros((2, size)), np.zeros((2, size)), np.zeros((2, size))
    song = load(AUDIO / "music.mp3", mono=False)[:, round(MUSIC_START * SR):][:, :size]
    music[:, :song.shape[1]] = song
    # Make room for the voices, then let the song step forward once they finish.
    room = sosfilt(butter(2, (1400, 4200), "band", fs=SR, output="sos"), music)
    music -= .38 * room
    music *= gain(-26 - loudness(music[:, :22 * SR]))
    t = np.arange(size) / SR
    music *= np.interp(t, (0, .25), (.25, 1)) * gain(np.interp(t, (23.3, 23.9), (0, 5)))
    music *= np.interp(t, (LENGTH - .7, LENGTH - .02), (1, 0))
    clean = butter(2, 85, "high", fs=SR, output="sos")
    for name, (_, _, _, start, pan, _) in LINES.items():
        sound = sosfilt(clean, speech(name))
        sound *= gain(-16 - loudness(sound) - (3 if name in ("b3", "m3") else 0))
        place(voice, sound, start, pan)
    for when, name, level, pan in HITS:
        sound, lead = effect(name)
        sound = sound * gain(-16 + level) / max(np.sqrt((sound[lead:lead + 2400] ** 2).mean()), 1e-4)
        place(hits, sound * np.linspace(1, 0, len(sound)) ** .5, when - lead / SR, pan)
    full = music + voice + hits
    full *= gain(-14 - loudness(full))
    # Inter-sample peaks run above the samples, so leave room under -1.5 dBTP.
    full = limit(full, gain(-2.2))
    full *= min(gain(-14 - loudness(full)), gain(-1.5) / np.abs(resample_poly(full, 4, 1, axis=1)).max())
    soundfile.write(AUDIO.parent / "mix.wav", full.T, SR, subtype="PCM_24")
    for name, stem in (("music", music), ("voice", voice), ("hits", hits), ("mix", full)):
        print(f"{name:6} {loudness(stem):6.1f} LUFS  peak {20 * np.log10(np.abs(resample_poly(stem, 4, 1, axis=1)).max()):6.1f} dBTP")


if __name__ == "__main__":
    {"make": make, "cues": cues, "mix": mix}[sys.argv[1]]()