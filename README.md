# Muralize | مورالايز

Bilingual (English / Arabic) website for **Muralize**, a brand story mural studio in Amman, Jordan, founded by Jood Hamed.

> Every wall starts with your story. · كل جدارية بتبدأ بقصتك.

It's a static single-page site in plain HTML, CSS and JavaScript. There's no build step and no dependencies.

## Run it

Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works. It deploys as-is to GitHub Pages, Netlify, Vercel or any static host.

## Structure

```
index.html            Shell: header, <main>, footer, signature SVG symbol
css/styles.css        Design system (Plaster / Ink / Stone / Signature), mobile-first, logical properties for RTL
js/i18n.js            Localization dictionary: every visible string, in `en` and `ar`
js/config.js          WhatsApp number, email, Instagram, optional form endpoint and hero video
js/app.js             Hash router, page renderers, language switching, form handling
assets/img/           Placeholder photography (generated; see below)
assets/favicon.svg
tools/                Script that regenerates the placeholder images
```

### Pages (hash routes)

| Route | Page |
| --- | --- |
| `#/` | Home: hero, five pillars, featured work, promise, CTA |
| `#/work` (`#/work/sila`, `#/work/bustan`, `#/work/nada`) | Case studies |
| `#/how-it-works` | Story First method, project types, FAQ |
| `#/who-it-is-for` (`/cafes`, `/schools`, `/clinics`, `/workplaces`) | Sector tabs |
| `#/about` | Jood Hamed, the gap Muralize fills, philosophy, talks and press |
| `#/start` (`?sector=cafe\|school\|clinic\|workplace`) | Project inquiry form |

### Language

- The toggle in the header switches every string and flips `lang` and `dir` on `<html>`. Layout uses CSS logical properties, so it mirrors cleanly.
- The choice is saved in `localStorage`. On a first visit the browser language decides. `?lang=ar` forces Arabic.
- To edit copy, change `js/i18n.js`. Both trees share the same keys.

## Before launch

1. **Contact details:** set the real WhatsApp number, email and Instagram in `js/config.js`. The current values are placeholders.
2. **Form delivery:** set `formEndpoint` in `js/config.js` to a service that accepts multipart POST (Formspree, Getform, or your own API). With no endpoint, the form validates, confirms on screen and offers to send the details on WhatsApp. Nothing is stored or emailed.
3. **Case studies:** Sila Coffee, Bustan Early Years and Nada Paediatric Clinic, with their owners and testimonials, are realistic **placeholders**. Replace them in `js/i18n.js` (`cases`) with real projects and approved quotes.
4. **Photography:** replace the files in `assets/img/` with real daylight photos, keeping the file names:
   - `{cafe|kids|clinic}-before.jpg` and `-after.jpg`: wide shots, same angle, 16:10
   - `{cafe|kids|clinic}-detail-1..3.jpg`: square close-ups
   - `office-after.jpg` (workplaces sector), `studio.jpg` (About)
5. **Reveal video:** set `heroVideo` in `js/config.js` to an MP4. Without one, the poster frame is shown.
6. **Talks and press:** fill in `about.pressItems` in `js/i18n.js`.

## Placeholder images

The images in `assets/img/` are procedurally painted interior renders in warm plaster and terracotta tones, so the layout looks real before photos exist. To regenerate them (needs Node and Playwright with Chromium):

```bash
node tools/render-placeholders.cjs
```

## Copy rules (for anyone editing text)

- Speak like an artist who understands business. Short sentences, simple words.
- The client's brand comes first, the wall second.
- No exclamation marks or hype words ("amazing", "stunning", "cute", "pretty wall").
- Never use "decoration", "drawing", "doodle", "wallpaper", "cheap", "offer" or "discount".
- Never show public prices per square metre. Every project gets a fixed quote after the first meeting.
