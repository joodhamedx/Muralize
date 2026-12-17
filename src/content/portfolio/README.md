# Portfolio content

The portfolio lives in two files:

| File | What it holds |
| --- | --- |
| `types.ts` | The data structure every project follows (documented field by field). |
| `projects.ts` | The projects themselves. |

Photos and videos go in `public/portfolio/<slug>/` and are referenced as `/portfolio/<slug>/<file>`.

## What visitors see

* **Published projects** (`status: 'published'`) appear on `/en/work` and `/ar/work` and get their own page,
  for example `/en/work/olive-tree-cafe`. They are included in the sitemap.
* **Drafts** (`status: 'draft'`) never appear on the public site. While there are no published projects,
  the portfolio shows an honest “the first four walls are being painted” state.
* In development (`npm run dev`) or in a build made with `npm run build:drafts`, drafts are shown with a
  clear “Development preview” banner so you can check a project before publishing it. Draft pages are
  always marked `noindex`.

The four entries in `projects.ts` today are **structural placeholders** (`placeholder: true`). They only exist
to show where each part of a real project will appear. Do not publish them.

## Publishing a real project

1. **Create the folder** `public/portfolio/<slug>/`. The slug is the web address of the project: lowercase
   letters, numbers and hyphens, for example `olive-tree-cafe`.
2. **Prepare the photos.** Export JPEG or WebP, around 2400 px on the long side for full-width images and
   1600 px for gallery images, quality ~80. Name them clearly: `cover.jpg`, `before-01.jpg`,
   `process-01.jpg`, `after-01.jpg`, `preview-01.jpg` and so on. Note each image’s width and height.
3. **Edit `projects.ts`.** Copy one entry and fill it in, or replace a placeholder:

   ```ts
   {
     slug: 'olive-tree-cafe',
     status: 'draft',                  // switch to 'published' when ready
     sector: 'hospitality',            // hospitality | education | healthcare | workplace
     title:    { en: 'Olive Tree Café', ar: 'مقهى شجرة الزيتون' },
     summary:  { en: 'One or two sentences…', ar: 'جملة أو جملتان…' },
     business: { en: 'Olive Tree Café', ar: 'مقهى شجرة الزيتون' },
     location: { en: 'Jabal Al-Weibdeh, Amman', ar: 'جبل اللويبدة، عمّان' },
     year: 2027,
     story:   { en: ['Paragraph…', 'Paragraph…'], ar: ['فقرة…', 'فقرة…'] },
     vision:  { en: ['…'], ar: ['…'] },
     meaning: { en: ['…'], ar: ['…'] },
     cover: { src: '/portfolio/olive-tree-cafe/cover.jpg', width: 2400, height: 1500,
              alt: { en: 'The finished mural behind the café counter', ar: 'الجدارية المنجزة خلف كاونتر المقهى' } },
     preview: [ /* the approved design, same shape as cover */ ],
     before:  [ /* … */ ],
     process: [ /* … */ ],
     after:   [ /* … */ ],
     compare: { before: { /* photo */ }, after: { /* photo from the same position */ } },   // optional
     video: { mp4: '/portfolio/olive-tree-cafe/reveal.mp4', poster: '/portfolio/olive-tree-cafe/reveal.jpg',
              width: 1920, height: 1080, title: { en: 'The reveal', ar: 'لحظة الكشف' } },       // optional
     testimonial: { quote: { en: '…', ar: '…' }, name: { en: '…', ar: '…' }, role: { en: '…', ar: '…' } }, // optional
   },
   ```

   Every optional section is simply left out if you do not have it; the page adapts. Remove
   `placeholder: true` from any entry you turn into a real project.
4. **Check it** with `npm run dev` and open `/en/work/<slug>` and `/ar/work/<slug>`.
5. **Publish**: set `status: 'published'`, run `npm run build`, and deploy.

## Rules worth keeping

* Only publish real, completed MURALIZE work, with the client’s permission to show their space and name.
* Testimonials only with the client’s written permission, in their own words.
* Write the alt text for what is actually in the photo, in both languages.
* Concept illustrations used elsewhere on the site are labelled “Concept illustration, not a completed
  project”. Keep that distinction: never present an illustration as a finished mural.
