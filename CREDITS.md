# Credits & Asset Attribution

Every sourced asset shipped in Project Bubble is listed below with its source and licence.

## Fonts (`assets/fonts/`)

| Filename | Title | Creator | Source URL | Licence | Licence URL | Modified |
| --- | --- | --- | --- | --- | --- | --- |
| `fredoka-latin-500-normal.woff2` | Fredoka (500) | Milena Brandao | https://github.com/fontsource/font-files/tree/main/fonts/google/fredoka | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |
| `fredoka-latin-600-normal.woff2` | Fredoka (600) | Milena Brandao | https://github.com/fontsource/font-files/tree/main/fonts/google/fredoka | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |
| `fredoka-latin-700-normal.woff2` | Fredoka (700) | Milena Brandao | https://github.com/fontsource/font-files/tree/main/fonts/google/fredoka | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |
| `nunito-latin-700-normal.woff2` | Nunito (700) | Vernon Adams, Cyreal, Jacques Le Bailly | https://github.com/fontsource/font-files/tree/main/fonts/google/nunito | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |
| `nunito-latin-800-normal.woff2` | Nunito (800) | Vernon Adams, Cyreal, Jacques Le Bailly | https://github.com/fontsource/font-files/tree/main/fonts/google/nunito | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |
| `nunito-latin-900-normal.woff2` | Nunito (900) | Vernon Adams, Cyreal, Jacques Le Bailly | https://github.com/fontsource/font-files/tree/main/fonts/google/nunito | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |
| `baloo-2-latin-700-normal.woff2` | Baloo 2 (700) | Ek Type | https://github.com/fontsource/font-files/tree/main/fonts/google/baloo-2 | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |
| `baloo-2-latin-800-normal.woff2` | Baloo 2 (800) | Ek Type | https://github.com/fontsource/font-files/tree/main/fonts/google/baloo-2 | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |
| `OFL.txt` | SIL Open Font License 1.1 text | SIL International | https://openfontlicense.org/ | SIL Open Font License 1.1 | https://openfontlicense.org/ | No |

## Audio (`assets/audio/`)

Procured CC0 1.0 audio from OpenGameArt.org, downloaded 2026-12-27. Attribution is not required by CC0; courtesy credits are included below. The engine prefers the `.ogg` file (`src`) and falls back to the matching `.mp3` (`srcAlt`) if the OGG is missing or cannot be decoded, then to the Web Audio synthesizer for sound effects. OGG is preferred for the background loops because MP3 encoder padding can add a tiny gap at the loop point.

| Filename | Title | Creator | Source URL | Licence | Licence URL | Modified | Modifications |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `sfx-bubble-pop.mp3` | Pop Sounds (file pop1.ogg) | cogitollc | https://opengameart.org/content/pop-sounds | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Decoded pop1.ogg; trimmed ~25 ms of quiet lead-in so the pop starts immediately; 2 ms fade-in and 15 ms fade-out; peak-normalised to -3 dBFS (-3.2 dB gain); downmixed to mono; encoded to MP3 128 kbps 44.1 kHz; metadata stripped. |
| `sfx-bubble-pop.ogg` | Pop Sounds (file pop1.ogg) | cogitollc | https://opengameart.org/content/pop-sounds | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Same processing as sfx-bubble-pop.mp3; encoded to OGG Vorbis q5 44.1 kHz mono; metadata stripped. |
| `sfx-mosquito-squish.mp3` | Squish Sounds Effects (file squish_06.mp3) | EZduzziteh | https://opengameart.org/content/squish-sounds-effects | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Decoded squish_06.mp3; trimmed ~34 ms quiet lead-in and ~219 ms trailing silence; 2 ms fade-in, 30 ms fade-out; peak-normalised to -4 dBFS (-0.5 dB); downmixed to mono; re-encoded to MP3 128 kbps 44.1 kHz; metadata stripped. |
| `sfx-mosquito-squish.ogg` | Squish Sounds Effects (file squish_06.mp3) | EZduzziteh | https://opengameart.org/content/squish-sounds-effects | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Same processing as sfx-mosquito-squish.mp3; encoded to OGG Vorbis q5 44.1 kHz mono; metadata stripped. |
| `sfx-monster-giggle.mp3` | Interface Sounds (file maximize_009.ogg) + Tiny creatures sounds (file laugh.ogg) | Kenney (boing) + fvcalderan (giggle) | https://opengameart.org/content/interface-sounds ; https://opengameart.org/content/tiny-creatures-sounds | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Composite of two CC0 sounds: Kenney maximize_009.ogg (cartoon boing, trimmed) followed by 60 ms gap and fvcalderan laugh.ogg (pitched-up voice giggle; ~145 ms leading silence trimmed); both downmixed to mono and level-matched (boing at 0.8 of giggle peak); 2 ms fade-in, 40 ms fade-out; peak-normalised to -3 dBFS; encoded to MP3 128 kbps 44.1 kHz; metadata stripped. |
| `sfx-monster-giggle.ogg` | Interface Sounds (file maximize_009.ogg) + Tiny creatures sounds (file laugh.ogg) | Kenney (boing) + fvcalderan (giggle) | https://opengameart.org/content/interface-sounds ; https://opengameart.org/content/tiny-creatures-sounds | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Same processing as sfx-monster-giggle.mp3; encoded to OGG Vorbis q5 44.1 kHz mono; metadata stripped. |
| `sfx-wrong-boop.mp3` | Interface Sounds (file drop_002.ogg) | Kenney | https://opengameart.org/content/interface-sounds | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Decoded drop_002.ogg (soft boing/plop, not a buzzer); 2 ms fade-in, 15 ms fade-out; peak-normalised to -6 dBFS (-2.3 dB) so it stays gentle; downmixed to mono; encoded to MP3 128 kbps 44.1 kHz; metadata stripped. |
| `sfx-wrong-boop.ogg` | Interface Sounds (file drop_002.ogg) | Kenney | https://opengameart.org/content/interface-sounds | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Same processing as sfx-wrong-boop.mp3; encoded to OGG Vorbis q5 44.1 kHz mono; metadata stripped. |
| `sfx-celebrate.mp3` | Win Jingle (file WinVibraphone.ogg in winjingle.zip) | Fupi | https://opengameart.org/content/win-jingle | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Extracted WinVibraphone.ogg from winjingle.zip; trimmed ~0.99 s trailing silence/decay tail; 2 ms fade-in, 60 ms fade-out; peak-normalised to -3 dBFS (+8.8 dB gain, source was quiet); kept stereo; encoded to MP3 128 kbps 44.1 kHz; metadata stripped. |
| `sfx-celebrate.ogg` | Win Jingle (file WinVibraphone.ogg in winjingle.zip) | Fupi | https://opengameart.org/content/win-jingle | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Same processing as sfx-celebrate.mp3; encoded to OGG Vorbis q5 44.1 kHz stereo; metadata stripped. |
| `sfx-ui-tap.mp3` | Interface Sounds (file pluck_001.ogg) | Kenney | https://opengameart.org/content/interface-sounds | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Decoded pluck_001.ogg (short soft pluck/blip); 2 ms fade-in, 10 ms fade-out; peak-normalised to -6 dBFS (-5.5 dB) so repeated taps stay soft; downmixed to mono; encoded to MP3 128 kbps 44.1 kHz; metadata stripped. |
| `sfx-ui-tap.ogg` | Interface Sounds (file pluck_001.ogg) | Kenney | https://opengameart.org/content/interface-sounds | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Same processing as sfx-ui-tap.mp3; encoded to OGG Vorbis q5 44.1 kHz mono; metadata stripped. |
| `bgm-cheerful-loop.mp3` | Children's March Theme (file "Children's March Theme.wav" in childrens_march_theme.zip) | CleytonKauffman (Cleyton Kauffman) | https://opengameart.org/content/childrens-march-theme | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Extracted WAV from zip; 15 ms equal-power crossfade of the tail into the head to remove a sample discontinuity at the loop point (length 64.000 s -> 63.985 s); peak-normalised to -2 dBFS (~0 dB change); kept stereo 44.1 kHz; encoded to MP3 128 kbps; metadata stripped. Prefer the .ogg for looping (MP3 encoder padding can add a tiny gap on some players). |
| `bgm-cheerful-loop.ogg` | Children's March Theme (file "Children's March Theme.wav" in childrens_march_theme.zip) | CleytonKauffman (Cleyton Kauffman) | https://opengameart.org/content/childrens-march-theme | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Same processing as bgm-cheerful-loop.mp3; encoded to OGG Vorbis q5 44.1 kHz stereo (gapless, recommended for looping); metadata stripped. |
| `bgm-gentle-loop.mp3` | Short kalimba loop (file Kalimba.wav) | extenz | https://opengameart.org/content/short-kalimba-loop | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Decoded Kalimba.wav; 40 ms equal-power crossfade of the tail into the head to remove a click at the loop point (length 46.837 s -> 46.797 s); peak-normalised to -3 dBFS (-0.8 dB); kept stereo 44.1 kHz; encoded to MP3 128 kbps; metadata stripped. Prefer the .ogg for looping. |
| `bgm-gentle-loop.ogg` | Short kalimba loop (file Kalimba.wav) | extenz | https://opengameart.org/content/short-kalimba-loop | CC0 1.0 | https://creativecommons.org/publicdomain/zero/1.0/ | Yes | Same processing as bgm-gentle-loop.mp3; encoded to OGG Vorbis q5 44.1 kHz stereo (gapless, recommended for looping); metadata stripped. |

Optional courtesy credits (not required by CC0):

- Pop sound: "Pop Sounds" by cogitollc (OpenGameArt.org)
- Squish sound: "Squish Sounds Effects" by EZduzziteh (OpenGameArt.org)
- Boing, wrong-tap boop, UI tap: Kenney (www.kenney.nl), "Interface Sounds"
- Giggle: "Tiny creatures sounds" by fvcalderan (OpenGameArt.org)
- Celebration jingle: "Win Jingle" by Fupi (OpenGameArt.org)
- Background music: "Children's March Theme" by Cleyton Kauffman
- Alternate background music: "Short kalimba loop" by extenz (OpenGameArt.org)

## Art & Illustrations (`assets/img/`, `assets/sprites/`, `assets/fx/`, `assets/backgrounds/`)

The 37 gameplay and UI SVGs (11 sprites, 5 hit effects, 5 backgrounds, 15 UI icons, and 1 celebration cluster) are the final graphic-designer artwork. Together with the hub logo and the four hub illustrations extracted from the visual reference, every SVG shipped here is **100% original vector artwork** created specifically for Project Bubble.

- **External assets used:** None. No third-party SVGs, stock illustrations, raster images, or external font URLs were derived or embedded.
- **Reused hub asset:** `assets/img/project-bubble-logo.svg` (original work created for Project Bubble) is reused as-is for the landing page hub.
- **Preview typography:** Designer word-legibility preview PNGs were rendered with the locally installed Fredoka font (SIL Open Font License 1.1) solely for QA previews; none of the shipped SVG files contain `<text>` elements or font references.

| Filename | Title | Creator | Source URL | Licence | Licence URL | Modified | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `assets/img/project-bubble-logo.svg` | Project Bubble logo (bubble-cluster emblem, coral PROJECT pill, blue Bubble wordmark) | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Reused as-is from the hub visual reference |
| `assets/img/hub/hub-backdrop.svg` | Hub sky backdrop (clouds and rolling hills) | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Extracted from the hub visual reference |
| `assets/img/hub/soon-critter.svg` | Feed the Critter upcoming-game illustration | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Extracted from the hub visual reference |
| `assets/img/hub/soon-frog.svg` | Lily Pad Hop upcoming-game illustration | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Extracted from the hub visual reference |
| `assets/img/hub/soon-firefly.svg` | Firefly Jar upcoming-game illustration | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Extracted from the hub visual reference |
| `assets/sprites/bubbles/bubble-blue.svg` | Blue bubble sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/bubbles/bubble-pink.svg` | Pink bubble sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/bubbles/bubble-mint.svg` | Mint bubble sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/bubbles/bubble-sunny.svg` | Sunny bubble sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/mosquitos/mosquito-left.svg` | Mosquito sprite facing left | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/mosquitos/mosquito-right.svg` | Mosquito sprite facing right | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/mosquitos/mosquito-squished.svg` | Squished mosquito hit-state sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/monsters/monster-purple.svg` | Purple monster sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/monsters/monster-teal.svg` | Teal monster sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/monsters/monster-orange.svg` | Orange monster sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/sprites/monsters/monster-surprised.svg` | Surprised monster hit-state sprite | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/fx/bubbles/pop-burst.svg` | Bubble pop burst effect | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/fx/mosquitos/splat.svg` | Mosquito splat effect | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/fx/mosquitos/dizzy-stars.svg` | Mosquito dizzy-stars effect | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/fx/monsters/poof-cloud.svg` | Monster poof-cloud effect | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/fx/monsters/confetti.svg` | Monster confetti effect | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/backgrounds/bg-sunlit-meadow.svg` | Sunlit Meadow background | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/backgrounds/bg-twilight-pond.svg` | Twilight Pond background | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/backgrounds/bg-cozy-castle.svg` | Cozy Castle background | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/backgrounds/bg-underwater-ocean.svg` | Underwater Ocean background | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/backgrounds/bg-starry-space.svg` | Starry Space background | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-speaker.svg` | Speaker icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-home.svg` | Home icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-pause.svg` | Pause icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-play.svg` | Play icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-settings.svg` | Settings / Customize gear icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-shuffle.svg` | Shuffle / Randomize icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-star.svg` | Filled star icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-star-empty.svg` | Empty star icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-sound-on.svg` | Sound on icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-sound-off.svg` | Sound off icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-music-on.svg` | Music on icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-music-off.svg` | Music off icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-voice-on.svg` | Voice prompts on icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-voice-off.svg` | Voice prompts off icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/icon-flag.svg` | Finish flag icon | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
| `assets/img/ui/celebration-stars.svg` | Celebration stars cluster | Project Bubble (original) | N/A (original work) | Original work for Project Bubble | N/A | No | Final graphic-designer SVG |
