# LinguaFlow experience review

The launch story and classroom interface were reviewed after the pair-practice
merge. The independent Claude Opus 5.6 review covered the landing page, film
frames, setup, topic browser, practice, lesson builder and join form. Findings
were checked against the running project before changes were selected.

## What changed

| Observation | Change | How to verify |
| --- | --- | --- |
| The primary action fell below the fold at 1440×900 and 844×390. | Activity and language on one row, compact landscape layout, shorter prompt panel. | Open the picnic and check the bottom of Next turn without scrolling. |
| A beginner practising Japanese had to navigate Japanese controls. | Separate interface and target languages; prioritize the saved support language. | Open `/app/?pair=1&lang=JA&ui=EN` in a fresh browser. Check both the prompt and model answer translation. |
| The example story encouraged listening but practice did not. | A follow-up cue and an explicit completion state with replay and another activity. | Complete five turns, swap roles, and choose another activity. |
| Expanding help could announce the entire turn again. | Only the speaker cue and current prompt are in the polite region. | Check the accessibility tree; confirm speech behaviour with an actual screen reader before release. |
| Guided rooms did not show who speaks. | A/B cues during active practice, hidden when paused. | Join from two browsers. Start, advance past warm-up, pause, resume and compare both views. |
| The teacher stepper claimed step one throughout. | Removed the misleading stepper, kept the live room action in reach and localized facilitation headings. | Check all three interface languages and the print view. |
| Setup and room labels were as small as 8–11px. | Larger labels, a consistent blue selection state, and browser-language defaults for first visits. | Check 320px mobile layouts and zoom to 200%. |
| Different marks appeared on the landing page, in the app and in the film. | Shared speech-bubble artwork, including the app icons. | Compare the header, workspace and film closer. |
| The story faded text while people were reading. | Keep text opaque. Move the graphic and speech bubbles instead; respect reduced motion. | Scroll both ways, then repeat with reduced motion enabled. |
| Local static assets ignored video seeking. | Single-range responses for the film when the asset binding returns a full file. | Run `npm run test:worker` and seek to the translation example at 14 seconds. |

## Scope and remaining checks

The browser pass used emulated viewports and separate local teacher/student
sessions, not a physical classroom. The production build checks cover generated
HTML, asset budgets, curriculum integrity and Worker integration. The final
film is a self-hosted H.264/AAC export with an English WebVTT track. No raw
music, keys or audio-generation requests are included in the app.

Before treating this as field-tested, check VoiceOver and TalkBack announcements
on real devices, English/Polish/Japanese line wrapping at high zoom, daylight
projector contrast and dropped frames on a lower-end phone. Review reused
topic artwork against its subject and run a classroom pilot with children
and adults. The level labels are not validated assessment results.
