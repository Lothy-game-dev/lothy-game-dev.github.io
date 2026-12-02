# project-assets

Images and videos for the project pages. Layout: `<kind>/<project-slug>/<file>`.

| Folder      | What goes in it                                              | Used by                                   |
| ----------- | ------------------------------------------------------------ | ----------------------------------------- |
| `portrait/` | One vertical cover, named `portrait.jpg` (suggested 600×800) | Project card on the home page, side panel |
| `preview/`  | Screenshots, GIFs and trailer videos                         | Media viewer (games) / gallery (others)   |
| `highlight/`| One image per feature section                                | "About this game" / case-study sections   |

Project slugs: `collect-a-keycap`, `parkour-hunter`, `awaji-cdp`, `arcane-odyssey`, `rosvile-adventure`,
`rpg-systems-demo`, `lip-sync-ai-companion`, `nebula-disorientation`, `transfer-rl-html-css`.

File names are listed in [`projects/projects-data.js`](../projects/projects-data.js)
(`preview`, `highlights[].image`, `videos`). Add the file here, then add its name there.
Anything missing falls back to a placeholder, so the page never breaks.

Tips: keep files small (JPG/WebP under ~500 KB, MP4 under ~10 MB) — this is hosted statically.
For long gameplay videos, upload to YouTube and use `{ type: 'youtube', id: '...' }` instead.
Don't publish internal or client screenshots of company projects (e.g. Awaji CDP) without permission.
