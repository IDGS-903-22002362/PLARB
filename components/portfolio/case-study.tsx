'use client';
import { useId, useState, type ReactNode } from 'react';
import Link from 'next/link';
import TransitionLink from './transition-link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react';
import { c, type Copy, type Decision, type Study } from '@/lib/projects';
import { usePreferences } from './preferences';
import { uiCopy } from '@/lib/ui-copy';
import { ProductLinks } from './shell';
import Architecture from './architecture';
import ProjectVisual from './project-visual';
import { Contact } from './contact';
import ProjectAsciiBackground from './project-ascii-background';
import ProjectBrief, { storyParts } from './project-brief';
import { TechList } from './tech-stack';
import ProjectClips from './project-clips';
import {
  BenefitColumns,
  ImpactStats,
  OutcomeBadges,
  OutcomeGrid,
} from './impact';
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
      <h4>
        {t(
          c(
            'Puntos con historial y control de reintentos.',
            'Points with history and retry control.',
          ),
        )}
      </h4>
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
            <h4>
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
            </h4>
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
/** A titled block inside the technical appendix. */
function TechnicalBlock({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title: Copy;
  children: ReactNode;
}) {
  const { t } = usePreferences();
  return (
    <div className="technical-block" id={id}>
      <h3 className="technical-heading">
        <span aria-hidden="true">{index}</span>
        {t(title)}
      </h3>
      {children}
    </div>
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
  const overviewId = `${useId()}-overview`;
  const [background, problem, solution, results] = storyParts;
  const sections = [
    ...storyParts.map((part) => [part.id, part.label] as const),
    ['detalle-tecnico', c('Detalle técnico', 'Technical detail')] as const,
  ];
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
                  <ProductLinks links={project.links} />
                ) : (
                  t(
                    c(
                      'Proyecto documentado en el CV',
                      'Project documented in the CV',
                    ),
                  )
                )}
              </dd>
            </div>
          </dl>
          <div className="case-impact">
            <span className="eyebrow">
              {t(c('Resultados clave', 'Key results'))}
            </span>
            <OutcomeBadges outcomes={project.outcomes} />
            <Link className="text-link" href={`#${results.id}`}>
              {t(c('Ver todos los resultados', 'See all results'))}
              <ArrowDown size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
        <section className="case-overview" aria-labelledby={overviewId}>
          <h2 className="eyebrow case-overview-title" id={overviewId}>
            {t(c('El caso en un vistazo', 'The case at a glance'))}
          </h2>
          <ProjectBrief project={project} variant="overview" />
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
          {sections.map(([id, label], index) => (
            <Link href={`#${id}`} key={id}>
              <span aria-hidden="true">0{index + 1}</span>
              {t(label)}
            </Link>
          ))}
        </nav>
        <section className="case-section case-story" id={background.id}>
          <Heading
            index="01"
            label="BACKGROUND"
            title={c(
              'De dónde parte el proyecto.',
              'Where the project starts.',
            )}
          />
          <div className="story-grid">
            <p className="story-lead">{t(project.background)}</p>
            <dl className="story-facts">
              <div>
                <dt>
                  <Users aria-hidden="true" />
                  {t(c('Quién lo usa', 'Who uses it'))}
                </dt>
                <dd>{t(project.users)}</dd>
              </div>
              <div>
                <dt>
                  <UserRound aria-hidden="true" />
                  {t(c('Mi rol', 'My role'))}
                </dt>
                <dd>{t(project.myRole)}</dd>
              </div>
            </dl>
          </div>
        </section>
        <section className="case-section case-story" id={problem.id}>
          <Heading
            index="02"
            label="PROBLEM"
            title={c('Qué había que resolver.', 'What needed solving.')}
          />
          <div className="story-grid">
            <p className="story-lead">{t(project.problem)}</p>
            <div className="story-panel">
              <h3 className="story-subheading">
                {t(c('Retos concretos', 'Specific challenges'))}
              </h3>
              <ol className="challenge-list">
                {project.challenges.map((challenge, index) => (
                  <li key={challenge.en}>
                    <span aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <p>{t(challenge)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
        <section className="case-section case-story" id={solution.id}>
          <Heading
            index="03"
            label="SOLUTION"
            title={c('Qué se construyó.', 'What was built.')}
          />
          <div className="story-grid">
            <p className="story-lead">{t(project.solution)}</p>
            <div className="story-panel">
              <h3 className="story-subheading">
                {t(c('Qué incluye', 'What it includes'))}
              </h3>
              <ul className="feature-list">
                {project.features.map((feature) => (
                  <li key={feature.en}>
                    <Check size={17} aria-hidden="true" />
                    {t(feature)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="story-stack">
            <h3 className="story-subheading">
              {t(c('Con qué está construido', 'What it is built with'))}
            </h3>
            <TechList names={project.stack} />
          </div>
          <ProjectClips kind={project.kind} />
        </section>
        <section
          className="case-section case-story case-results-section"
          id={results.id}
        >
          <Heading
            index="04"
            label="RESULTS"
            title={c('Qué se logró.', 'What was achieved.')}
          />
          <ImpactStats metrics={project.metrics} />
          <OutcomeGrid outcomes={project.outcomes} />
          <div className="case-results">
            <div className="result-benefits">
              <h3 className="story-subheading">
                {t(
                  c('Qué cambia para quien lo usa', 'What changes for the people who use it'),
                )}
              </h3>
              <BenefitColumns benefits={project.benefits} />
            </div>
            <div className="result-aside">
              <h3>{t(c('Aprendizaje', 'Lessons learned'))}</h3>
              <p>{t(project.lessons)}</p>
              {project.links.length > 0 && (
                <div className="result-links">
                  <span>{t(c('Verlo en vivo', 'See it live'))}</span>
                  <ProductLinks links={project.links} />
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="case-section case-technical" id="detalle-tecnico">
          <Heading
            index="05"
            label="TECHNICAL DETAIL"
            title={c('Para perfiles técnicos.', 'For technical readers.')}
          />
          <p className="technical-intro">
            {t(
              c(
                'La historia termina en los resultados. Esta parte es para quien quiera ver cómo funciona por dentro: arquitectura, decisiones de ingeniería e implementación.',
                'The story ends with the results. This part is for anyone who wants to see how it works inside: architecture, engineering decisions and implementation.',
              ),
            )}
          </p>
          <TechnicalBlock
            id="arquitectura"
            index="5.1"
            title={c('Cómo se conectan las piezas', 'How the pieces connect')}
          >
            <Architecture project={project} />
            {project.kind === 'app' && <LoyaltyNote />}
          </TechnicalBlock>
          <TechnicalBlock
            id="decisiones"
            index="5.2"
            title={c('Decisiones de ingeniería', 'Engineering decisions')}
          >
            <Decisions decisions={project.decisions} />
          </TechnicalBlock>
          <TechnicalBlock
            id="implementacion"
            index="5.3"
            title={c('Alcance e implementación', 'Scope and implementation')}
          >
            <div className="scope-grid">
              {(
                [
                  [
                    c('Mi implementación', 'My implementation'),
                    project.scope.mine,
                  ],
                  [
                    c('Equipo y límites', 'Team and limits'),
                    project.scope.team,
                  ],
                  [
                    c('Sistemas conectados', 'Connected systems'),
                    project.scope.connected,
                  ],
                ] as const
              ).map(([label, text]) => (
                <article key={label.en}>
                  <h4>{t(label)}</h4>
                  <p>{t(text)}</p>
                </article>
              ))}
            </div>
            <div className="technical-columns">
              <div>
                <h4 className="technical-subheading">
                  {t(c('Requisitos', 'Requirements'))}
                </h4>
                <ul className="requirements-list">
                  {project.requirements.map((requirement) => (
                    <li key={requirement.en}>
                      <Check size={17} aria-hidden="true" />
                      {t(requirement)}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="technical-subheading">
                  {t(c('Implementación', 'Implementation'))}
                </h4>
                <ol className="implementation-steps">
                  {project.implementation.map((step, index) => (
                    <li key={step.en}>
                      <span aria-hidden="true">0{index + 1}</span>
                      <p>{t(step)}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="reliability">
              <h4>
                <ShieldCheck size={20} aria-hidden="true" />
                {t(c('Seguridad y confiabilidad', 'Security and reliability'))}
              </h4>
              <p>{t(project.security)}</p>
            </div>
          </TechnicalBlock>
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
