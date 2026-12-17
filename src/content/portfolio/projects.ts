import type { Project } from './types';

/* ------------------------------------------------------------------------
   THE PORTFOLIO
   The four entries below are PLACEHOLDERS. They exist only to show the
   structure of a project page and are status "draft", so the public site
   never shows them: visitors see the honest "being painted" state instead.

   To publish a real project, copy one entry, fill in the real content,
   remove `placeholder: true`, put the photos in /public/portfolio/<slug>/
   and set status to "published". Full instructions: ./README.md
   ------------------------------------------------------------------------ */

export const projects: Project[] = [
  {
    slug: 'story-01',
    status: 'draft',
    placeholder: true,
    sector: 'hospitality',
    title: { en: 'Placeholder: a restaurant or café mural', ar: 'نموذج مؤقت: جدارية لمطعم أو مقهى' },
    summary: {
      en: 'Placeholder entry. The first finished mural will replace this text with its real story.',
      ar: 'مدخل مؤقت. ستحلّ قصة أول جدارية منجزة محلّ هذا النص.',
    },
  },
  {
    slug: 'story-02',
    status: 'draft',
    placeholder: true,
    sector: 'education',
    title: { en: 'Placeholder: a nursery or school mural', ar: 'نموذج مؤقت: جدارية لحضانة أو مدرسة' },
    summary: {
      en: 'Placeholder entry. The second finished mural will replace this text with its real story.',
      ar: 'مدخل مؤقت. ستحلّ قصة الجدارية الثانية المنجزة محلّ هذا النص.',
    },
  },
  {
    slug: 'story-03',
    status: 'draft',
    placeholder: true,
    sector: 'healthcare',
    title: { en: 'Placeholder: a clinic mural', ar: 'نموذج مؤقت: جدارية لعيادة' },
    summary: {
      en: 'Placeholder entry. The third finished mural will replace this text with its real story.',
      ar: 'مدخل مؤقت. ستحلّ قصة الجدارية الثالثة المنجزة محلّ هذا النص.',
    },
  },
  {
    slug: 'story-04',
    status: 'draft',
    placeholder: true,
    sector: 'workplace',
    title: { en: 'Placeholder: a workplace mural', ar: 'نموذج مؤقت: جدارية لمكان عمل' },
    summary: {
      en: 'Placeholder entry. The fourth finished mural will replace this text with its real story.',
      ar: 'مدخل مؤقت. ستحلّ قصة الجدارية الرابعة المنجزة محلّ هذا النص.',
    },
  },
];
