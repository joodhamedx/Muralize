import type { ReactNode } from 'react';
import { SectionHead } from './Editorial';

/** Opening of an inner page: running head, h1 pairing and an optional aside. */
export function PageHead({ label, lead, display, aside, folio }: { label: string; lead?: string; display: string; aside?: ReactNode; folio?: string }) {
  return (
    <section className="page-head wrap">
      <div className="running-head label"><span>{label}</span><span>{folio}</span></div>
      <div className="page-head__grid">
        <SectionHead as="h1" lead={lead} display={display} size="xl" />
        {aside && <div className="page-head__aside" data-reveal>{aside}</div>}
      </div>
    </section>
  );
}
