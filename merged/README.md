# Click & More: merged prototype (Premium V2 + V4)

Arabic home page only. Open `index.html` directly in a browser; no server or build step is needed. Fonts load from Google Fonts, so the first visit needs internet.

## What comes from where
| Section | Design | Motion | Content |
| --- | --- | --- | --- |
| Header | V2 | V2 (solid on scroll) | V4 links (anchors on this page for now), V4-style phone menu |
| Hero | V2, unchanged | V2 | V2 |
| 01 About | V2 | V2: the photos wipe in from the side, with a light parallax | V4 + V2, numbers from V4 data (32 projects, 7 services, 6 sectors) |
| 02 Capabilities | V2 | V2 accordion | V2, lists checked against V4 services |
| 03 Services | V2 rows | V4 scene: pinned scroll, morphing frame, satellites, cursor, background colour | V4 (7 services) |
| 04 New | V2 style | V4 filters (sliding pill, cursor, cards that rearrange) | V4 `data/items.js` (suggested content) |
| Band | V2 | V2 parallax | V2 |
| 05 Work | V2 dark case study (smaller mockups) | V4 ring, client colour wash, site loads onto screens, road with cursor | V4 (5 real projects) |
| 06 Process | V2 type and timeline | Pinned scene: one window builds a sample store (idea, wireframe, code, launch, growth dashboard) while the caption and timeline follow | V4 story chapters (idea, design, build, launch, growth) |
| 07 Why | V2 numbered rows | V4 scene | V4 |
| 08 Clients | V2 style | V4 logo flight, colour wash, word-by-word quote, autoplay | V4 (15 clients) |
| 09 Request | V2 closing section | V2 parallax | V4 form and contact details |
| Footer | V2 layout | — | V4 |

## Files
- `css/base.css`: V2 tokens and type scale (Alexandria 500/600 headings, Readex Pro body, IBM Plex Mono numbers), buttons, reveals, header, hero, footer
- `css/sections.css`: sections; `css/scenes.css`: the V4 scene stages in V2 style
- `js/core.js`: V4 motion core (pinning, touch swipes, frame morph); `js/scene.js`: Services and Why
- `js/process.js`: the 06 Process scene
- `js/new.js`, `js/work.js`, `js/clients.js`, `js/request.js`: ported from V4; `js/main.js`: V2 behaviours and the scroll loop (loaded last)
- `data/`: copied from V4

## To confirm before launch
- Contact details are V4's (059 424 9640, info@clickerp.com.sa, Riyadh). V2 had info@clickandmore.sa and Jeddah, and the About text says the registration is in Jeddah. Confirm which city and email to show.
- Testimonials are placeholders. Fill `quote` and `by` in `js/clients.js` only after each client approves.
- The products, announcements and news in `data/items.js` are suggested content.
- The form sends nothing.
- Links to inner pages show a "coming in the next phase" note. The inner pages are the next phase.
- The team photos are illustrative.
- The V4 publishing trial panel was left out.
