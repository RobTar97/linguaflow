# Third-party notices

## Landing-page film

The finished film in `public/media/linguaflow.mp4` incorporates an edited
excerpt of [Tech House Vibes by Alejandro Magaña (A. M.)](https://mixkit.co/free-stock-music/discover/tech-house-vibes/)
under the [Mixkit Stock Music Free License](https://mixkit.co/license/#musicFree).
The music is not licensed under this repository's MIT license. Do not extract
or distribute the track separately. Replace the soundtrack for uses outside
the license. The dialogue and two effects were generated with ElevenLabs for
this video; no voice or audio service is contacted during playback.

## Typeface

The interface uses [Rubik](https://github.com/googlefonts/rubik), copyright 2015
The Rubik Project Authors, under the SIL Open Font License 1.1. The files in
`public/fonts/` are the unmodified Latin and Latin Extended subsets from Google
Fonts. The license is in `public/fonts/OFL.txt`.

## Code and data

LinguaFlow includes an adapted version of Amicro's `fade-up` React motion
primitive in `src/motion/AmicroFadeUp.tsx`.

- Project: [@subhanhq/amicro](https://github.com/Subhan-code/Amicro--Micro-transitions-)
- Copyright: Syed Subhan and contributors
- License: MIT

The adaptation adds reduced-motion behavior and uses LinguaFlow's local style
system. The upstream source remains available under its MIT license.

Japanese reading data is generated at development time with these open-source
packages; none of them are shipped in the browser bundle:

- [Kuroshiro](https://github.com/hexenq/kuroshiro), MIT License
- [kuroshiro-analyzer-kuromoji](https://github.com/hexenq/kuroshiro-analyzer-kuromoji), MIT License
- [Kuromoji.js](https://github.com/takuyaa/kuromoji.js), Apache License 2.0
