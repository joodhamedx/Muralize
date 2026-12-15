/*
 * Muralize single-page app.
 * Hash routing (works from any static host or straight from the file system),
 * dictionary-driven rendering, RTL/LTR switching, light/dark themes,
 * and the two-part project form.
 */
(function () {
  'use strict';

  const CONFIG = window.MURALIZE_CONFIG || {};
  const DICT = window.I18N;
  const LANG_KEY = 'muralize-lang';
  const THEME_KEY = 'muralize-theme';
  const SESSION_KEY = 'muralize-lead';
  const IMG = 'assets/img/';
  const MAX_FILE = 10 * 1024 * 1024;

  const ROUTES = { '': 'home', 'how-it-works': 'process', 'who-it-is-for': 'sectors', 'about': 'about', 'start': 'start' };
  const SECTOR_TO_FORM = { cafes: 'cafe', schools: 'school', healthcare: 'clinic', workplaces: 'workplace' };

  /* Part 2 questionnaire structure. Labels live in i18n under questionnaire.q.<name>. */
  const QUESTIONNAIRE = [
    { id: 'story', fields: [
      { name: 'why', type: 'textarea' },
      { name: 'feel', type: 'multi', options: ['welcome', 'calm', 'energy', 'joy', 'pride', 'belonging', 'curiosity', 'nostalgia', 'other'] },
      { name: 'feelOther', type: 'text', showIf: v => has(v.feel, 'other') },
      { name: 'words', type: 'text' },
      { name: 'never', type: 'text' },
      { name: 'mvv', type: 'textarea' },
      { name: 'symbol', type: 'textarea' },
      { name: 'audience', type: 'multi', options: ['customers', 'children', 'parents', 'patients', 'staff', 'visitors'] },
    ] },
    { id: 'wall', fields: [
      { name: 'placement', type: 'single', options: ['indoor', 'outdoor'] },
      { name: 'height', type: 'single', options: ['under-3-5', 'over-3-5', 'unsure'] },
      { name: 'surface', type: 'single', options: ['painted', 'brick', 'wood', 'glass', 'unsure'] },
      { name: 'open', type: 'single', options: ['yes', 'no'], wide: true },
      { name: 'vulnerable', type: 'single', options: ['yes', 'no'] },
      { name: 'safetyNote', type: 'note', showIf: v => v.vulnerable === 'yes' },
      { name: 'spacePhotos', type: 'files', multiple: true },
    ] },
    { id: 'colours', fields: [
      { name: 'hasColours', type: 'single', options: ['yes', 'no', 'not-yet'] },
      { name: 'codes', type: 'text', ltr: true, showIf: v => v.hasColours === 'yes' },
      { name: 'guide', type: 'files', multiple: false, showIf: v => v.hasColours === 'yes' },
      { name: 'mood', type: 'cards', prefix: 'mood', options: ['warm-earthy', 'calm-soft', 'bold-bright', 'dark-moody', 'fresh-natural', 'black-white', 'match-brand'] },
      { name: 'avoid', type: 'text' },
    ] },
    { id: 'elements', fields: [
      { name: 'elements', type: 'cards', prefix: 'element', options: ['logo', 'scene', 'pattern', 'words', 'abstract', 'landmark', 'not-sure'] },
    ] },
    { id: 'style', fields: [
      { name: 'styles', type: 'cards', prefix: 'style', options: ['illustration', 'realism', 'line-art', 'geometric', 'abstract', 'botanical', 'typography', 'vintage', 'street', 'not-sure'],
        // Bold street style is not offered for nurseries, schools, clinics or hospitals.
        hideOption: (opt, lead) => opt === 'street' && lead && (lead.sector === 'school' || lead.sector === 'clinic') },
      { name: 'dislike', type: 'text' },
    ] },
    { id: 'inspiration', fields: [
      { name: 'love', type: 'files', multiple: true },
      { name: 'dont', type: 'files', multiple: true },
      { name: 'link', type: 'url', ltr: true },
      { name: 'must', type: 'textarea' },
    ] },
    { id: 'practical', fields: [
      { name: 'occasion', type: 'single', options: ['opening', 'branch', 'rebrand', 'renovation', 'anniversary', 'change'] },
      { name: 'approver', type: 'single', options: ['me', 'partner', 'committee'] },
      { name: 'deadline', type: 'date' },
      { name: 'source', type: 'single', options: ['instagram', 'friend', 'designer', 'wall', 'google', 'other'] },
    ] },
  ];

  const state = {
    lang: document.documentElement.lang === 'ar' ? 'ar' : 'en',
    theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    route: 'home', sub: null, query: new URLSearchParams(),
    stage: 'form',          // form | thanks | notNow | questionnaire | final
    lead: null,             // part 1 answers kept for part 2 and WhatsApp
    qStep: 0,
    draft: null, qDraft: null,
  };
  restoreSession();

  /* ---------- Helpers ---------- */
  function has(v, x) { return Array.isArray(v) ? v.includes(x) : v === x; }
  function get(path, lang = state.lang) { return path.split('.').reduce((o, k) => (o == null ? o : o[k]), DICT[lang]); }
  function t(path, vars, lang) {
    let s = get(path, lang || state.lang);
    if (s == null) s = get(path, 'en');
    if (s == null) return path;
    if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
    return s;
  }
  function esc(str) { return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  const tx = (p, v) => esc(t(p, v));
  const arrow = '<span class="arrow" aria-hidden="true">→</span>';
  const waIcon = '<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';

  function sectorLabel(value, lang) { return ((get('start.sectors', lang || state.lang) || []).find(s => s.value === value) || {}).label || ''; }
  function waMessage() {
    if (state.lead && state.lead.business) return t('whatsappMsg.lead', { business: state.lead.business, sector: sectorLabel(state.lead.sector) });
    return t('whatsappMsg.general');
  }
  function waLink(message) {
    const num = String(CONFIG.whatsappNumber || '').replace(/\D/g, '');
    return `https://wa.me/${num}?text=${encodeURIComponent(message || waMessage())}`;
  }
  function waButton(cls = 'btn btn-quiet') { return `<a class="${cls}" href="${waLink()}" target="_blank" rel="noopener">${waIcon}${tx('common.whatsapp')}</a>`; }
  function startHref(sector) { return sector ? `#/start?sector=${encodeURIComponent(sector)}` : '#/start'; }
  function logoSrc(variant) {
    // variant 'onLight' = dark ink logo, 'onDark' = light stone logo
    const ar = state.lang === 'ar' ? '-ar' : '';
    return `${IMG}muralize-logo${ar}${variant === 'onDark' ? '-light' : ''}.png`;
  }

  function pageHead(eyebrow, title, lead) {
    return `
      <section class="container page-intro">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h1 class="display" data-focus>${esc(title)}</h1>
        ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
      </section>`;
  }
  // Slow tagline marquee (decorative; the same lines are read elsewhere on the page).
  function marquee() {
    const line = (lang, key) => `<span lang="${lang}">${esc(get(key, lang).replace(/[.。]$/, ''))}</span>`;
    const seq = [line('en', 'common.tagline'), line('ar', 'common.tagline'), line('en', 'common.secondary'), line('ar', 'common.secondary')]
      .map(x => `${x}<span class="marquee-dot">·</span>`).join('');
    return `<div class="marquee" aria-hidden="true"><div class="marquee-track" dir="ltr"><div class="marquee-group">${seq}</div><div class="marquee-group">${seq}</div></div></div>`;
  }

  function promiseBand(extra = '') {
    return `
      <section class="band" aria-labelledby="promise-label">
        <div class="container">
          <p class="eyebrow" id="promise-label">${tx('common.promiseLabel')}</p>
          <blockquote><p>${tx('common.promise')}</p></blockquote>
          ${extra}
          <p class="band-note">${tx('common.quoteNote')}</p>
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
            ${waButton()}
          </div>
        </div>
      </section>`;
  }
  function sectorCards() {
    return `<div class="sector-grid four">
      ${t('sectors.items').map((s, i) => `
        <a class="sector-card" href="#/who-it-is-for/${s.id}">
          <span class="num">0${i + 1}</span>
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.card)}</p>
          <span class="text-link">${tx('common.learnMore')} ${arrow}</span>
        </a>`).join('')}
    </div>`;
  }
  function safetyBox() {
    return `<div class="safety"><strong>${tx('process.safetyTitle')}</strong><p>${tx('process.safety')}</p></div>`;
  }

  /* ---------- Pages ---------- */
  const pages = {
    home() {
      const photos = ['process-sketching', 'process-swatches', 'process-tools'];
      return `
        <section class="container hero">
          <div class="hero-grid">
            <div>
              <p class="eyebrow">${tx('home.eyebrow')}</p>
              <h1 class="display" data-focus>${tx('common.tagline')}</h1>
              <p class="lead">${tx('common.oneLine')}</p>
              <div class="btn-row">
                <a class="btn btn-primary" href="#/start">${tx('common.startProject')} ${arrow}</a>
                <a class="btn btn-secondary" href="#/how-it-works">${tx('common.howItWorks')}</a>
              </div>
              <div class="hero-meta"><span>${tx('common.secondary')}</span><span>${tx('common.city')}</span></div>
            </div>
            <div class="process-photos">
              ${photos.map((p, i) => `
                <figure>
                  <div class="frame"><div class="frame-media"><img src="${IMG}process/${p}.jpg" alt="${esc(t('home.processCaptions')[i])}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} width="1600" height="1000"></div></div>
                  <figcaption>${esc(t('home.processCaptions')[i])}</figcaption>
                </figure>`).join('')}
            </div>
          </div>
        </section>

        ${marquee()}

        <section class="section hairline" aria-labelledby="steps-title">
          <div class="container">
            <div class="section-head">
              <p class="eyebrow">${tx('home.stepsEyebrow')}</p>
              <h2 class="h2" id="steps-title">${tx('home.stepsTitle')}</h2>
            </div>
            <ol class="steps-preview">
              ${t('steps').map((s, i) => `
                <li><span class="step-num">0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.short)}</p></li>`).join('')}
            </ol>
            <p style="margin-top:32px"><a class="text-link" href="#/how-it-works">${tx('common.howItWorks')} ${arrow}</a></p>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="sectors-title">
          <div class="container">
            <div class="section-head">
              <p class="eyebrow">${tx('home.sectorsEyebrow')}</p>
              <h2 class="h2" id="sectors-title">${tx('home.sectorsTitle')}</h2>
            </div>
            ${sectorCards()}
          </div>
        </section>

        ${promiseBand()}
        ${ctaBand()}`;
    },

    process() {
      return `
        ${pageHead(t('process.eyebrow'), t('process.title'), t('process.intro'))}
        <section class="container" style="padding-bottom:var(--section)" aria-labelledby="steps-h">
          <h2 class="visually-hidden" id="steps-h">${tx('process.stepsTitle')}</h2>
          <div class="process-steps">
          <div class="steps-aside" aria-hidden="true"><span class="steps-aside-num">01</span><span class="steps-aside-title">${esc(t('steps')[0].title)}</span></div>
          <div class="timeline-wrap">
          <div class="timeline-track" aria-hidden="true"><span></span></div>
          <ol class="timeline">
            ${t('steps').map((s, i) => `
              <li class="timeline-step">
                <span class="timeline-num" aria-hidden="true">${i + 1}</span>
                <div class="timeline-body">
                  <h3><span class="visually-hidden">${i + 1}. </span>${esc(s.title)}</h3>
                  <span class="time-tag">${esc(s.time)}</span>
                  <p>${esc(s.text)}</p>
                </div>
              </li>`).join('')}
          </ol>
          </div>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="questions-title">
          <div class="container two-col">
            <div class="section-head" style="margin-bottom:0">
              <h2 class="h2" id="questions-title">${tx('process.questionsTitle')}</h2>
              <p class="lead">${tx('process.questionsIntro')}</p>
            </div>
            <ol class="question-list">${t('process.questions').map(q => `<li>${esc(q)}</li>`).join('')}</ol>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="map-title">
          <div class="container two-col wide-left">
            <div class="section-head" style="margin-bottom:0">
              <h2 class="h2" id="map-title">${tx('process.mapTitle')}</h2>
              <p class="lead">${tx('process.mapIntro')}</p>
            </div>
            <div class="meaning-map">
              <span class="sample-tag">${tx('process.mapSample')}</span>
              <div class="meaning-map-head">${tx('process.mapHeading')}</div>
              <ol class="meaning-list">
                ${t('process.mapItems').map(m => `<li><span class="symbol">${esc(m.symbol)}</span><span class="meaning">${esc(m.meaning)}</span></li>`).join('')}
              </ol>
              <p class="note">${tx('process.mapNote')}</p>
            </div>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="included-title">
          <div class="container two-col">
            <div class="section-head" style="margin-bottom:0">
              <h2 class="h2" id="included-title">${tx('process.includedTitle')}</h2>
            </div>
            <div>
              <ul class="included">${t('process.included').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
              <p class="quote-note">${tx('common.quoteNote')}</p>
            </div>
          </div>
        </section>

        ${promiseBand(`<ul class="check-list" style="margin-top:32px;max-width:640px" aria-label="${tx('process.promiseTitle')}">${t('process.guarantee').map(g => `<li>${esc(g)}</li>`).join('')}</ul>`)}

        <section class="section" aria-labelledby="safety-title">
          <div class="container two-col">
            <h2 class="h2" id="safety-title">${tx('process.safetyTitle')}</h2>
            <div class="safety"><p style="font-size:var(--step-1)">${tx('process.safety')}</p></div>
          </div>
        </section>

        <section class="section hairline" aria-labelledby="faq-title">
          <div class="container faq-grid">
            <div class="section-head"><h2 class="h2" id="faq-title">${tx('process.faqTitle')}</h2></div>
            <div class="faq">
              ${t('process.faq').map(f => `<details><summary>${esc(f.q)}</summary><div class="answer"><p>${esc(f.a)}</p></div></details>`).join('')}
            </div>
          </div>
        </section>
        ${ctaBand()}`;
    },

    sectors() {
      return `
        ${pageHead(t('sectors.eyebrow'), t('sectors.title'), t('sectors.intro'))}
        <section class="container" style="padding-bottom:var(--section)">${sectorCards()}</section>
        ${promiseBand()}
        ${ctaBand()}`;
    },

    sector() {
      const items = t('sectors.items');
      const s = items.find(x => x.id === state.sub);
      const needsSafety = s.id === 'schools' || s.id === 'healthcare';
      return `
        <section class="container page-intro">
          <a class="back-link" href="#/who-it-is-for">${arrow}${tx('sectors.back')}</a>
          <div class="sector-hero">
            <div>
              <p class="eyebrow">${esc(s.name)}</p>
              <h1 class="sector-headline" data-focus>${esc(s.headline)}</h1>
              <p class="lead" style="margin-top:24px">${esc(s.text)}</p>
            </div>
          </div>
        </section>
        <section class="container" style="padding-bottom:var(--section)">
          <div class="two-col">
            <div>
              <h2 class="h3" style="margin-bottom:20px">${tx('sectors.focus')}</h2>
              <ul class="check-list">${s.focus.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
              ${needsSafety ? `<div style="margin-top:28px">${safetyBox()}</div>` : ''}
            </div>
            <div class="aside-card">
              <p>${tx('common.oneLine')}</p>
              <div class="btn-row">
                <a class="btn btn-primary" href="${startHref(SECTOR_TO_FORM[s.id])}">${esc(s.cta)} ${arrow}</a>
                ${waButton()}
              </div>
              <a class="text-link" href="#/how-it-works">${tx('common.howItWorks')} ${arrow}</a>
            </div>
          </div>
          <nav class="sector-nav" aria-label="${tx('sectors.eyebrow')}">
            ${items.filter(x => x.id !== s.id).map(x => `<a class="btn btn-quiet btn-small" href="#/who-it-is-for/${x.id}">${esc(x.name)}</a>`).join('')}
          </nav>
        </section>
        ${promiseBand()}`;
    },

    about() {
      return `
        ${pageHead(t('about.eyebrow'), t('about.title'))}
        <section class="container" style="padding-bottom:var(--section)">
          <p class="eyebrow">${tx('about.purposeLabel')}</p>
          <p class="purpose">${tx('about.purpose')}</p>
        </section>
        <section class="section hairline" aria-labelledby="what-title">
          <div class="container two-col">
            <h2 class="h2" id="what-title">${tx('about.whatTitle')}</h2>
            <p class="boilerplate">${tx('about.boilerplate')}</p>
          </div>
        </section>
        <section class="section hairline" aria-labelledby="values-title">
          <div class="container">
            <div class="section-head"><h2 class="h2" id="values-title">${tx('about.valuesTitle')}</h2></div>
            <ul class="values">${t('about.values').map(v => `<li><h3>${esc(v.name)}</h3><p>${esc(v.text)}</p></li>`).join('')}</ul>
          </div>
        </section>
        <section class="section hairline" aria-labelledby="personality-title">
          <div class="container two-col">
            <h2 class="h2" id="personality-title">${tx('about.personalityTitle')}</h2>
            <ul class="chips">${t('about.personality').map(p => `<li>${esc(p)}</li>`).join('')}</ul>
          </div>
        </section>
        ${ctaBand()}`;
    },

    start() {
      const body = {
        form: renderPart1,
        thanks: renderThanks,
        notNow: renderNotNow,
        questionnaire: renderQuestionnaire,
        final: renderFinal,
      }[state.stage]();
      const showAside = state.stage === 'form';
      return `
        ${state.stage === 'form' ? pageHead(t('start.eyebrow'), t('start.title'), t('start.intro')) : `<div style="height:clamp(40px,7vw,80px)"></div>`}
        <section class="container" style="padding-bottom:var(--section)">
          <div class="${showAside ? 'start-grid' : ''}" style="${showAside ? '' : 'max-width:860px'}">
            <div id="form-area">${body}</div>
            ${showAside ? `
            <aside class="start-aside">
              <div class="aside-card dark">
                <p class="eyebrow" style="margin:0">${tx('common.promiseLabel')}</p>
                <blockquote><p>${tx('common.promise')}</p></blockquote>
                <p class="caption" style="color:var(--inverse-soft)">${tx('common.quoteNote')}</p>
              </div>
              <div class="aside-card">
                <h2 class="h3" style="font-size:var(--step-1);font-weight:500">${tx('start.asideTitle')}</h2>
                <ol class="aside-steps">${t('start.asideSteps').map(s => `<li>${esc(s)}</li>`).join('')}</ol>
              </div>
              <div class="aside-card">
                <p class="muted">${tx('start.prefer')}</p>
                ${waButton('btn btn-secondary btn-block')}
              </div>
            </aside>` : ''}
          </div>
        </section>`;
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

  /* ---------- Start a project: part 1 ---------- */
  function fileField(name, label, opts = {}) {
    const { multiple = false, accept = 'image/*', optional = true, hint = '' } = opts;
    return `
      <div class="field" data-field="${name}">
        <span class="label" id="${name}-label">${esc(label)} ${optional ? `<span class="tag">${tx('common.optional')}</span>` : ''}</span>
        <label class="upload">
          <img class="upload-preview" alt="" hidden>
          <span class="btn btn-quiet btn-small" aria-hidden="true">${tx(multiple ? 'start.fields.photosButton' : (accept === 'image/*' ? 'start.fields.photoButton' : 'start.fields.fileButton'))}</span>
          <span class="file-name">${tx('start.fields.noFile')}</span>
          <input type="file" name="${name}" accept="${accept}" ${multiple ? 'multiple' : ''} aria-labelledby="${name}-label" aria-describedby="${name}-error${hint ? ` ${name}-hint` : ''}">
        </label>
        ${hint ? `<span class="hint" id="${name}-hint">${esc(hint)}</span>` : ''}
        <span class="error" id="${name}-error">${tx('start.errors.file')}</span>
      </div>`;
  }
  function radioGroup(name, label, options, required = true, wide = false) {
    return `
      <div class="field" data-field="${name}">
        <fieldset aria-describedby="${name}-error">
          <legend>${esc(label)} <span class="tag">${tx(required ? 'common.required' : 'common.optional')}</span></legend>
          <div class="choices${wide ? ' wide' : ''}" style="margin-top:8px">
            ${options.map(o => `<label class="choice"><input type="radio" name="${name}" value="${esc(o.value)}" ${required ? 'required' : ''}><span>${esc(o.label)}</span></label>`).join('')}
          </div>
        </fieldset>
        <span class="error" id="${name}-error">${tx('start.errors.required')}</span>
      </div>`;
  }

  function renderPart1() {
    const f = k => tx('start.fields.' + k);
    const req = `<span class="tag">${tx('common.required')}</span>`;
    const opt = `<span class="tag">${tx('common.optional')}</span>`;
    const err = (id, key = 'required') => `<span class="error" id="${id}-error">${tx('start.errors.' + key)}</span>`;
    return `
      <form class="form" id="part1" novalidate>
        <div class="form-alert" id="form-alert" role="alert" hidden></div>
        <div class="form-row cols-2">
          <div class="field" data-field="name">
            <label for="f-name">${f('name')} ${req}</label>
            <input class="input" id="f-name" name="name" autocomplete="name" required aria-describedby="name-error">
            ${err('name')}
          </div>
          <div class="field" data-field="phone">
            <label for="f-phone">${f('phone')} ${req}</label>
            <input class="input" id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="+962 7X XXX XXXX" required aria-describedby="phone-error">
            ${err('phone', 'phone')}
          </div>
        </div>
        <div class="form-row cols-2">
          <div class="field" data-field="email">
            <label for="f-email">${f('email')} ${opt}</label>
            <input class="input" id="f-email" name="email" type="email" autocomplete="email" dir="ltr" aria-describedby="email-error">
            ${err('email', 'email')}
          </div>
          <div class="field" data-field="business">
            <label for="f-business">${f('business')} ${req}</label>
            <input class="input" id="f-business" name="business" autocomplete="organization" required aria-describedby="business-error">
            ${err('business')}
          </div>
        </div>
        ${radioGroup('sector', t('start.fields.sector'), t('start.sectors'), true, true)}
        <div class="form-row cols-2">
          <div class="field" data-field="area">
            <label for="f-area">${f('area')} ${req}</label>
            <input class="input" id="f-area" name="area" required aria-describedby="area-hint area-error">
            <span class="hint" id="area-hint">${f('areaHint')}</span>
            ${err('area')}
          </div>
          <div class="field" data-field="size">
            <label for="f-size">${f('size')} ${req}</label>
            <div class="select-wrap">
              <select class="select" id="f-size" name="size" required aria-describedby="size-error">
                <option value="">${tx('start.choose')}</option>
                ${t('start.sizes').map(o => `<option value="${o.value}">${esc(o.label)}</option>`).join('')}
              </select>
            </div>
            ${err('size')}
          </div>
        </div>
        ${fileField('photo', t('start.fields.photo'), { hint: t('start.fields.photoHint') })}
        ${radioGroup('timing', t('start.fields.timing'), t('start.timings'))}
        ${radioGroup('language', t('start.fields.language'), t('start.languages'))}
        <div class="btn-row">
          <button class="btn btn-primary" type="submit" id="submit-btn">${tx('start.submit')} ${arrow}</button>
        </div>
      </form>`;
  }

  function renderThanks() {
    return `
      <div class="panel" role="status" tabindex="-1" data-focus>
        <h2>${tx('start.thanks.title')}</h2>
        <p class="lead">${tx('start.thanks.text')}</p>
        <div class="btn-row">
          <button class="btn btn-primary" type="button" data-action="continue">${tx('start.thanks.continue')} ${arrow}</button>
          <button class="btn btn-quiet" type="button" data-action="not-now">${tx('start.thanks.notNow')}</button>
        </div>
        <div>${waButton('text-link')}</div>
      </div>`;
  }
  function renderNotNow() {
    return `
      <div class="panel" tabindex="-1" data-focus>
        <h2>${tx('start.notNow.title')}</h2>
        <p class="lead">${tx('start.notNow.text')}</p>
        <div class="btn-row">
          <button class="btn btn-secondary" type="button" data-action="continue">${tx('start.thanks.continue')}</button>
          ${waButton()}
          <a class="btn btn-quiet" href="#/">${tx('start.notNow.home')}</a>
        </div>
        <button class="q-skip" type="button" data-action="reset" style="justify-self:start">${tx('start.newProject')}</button>
      </div>`;
  }
  function renderFinal() {
    return `
      <div class="panel" role="status" tabindex="-1" data-focus>
        <h2>${tx('start.final.title')}</h2>
        <p class="lead">${tx('start.final.text')}</p>
        <div class="btn-row">${waButton()}<a class="btn btn-quiet" href="#/">${tx('start.final.home')}</a></div>
        <button class="q-skip" type="button" data-action="reset" style="justify-self:start">${tx('start.newProject')}</button>
      </div>`;
  }

  /* ---------- Start a project: part 2 (questionnaire) ---------- */
  function qLabel(name) { return t(`questionnaire.q.${name}.label`); }
  function qOpt(name, opt, lang) { return t(`questionnaire.q.${name}.options.${opt}`, null, lang); }

  function renderQField(field) {
    const { name, type } = field;
    const hint = get(`questionnaire.q.${name}.hint`);
    const showIf = field.showIf ? ` data-show-if="${name}"` : '';
    const hintHtml = hint ? `<span class="hint" id="q-${name}-hint">${esc(hint)}</span>` : '';
    const describedBy = hint ? ` aria-describedby="q-${name}-hint"` : '';
    const dir = field.ltr ? ' dir="ltr"' : '';
    switch (type) {
      case 'textarea':
        return `<div class="field"${showIf}><label for="q-${name}">${esc(qLabel(name))}</label><textarea class="textarea" id="q-${name}" name="q_${name}"${describedBy}></textarea>${hintHtml}</div>`;
      case 'text': case 'url': case 'date':
        return `<div class="field"${showIf}><label for="q-${name}">${esc(qLabel(name))}</label><input class="input" id="q-${name}" name="q_${name}" type="${type}"${dir}${describedBy}>${hintHtml}</div>`;
      case 'single': case 'multi': {
        const input = type === 'single' ? 'radio' : 'checkbox';
        return `<div class="field"${showIf}><fieldset${describedBy}><legend>${esc(qLabel(name))}</legend>
          <div class="choices${field.wide ? ' wide' : ''}" style="margin-top:8px">
            ${field.options.map(o => `<label class="choice"><input type="${input}" name="q_${name}" value="${o}"><span>${esc(qOpt(name, o))}</span></label>`).join('')}
          </div></fieldset>${hintHtml}</div>`;
      }
      case 'cards': {
        const opts = field.options.filter(o => !(field.hideOption && field.hideOption(o, state.lead)));
        return `<div class="field"${showIf}><fieldset${describedBy}><legend>${esc(qLabel(name))}</legend>${hintHtml}
          <div class="pic-cards" style="margin-top:12px">
            ${opts.map(o => `<label class="pic-card"><input type="checkbox" name="q_${name}" value="${o}"><span class="card-body"><img src="${IMG}cards/${field.prefix}-${o}.jpg" alt="" loading="lazy" width="600" height="450"><span class="card-label">${esc(qOpt(name, o))}</span></span></label>`).join('')}
          </div></fieldset></div>`;
      }
      case 'files':
        return `<div${showIf}>${fileField('q_' + name, qLabel(name), { multiple: field.multiple, accept: 'image/*,application/pdf', hint: hint || '' })}</div>`;
      case 'note':
        return `<div${showIf}>${safetyBox()}</div>`;
      default: return '';
    }
  }

  function renderQuestionnaire() {
    const total = QUESTIONNAIRE.length;
    return `
      <div class="q-head">
        <p class="eyebrow" style="margin:0">${tx('start.eyebrow')}</p>
        <h1 class="h2" data-focus tabindex="-1">${tx('questionnaire.title')}</h1>
        <p class="muted">${tx('questionnaire.intro')}</p>
      </div>
      <div class="q-progress" aria-live="polite">
        <div class="q-progress-meta"><span id="q-step-label"></span><span id="q-step-name"></span></div>
        <div class="q-bar" role="progressbar" aria-valuemin="1" aria-valuemax="${total}" id="q-bar"><span></span></div>
      </div>
      <form class="form" id="part2" novalidate style="margin-top:32px">
        <div class="form-alert" id="q-alert" role="alert" hidden></div>
        ${QUESTIONNAIRE.map((step, i) => `
          <section class="q-step" data-step="${i}" ${i === state.qStep ? '' : 'hidden'} aria-labelledby="q-title-${i}">
            <h2 id="q-title-${i}" tabindex="-1">${tx('questionnaire.steps.' + step.id)}</h2>
            ${step.fields.map(renderQField).join('')}
          </section>`).join('')}
        <div class="q-nav">
          <button class="btn btn-quiet" type="button" data-q="back">${tx('questionnaire.back')}</button>
          <div class="group">
            <button class="q-skip" type="button" data-q="skip">${tx('questionnaire.skip')}</button>
            <button class="btn btn-primary" type="button" data-q="next">${tx('questionnaire.next')} ${arrow}</button>
            <button class="btn btn-primary" type="submit" data-q="send">${tx('questionnaire.send')} ${arrow}</button>
          </div>
        </div>
      </form>`;
  }

  /* ---------- Footer & chrome ---------- */
  function renderFooter() {
    const year = new Date().getFullYear();
    const links = [['#/', 'nav.home'], ['#/how-it-works', 'nav.process'], ['#/who-it-is-for', 'nav.sectors'], ['#/about', 'nav.about'], ['#/start', 'nav.start']];
    const ig = String(CONFIG.instagram || '').replace(/^@/, '');
    document.getElementById('site-footer').innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="#/" aria-label="${tx('a11y.home')}"><img class="footer-logo" src="${logoSrc('onDark')}" alt="Muralize"></a>
            <p class="tag">${tx('common.secondary')}</p>
            <p class="small">${tx('footer.short')}</p>
          </div>
          <div>
            <h2>${tx('footer.pages')}</h2>
            <ul class="footer-links">${links.map(([h, k]) => `<li><a href="${h}">${tx(k)}</a></li>`).join('')}</ul>
          </div>
          <div>
            <h2>${tx('footer.contact')}</h2>
            <ul class="footer-links">
              <li><a href="${waLink()}" target="_blank" rel="noopener">WhatsApp</a></li>
              <li><a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">${tx('footer.instagram')} <span class="ltr-inline">@${esc(ig)}</span></a></li>
              <li style="color:var(--inverse-soft)">${tx('common.city')}</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} Muralize. ${tx('footer.rights')}</span>
          <span>${tx('common.tagline')}</span>
        </div>
      </div>`;
  }

  function applyChrome() {
    const html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    html.setAttribute('data-theme', state.theme);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', state.theme === 'dark' ? '#1F1F1F' : '#F4F1EC');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelector('#lang-toggle span').setAttribute('lang', state.lang === 'en' ? 'ar' : 'en');
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.setAttribute('aria-label', t(state.theme === 'dark' ? 'a11y.toLight' : 'a11y.toDark'));
    themeBtn.setAttribute('aria-pressed', String(state.theme === 'dark'));
    document.getElementById('theme-label').textContent = t(state.theme === 'dark' ? 'nav.light' : 'nav.dark');
    const headerLogo = document.querySelector('[data-logo="header"]');
    headerLogo.src = logoSrc(state.theme === 'dark' ? 'onDark' : 'onLight');
    headerLogo.removeAttribute('width'); headerLogo.removeAttribute('height');
    document.querySelector('meta[name="description"]').setAttribute('content', t('meta.description'));
    document.querySelector('meta[property="og:description"]').setAttribute('content', t('meta.description'));
    updateWhatsApp();
    renderFooter();
  }
  function updateWhatsApp() {
    const a = document.getElementById('wa-float');
    a.href = waLink();
    a.setAttribute('aria-label', t('a11y.whatsappFloat'));
  }

  function updateNav() {
    const navRoute = state.route === 'sector' ? 'sectors' : state.route;
    document.querySelectorAll('[data-route]').forEach(a => {
      if (a.dataset.route === navRoute) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  /* ---------- Router ---------- */
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    let route = ROUTES[parts[0] || ''] || 'notFound';
    const sub = parts[1] || null;
    if (route === 'sectors' && sub) {
      route = get('sectors.items').some(s => s.id === sub) ? 'sector' : 'notFound';
    }
    return { route, sub, query: new URLSearchParams(qs || '') };
  }

  function render(opts = {}) {
    const main = document.getElementById('main');
    const prevScroll = window.scrollY;
    main.innerHTML = `<div class="page-enter">${pages[state.route]()}</div>`;
    let title = t('meta.titles.' + state.route);
    if (state.route === 'sector') title = `${t('sectors.items').find(s => s.id === state.sub).name} | Muralize`;
    document.title = title;
    document.querySelector('meta[property="og:title"]').setAttribute('content', title);
    updateNav();
    enhance();
    if (window.MuralizeMotion) window.MuralizeMotion.apply(main, { instant: !!opts.keepScroll });
    if (opts.keepScroll) { window.scrollTo({ top: prevScroll, behavior: 'instant' }); return; }
    window.scrollTo(0, 0);
    const h = main.querySelector('[data-focus]');
    if (h && opts.focus) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  function onRoute() {
    Object.assign(state, parseHash());
    closeMenu();
    const M = window.MuralizeMotion;
    if (M && booted) M.pageTransition(() => render({ focus: true }));
    else render({ focus: true });
  }
  let booted = false;

  /* ---------- Language & theme ---------- */
  function setLang(lang) {
    if (lang === state.lang) return;
    saveDrafts();
    state.lang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
    const swap = () => { applyChrome(); render({ keepScroll: true }); };
    if (window.MuralizeMotion) window.MuralizeMotion.languageTransition(swap); else swap();
  }
  function setTheme(theme) {
    state.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
    applyChrome();
  }

  /* ---------- Drafts (kept across a language switch; files cannot be kept) ---------- */
  // Part 2 inputs are named q_<field> so no answer can shadow built-in form properties.
  const fieldKey = name => name.replace(/^q_/, '');
  const inputsOf = form => [...form.querySelectorAll('input, select, textarea')];
  function readForm(form) {
    const out = {};
    inputsOf(form).forEach(el => {
      if (!el.name || el.type === 'file' || el.type === 'button' || el.type === 'submit') return;
      const k = fieldKey(el.name);
      if (el.type === 'checkbox') { if (!out[k]) out[k] = []; if (el.checked) out[k].push(el.value); return; }
      if (el.type === 'radio') { if (el.checked) out[k] = el.value; else if (!(k in out)) out[k] = ''; return; }
      out[k] = el.value;
    });
    return out;
  }
  function filesOf(form, name) { const el = form.querySelector(`input[type="file"][name="${name}"]`); return el ? el.files : []; }
  function fillForm(form, values) {
    if (!values) return;
    inputsOf(form).forEach(el => {
      const k = fieldKey(el.name || '');
      if (!el.name || !(k in values) || el.type === 'file') return;
      const v = values[k];
      if (el.type === 'checkbox') el.checked = Array.isArray(v) && v.includes(el.value);
      else if (el.type === 'radio') el.checked = v === el.value;
      else el.value = v;
    });
  }
  function saveDrafts() {
    const p1 = document.getElementById('part1'); if (p1) state.draft = readForm(p1);
    const p2 = document.getElementById('part2'); if (p2) state.qDraft = readForm(p2);
  }
  function saveSession() {
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ lead: state.lead, stage: state.stage, qStep: state.qStep })); } catch (e) { /* ignore */ }
  }
  function restoreSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (s && s.lead) { state.lead = s.lead; state.stage = s.stage === 'form' ? 'thanks' : s.stage; state.qStep = s.qStep || 0; }
    } catch (e) { /* ignore */ }
  }

  /* ---------- Page enhancements ---------- */
  function enhance() {
    document.querySelectorAll('.upload input[type="file"]').forEach(setupUpload);
    const p1 = document.getElementById('part1');
    if (p1) setupPart1(p1);
    const p2 = document.getElementById('part2');
    if (p2) setupPart2(p2);
    document.querySelectorAll('[data-action="continue"]').forEach(b => b.addEventListener('click', () => { state.stage = 'questionnaire'; state.qStep = 0; saveSession(); render({ focus: true }); }));
    document.querySelectorAll('[data-action="reset"]').forEach(b => b.addEventListener('click', () => {
      state.lead = null; state.stage = 'form'; state.qStep = 0;
      try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
      updateWhatsApp(); render({ focus: true });
    }));
    document.querySelectorAll('[data-action="not-now"]').forEach(b => b.addEventListener('click', () => { state.stage = 'notNow'; saveSession(); render({ focus: true }); }));
  }

  function validFile(file) { return (file.type.startsWith('image/') || file.type === 'application/pdf') && file.size <= MAX_FILE; }
  function setupUpload(input) {
    const box = input.closest('.upload');
    const preview = box.querySelector('.upload-preview');
    const nameEl = box.querySelector('.file-name');
    const field = input.closest('.field');
    input.addEventListener('change', () => {
      const files = [...input.files];
      field.classList.remove('has-error');
      preview.hidden = true;
      if (!files.length) { nameEl.textContent = t('start.fields.noFile'); return; }
      if (!files.every(validFile)) { field.classList.add('has-error'); input.value = ''; nameEl.textContent = t('start.fields.noFile'); return; }
      nameEl.textContent = files.length === 1 ? files[0].name : t('start.fields.filesChosen', { n: files.length });
      const firstImage = files.find(f => f.type.startsWith('image/'));
      if (firstImage) {
        const url = URL.createObjectURL(firstImage);
        preview.onload = () => URL.revokeObjectURL(url);
        preview.src = url; preview.hidden = false;
      }
    });
  }

  function validate(form, name) {
    const v = readForm(form)[name];
    if (v === undefined) return true;
    const val = String(v || '').trim();
    if (name === 'phone') return val.replace(/\D/g, '').length >= 7;
    if (name === 'email') return !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    return val.length > 0;
  }

  function setupPart1(form) {
    const draft = state.draft || {};
    const preset = state.query.get('sector');
    if (preset && !draft.sector) draft.sector = preset;
    if (!draft.language) draft.language = state.lang;
    fillForm(form, draft);
    state.draft = null;

    form.addEventListener('input', e => {
      const field = e.target.closest('.field');
      if (field && field.classList.contains('has-error') && validate(form, field.dataset.field)) field.classList.remove('has-error');
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const alertBox = document.getElementById('form-alert');
      const required = ['name', 'phone', 'email', 'business', 'sector', 'area', 'size', 'timing', 'language'];
      let firstBad = null;
      required.forEach(n => {
        const ok = validate(form, n);
        const field = form.querySelector(`[data-field="${n}"]`);
        field.classList.toggle('has-error', !ok);
        field.querySelectorAll('input, select').forEach(i => i.setAttribute('aria-invalid', String(!ok)));
        if (!ok && !firstBad) firstBad = field;
      });
      if (firstBad) {
        alertBox.textContent = t('start.errors.summary'); alertBox.hidden = false;
        (firstBad.querySelector('input, select') || firstBad).focus();
        return;
      }
      alertBox.hidden = true;
      const btn = document.getElementById('submit-btn');
      btn.disabled = true; btn.textContent = t('start.sending');

      const v = readForm(form);
      const leadId = 'M-' + Date.now().toString(36).toUpperCase();
      const lead = { id: leadId, name: v.name.trim(), phone: v.phone.trim(), email: v.email.trim(), business: v.business.trim(), sector: v.sector, area: v.area.trim() };
      const en = (path, value) => ((get(path, 'en') || []).find(o => o.value === value) || {}).label || value;
      const rows = [
        ['Lead ID', leadId],
        ['Name', lead.name],
        ['WhatsApp or phone', lead.phone],
        ['Email', lead.email || '-'],
        ['Business name', lead.business],
        ['Sector', en('start.sectors', v.sector)],
        ['Area of Amman', lead.area],
        ['Wall size', en('start.sizes', v.size)],
        ['Timing', en('start.timings', v.timing)],
        ['Preferred language', v.language === 'ar' ? 'Arabic' : 'English'],
        ['Site language used', state.lang === 'ar' ? 'Arabic' : 'English'],
      ];
      const files = [['Photo of the wall', filesOf(form, 'photo')]];
      try {
        await sendToInbox(rows, files, `New project: ${lead.business} (${en('start.sectors', v.sector)}) [${leadId}]`, lead.email);
        state.lead = lead;
        state.stage = 'thanks';
        saveSession();
        updateWhatsApp();
        render({ focus: true });
      } catch (err) {
        alertBox.textContent = t('start.errors.send'); alertBox.hidden = false;
        btn.disabled = false; btn.innerHTML = `${tx('start.submit')} ${arrow}`;
      }
    });
  }

  function setupPart2(form) {
    fillForm(form, state.qDraft);
    state.qDraft = null;
    const steps = [...form.querySelectorAll('.q-step')];
    const total = steps.length;
    const btn = name => form.querySelector(`[data-q="${name}"]`);

    function applyConditions() {
      const values = readForm(form);
      QUESTIONNAIRE.forEach(step => step.fields.forEach(f => {
        if (!f.showIf) return;
        const el = form.querySelector(`[data-show-if="${f.name}"]`);
        if (el) el.hidden = !f.showIf(values);
      }));
    }
    function show(i, focus) {
      const prev = state.qStep;
      state.qStep = Math.max(0, Math.min(total - 1, i));
      const M = window.MuralizeMotion;
      if (M && focus && prev !== state.qStep) {
        const from = steps[prev];
        steps.forEach((s, k) => { if (k !== state.qStep && s !== from) s.hidden = true; });
        M.slideStep(from, steps[state.qStep], state.qStep > prev).then(() => steps[state.qStep].querySelector('h2').focus({ preventScroll: true }));
      } else {
        steps.forEach((s, k) => { s.hidden = k !== state.qStep; });
      }
      document.getElementById('q-step-label').textContent = t('questionnaire.stepOf', { n: state.qStep + 1, total });
      document.getElementById('q-step-name').textContent = t('questionnaire.steps.' + QUESTIONNAIRE[state.qStep].id);
      const bar = document.getElementById('q-bar');
      bar.setAttribute('aria-valuenow', state.qStep + 1);
      bar.firstElementChild.style.transform = `scaleX(${(state.qStep + 1) / total})`;
      const last = state.qStep === total - 1;
      btn('back').classList.toggle('is-hidden', state.qStep === 0);
      btn('next').classList.toggle('is-hidden', last);
      btn('skip').classList.toggle('is-hidden', last);
      btn('send').classList.toggle('is-hidden', !last);
      saveSession();
      if (focus) {
        steps[state.qStep].querySelector('h2').focus({ preventScroll: true });
        document.querySelector('.q-progress').scrollIntoView({ block: 'start' });
      }
    }
    form.addEventListener('change', applyConditions);
    btn('back').addEventListener('click', () => show(state.qStep - 1, true));
    btn('next').addEventListener('click', () => show(state.qStep + 1, true));
    btn('skip').addEventListener('click', () => show(state.qStep + 1, true));
    applyConditions();
    show(state.qStep, false);

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const alertBox = document.getElementById('q-alert');
      const send = btn('send');
      send.disabled = true; send.textContent = t('questionnaire.sending');
      const values = readForm(form);
      const lead = state.lead || {};
      const rows = [
        ['Lead ID', lead.id || '-'],
        ['Business name', lead.business || '-'],
        ['Name', lead.name || '-'],
        ['WhatsApp or phone', lead.phone || '-'],
      ];
      const files = [];
      QUESTIONNAIRE.forEach(step => step.fields.forEach(f => {
        if (f.type === 'note') return;
        const visible = !f.showIf || f.showIf(values);
        if (!visible) return;
        const label = t(`questionnaire.q.${f.name}.label`, null, 'en');
        if (f.type === 'files') { files.push([label, filesOf(form, 'q_' + f.name)]); return; }
        let v = values[f.name];
        if (Array.isArray(v)) v = v.map(o => qOpt(f.name, o, 'en')).join(', ');
        else if (v && (f.type === 'single')) v = qOpt(f.name, v, 'en');
        rows.push([label, (v && String(v).trim()) || '-']);
      }));
      try {
        await sendToInbox(rows, files, `Questionnaire: ${lead.business || 'project'} [${lead.id || '-'}]`, lead.email);
        state.stage = 'final';
        saveSession();
        render({ focus: true });
      } catch (err) {
        alertBox.textContent = t('start.errors.send'); alertBox.hidden = false;
        send.disabled = false; send.innerHTML = `${tx('questionnaire.send')} ${arrow}`;
      }
    });
  }

  /* ---------- Submission ---------- */
  function inboxEndpoint() {
    if (CONFIG.formEndpoint) return CONFIG.formEndpoint;
    const email = String(CONFIG.leadEmail || '').trim();
    if (!email || /example\.com$/i.test(email)) return '';
    return `https://formsubmit.co/ajax/${encodeURIComponent(email)}`;
  }
  async function sendToInbox(rows, fileGroups, subject, replyTo) {
    const data = new FormData();
    rows.forEach(([k, v]) => data.append(k, v));
    fileGroups.forEach(([label, list]) => [...(list || [])].filter(f => f.size > 0).forEach((f, i) => data.append(list.length > 1 ? `${label} ${i + 1}` : label, f, f.name)));
    data.append('_subject', subject);
    data.append('_template', 'table');
    data.append('_captcha', 'false');
    if (replyTo) data.append('_replyto', replyTo);
    Object.entries(CONFIG.formExtraFields || {}).forEach(([k, v]) => data.append(k, v));

    const endpoint = inboxEndpoint();
    if (!endpoint) {
      // Not configured yet: nothing is sent. Set leadEmail in js/config.js.
      console.warn('[Muralize] leadEmail is not set in js/config.js, so this submission was not sent.', Object.fromEntries(data));
      return;
    }
    const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
  }

  /* ---------- Mobile menu & global controls ---------- */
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
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); } });
  window.matchMedia('(min-width: 1080px)').addEventListener('change', closeMenu);

  document.querySelector('.skip-link').addEventListener('click', e => {
    e.preventDefault();
    const main = document.getElementById('main'); main.focus(); main.scrollIntoView();
  });
  document.getElementById('lang-toggle').addEventListener('click', () => setLang(state.lang === 'en' ? 'ar' : 'en'));
  document.getElementById('theme-toggle').addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
  window.addEventListener('hashchange', onRoute);

  /* ---------- Boot ---------- */
  Object.assign(state, parseHash());
  applyChrome();
  render();
  booted = true;
})();
