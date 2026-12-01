'use client';
import { useId, useState } from 'react';
import Link from 'next/link';
import TransitionLink from './transition-link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { c, type Copy, type Decision, type Study } from '@/lib/projects';
import { usePreferences } from './preferences';
import { uiCopy } from '@/lib/ui-copy';
import { ExternalLink } from './shell';
import Architecture from './architecture';
import ProjectVisual from './project-visual';
import { Contact } from './contact';
import ProjectAsciiBackground from './project-ascii-background';
function Heading({
  index,
  label,
  title,
}: {
  index: string;
  label: string;
  title: Copy;
}) {
  const { t } = usePreferences();
  return (
    <div className="case-section-heading">
      <span className="eyebrow">
        {index} / {t(uiCopy(label))}
      </span>
      <h2>{t(title)}</h2>
    </div>
  );
}
function LoyaltyNote() {
  const { t } = usePreferences();
  return (
    <aside className="loyalty-section">
      <span className="eyebrow">
        {t(c('BACKEND CONECTADO / LEALTAD', 'CONNECTED BACKEND / LOYALTY'))}
      </span>
      <h3>
        {t(
          c(
            'Puntos con historial y control de reintentos.',
            'Points with history and retry control.',
          ),
        )}
      </h3>
      <p>
        {t(
          c(
            'El motor de lealtad del ecosistema registra saldo, movimiento e idempotencia en una misma transacción. Una petición repetida se compara con la operación original; una reversión genera un movimiento compensatorio enlazado.',
            'The ecosystem’s loyalty engine records balance, movement and idempotency in one transaction. Repeated requests are compared with their original operation; reversals create linked compensating movements.',
          ),
        )}
      </p>
      <div
        className="ledger-flow"
        aria-label={t(c('Flujo de lealtad', 'Loyalty flow'))}
      >
        <span>{t(c('Acumulación', 'Earn'))}</span>
        <ArrowRight />
        <span>{t(c('Saldo + historial', 'Balance + history'))}</span>
        <ArrowRight />
        <span>{t(c('Canje / reversión', 'Redeem / reverse'))}</span>
      </div>
      <p>
        {t(
          c(
            'El movimiento original conserva metadatos de reversión; no es un registro estrictamente inmutable. Las capacidades de acumulación, canje y reversión se habilitan por fases en el backend.',
            'The original movement retains reversal metadata; it is not a strictly immutable record. Earning, redemption and reversal capabilities are enabled in phases in the backend.',
          ),
        )}
      </p>
    </aside>
  );
}
/** Each decision shows its title and problem; the reasoning opens on demand. */
function Decisions({ decisions }: { decisions: Decision[] }) {
  const { t } = usePreferences();
  const uid = useId();
  const [open, setOpen] = useState<number[]>([0]);
  const toggle = (index: number) =>
    setOpen((current) =>
      current.includes(index)
        ? current.filter((entry) => entry !== index)
        : [...current, index],
    );
  return (
    <ol className="case-decisions">
      {decisions.map((decision, index) => {
        const expanded = open.includes(index);
        const detail = `${uid}-decision-${index}`;
        return (
          <li
            key={decision.title.en}
            className={`case-decision ${expanded ? 'is-open' : ''}`}
          >
            <h3>
              <button
                type="button"
                className="case-decision-toggle"
                aria-expanded={expanded}
                aria-controls={detail}
                onClick={() => toggle(index)}
              >
                <span className="case-decision-number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="case-decision-title">
                  {t(decision.title)}
                </span>
                <ChevronDown
                  className="case-decision-chevron"
                  size={20}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <p className="case-decision-problem">{t(decision.problem)}</p>
            <div className="case-decision-detail" id={detail} hidden={!expanded}>
              <dl>
                {[
                  [c('Decisión', 'Decision'), decision.decision],
                  [c('Por qué', 'Why'), decision.reason],
                  [c('Compromiso', 'Trade-off'), decision.tradeoff],
                ].map(([label, text]) => (
                  <div key={label.en}>
                    <dt>{t(label)}</dt>
                    <dd>{t(text)}</dd>
                  </div>
                ))}
              </dl>
              <p className="case-decision-outcome">
                <Check size={18} aria-hidden="true" />
                {t(decision.outcome)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
export default function CaseStudy({
  project,
  next,
}: {
  project: Study;
  next: Study;
}) {
  const { t } = usePreferences();
  const sections = [
    ['contexto', c('Contexto', 'Context')],
    ['arquitectura', c('Arquitectura', 'Architecture')],
    ['decisiones', c('Decisiones', 'Decisions')],
    ['implementacion', c('Implementación', 'Implementation')],
    ['resultados', c('Resultados', 'Results')],
  ] as const;
  return (
    <main id="contenido" className="case-study-page">
      <ProjectAsciiBackground project={project} />
      <div className="shell">
        <section className="case-hero">
          <Link className="case-back" href="/#proyectos">
            <ArrowLeft size={16} />
            {t(c('Volver a proyectos', 'Back to work'))}
          </Link>
          <div className="case-hero-line">
            <span className="eyebrow">
              {t(c('CASO DE ESTUDIO', 'CASE STUDY'))} / {project.number} /{' '}
              {t(uiCopy(project.category))}
            </span>
            <span
              className={`status ${project.kind === 'iot' ? 'historical' : ''}`}
            >
              <i />
              {t(project.status)}
            </span>
          </div>
          <h1>{t(uiCopy(project.title))}</h1>
          <p className="case-subtitle">{t(project.subtitle)}</p>
          <p className="case-summary">{t(project.summary)}</p>
          <dl className="case-meta">
            <div>
              <dt>{t(c('Mi participación', 'My contribution'))}</dt>
              <dd>{t(project.role)}</dd>
            </div>
            <div>
              <dt>{t(c('Contexto del proyecto', 'Project context'))}</dt>
              <dd>{t(project.period)}</dd>
            </div>
            <div>
              <dt>{t(c('Producto', 'Product'))}</dt>
              <dd>
                {project.links.length ? (
                  <div className="live-links">
                    {project.links.map((link) => (
                      <ExternalLink href={link.href} key={link.href}>
                        {link.label}
                      </ExternalLink>
                    ))}
                  </div>
                ) : (
                  t(
                    project.kind === 'pos'
                      ? c(
                          'Herramienta interna de Club León',
                          'Internal Club León tool',
                        )
                      : c(
                          'Proyecto documentado en el CV',
                          'Project documented in the CV',
                        ),
                  )
                )}
              </dd>
            </div>
          </dl>
        </section>
        <div
          className="case-hero-visual"
          style={{ viewTransitionName: `project-${project.kind}` }}
        >
          <ProjectVisual kind={project.kind} expanded />
        </div>
        <nav
          className="case-toc"
          aria-label={t(c('Contenido del caso', 'Case contents'))}
        >
          {sections.map(([id, label]) => (
            <Link href={`#${id}`} key={id}>
              {t(label)}
            </Link>
          ))}
        </nav>
        <section className="case-section" id="contexto">
          <Heading
            index="01"
            label="OVERVIEW / CONTEXT"
            title={c(
              'El problema y mi participación.',
              'The problem and my contribution.',
            )}
          />
          <div className="case-prose-grid">
            <div>
              <h3>{t(c('Contexto', 'Context'))}</h3>
              <p>{t(project.context)}</p>
              <h3 className="prose-subheading">
                {t(c('Problema', 'Problem'))}
              </h3>
              <p>{t(project.problem)}</p>
            </div>
            <div>
              <h3>{t(c('Mi trabajo', 'My work'))}</h3>
              <p>{t(project.contribution)}</p>
              <ul className="requirements-list">
                {project.requirements.map((requirement) => (
                  <li key={requirement.en}>
                    <Check size={17} />
                    {t(requirement)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="scope-grid">
            {(
              [
                [
                  c('Mi implementación', 'My implementation'),
                  project.scope.mine,
                ],
                [c('Equipo y límites', 'Team and limits'), project.scope.team],
                [
                  c('Sistemas conectados', 'Connected systems'),
                  project.scope.connected,
                ],
              ] as const
            ).map(([label, text]) => (
              <article key={label.en}>
                <h3>{t(label)}</h3>
                <p>{t(text)}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="case-section" id="arquitectura">
          <Heading
            index="02"
            label="SYSTEM ARCHITECTURE"
            title={c('Cómo se conectan las piezas.', 'How the pieces connect.')}
          />
          <Architecture project={project} />
          {project.kind === 'app' && <LoyaltyNote />}
        </section>
        <section className="case-section" id="decisiones">
          <Heading
            index="03"
            label="ENGINEERING CHALLENGES"
            title={c(
              'Problemas concretos. Decisiones explícitas.',
              'Concrete problems. Explicit decisions.',
            )}
          />
          <Decisions decisions={project.decisions} />
        </section>
        <section className="case-section" id="implementacion">
          <Heading
            index="04"
            label="IMPLEMENTATION"
            title={c('De las decisiones al código.', 'From decisions to code.')}
          />
          <div className="tags">
            {project.stack.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="implementation-steps">
            {project.implementation.map((step, index) => (
              <div key={step.en}>
                <span>0{index + 1}</span>
                <p>{t(step)}</p>
              </div>
            ))}
          </div>
          <div className="reliability">
            <h3>
              <ShieldCheck size={20} />
              {t(c('Seguridad y confiabilidad', 'Security and reliability'))}
            </h3>
            <p>{t(project.security)}</p>
          </div>
        </section>
        <section className="case-section" id="resultados">
          <Heading
            index="05"
            label="RESULTS / LESSONS"
            title={c('Qué entrega el sistema.', 'What the system delivers.')}
          />
          <div className="case-results">
            <ul className="result-list">
              {project.results.map((result) => (
                <li key={result.en}>
                  <Check size={19} />
                  {t(result)}
                </li>
              ))}
            </ul>
            <div>
              <h3>{t(c('Aprendizaje', 'Lessons learned'))}</h3>
              <p>{t(project.lessons)}</p>
            </div>
          </div>
        </section>
        <TransitionLink
          className="next-project"
          href={`/projects/${next.slug}`}
        >
          <div>
            <span className="eyebrow">
              {t(c('SIGUIENTE CASO', 'NEXT CASE'))} / {next.number}
            </span>
            <h2>{t(uiCopy(next.title))}</h2>
          </div>
          <ArrowUpRight />
        </TransitionLink>
      </div>
      <Contact />
    </main>
  );
}
