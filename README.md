# Pixel Lessons website

The website for the Pixel Lessons YouTube channel: free PDF guides, the prompts behind every video, a prompt builder and a tiny pixel game.

It's a plain static site (HTML, CSS and JavaScript, no build step), made for GitHub Pages.

## Edit your links
Open `data.js` and change the two links at the top:

```js
channelUrl: "https://www.youtube.com/@YOUR-CHANNEL?sub_confirmation=1",
latestVideoUrl: "https://www.youtube.com/watch?v=...",
```

## Publish on GitHub Pages
1. Create a new public repository on GitHub, e.g. `pixel-lessons`.
2. Upload everything in this folder (keep the folder structure), or push it with git.
3. In the repository: Settings › Pages › Build and deployment › Source: "Deploy from a branch", Branch: `main`, folder `/ (root)`. Save.
4. After a minute your site is live at `https://YOUR-USERNAME.github.io/pixel-lessons/`.

The PDF links for your video descriptions are then:
- `https://YOUR-USERNAME.github.io/pixel-lessons/claude-documentary-skill-guide.pdf`
- `https://YOUR-USERNAME.github.io/pixel-lessons/claude-cinematic-animations-guide.pdf`
- `https://YOUR-USERNAME.github.io/pixel-lessons/claude-motion-graphics-3-styles-guide.pdf`
- `https://YOUR-USERNAME.github.io/pixel-lessons/5-free-ai-video-tools-guide.pdf`

## Free skills
The skill zips sit next to `index.html`, so their links are:
- `https://YOUR-USERNAME.github.io/pixel-lessons/claude-7-styles-skill-pack.zip`
- `https://YOUR-USERNAME.github.io/pixel-lessons/documentary.zip`
- `https://YOUR-USERNAME.github.io/pixel-lessons/cinematic.zip`
- `https://YOUR-USERNAME.github.io/pixel-lessons/animation.zip`

## Add a new guide later
Upload the PDF and a cover image, and copy one of the `<article class="guide">` blocks in `index.html`.
