/*
 * Muralize single-page app.
 * Hash routing (works from any static host or straight from the file system),
 * dictionary-driven rendering, and RTL/LTR switching.
 */
(function () {
  'use strict';

  const CONFIG = window.MURALIZE_CONFIG || {};
  const DICT = window.I18N;
  const STORAGE_KEY = 'muralize-lang';
  const IMG = 'assets/img/';

  // Images are language-independent; copy lives in the dictionary.
  const CASE_IMAGES = { sila: 'cafe', bustan: 'kids', nada: 'clinic' };

  const ROUTES = {
    '': 'home',
    'work': 'work',
    'how-it-works': 'process',
    'who-it-is-for': 'sectors',
    'about': 'about',
    'start': 'start',
  };

  const state = {
    lang: initialLang(),
    route: 'home',
    sub: null,
    query: new URLSearchParams(),
    formDraft: null,
  };

  /* ---------- i18n helpers ---------- */
  function initialLang() {
    const qp = new URLSearchParams(location.search).get('lang');
    if (qp === 'ar' || qp === 'en') return qp;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch (e) { /* storage unavailable */ }
    return (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en';
  }
  function get(path, lang = state.lang) {
    return path.split('.').reduce((o, k) => (o == null ? o : o[k]), DICT[lang]);
  }
  function t(path, vars) {
    let s = get(path);
    if (s == null) s = get(path, 'en');
    if (s == null) return path;
    if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
    return s;
  }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const tx = (p, v) => esc(t(p, v));

  /* ---------- Shared fragments ---------- */
  const arrow = '<span class="arrow" aria-hidden="true">→</span>';
  const sig = (cls = '') => `<svg class="${cls}" viewBox="0 0 120 40" aria-hidden="true" focusable="false"><use href="#signature"/></svg>`;
  const waIcon = '<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';

  function waLink(message) {
    const num = String(CONFIG.whatsappNumber || '').replace(/\D/g, '');
    return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
  }
  function startHref(sector) { return sector ? `#/start?sector=${encodeURIComponent(sector)}` : '#/start'; }

  function img(name, alt, opts = {}) {
    const { eager = false, sizes = '' } = opts;
    return `<img src="${IMG}${name}.jpg" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1600" height="1000"${sizes}>`;
  }

  function pageHead(eyebrow, title, lead) {
    return `
      <section class="container page-intro">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h1 class="display" data-focus>${esc(title)}</h1>
        ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
      </section>`;
  }

  function promiseBanner() {
    return `
      <section class="promise" aria-labelledby="promise-label">
        <div class="container">
          <p class="eyebrow" id="promise-label">${tx('common.promiseLabel')}</p>
          <blockquote><p>${tx('common.promise')}</p></blockquote>
          <div class="signoff">${sig()}<span>Jood Hamed · ${tx('meta.siteName')}</span></div>
        </div>
      </section>`;
  }

  function ctaBand() {
    return `
      <section class="container cta-band">
        <div class="inner">
          <div>
            <h2 class="h2">${tx('home.ctaTitle')}</h2>
            <p class="muted" style="margin-top:16px">${tx('home.ctaText')}</p>
          </div>
          <div class="actions btn-row">
            <a class="btn btn-primary" href="#/start">${tx('common.startProject')} ${arrow}</a>
            <a class="btn btn-quiet" href="${waLink(t('start.waMessage'))}" target="_blank" rel="noopener">${waIcon}${tx('common.whatsapp')}</a>
          </div>
        </div>
      </section>`;
  }

  /* ---------- Pages ---------- */
  const pages = {
    home() {
      const cases = t('cases');
      const pillars = t('home.pillars');
      const video = CONFIG.heroVideo
        ? `<video src="${esc(CONFIG.heroVideo)}" poster="${IMG}cafe-after.jpg" muted playsinline loop autoplay preload="metadata"></video>`
        : `<video poster="${IMG}cafe-after.jpg" muted playsinline preload="none" aria-label="${tx('a11y.playVideo')}"></video>`;
      return `
        <section class="container hero">
          <div class="hero-grid">
            <div>
              <p class="eyebrow">${tx('home.eyebrow')}</p>
              <h1 class="display" data-focus>${tx('common.tagline')}</h1>
              <p class="lead">${tx('common.pitch')}</p>
              <div class="btn-row">
                <a class="btn btn-primary" href="#/start">${tx('common.startProject')} ${arrow}</a>
                <a class="btn btn-secondary" href="#/work">${tx('common.seeWork')}</a>
              </div>
              <div class="hero-secondary">
                <span class="muted">${tx('common.secondary')}</span>
                <span class="caption-stone">${tx('common.city')}</span>
              </div>
            </div>
            <figure class="video-frame">
              <div class="frame">${video}</div>
              <span class="video-badge" aria-hidden="true"><span class="play"></span>${tx('home.videoLabel')} · 0:30</span>
              <figcaption>${tx('home.videoCaption')}</figcaption>
            </figure>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="pillars-title">
          <div class="container">
            <div class="section-head">
              <p class="eyebrow">${tx('home.pillarsEyebrow')}</p>
              <h2 class="h2" id="pillars-title">${tx('home.pillarsTitle')}</h2>
            </div>
            <ol class="pillars">
              ${pillars.map((p, i) => `
                <li class="pillar">
                  <span class="pillar-num">0${i + 1}</span>
                  <h3>${esc(p.title)}</h3>
                  <p>${esc(p.text)}</p>
                  <span class="proof">${esc(p.proof)}</span>
                </li>`).join('')}
            </ol>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="work-title">
          <div class="container">
            <div class="section-head">
              <p class="eyebrow">${tx('home.workEyebrow')}</p>
              <h2 class="h2" id="work-title">${tx('home.workTitle')}</h2>
            </div>
            <div class="card-grid">
              ${cases.map(c => `
                <a class="work-card" href="#/work/${c.id}">
                  <div class="frame">${img(CASE_IMAGES[c.id] + '-after', `${c.name}, ${c.location}`)}</div>
                  <span class="meta">${esc(c.sector)} · ${esc(c.location)}</span>
                  <h3>${esc(c.name)}</h3>
                  <p>${esc(c.summary)}</p>
                  <span class="text-link">${tx('common.readCase')} ${arrow}</span>
                </a>`).join('')}
            </div>
          </div>
        </section>

        ${promiseBanner()}
        ${ctaBand()}
      `;
    },

    work() {
      const cases = t('cases');
      return `
        ${pageHead(t('work.eyebrow'), t('work.title'), t('work.intro'))}
        <nav class="container" aria-label="${tx('work.index')}" style="padding-bottom:clamp(40px,6vw,72px)">
          <ol class="case-index">
            ${cases.map((c, i) => `
              <li><a href="#/work/${c.id}">
                <span class="num">0${i + 1}</span>
                <span class="name">${esc(c.name)}</span>
                <span class="where">${esc(c.sector)} · ${esc(c.location)}</span>
              </a></li>`).join('')}
          </ol>
        </nav>
        ${cases.map((c, i) => caseStudy(c, i, cases)).join('')}
        ${ctaBand()}
      `;
    },

    process() {
      const steps = t('process.steps');
      const tiers = t('process.tiers');
      const faq = t('process.faq');
      return `
        ${pageHead(t('process.eyebrow'), t('process.title'), t('process.intro'))}
        <section class="container section" style="padding-top:clamp(24px,4vw,48px)" aria-labelledby="steps-title">
          <h2 class="visually-hidden" id="steps-title">${tx('process.stepsTitle')}</h2>
          <ol class="timeline">
            ${steps.map((s, i) => `
              <li class="timeline-step">
                <span class="timeline-num" aria-hidden="true">${i + 1}</span>
                <div class="timeline-body">
                  <h3><span class="visually-hidden">${i + 1}. </span>${esc(s.title)}</h3>
                  <span class="time-tag">${esc(s.time)}</span>
                  <p>${esc(s.text)}</p>
                  <ul class="check-list">${s.items.map(it => `<li>${esc(it)}</li>`).join('')}</ul>
                </div>
              </li>`).join('')}
          </ol>
        </section>

        <section class="section hairline" aria-labelledby="tiers-title">
          <div class="container">
            <div class="section-head">
              <p class="eyebrow">${tx('process.tiersEyebrow')}</p>
              <h2 class="h2" id="tiers-title">${tx('process.tiersTitle')}</h2>
            </div>
            <div class="tiers">
              ${tiers.map(tier => `
                <article class="tier">
                  <h3>${esc(tier.name)}</h3>
                  <p class="muted">${esc(tier.text)}</p>
                  <dl>
                    <div><dt>${tx('process.bestFor')}</dt><dd>${esc(tier.bestFor)}</dd></div>
                    <div><dt>${tx('process.typical')}</dt><dd>${esc(tier.time)}</dd></div>
                  </dl>
                </article>`).join('')}
            </div>
            <div class="tier-note">
              <p>${tx('process.tiersNote')}</p>
              <div>
                <p class="caption" style="color:var(--stone);margin-bottom:10px">${tx('process.includes')}</p>
                <ul class="includes">${t('process.includesList').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
              </div>
            </div>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="faq-title">
          <div class="container faq-grid">
            <div class="section-head"><h2 class="h2" id="faq-title">${tx('process.faqTitle')}</h2></div>
            <div class="faq">
              ${faq.map(f => `
                <details>
                  <summary>${esc(f.q)}</summary>
                  <div class="answer"><p>${esc(f.a)}</p></div>
                </details>`).join('')}
            </div>
          </div>
        </section>
        ${promiseBanner()}
        ${ctaBand()}
      `;
    },

    sectors() {
      const items = t('sectors.items');
      const cases = t('cases');
      const active = Math.max(0, items.findIndex(s => s.id === state.sub));
      const other = state.lang === 'en' ? 'ar' : 'en';
      const otherItems = get('sectors.items', other);
      const formSector = { cafes: 'cafe', schools: 'school', clinics: 'clinic', workplaces: 'workplace' };
      return `
        ${pageHead(t('sectors.eyebrow'), t('sectors.title'), t('sectors.intro'))}
        <section class="container" style="padding-bottom:var(--section)">
          <div class="tablist" role="tablist" aria-label="${tx('sectors.eyebrow')}">
            ${items.map((s, i) => `
              <button class="tab" role="tab" type="button" id="tab-${s.id}" aria-controls="panel-${s.id}"
                aria-selected="${i === active}" tabindex="${i === active ? 0 : -1}" data-sector="${s.id}">${esc(s.tab)}</button>`).join('')}
          </div>
          ${items.map((s, i) => {
            const c = s.caseId ? cases.find(x => x.id === s.caseId) : null;
            return `
            <div class="tabpanel" role="tabpanel" id="panel-${s.id}" aria-labelledby="tab-${s.id}" ${i === active ? '' : 'hidden'} tabindex="0">
              <div class="sector-text">
                <blockquote style="margin:0">
                  <p class="sector-quote">${esc(s.headline)}</p>
                  <p class="sector-quote-alt" lang="${other}" dir="${other === 'ar' ? 'rtl' : 'ltr'}">${esc(otherItems[i].headline)}</p>
                </blockquote>
                <p class="muted" style="font-size:var(--step-1)">${esc(s.text)}</p>
                <div>
                  <h3>${tx('sectors.focus')}</h3>
                  <ul class="check-list" style="margin-top:14px">${s.focus.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
                </div>
                <div class="btn-row">
                  <a class="btn btn-primary" href="${startHref(formSector[s.id])}">${tx('sectors.startWith')} ${arrow}</a>
                  ${c ? `<a class="btn btn-quiet" href="#/work/${c.id}">${tx('sectors.related')}: ${esc(c.name)}</a>` : ''}
                </div>
              </div>
              <figure>
                <div class="frame">${img(s.image + '-after', `${s.tab}`)}</div>
                ${c ? `<figcaption>${esc(c.name)}, ${esc(c.location)}</figcaption>` : ''}
              </figure>
            </div>`;
          }).join('')}
        </section>
        ${promiseBanner()}
        ${ctaBand()}
      `;
    },

    about() {
      const gap = t('about.gap');
      return `
        <section class="container page-intro">
          <div class="about-hero">
            <div>
              <p class="eyebrow">${tx('about.eyebrow')}</p>
              <h1 class="display" data-focus>${tx('about.title')}</h1>
              <p class="lead" style="margin-top:24px">${tx('about.lead')}</p>
              <div style="margin-top:28px;width:150px;color:var(--signature)">${sig()}</div>
            </div>
            <figure>
              <div class="frame">${img('studio', t('about.imageCaption'), { eager: true })}</div>
              <figcaption>${tx('about.imageCaption')}</figcaption>
            </figure>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="gap-title">
          <div class="container">
            <div class="section-head">
              <h2 class="h2" id="gap-title">${tx('about.gapTitle')}</h2>
              <p class="lead" style="max-width:62ch">${tx('about.gapText')}</p>
            </div>
            <ol class="gap-diagram">
              ${gap.map((g, i) => `<li class="${i === 1 ? 'is-us' : ''}"><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p></li>`).join('')}
            </ol>
          </div>
        </section>

        <section class="section hairline philosophy" aria-labelledby="phil-title">
          <div class="container">
            <p class="eyebrow">${tx('about.philosophyLabel')}</p>
            <h2 class="quote" id="phil-title">${tx('about.philosophy')}</h2>
            <p>${tx('about.philosophyText')}</p>
            ${sig()}
          </div>
        </section>

        <section class="section hairline">
          <div class="container two-col">
            <div>
              <h2 class="h3" style="margin-bottom:20px">${tx('about.howTitle')}</h2>
              <ol class="numbered">${t('about.how').map(x => `<li>${esc(x)}</li>`).join('')}</ol>
            </div>
            <div id="press">
              <h2 class="h3" style="margin-bottom:12px">${tx('about.pressTitle')}</h2>
              <p class="muted">${tx('about.pressText')}</p>
              <ul class="press-list">${t('about.pressItems').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
              <p>${tx('about.pressCta')} <a class="ltr-inline" href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a></p>
            </div>
          </div>
        </section>
        ${ctaBand()}
      `;
    },

    start() {
      const f = (k) => tx('start.fields.' + k);
      const req = `<span class="tag">${tx('start.required')}</span>`;
      const opt = `<span class="tag">${tx('start.optional')}</span>`;
      const err = (id, key = 'required') => `<span class="error" id="${id}-error">${tx('start.errors.' + key)}</span>`;
      const today = new Date().toISOString().slice(0, 10);
      return `
        ${pageHead(t('start.eyebrow'), t('start.title'), t('start.intro'))}
        <section class="container" style="padding-bottom:var(--section)">
          <div class="start-grid">
            <div id="form-area">
              <form class="form" id="project-form" novalidate>
                <div class="form-alert" id="form-alert" role="alert" hidden></div>
                <div class="form-row cols-2">
                  <div class="field" data-field="name">
                    <label for="f-name">${f('name')} ${req}</label>
                    <input class="input" id="f-name" name="name" autocomplete="name" required aria-describedby="name-error">
                    ${err('name')}
                  </div>
                  <div class="field" data-field="business">
                    <label for="f-business">${f('business')} ${req}</label>
                    <input class="input" id="f-business" name="business" autocomplete="organization" required aria-describedby="business-error">
                    ${err('business')}
                  </div>
                </div>
                <div class="form-row cols-2">
                  <div class="field" data-field="phone">
                    <label for="f-phone">${f('phone')} ${req}</label>
                    <input class="input" id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="+962 7X XXX XXXX" required aria-describedby="phone-error">
                    ${err('phone', 'phone')}
                  </div>
                  <div class="field" data-field="email">
                    <label for="f-email">${f('email')} ${opt}</label>
                    <input class="input" id="f-email" name="email" type="email" autocomplete="email" dir="ltr" aria-describedby="email-error">
                    ${err('email', 'email')}
                  </div>
                </div>

                <div class="field" data-field="sector">
                  <fieldset class="choice-group" aria-describedby="sector-error">
                    <legend>${f('sector')} ${req}</legend>
                    <div class="choices">${t('start.sectors').map(o => `<label class="choice"><input type="radio" name="sector" value="${o.value}" required><span>${esc(o.label)}</span></label>`).join('')}</div>
                  </fieldset>
                  ${err('sector')}
                </div>

                <div class="form-row cols-2">
                  <div class="field" data-field="location">
                    <label for="f-location">${f('location')} ${req}</label>
                    <input class="input" id="f-location" name="location" autocomplete="address-level2" required aria-describedby="location-hint location-error">
                    <span class="hint" id="location-hint">${f('locationHint')}</span>
                    ${err('location')}
                  </div>
                  <div class="field" data-field="size">
                    <label for="f-size">${f('size')} ${req}</label>
                    <select class="select" id="f-size" name="size" required aria-describedby="size-error">
                      <option value="">${tx('start.choose')}</option>
                      ${t('start.sizes').map(o => `<option value="${o.value}">${esc(o.label)}</option>`).join('')}
                    </select>
                    ${err('size')}
                  </div>
                </div>

                <div class="form-row cols-2">
                  <div class="field" data-field="photo">
                    <span class="label" id="photo-label">${f('photo')} ${opt}</span>
                    <label class="upload" for="f-photo">
                      <img class="upload-preview" id="photo-preview" alt="" hidden>
                      <span class="btn btn-quiet btn-small" aria-hidden="true">${f('photoButton')}</span>
                      <span class="file-name" id="photo-name">${f('photoNone')}</span>
                      <input id="f-photo" name="photo" type="file" accept="image/*" aria-labelledby="photo-label" aria-describedby="photo-hint photo-error">
                    </label>
                    <span class="hint" id="photo-hint">${f('photoHint')}</span>
                    ${err('photo', 'photo')}
                  </div>
                  <div class="field" data-field="date">
                    <label for="f-date">${f('date')} ${opt}</label>
                    <input class="input" id="f-date" name="date" type="date" min="${today}" aria-describedby="date-hint">
                    <span class="hint" id="date-hint">${f('dateHint')}</span>
                  </div>
                </div>

                <div class="field" data-field="message">
                  <label for="f-message">${f('message')} ${opt}</label>
                  <textarea class="textarea" id="f-message" name="message" placeholder="${f('messagePlaceholder')}"></textarea>
                </div>

                <div class="btn-row">
                  <button class="btn btn-primary" type="submit" id="submit-btn">${tx('start.submit')} ${arrow}</button>
                </div>
              </form>
            </div>

            <aside class="start-aside">
              <div class="aside-card dark">
                <p class="eyebrow" style="margin:0">${tx('common.promiseLabel')}</p>
                <blockquote><p>${tx('common.promise')}</p></blockquote>
                ${sig('sig')}
              </div>
              <div class="aside-card">
                <h2 class="h3" style="font-size:var(--step-1);font-weight:500">${tx('start.asideTitle')}</h2>
                <ol class="aside-steps">${t('start.asideSteps').map(s => `<li>${esc(s)}</li>`).join('')}</ol>
              </div>
              <div class="aside-card">
                <p class="muted">${tx('start.prefer')}</p>
                <a class="btn btn-secondary btn-block" href="${waLink(t('start.waMessage'))}" target="_blank" rel="noopener">${waIcon}${tx('common.whatsapp')}</a>
              </div>
            </aside>
          </div>
        </section>
      `;
    },

    notFound() {
      return `
        <section class="container section">
          <h1 class="display" data-focus>${tx('notFound.title')}</h1>
          <p class="lead" style="margin-block:20px 32px">${tx('notFound.text')}</p>
          <a class="btn btn-primary" href="#/">${tx('notFound.back')}</a>
        </section>`;
    },
  };

  function caseStudy(c, i, cases) {
    const key = CASE_IMAGES[c.id];
    const next = cases[(i + 1) % cases.length];
    return `
      <article class="case" id="case-${c.id}" aria-labelledby="case-${c.id}-title">
        <div class="container">
          <header class="case-head">
            <div>
              <p class="eyebrow">0${i + 1} · ${esc(c.sector)}</p>
              <h2 id="case-${c.id}-title">${esc(c.name)}</h2>
            </div>
            <dl class="facts">
              <div><dt>${tx('work.sector')}</dt><dd>${esc(c.sector)}</dd></div>
              <div><dt>${tx('work.location')}</dt><dd>${esc(c.location)}</dd></div>
              <div><dt>${tx('work.scope')}</dt><dd>${esc(c.scope)}</dd></div>
              <div><dt>${tx('work.timeline')}</dt><dd>${esc(c.timeline)}</dd></div>
            </dl>
          </header>

          <section class="case-block">
            <h3><span class="step">01</span>${tx('work.storyTitle')}</h3>
            <div class="story-text">${c.story.map(p => `<p>${esc(p)}</p>`).join('')}</div>
          </section>

          <section class="case-block">
            <h3><span class="step">02</span>${tx('work.mapTitle')}</h3>
            <div class="meaning-map">
              <div class="meaning-map-head">
                <strong>${tx('work.mapTitle')} · ${esc(c.name)}</strong>
                ${sig()}
              </div>
              <ul class="meaning-list">
                ${c.map.map(m => `
                  <li>
                    <span class="swatch" style="background:${m.color}" aria-hidden="true"></span>
                    <span class="symbol">${esc(m.symbol)}</span>
                    <span class="meaning">${esc(m.meaning)}</span>
                  </li>`).join('')}
              </ul>
            </div>
          </section>

          <section class="case-block">
            <h3><span class="step">03</span>${tx('work.photosTitle')}</h3>
            <div class="ba-pair">
              <div class="frame">
                <div class="compare" dir="ltr">
                  <div class="compare-wrap" style="--pos:50%">
                    ${img(key + '-after', `${t('common.after')}: ${c.name}`)}
                    <div class="compare-before">${img(key + '-before', `${t('common.before')}: ${c.name}`)}</div>
                    <span class="compare-label before" lang="${state.lang}">${tx('common.before')}</span>
                    <span class="compare-label after" lang="${state.lang}">${tx('common.after')}</span>
                    <input class="compare-range" type="range" min="0" max="100" value="50" aria-label="${tx('a11y.compare')}">
                    <span class="compare-handle" aria-hidden="true"></span>
                  </div>
                </div>
              </div>
              <div class="ba-note"><span class="caption">${tx('work.photosNote')}</span></div>
              <h4 class="visually-hidden">${tx('work.detailsTitle')}</h4>
              <div class="details-grid">
                ${c.details.map((d, k) => `
                  <figure>
                    <div class="frame square">${img(`${key}-detail-${k + 1}`, d)}</div>
                    <figcaption>${esc(d)}</figcaption>
                  </figure>`).join('')}
              </div>
            </div>
          </section>

          <section class="case-block">
            <h3><span class="step">04</span>${tx('work.quoteTitle')}</h3>
            <div>
              <blockquote class="testimonial">
                <p>${esc(c.quote)}</p>
                <footer>${esc(c.author)}, ${esc(c.name)}</footer>
              </blockquote>
              <p style="margin-top:48px"><a class="text-link" href="#/work/${next.id}">${tx('common.next')}: ${esc(next.name)} ${arrow}</a></p>
            </div>
          </section>
        </div>
      </article>`;
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const year = new Date().getFullYear();
    const links = [['#/', 'nav.home'], ['#/work', 'nav.work'], ['#/how-it-works', 'nav.process'], ['#/who-it-is-for', 'nav.sectors'], ['#/about', 'nav.about'], ['#/start', 'nav.start']];
    document.getElementById('site-footer').innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="logo" href="#/" aria-label="${tx('a11y.home')}"><span class="logo-word">${tx('meta.siteName')}</span>${sig('logo-signature')}</a>
            <p class="tag">${tx('common.secondary')}</p>
            <p class="small">${tx('footer.about')}</p>
          </div>
          <div>
            <h2>${tx('footer.pages')}</h2>
            <ul class="footer-links">${links.map(([h, k]) => `<li><a href="${h}">${tx(k)}</a></li>`).join('')}</ul>
          </div>
          <div>
            <h2>${tx('footer.contact')}</h2>
            <ul class="footer-links">
              <li><a href="${waLink(t('start.waMessage'))}" target="_blank" rel="noopener">${tx('common.whatsapp')}</a></li>
              <li><a class="ltr-inline" href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a></li>
              <li><a class="ltr-inline" href="https://instagram.com/${esc(CONFIG.instagram)}" target="_blank" rel="noopener">@${esc(CONFIG.instagram)}</a></li>
              <li class="muted" style="color:var(--stone)">${tx('common.city')}</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} ${tx('meta.siteName')}. ${tx('footer.rights')}</span>
          <span>${tx('common.tagline')}</span>
        </div>
      </div>`;
  }

  /* ---------- Static chrome (header) ---------- */
  function applyChrome() {
    const html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    const langSpan = document.querySelector('#lang-toggle span');
    langSpan.setAttribute('lang', state.lang === 'en' ? 'ar' : 'en');
    document.querySelector('meta[name="description"]').setAttribute('content', t('meta.description'));
    document.querySelector('meta[property="og:description"]').setAttribute('content', `${t('common.tagline')} ${t('common.secondary')}`);
    renderFooter();
  }

  function updateNav() {
    document.querySelectorAll('[data-route]').forEach(a => {
      if (a.dataset.route === state.route) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  /* ---------- Router ---------- */
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    const route = ROUTES[parts[0] || ''];
    return { route: route || 'notFound', sub: parts[1] || null, query: new URLSearchParams(qs || '') };
  }

  function render(opts = {}) {
    const { keepScroll = false } = opts;
    const main = document.getElementById('main');
    const prevScroll = window.scrollY;
    main.innerHTML = `<div class="page-enter">${pages[state.route]()}</div>`;
    const title = t('meta.titles.' + state.route);
    document.title = title;
    document.querySelector('meta[property="og:title"]').setAttribute('content', title);
    updateNav();
    enhance();

    if (keepScroll) {
      window.scrollTo(0, prevScroll);
    } else if (state.route === 'work' && state.sub) {
      const target = document.getElementById('case-' + state.sub);
      if (target) requestAnimationFrame(() => { target.scrollIntoView(); target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); });
    } else {
      window.scrollTo(0, 0);
      const h = main.querySelector('[data-focus]');
      if (h && opts.focus) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
  }

  function onRoute() {
    const prevRoute = state.route;
    const parsed = parseHash();
    // Sector tab changes on the same page should not jump the scroll position.
    const sameSectors = prevRoute === 'sectors' && parsed.route === 'sectors' && document.querySelector('.tablist');
    Object.assign(state, parsed);
    closeMenu();
    if (sameSectors) { selectTab(state.sub, false); return; }
    render({ focus: true });
  }

  /* ---------- Language ---------- */
  function setLang(lang) {
    if (lang === state.lang) return;
    saveDraft();
    state.lang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
    applyChrome();
    render({ keepScroll: true });
  }

  /* ---------- Page enhancements ---------- */
  function enhance() {
    // before/after compare sliders
    document.querySelectorAll('.compare-wrap').forEach(wrap => {
      const range = wrap.querySelector('.compare-range');
      const update = () => wrap.style.setProperty('--pos', range.value + '%');
      range.addEventListener('input', update);
      update();
    });

    // sector tabs
    const tablist = document.querySelector('.tablist');
    if (tablist) {
      const tabs = [...tablist.querySelectorAll('[role="tab"]')];
      tabs.forEach(tab => tab.addEventListener('click', () => {
        history.replaceState(null, '', '#/who-it-is-for/' + tab.dataset.sector);
        state.sub = tab.dataset.sector;
        selectTab(tab.dataset.sector, true);
      }));
      tablist.addEventListener('keydown', e => {
        const i = tabs.indexOf(document.activeElement);
        if (i < 0) return;
        const rtl = state.lang === 'ar';
        let n = null;
        if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) n = (i + 1) % tabs.length;
        if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); tabs[n].click(); }
      });
    }

    const form = document.getElementById('project-form');
    if (form) setupForm(form);
  }

  function selectTab(id, focus) {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    if (!tabs.length) return;
    const target = tabs.find(x => x.dataset.sector === id) || tabs[0];
    tabs.forEach(tab => {
      const on = tab === target;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !on;
    });
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focus) target.focus();
  }

  /* ---------- Form ---------- */
  const MAX_PHOTO = 10 * 1024 * 1024;

  function saveDraft() {
    const form = document.getElementById('project-form');
    if (!form) return;
    const draft = {};
    new FormData(form).forEach((v, k) => { if (!(v instanceof File)) draft[k] = v; });
    state.formDraft = draft;
  }

  function setupForm(form) {
    // restore after language switch, or preselect a sector from ?sector=
    const draft = state.formDraft || {};
    const preset = state.query.get('sector');
    if (preset && !draft.sector) draft.sector = preset;
    Object.entries(draft).forEach(([k, v]) => {
      const els = form.elements[k];
      if (!els) return;
      if (els instanceof RadioNodeList) [...els].forEach(r => { r.checked = r.value === v; });
      else if (els.type !== 'file') els.value = v;
    });
    state.formDraft = null;

    const photo = form.elements.photo;
    const preview = document.getElementById('photo-preview');
    const nameEl = document.getElementById('photo-name');
    photo.addEventListener('change', () => {
      const file = photo.files[0];
      const field = photo.closest('.field');
      field.classList.remove('has-error');
      if (!file) { preview.hidden = true; nameEl.textContent = t('start.fields.photoNone'); return; }
      if (!file.type.startsWith('image/') || file.size > MAX_PHOTO) {
        field.classList.add('has-error'); photo.value = ''; preview.hidden = true; nameEl.textContent = t('start.fields.photoNone'); return;
      }
      nameEl.textContent = file.name;
      const url = URL.createObjectURL(file);
      preview.onload = () => URL.revokeObjectURL(url);
      preview.src = url; preview.hidden = false;
    });

    form.addEventListener('input', e => {
      const field = e.target.closest('.field');
      if (field && field.classList.contains('has-error') && validateField(form, field.dataset.field)) field.classList.remove('has-error');
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const alertBox = document.getElementById('form-alert');
      const names = ['name', 'business', 'phone', 'email', 'sector', 'location', 'size'];
      let firstBad = null;
      names.forEach(n => {
        const ok = validateField(form, n);
        const field = form.querySelector(`[data-field="${n}"]`);
        field.classList.toggle('has-error', !ok);
        const input = field.querySelector('input, select');
        if (input) input.setAttribute('aria-invalid', String(!ok));
        if (!ok && !firstBad) firstBad = field;
      });
      if (firstBad) {
        alertBox.textContent = t('start.errors.summary');
        alertBox.hidden = false;
        (firstBad.querySelector('input, select') || firstBad).focus();
        return;
      }
      alertBox.hidden = true;

      const btn = document.getElementById('submit-btn');
      btn.disabled = true; btn.textContent = t('start.sending');
      const data = new FormData(form);
      data.append('language', state.lang);
      try {
        if (CONFIG.formEndpoint) {
          const res = await fetch(CONFIG.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error('HTTP ' + res.status);
        }
        showSuccess(data);
      } catch (err) {
        alertBox.textContent = t('start.errors.send');
        alertBox.hidden = false;
        btn.disabled = false; btn.innerHTML = `${tx('start.submit')} ${arrow}`;
      }
    });
  }

  function validateField(form, name) {
    const el = form.elements[name];
    if (!el) return true;
    const val = (el.value || '').trim();
    switch (name) {
      case 'phone': return val.replace(/\D/g, '').length >= 7;
      case 'email': return !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      default: return val.length > 0;
    }
  }

  function showSuccess(data) {
    const name = String(data.get('name') || '').trim();
    const business = String(data.get('business') || '').trim();
    const sectorLabel = (t('start.sectors').find(s => s.value === data.get('sector')) || {}).label || '';
    const sizeLabel = (t('start.sizes').find(s => s.value === data.get('size')) || {}).label || '';
    const f = k => t('start.fields.' + k);
    const lines = [
      t('start.waSummary'),
      `${f('name')}: ${name}`,
      `${f('business')}: ${business}`,
      `${f('sector')}: ${sectorLabel}`,
      `${f('location')}: ${data.get('location')}`,
      `${f('size')}: ${sizeLabel}`,
      data.get('date') ? `${f('date')}: ${data.get('date')}` : '',
      data.get('message') ? `${f('message')}: ${data.get('message')}` : '',
    ].filter(Boolean).join('\n');

    const area = document.getElementById('form-area');
    area.innerHTML = `
      <div class="form-success" role="status" tabindex="-1">
        <h2>${tx('start.success.title', { name })}</h2>
        <p class="lead">${tx('start.success.text', { business })}</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="${waLink(lines)}" target="_blank" rel="noopener">${waIcon}${tx('start.success.whatsapp')}</a>
          <a class="btn btn-quiet" href="#/start" id="again">${tx('start.success.again')}</a>
        </div>
      </div>`;
    const box = area.firstElementChild;
    box.focus();
    box.querySelector('#again').addEventListener('click', e => { e.preventDefault(); render(); });
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  function closeMenu() {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.querySelector('.visually-hidden').textContent = t('a11y.menu');
    document.body.classList.remove('menu-open');
  }
  menuBtn.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('.visually-hidden').textContent = t(open ? 'a11y.closeMenu' : 'a11y.menu');
    document.body.classList.toggle('menu-open', open);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); } });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', closeMenu);

  // Skip link: focus main content without touching the hash router.
  document.querySelector('.skip-link').addEventListener('click', e => {
    e.preventDefault();
    const main = document.getElementById('main');
    main.focus(); main.scrollIntoView();
  });

  document.getElementById('lang-toggle').addEventListener('click', () => setLang(state.lang === 'en' ? 'ar' : 'en'));
  window.addEventListener('hashchange', onRoute);

  /* ---------- Boot ---------- */
  Object.assign(state, parseHash());
  applyChrome();
  render();
})();
