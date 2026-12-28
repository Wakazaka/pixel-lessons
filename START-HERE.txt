# 14 animation styles for Claude, by Pixel Lessons

15 free Claude skills: one for each style, and one director that mixes styles in one film. Give a topic. The skill researches it, shows you a concept, plans every shot with you, and shows three test pictures before it renders the film on your own computer.

## Install (5 minutes)
1. Unzip this pack once. Inside are 15 smaller zip files. Keep those zipped.
2. Claude app: open **Customize**, then **Skills**, then **Upload**. Pick the styles you want, one zip at a time.
   Claude Code: unzip them into `~/.claude/skills/` (Windows: `C:\Users\you\.claude\skills\`).
3. Type `/` and the name of a skill, then your topic. Example: `/film-noir a night porter finds a key that fits no door`

The films are made in Claude Code, because it can run programs on your computer. The skill checks what your computer needs (a free C++ compiler and ffmpeg; for the cozy game world Node.js and Chrome or Edge) and shows you the exact install line. It asks before it installs anything.

## The skills
| Skill | Good for | One picture in full HD* |
|---|---|---|
| `/style-director` | several styles in one film, or when you do not know which style fits | |
| `/editorial-halftone` | hooks, faces, one strong claim | about 0.5 s |
| `/risograph-print` | small warm stories, two ideas that meet | 1 to 2 s |
| `/stencil-print` | rules, symbols, hidden pictures | 1 to 2 s |
| `/dada-collage` | irony, contradiction, history | 2 to 4 s |
| `/war-documentary` | an event told with models on a table | 12 to 18 s |
| `/tilt-shift-miniature` | a whole place that looks like a toy | 12 to 33 s |
| `/surreal-scene` | one impossible thing in a normal place | 12 to 38 s |
| `/spectral-radiography` | what is inside | about 1 s |
| `/interference-stain` | tiny life under a microscope | 1 to 3 s |
| `/creature-closeup` | one part of an animal, very near | 11 to 18 s |
| `/film-noir` | doubt, secrets, night | 13 to 40 s |
| `/light-and-glass` | one moment in slow motion | 30 to 60 s |
| `/cozy-game-world` | a place to walk through, also as a web page | about 0.3 s, needs a graphics card |
| `/fpv-drone-flight` | one long flight with no cut | 9 to 28 s |

*Measured on a gaming laptop that was busy with other work. One second of film has 24 pictures. **Start with a print style or the X-ray:** they are fast. For the realistic styles, plan 10 to 15 seconds and let the film render overnight.

## You will be asked
After the research, after the shot plan, and when the test pictures are ready. The drone flight and the cozy world also show you a grey version first. Say what you want to change, in normal words.

## Something broke?
This is the first version of the pack (28 December 2026). The print styles have been tested the most; on the realistic ones and the director you are among the first. If a step fails:
1. Say to Claude: "write a problem report". It writes a short text without your name or folders.
2. Send it here: https://wakazaka.github.io/pixel-lessons/#report

## Good to know
- The skills never copy our films. They put your story into the look.
- If an X-ray film shows the skeleton, put the credit line from that skill's README into your video description.
- Every skill has a `LICENSES.md`. You may use, change and share the skills. The films you make are yours.

The skills are free. If they help you, subscribe so that I can make more: https://www.youtube.com/@Pixel_lessons

More free skills and guides: https://wakazaka.github.io/pixel-lessons/
Made by Pixel Lessons, https://www.youtube.com/@Pixel_lessons
