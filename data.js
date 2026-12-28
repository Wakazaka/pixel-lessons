// ============================================================
//  EDIT THESE LINES: your channel, the latest video, and your
//  GoatCounter code for the visitor numbers (empty = no counting).
// ============================================================
window.SITE = {
  channelUrl: "https://www.youtube.com/@Pixel_lessons?sub_confirmation=1",
  latestVideoUrl: "https://www.youtube.com/@Pixel_lessons/videos",
  statsCode: "pixellessons",
};

window.CHAR_SPEC = "An original mascot: an orange 8-ray spark head (#D97757) with dot eyes and a smile, a lime #CCFF00 hoodie, dark legs, about 336 px tall. First frame: its centre on the left edge at the top of a jump, feet at y 1032. Last frame: its centre on the right edge at the top of a jump, same height. Floor line at y 1416, moving right at 650 px/s, 0.3 s from take-off to the top. 1080×1920, 30 fps.";

window.CLIPS = [
  { style: "pixel", label: "8-BIT PIXEL", name: "Platformer", src: "pixel-platformer",
    prompt: "6-second 1080×1920 8-bit platformer. My spark-head character jumps in from the left, collects coins, bonks a lime block, stomps a mint bug, hops a pit and jumps out on the right. #0A0A0B night sky, lime moon, pixel city, 12-px grid, Pixelta HUD." },
  { style: "pixel", label: "8-BIT PIXEL", name: "Space shooter", src: "pixel-space",
    prompt: "6-second 1080×1920 8-bit space shooter in my channel colors: #0A0A0B space, lime and mint pixels on a 12-px grid. My character flies a lime ship up the screen, blasts mint bug invaders with lime lasers, they burst into pixels, the HUD counts the score. End on \"WAVE CLEAR!\"" },
  { style: "pixel", label: "8-BIT PIXEL", name: "Pixel infographic", src: "pixel-stats",
    prompt: "6-second 1080×1920 8-bit infographic: dark background, electric lime, Pixelta font, movement snapped to a 12-px grid with stepped easing. Four bars grow block by block, each number counts up with a pixel sparkle burst, then an XP bar fills and \"LEVEL UP!\" flashes while my character cheers." },
  { style: "3d", label: "3D CARTOON", name: "3D classroom", src: "3d-classroom",
    prompt: "Remotion + React Three Fiber. 6-second 1080×1920 3D classroom: green chalkboard, desks, a plant, bunting, warm window light, toon shading with dark outlines. My spark-head character is a flat 2D cut-out: it jumps in, bounces off a desk, lands by the board while the chalk writes \"CLAUDE 101\", then runs out." },
  { style: "3d", label: "3D CARTOON", name: "Night office", src: "3d-office",
    prompt: "Remotion + React Three Fiber. 6-second 1080×1920 3D office at night: big window with city lights, a desk with a glowing monitor, a lamp and a plant, toon-shaded with outlines. My flat cut-out character walks in, the render bar fills to \"DONE!\" and it jumps for joy as confetti falls." },
  { style: "3d", label: "3D CARTOON", name: "Arcade room", src: "3d-arcade",
    prompt: "Remotion + React Three Fiber. 6-second 1080×1920 3D arcade room: dark walls with lime and mint neon strips, an arcade cabinet with a glowing pixel screen, a bean bag, toon shading. My flat cut-out character runs in, mashes the buttons, the screen flashes \"HIGH SCORE!\" and the neon pulses." },
  { style: "doodle", label: "HAND-DRAWN", name: "Bar graph", src: "doodle-bars",
    prompt: "6-second 1080×1920 hand-drawn doodle. Cream graph paper, black marker lines that wobble 8× a second, a lime highlighter, Caveat + Patrick Hand fonts. A 5-bar chart \"My Claude skills\". My character hops up one bar at a time; each bar fills in when it lands, the top says \"MAX!\" and a trend arrow draws." },
  { style: "doodle", label: "HAND-DRAWN", name: "Flowchart", src: "doodle-flow",
    prompt: "6-second 1080×1920 hand-drawn doodle on dot paper. Three marker boxes draw themselves: IDEA, PROMPT, VIDEO, linked by wobbly arrows. My character hops from box to box; each one gets a highlighter fill and a tick, the play button fills lime and a \"DONE!\" stamp lands." },
  { style: "doodle", label: "HAND-DRAWN", name: "Checklist", src: "doodle-checklist",
    prompt: "6-second 1080×1920 hand-drawn doodle on lined notebook paper with a red margin. \"Today with Claude\" writes itself, then three to-dos. My character stomps each checkbox: a lime tick draws, the item gets highlighted, and \"ALL DONE!\" pops with doodle stars." },
];

window.BRIEFS = [
  { n: "01", style: "pixel", name: "8-bit pixel", color: "#CCFF00", best: "Gaming, tech and retro channels, and anything that should feel playful.",
    text: "Make a new Remotion composition called PixelPlatformer: 1080×1920, 30 fps, 6 seconds. Character: claude code mascot with an orange 8-ray spark head (#D97757), dot eyes and a smile, a lime #CCFF00 hoodie and dark legs, about 336 px tall. First frame: its centre is on the left edge at the top of a jump, feet at y 1032. Last frame: its centre is on the right edge at the top of a jump, same height. Floor line at y 1416, moving right at 650 px/s, 0.3 s from take-off to the top of each jump. Style: a side-scrolling 8-bit platformer. #0A0A0B night sky with pixel stars, a lime moon, a dark pixel city skyline, lime-topped brick ground. Everything drawn on a 12-px pixel grid with stepped movement. The camera follows the character. Original assets only: coins to collect, a lime block it bonks from below that pops out a coin, a small mint bug it stomps, and a pit it jumps over. HUD at the top: \"CLAUDE\" with the score, a coin counter and \"STAGE 01\". Use the Pixelta font for the HUD." },
  { n: "02", style: "3d", name: "3D cartoon scene", color: "#3DFFB4", best: "Storytelling, explainers and anything with characters.",
    text: "Use Remotion with three.js through React Three Fiber. Make a new composition called CartoonClassroom: 1080×1920, 30 fps, 6 seconds. Build a classroom in 3D: a green chalkboard on the back wall, wooden desks, a teacher's desk with a globe and books, a plant, an alphabet strip and colorful bunting. Soft window light from the left with real shadows. Toon shading with bold dark outlines on every object. My character stays a flat cartoon: the claude code mascot with an orange 8-ray spark head (#D97757) and a lime #CCFF00 hoodie, drawn as a 2D cut-out standing in the 3D room. It jumps in from the left, bounces off a desk, lands by the board while the chalk writes \"CLAUDE 101\" by itself, points at it, then runs out to the right. Slow camera push-in." },
  { n: "03", style: "doodle", name: "Hand-drawn doodle", color: "#E6FF3D", best: "Education, tutorials and anything that needs to feel friendly.",
    text: "Make a new Remotion composition called DoodleBars: 1080×1920, 30 fps, 6 seconds, hand-drawn doodle style. Cream graph paper background. Black marker lines that wobble a little every frame (redraw 8 times a second), a lime #CCFF00 highlighter for fills, handwritten fonts (Caveat, Patrick Hand). A five-bar chart titled \"My Claude skills\", Day 1 to Day 5, drawn on stroke by stroke. My character, the spark-head mascot in the lime hoodie, jumps in from the left and hops up the bar chart one bar at a time; every bar it lands on fills in with highlighter, all the way to the top. The top bar gets a \"MAX!\" bubble and a coral trend arrow draws across. Ease in and out on every jump, and the camera pushes in to about 1.3× mid-clip and back out before it jumps out on the right." },
];

window.TITLES = [
  { src: "title-setup", name: "Setup · 5 minutes, once" },
  { src: "title-style1", name: "Style 1 · 8-bit pixel" },
  { src: "title-style2", name: "Style 2 · 3D cartoon scene" },
  { src: "title-style3", name: "Style 3 · Hand-drawn doodle" },
  { src: "title-side-by-side", name: "Side by side · 1 script = 3 styles" },
];

// the prompt formula from the 5 free AI video tools guide
window.BUILDER = [
  { key: "Subject", opts: ["A fluffy orange cat", "A tiny astronaut", "A white horse", "A red vintage convertible", "A saxophonist", "A barista"] },
  { key: "Action", opts: ["floats slowly", "gallops through shallow waves", "drives along a winding road", "plays a soulful solo", "pours steamed milk into a latte", "flips pancakes"] },
  { key: "Setting", opts: ["on a rainy neon-lit street in Tokyo at night", "on a beach at golden hour", "in a cozy sunlit kitchen", "along a coastal cliff at sunset", "through a glowing purple nebula", "in a quiet café"] },
  { key: "Camera", opts: ["slow-motion tracking shot", "drone shot following the subject", "slow push-in", "playful close-up", "low angle orbit", "handheld POV"] },
  { key: "Light", opts: ["warm golden light", "moody blue and pink neon", "soft morning light", "rim light", "candlelight", "overcast and soft"] },
  { key: "Style", opts: ["cinematic, ultra realistic", "3D animated film look", "vintage film grain", "documentary style", "anime style", "stop-motion look"] },
  { key: "Sound", opts: ["rain falling, distant city ambience", "waves crashing", "sizzling pan, soft cheerful tune", "soft ambient space hum", "gentle café chatter", "no sound"] },
];

window.TOOL_PROMPTS = [
  { tool: "PAVO AI", meta: "Video · 16:9 · 12 s · 1080p", url: "https://app.pavo-ai.work",
    text: "A saxophonist plays a soulful solo on a rainy neon-lit street in Tokyo at night, reflections shimmering on the wet pavement, people with umbrellas walking past, slow cinematic tracking shot, moody blue and pink lighting. Sound: smooth saxophone melody, rain falling, distant city ambience." },
  { tool: "DIGEN", meta: "Real Motion 3.5 Turbo · 16:9 · 5 s", url: "https://digen.ai",
    text: "A fluffy orange cat wearing a tiny white chef's hat flips pancakes in a cozy sunlit kitchen, butter sizzling in the pan, steam rising, playful close-up shot, warm morning light, cute and cinematic." },
  { tool: "AI Free Video", meta: "Text to video · T2V-02", url: "https://aifreevideo.com",
    text: "A red vintage convertible drives along a winding coastal cliff road at sunset, drone shot following the car, ocean waves crashing below, warm golden light, cinematic." },
  { tool: "ModelScope", meta: "MiniMax-H3 · 16:9 · 5 s", url: "https://modelscope.ai",
    text: "A majestic white horse gallops through shallow ocean waves at golden hour, slow-motion water spray glowing in the sunlight, cinematic tracking shot, ultra realistic." },
  { tool: "Google Vids", meta: "AI video · 16:9 · 10 s · 1080p", url: "https://vids.google.com",
    text: "A tiny astronaut cat floats through a glowing purple nebula, reaching out a paw toward a floating fish-shaped planet, cinematic slow motion, soft animated-film lighting, stars twinkling. Sound: soft ambient space hum and a gentle, curious meow." },
  { tool: "Google Vids", meta: "AI video · 16:9 · 10 s · 1080p", url: "https://vids.google.com",
    text: "A barista pours steamed milk into a latte, slowly forming a perfect heart, close-up slow motion, warm morning café light through the window, steam rising. Sound: gentle milk pouring, soft café chatter, a cup clinking." },
];
