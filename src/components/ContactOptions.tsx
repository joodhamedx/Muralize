import { useI18n } from '../i18n/I18n';
import { site, hasDirectContact } from '../config/site';
import './contact.css';

/** Direct contact channels. Only channels configured in .env are shown;
    nothing is invented when details are missing. */
export function ContactOptions({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  if (!hasDirectContact) return <p className="contact-missing">{t.contact.notConfigured}</p>;
  const items: { label: string; value: string; href: string; ext?: boolean }[] = [];
  if (site.whatsapp) items.push({ label: t.contact.whatsapp, value: '+' + site.whatsapp, href: `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t.contact.whatsappMessage)}`, ext: true });
  if (site.email) items.push({ label: t.contact.email, value: site.email, href: `mailto:${site.email}` });
  if (site.phone) items.push({ label: t.contact.phone, value: site.phone, href: `tel:${site.phone.replace(/[^\d+]/g, '')}` });
  if (site.instagram) items.push({ label: t.contact.instagram, value: '@' + site.instagram, href: `https://instagram.com/${site.instagram}`, ext: true });
  return (
    <ul role="list" className={`contact-list ${compact ? 'contact-list--compact' : ''}`}>
      {items.map((i) => (
        <li key={i.label}>
          <span className="label">{i.label}</span>
          <a href={i.href} dir="ltr" {...(i.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {i.value}{i.ext && <span className="visually-hidden"> {t.a11y.newTab}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
