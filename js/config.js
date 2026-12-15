/*
 * ============================================================
 *  MURALIZE SITE SETTINGS: fill these in before launch
 * ============================================================
 * Every value marked PLACEHOLDER must be replaced.
 */
window.MURALIZE_CONFIG = {
  // PLACEHOLDER. Where every form submission (answers and uploaded files) is emailed.
  leadEmail: 'you@example.com',

  // PLACEHOLDER. WhatsApp number in international format, digits only, no "+" or spaces.
  // Example for a Jordanian mobile: 962791234567
  whatsappNumber: '962790000000',

  // PLACEHOLDER. Instagram handle without the "@".
  instagram: 'muralize.studio',

  // How submissions reach the inbox.
  // Leave empty to use FormSubmit (https://formsubmit.co), which needs no account or API key:
  // the site posts to https://formsubmit.co/ajax/<leadEmail>. The FIRST submission triggers a
  // one-time confirmation email to leadEmail. Click the link in it, then every lead arrives.
  // To use another service instead (Formspree, Getform, Basin, your own API), put its endpoint URL here.
  formEndpoint: '',

  // Optional extra fields sent with every submission, for services that need an API or access key.
  // Example: { access_key: 'YOUR-KEY' }. Leave empty for FormSubmit.
  formExtraFields: {},

  // Motion and transitions. Not placeholders: change only if you want the site to move differently.
  // Visitors whose device asks for reduced motion always get simple fades only, whatever is set here.
  motion: {
    enabled: true,         // false turns every scroll animation, wipe and transition off (the site stays fully visible)
    speed: 1,              // multiplies every duration: 1.5 = slower, 0.7 = faster
    pageTransitions: true, // the panel wipe between pages
    paintReveal: true,     // the horizontal paint wipe on images
    parallax: true,        // the slight drift on the process photos
    marquee: true,         // false stops the tagline marquee on Home (the lines stay, standing still)
    headerAutoHide: true,  // false keeps the header in view while scrolling down
  },
};
