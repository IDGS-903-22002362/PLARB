'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Braces,
  Check,
  Cloud,
  Code2,
  Copy as CopyIcon,
  Database,
  GitBranch,
  Smartphone,
} from 'lucide-react';
import { c, studies, technologyGroups } from '@/lib/projects';
import { featuredStudy, otherStudies, profile } from '@/lib/portfolio-data';
import { usePreferences } from './preferences';
import { uiCopy } from '@/lib/ui-copy';
import { CVLink } from './shell';
import HeroFace from './hero-face';
import { Contact } from './contact';
import { TechList, TechStrip } from './tech-stack';
import { getTypewriterSlice } from './mainframe/animationMath';
import { SectionHeading } from './section-heading';
import { ProfileSummary } from './profile-summary';
import { FeaturedProject, ProjectCard } from './project-card';
import { CareerTimeline } from './career-timeline';
import { Proposals } from './proposals';

export { SectionHeading };

const technologiesLabel = c('Tecnologías', 'Technologies');

const capabilities = [
  {
    icon: Code2,
    title: 'Frontend',
    text: c(
      'Catálogo, checkout y paneles de operación con React y Next.js. Experiencias fluidas, diseño de sistemas y Angular en comercio e IoT.',
      'Catalog, checkout and operational panels with React and Next.js. Fluid experiences, design systems and Angular in commerce and IoT.',
    ),
    stack: ['React', 'Next.js', 'Angular', 'TypeScript'],
    ref: 'La Guarida / POS',
    href: '/projects/la-guarida',
  },
  {
    icon: Braces,
    title: 'Backend',
    text: c(
      'APIs Express, cálculo de precios, reservas de inventario, validación de pagos y contratos de IA: el modelo interpreta, el backend conserva la evidencia.',
      'Express APIs, price calculation, inventory reservations, payment validation and AI contracts: the model interprets, the backend keeps the evidence.',
    ),
    stack: ['Node.js', 'Express', 'Stripe', 'Gemini'],
    ref: 'La Guarida',
    href: '/projects/la-guarida',
  },
  {
    icon: Smartphone,
    title: 'Mobile',
    text: c(
      'App oficial en Flutter con calendarios y notificaciones en tiempo real. Widgets nativos de Fiera Racha en Swift y Kotlin.',
      'Official Flutter app with real-time calendars and notifications. Native Fiera Racha widgets in Swift and Kotlin.',
    ),
    stack: ['Flutter', 'Dart', 'Swift', 'Kotlin'],
    ref: 'Club León FC',
    href: '/projects/club-leon-app',
  },
  {
    icon: Database,
    title: c('Datos', 'Data'),
    text: c(
      'Reservas transaccionales en Firebase; SQL Server con Entity Framework y MySQL con SQLAlchemy para operación crítica.',
      'Transactional reservations in Firebase; SQL Server with Entity Framework and MySQL with SQLAlchemy for critical operations.',
    ),
    stack: [
      'Firebase',
      'SQL Server',
      'Entity Framework',
      'MySQL',
      'SQLAlchemy',
    ],
    ref: 'Commerce & IoT / POS',
    href: '/projects/commerce-iot',
  },
  {
    icon: Cloud,
    title: 'Cloud',
    text: c(
      'Cloud Functions, autenticación Firebase y servicios distribuidos que conectan tienda, app móvil y operación en estadio.',
      'Cloud Functions, Firebase authentication and distributed services connecting store, mobile app and stadium operations.',
    ),
    stack: ['Google Cloud', 'Firebase'],
    ref: 'Club León',
    href: '/projects/club-leon-app',
  },
  {
    icon: GitBranch,
    title: c('Entrega', 'Delivery'),
    text: c(
      'Git/GitHub para versionado, GitHub Actions para integración continua y validación estricta de contratos de APIs.',
      'Git/GitHub for versioning, GitHub Actions for continuous integration and strict API contract validation.',
    ),
    stack: ['Git', 'GitHub', 'GitHub Actions', 'Zod'],
    ref: c('Herramientas de trabajo', 'Working tools'),
    href: '#stack',
  },
];

const engineeringTabs = [
  c('Inventario concurrente', 'Concurrent inventory'),
  c('IA aplicada', 'Applied AI'),
  c('Confirmación de pagos', 'Payment confirmation'),
  c('Reglas de precio', 'Pricing rules'),
];

function EngineeringApproach() {
  const { t } = usePreferences();
  const [selected, setSelected] = useState(0);
  const decisions = studies[1].decisions;
  const decision = decisions[selected];
  const last = decisions.length - 1;
  return (
    <section className="section engineering-section" id="ingenieria">
      <div className="shell">
        <SectionHeading
          index="06"
          label="ENGINEERING APPROACH"
          title={c(
            'Las decisiones detrás del sistema.',
            'The decisions behind the system.',
          )}
          description={c(
            'Cuatro decisiones de La Guarida. Un flujo transaccional se entiende mejor cuando también se diseñan sus excepciones, incluida la IA acotada.',
            'Four decisions from La Guarida. A transactional flow is better understood when its exceptions are engineered too, including bounded AI.',
          )}
        />
        <div
          className="decision-tabs"
          role="tablist"
          aria-label={t(c('Decisiones de La Guarida', 'La Guarida decisions'))}
        >
          {engineeringTabs.map((label, index) => (
            <button
              key={label.en}
              role="tab"
              id={`decision-tab-${index}`}
              aria-controls="decision-panel"
              aria-selected={selected === index}
              tabIndex={selected === index ? 0 : -1}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => {
                let next = selected;
                if (event.key === 'ArrowRight')
                  next = (selected + 1) % decisions.length;
                else if (event.key === 'ArrowLeft')
                  next = (selected + last) % decisions.length;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = last;
                else return;
                event.preventDefault();
                setSelected(next);
                document.getElementById(`decision-tab-${next}`)?.focus();
              }}
            >
              <span>0{index + 1}</span>
              {t(label)}
            </button>
          ))}
        </div>
        <div
          className="decision-panel"
          id="decision-panel"
          role="tabpanel"
          aria-labelledby={`decision-tab-${selected}`}
          tabIndex={0}
        >
          <h3>{t(decision.title)}</h3>
          <dl>
            {[
              [c('Problema', 'Problem'), decision.problem],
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
          <p className="decision-outcome">
            <Check size={18} aria-hidden="true" />
            {t(decision.outcome)}
          </p>
          <Link className="text-link" href="/projects/la-guarida#decisiones">
            {t(c('Ver el caso de La Guarida', 'Open the La Guarida case'))}
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}

const HERO_TYPEWRITER_COPY = c(
  'Qué gusto que pases por aquí. Hago software para personas.\nAhora, ¿qué vamos a construir?',
  'Glad you stopped in. I make software for people.\nNow, what are we building?',
);

export default function Home() {
  const { t, paused } = usePreferences();
  const [elapsedMs, setElapsedMs] = useState(10000);
  const [copied, setCopied] = useState(false);
  const [reactionTrigger, setReactionTrigger] = useState(0);

  const triggerReaction = useCallback(() => {
    setReactionTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (paused) return;

    const start = performance.now();
    const timer = window.setInterval(() => {
      const diff = performance.now() - start;
      setElapsedMs(diff);
      if (diff > 3200) {
        window.clearInterval(timer);
      }
    }, 28);

    return () => window.clearInterval(timer);
  }, [paused]);

  const fullHeroText = t(HERO_TYPEWRITER_COPY);
  const { text: typedText } = getTypewriterSlice(
    fullHeroText,
    paused ? 10000 : elapsedMs,
    24,
  );
  const typedLines = typedText.split('\n');

  const handleCopyEmail = async () => {
    triggerReaction();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(profile.email);
      }
    } catch {
      // Fallback handled via state
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <main id="contenido">
      <section className="hero mainframe-studio-bg">
        <div className="shell hero-shell">
          <div className="hero-topline">
            <span className="eyebrow hero-location">
              <span className="live-dot" />
              LEÓN, MÉXICO · MAINFRAME EDITION / 2026
            </span>
          </div>
          <div className="hero-grid">
            <div className="hero-copy">
              <h1 className="hero-heading">
                <span className="hero-kicker">
                  <span className="hero-intro-line">
                    {t(
                      c(
                        'Hola, mi nombre es Beto —',
                        'Hey there, my name is Beto —',
                      ),
                    )}
                  </span>
                  <span className="hero-intro-subline">
                    {t(
                      c(
                        'Luis Alberto Rosas · Tech Lead Full-Stack',
                        'Luis Alberto Rosas · Full-Stack Tech Lead',
                      ),
                    )}
                  </span>
                </span>
                <span className="hero-headline hero-typewriter-block">
                  <span>{typedLines[0] ?? ''}</span>
                  {typedLines.length > 1 && (
                    <>
                      <br />
                      <span>{typedLines[1]}</span>
                    </>
                  )}
                  <span className="typewriter-cursor" aria-hidden="true" />
                </span>
              </h1>
              <p className="hero-description">
                {t(
                  c(
                    'Diseño y construyo software que la gente usa todos los días: apps, tiendas en línea y sistemas para operar un negocio. Hoy dirijo la tecnología de la app oficial de Club León, su tienda La Guarida y el punto de venta del estadio, con una meta clara: que la afición y el personal del club vivan una experiencia sencilla y confiable.',
                    'I design and build software people use every day: apps, online stores and systems that run a business. Today I lead the technology behind Club León’s official app, its La Guarida store and the stadium point of sale, with one clear goal: a simple, reliable experience for supporters and club staff alike.',
                  ),
                )}
              </p>
              <div className="hero-actions mainframe-actions">
                <div className="mainframe-pill-row">
                  <Link
                    className="button primary mainframe-pill"
                    href="#destacado"
                    onClick={triggerReaction}
                  >
                    {t(c('Ver proyecto destacado', 'See featured project'))}
                    <ArrowDown size={16} />
                  </Link>
                  <Link
                    className="button primary mainframe-pill"
                    href="#perfil"
                    onClick={triggerReaction}
                  >
                    {t(c('Mi perfil en 1 minuto', 'My profile in 1 minute'))}
                  </Link>
                  <Link
                    className="button primary mainframe-pill"
                    href="#contacto"
                    onClick={triggerReaction}
                  >
                    {t(c('Enviar un saludo', 'Send a brief hello'))}
                  </Link>
                </div>
                <div className="mainframe-pill-row">
                  <CVLink className="button primary mainframe-pill" />
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="button secondary mainframe-outline-pill"
                    aria-label={t(
                      c(
                        `Copiar correo ${profile.email}`,
                        `Copy email ${profile.email}`,
                      ),
                    )}
                  >
                    <span>
                      {copied ? (
                        <>
                          {t(c('Copiado:', 'Copied:'))} {profile.email}
                        </>
                      ) : (
                        <>
                          {t(c('Contacto directo:', 'Reach me:'))}{' '}
                          <span className="pill-underline">{profile.email}</span>
                        </>
                      )}
                    </span>
                    {copied ? <Check size={15} /> : <CopyIcon size={15} />}
                  </button>
                </div>
              </div>
            </div>
            <HeroFace reactionTrigger={reactionTrigger} />
          </div>
          <div className="hero-bottom">
            <div className="domain-strip">
              {[
                ['WEB', Code2],
                ['MOBILE', Smartphone],
                ['BACKEND', Braces],
                ['CLOUD', Cloud],
              ].map(([label, Icon]) => {
                const Symbol = Icon as typeof Code2;
                return (
                  <span key={t(uiCopy(String(label)))}>
                    <Symbol size={16} />
                    {String(label)}
                  </span>
                );
              })}
            </div>
            <Link
              className="hero-scroll"
              href="#proyectos"
              onClick={triggerReaction}
            >
              <span>{t(c('DESLIZA PARA EXPLORAR', 'SCROLL TO EXPLORE'))}</span>
              <ArrowDown size={16} />
            </Link>
          </div>
        </div>
      </section>
      <section className="proof-band">
        <div className="shell proof-inner">
          <div className="proof-company">
            <Image
              unoptimized
              src="/projects/leon-crest.png"
              alt="Club León"
              width="40"
              height="48"
            />
            <div>
              <span className="eyebrow">CLUB LEÓN · MAINFRAME CASEBOOK</span>
              <strong>
                {t(c('Software en producción', 'Software in production'))}
              </strong>
            </div>
          </div>
          <p>
            <span>01</span>
            {t(c('App oficial', 'Official app'))}
          </p>
          <p>
            <span>02</span>La Guarida
          </p>
          <p>
            <span>03</span>
            {t(c('Concesiones', 'Concessions'))}
          </p>
          <span className="proof-end">WEB · iOS · ANDROID</span>
        </div>
      </section>
      <ProfileSummary />
      <section className="section work-section shell" id="proyectos">
        <SectionHeading
          index="02"
          label="SELECTED WORK"
          title={c(
            'Proyectos que la gente usa todos los días.',
            'Projects people use every day.',
          )}
          description={c(
            'Tres sistemas de Club León en producción y un proyecto previo. Cada uno se resume en cuatro puntos —antecedentes, problema, solución y resultados— y abre un caso completo.',
            'Three Club León systems in production and a previous project. Each one is summed up in four points —background, problem, solution and results— and opens a full case.',
          )}
        />
        <FeaturedProject project={featuredStudy} />
        <h3 className="work-subheading">
          {t(c('Más proyectos', 'More projects'))}
        </h3>
        <ul className="project-grid">
          {otherStudies.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </ul>
      </section>
      <section className="section experience-section shell" id="experiencia">
        <SectionHeading
          index="03"
          label="CAREER"
          title={c(
            'Trayectoria construida en producción.',
            'A track record built in production.',
          )}
          description={c(
            'Abre cada etapa para ver qué hice, qué logré y con qué herramientas.',
            'Open each stage to see what I did, what I achieved and which tools I used.',
          )}
        />
        <CareerTimeline />
      </section>
      <Proposals />
      <div className="technical-divider shell">
        <span className="eyebrow">
          {t(c('PARA PERFILES TÉCNICOS', 'FOR TECHNICAL READERS'))}
        </span>
        <p>
          {t(
            c(
              'Lo que sigue detalla capacidades, decisiones de ingeniería y tecnologías. La historia de cada proyecto ya está arriba.',
              'What follows details capabilities, engineering decisions and technologies. Each project’s story is already above.',
            ),
          )}
        </p>
      </div>
      <section className="section capabilities-section shell" id="capacidades">
        <SectionHeading
          index="05"
          label="ENGINEERING CAPABILITIES"
          title={c(
            'De la pantalla al servicio sin fricción.',
            'From screen to service without friction.',
          )}
        />
        <div className="capability-grid">
          {capabilities.map(
            ({ icon: Icon, title, text, stack, ref, href }, i) => (
              <article key={i}>
                <div className="capability-top">
                  <Icon size={23} strokeWidth={1.5} />
                  <span>0{i + 1}</span>
                </div>
                <h3>
                  {typeof title === 'string' ? t(uiCopy(title)) : t(title)}
                </h3>
                <p>{t(text)}</p>
                <TechStrip names={stack} label={technologiesLabel} />
                <Link href={href}>
                  {typeof ref === 'string' ? ref : t(ref)}
                  <ArrowUpRight size={15} />
                </Link>
              </article>
            ),
          )}
        </div>
      </section>
      <EngineeringApproach />
      <section className="section stack-section shell" id="stack">
        <SectionHeading
          index="07"
          label="TECHNOLOGIES"
          title={c(
            'Stack de producción con propósito.',
            'Production stack with purpose.',
          )}
        />
        <div className="stack-groups">
          {technologyGroups.map((group) => (
            <div key={group.title.en}>
              <h3>{t(group.title)}</h3>
              <TechList names={group.items} className="stack-list" />
            </div>
          ))}
        </div>
      </section>
      <section className="section about-section shell" id="sobre-mi">
        <div>
          <span className="eyebrow">
            <span className="section-number">08</span>
            {t(c('SOBRE MÍ', 'ABOUT'))}
          </span>
          <h2>
            Luis Alberto
            <br />
            Rosas Bocanegra<span className="blue-period">.</span>
          </h2>
          <p>
            {t(
              c(
                'Me gusta que la tecnología se note en la experiencia y no en la complejidad: una talla que sí estaba disponible, un cobro correcto, un inventario al día y un aviso que te lleva justo a donde querías ir.',
                'I like technology to show in the experience, not in the complexity: a size that really was available, a correct charge, up-to-date inventory and a notification that takes you exactly where you wanted to go.',
              ),
            )}
          </p>
          <p>
            {t(
              c(
                'Trabajo de la pantalla al servidor y siempre empiezo por las personas: qué necesita quien atiende un puesto en pleno partido, qué espera un aficionado al abrir la app. Cuando uso inteligencia artificial, la pongo a ayudar con datos reales; nunca a inventar cifras ni a tomar decisiones que le tocan al sistema.',
                'I work from the screen to the server and always start with people: what someone running a stand mid-match needs, what a supporter expects when opening the app. When I use artificial intelligence, I put it to work on real data; never inventing figures or making decisions that belong to the system.',
              ),
            )}
          </p>
          <CVLink className="text-link" />
        </div>
        <div className="about-facts">
          <div>
            <h3>{t(c('Formación', 'Education'))}</h3>
            <p>
              <span>2024 — 2026</span>
              {t(
                c(
                  'Ingeniería en Desarrollo y Gestión de Software',
                  'Engineering in Software Development & Management',
                ),
              )}
            </p>
            <p>
              <span>2022 — 2024</span>
              {t(
                c(
                  'TSU en Desarrollo de Software Multiplataforma',
                  'Associate degree in Multiplatform Software Development',
                ),
              )}
            </p>
            <small>Universidad Tecnológica de León</small>
          </div>
          <div className="about-secondary">
            <div>
              <h3>{t(c('Idiomas', 'Languages'))}</h3>
              <p>
                {t(c('Inglés B2', 'English B2'))}
                <small>TOEFL</small>
              </p>
              <p>
                {t(c('Francés B2', 'French B2'))}
                <small>DELF</small>
              </p>
            </div>
            <div>
              <h3>
                {t(c('Cursos y certificaciones', 'Courses & certifications'))}
              </h3>
              <p>
                Scrum Developer Certified<small>TestingProgram · 2023</small>
              </p>
              <p>
                {t(c('Redes CCNA', 'CCNA networking'))}
                <small>Cisco NetAcad · 2022</small>
              </p>
            </div>
          </div>
        </div>
      </section>
      <Contact />
    </main>
  );
}
