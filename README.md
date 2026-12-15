# Muralize

A bilingual (English / Arabic) website for **Muralize**, a brand story mural studio in Amman.

> Every wall starts with your story. · كل جدارية بتبدأ بقصتك.

It's a static single-page site in plain HTML, CSS and JavaScript. There's no build step and no dependencies.

## Run it

Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works, but extract the whole folder first. It deploys as-is to GitHub Pages, Netlify, Vercel or any static host.

## Structure

```
index.html            Shell: header (logo, nav, language + theme toggles), <main>, footer, floating WhatsApp button
css/styles.css        Design system. Light and dark themes from the four brand colours only. Mobile-first, RTL-ready
js/i18n.js            Every visible string, in matching `en` and `ar` trees
js/config.js          ← THE SETTINGS FILE: lead email, WhatsApp number, Instagram, form service
js/app.js             Hash router, page renderers, language/theme switching, two-part project form
js/motion.js          Scroll reveals, paint wipes, tape lines, page and step transitions (no library)
assets/img/           Logos, process photo placeholders, picture-card placeholders
assets/favicon.svg    Text-based favicon
tools/                Script that regenerates the placeholder images
```

### Pages (hash routes)

| Route | Page |
| --- | --- |
| `#/` | Home: tagline, promise, process photos, the 5 steps, 4 sector cards |
| `#/how-it-works` | The 5 steps, what we'll ask you, sample meaning map, what's included, promise and guarantee, safety note, FAQ |
| `#/who-it-is-for` | Overview of the four sectors |
| `#/who-it-is-for/cafes` · `/schools` · `/healthcare` · `/workplaces` | One page per sector, with its own headline and CTA |
| `#/about` | About the studio: purpose, what we do, values, personality |
| `#/start` (`?sector=cafe\|school\|clinic\|workplace`) | Project form: part 1, then the optional questionnaire |

There's no sitemap file. Routes are hash-based, so search engines index the single `index.html`.

### Language and theme

- **EN / عربي** switches every string and flips `lang` and `dir` on `<html>`. Layout uses CSS logical properties, so it mirrors cleanly.
- **Dark / Light** switches the colour scheme. Light (the default) uses the dark logo. Dark uses the light logo. The footer always uses the light logo.
- Both choices are saved in `localStorage`. `?lang=ar` forces Arabic.

## The project form

**Part 1** (short, required fields) emails the lead as soon as it's sent. Then the visitor can continue to **Part 2**: a 7-step questionnaire with a progress bar, where every question can be skipped. It's sent as a second email with the same Lead ID, so the two can be matched.

- The safety note appears when the visitor says children or patients use the space.
- Colour codes and brand-guide upload appear when they say they have brand colours.
- "Bold street style" is hidden for nurseries, schools, clinics and hospitals.
- All uploads (wall photo, space photos, brand guide, inspiration images) are attached to the emails. Images and PDFs are accepted, up to 10 MB each.
- After Part 1, the WhatsApp buttons open with a pre-filled message naming the business and sector.

### Delivery

By default the form posts to [FormSubmit](https://formsubmit.co), which needs no account or API key. It emails everything to `leadEmail` in `js/config.js`.

1. Set `leadEmail` and publish the site.
2. Send one test enquiry. FormSubmit emails a one-time confirmation link to that address. Click it.
3. Send another test and check that the answers and attachments arrive.

To use another service (Formspree, Getform, Basin, your own API), set `formEndpoint`, and any key in `formExtraFields`. While `leadEmail` is still the placeholder, submissions are **not sent**. The form still walks through every screen, so you can try it.

## Motion

All motion is in `js/motion.js` and the "Motion" section at the end of `css/styles.css`. There's no animation library: it's CSS transitions plus IntersectionObserver. Only transform, opacity and clip-path are animated, and scrolling is never taken over.

- **Turn effects on or off.** Use `motion` in `js/config.js`:
  - `enabled: false` stops everything.
  - Or set `pageTransitions`, `paintReveal`, `parallax`, `marquee` or `headerAutoHide` to false.
- **Slower or faster.** Use `motion.speed` in `js/config.js`. `1.5` is slower, `0.7` is faster. Every duration is multiplied by it.
- **Fine-tune one effect.** Edit the `--m-*` variables at the top of `css/styles.css`: fade, rise distance, stagger, wipe, text, line, hover and marquee loop.
- **Reduced motion.** Visitors whose device asks for reduced motion get simple fades only.
- **No JavaScript.** If JavaScript doesn't run, nothing is hidden: every "before" state needs the `motion` class, and only the script adds it.

## Placeholders to replace before launch

| What | Where |
| --- | --- |
| Lead email | `js/config.js` → `leadEmail` |
| WhatsApp number | `js/config.js` → `whatsappNumber` |
| Instagram handle | `js/config.js` → `instagram` |
| Logos | `assets/img/muralize-logo.png` (dark, English), `muralize-logo-light.png` (light, English), `muralize-logo-ar.png` (dark, Arabic), `muralize-logo-ar-light.png` (light, Arabic). Transparent PNGs cut from the supplied artwork |
| Process photos (Home) | `assets/img/process/process-sketching.jpg`, `process-swatches.jpg`, `process-tools.jpg` (16:10) |
| Colour-mood cards | `assets/img/cards/mood-*.jpg` (7 files, 4:3) |
| "What goes on the wall" cards | `assets/img/cards/element-*.jpg` (7 files, 4:3) |
| Style cards | `assets/img/cards/style-*.jpg` (10 files, 4:3) |

Keep the file names when you swap images. To regenerate the labelled placeholders, run `node tools/render-placeholders.cjs` (needs Node and Playwright with Chromium).

## Writing rules (for anyone editing text)

- Short sentences. Simple words. The client's brand and story come before the art.
- The studio speaks as "we". No founder or personal story.
- No "amazing", "stunning", "unique", "high quality", "affordable" or "anything you want". No exclamation marks, no emoji.
- No prices anywhere. Say "Every project is quoted after a site visit."
- No discounts, launch offers or free design offers. Nothing negative about wallpaper or other artists.
- No made-up projects, mock-ups shown as real walls, or client quotes.
