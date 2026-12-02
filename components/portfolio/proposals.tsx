'use client';
import {
  ArrowUpRight,
  BellRing,
  ChartNoAxesCombined,
  MessagesSquare,
  Ticket,
  type LucideIcon,
} from 'lucide-react';
import { c } from '@/lib/projects';
import { proposals, type Proposal } from '@/lib/proposals';
import { usePreferences } from './preferences';
import { SectionHeading } from './section-heading';

const icons: Record<Proposal['icon'], LucideIcon> = {
  queue: Ticket,
  restock: BellRing,
  dashboard: ChartNoAxesCombined,
  voice: MessagesSquare,
};

/** Ideas for what to build next, clearly marked as proposals. */
export function Proposals() {
  const { t } = usePreferences();
  return (
    <section className="section proposals-section" id="propuestas">
      <div className="shell">
        <SectionHeading
          index="04"
          label="PROPOSALS"
          title={c('Lo que construiría después.', 'What I would build next.')}
          description={c(
            'Ideas propias, aún sin implementar, para mejorar los sistemas actuales: a quién ayudan, qué resuelven y cómo sabríamos que funcionaron.',
            'My own ideas, not yet built, to improve the current systems: who they help, what they solve and how we would know they worked.',
          )}
        />
        <ol className="proposal-grid">
          {proposals.map((proposal, index) => {
            const Icon = icons[proposal.icon];
            return (
              <li key={proposal.title.en} className="proposal-card">
                <div className="proposal-top">
                  <span className="proposal-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="proposal-status">
                    {t(c('Propuesta', 'Proposal'))}{' '}
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3>{t(proposal.title)}</h3>
                <p className="proposal-audience">{t(proposal.audience)}</p>
                <dl className="proposal-facts">
                  <div>
                    <dt>{t(c('Hoy', 'Today'))}</dt>
                    <dd>{t(proposal.opportunity)}</dd>
                  </div>
                  <div className="proposal-idea">
                    <dt>{t(c('La idea', 'The idea'))}</dt>
                    <dd>{t(proposal.idea)}</dd>
                  </div>
                  <div>
                    <dt>{t(c('Se apoya en', 'Builds on'))}</dt>
                    <dd>{t(proposal.builtOn)}</dd>
                  </div>
                </dl>
                <p className="proposal-measure">
                  <span>{t(c('Cómo lo mediría', 'How I’d measure it'))}</span>
                  {t(proposal.measure)}
                </p>
              </li>
            );
          })}
        </ol>
        <div className="proposals-cta">
          <p>
            {t(
              c(
                '¿Te interesa alguna o tienes un reto parecido? Platiquemos cómo llevarlo a cabo.',
                'Interested in one, or facing a similar challenge? Let’s talk about making it happen.',
              ),
            )}
          </p>
          <a className="text-link" href="#contacto">
            {t(c('Ir a contacto', 'Go to contact'))}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
