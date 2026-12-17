import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { Mix } from '../components/Mix/Mix';
import { Arrow } from '../components/Icons';
import './notfound.css';

export default function NotFound() {
  const { t, path } = useI18n();
  useSeo('notFound', {}, { noindex: true });
  const [magic, setMagic] = useState(0);
  return (
    <section className="nf">
      <div className="wrap nf__grid">
        <div className="nf__wall" aria-hidden="true">
          <span className="tape tape--tl" /><span className="tape tape--tr" />
          <span className="nf__code">404</span>
        </div>
        <div className="nf__copy">
          <h1 className="display display--l">{t.notFound.display}</h1>
          <p className="lede">{t.notFound.body}</p>
          <Link to={path('home')} className="btn" onMouseEnter={() => setMagic((m) => m + 1)} onFocus={() => setMagic((m) => m + 1)}>
            <span>{t.notFound.home}</span> <Arrow />
          </Link>
        </div>
        <div className="nf__mix" aria-hidden="true"><Mix lid="peek" arm="raise" magic={magic} look={{ x: -0.8, y: -0.4 }} /></div>
      </div>
    </section>
  );
}
