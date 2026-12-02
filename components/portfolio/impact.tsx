'use client';
import { useEffect, useRef, useState } from 'react';
import {
  BriefcaseBusiness,
  CalendarCheck,
  Check,
  CircleCheckBig,
  CreditCard,
  Database,
  Droplets,
  FlaskConical,
  GitCommitHorizontal,
  Heart,
  Layers,
  RefreshCw,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  TabletSmartphone,
  UserRound,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import {
  c,
  type Audience,
  type Benefit,
  type Copy,
  type Metric,
  type Outcome,
  type OutcomeIcon,
} from '@/lib/projects';
import { showPlaceholders } from '@/lib/portfolio-data';
import { usePreferences } from './preferences';

const outcomeIcons: Record<OutcomeIcon, LucideIcon> = {
  launch: Rocket,
  layers: Layers,
  devices: TabletSmartphone,
  shield: ShieldCheck,
  store: Store,
  payment: CreditCard,
  tests: FlaskConical,
  ai: Sparkles,
  automation: RefreshCw,
  matchday: CalendarCheck,
  roles: UsersRound,
  data: Database,
  version: GitCommitHorizontal,
  irrigation: Droplets,
};

export const audiences: Record<Audience, { label: Copy; Icon: LucideIcon }> = {
  fans: { label: c('Afición', 'Supporters'), Icon: Heart },
  staff: { label: c('Personal', 'Staff'), Icon: BriefcaseBusiness },
  customers: { label: c('Clientes', 'Customers'), Icon: ShoppingBag },
  users: { label: c('Usuarios', 'Users'), Icon: UserRound },
};

/** Figures that are pending stay out of the published build. */
export function visibleMetrics(metrics: Metric[]) {
  return metrics.filter((metric) => metric.value !== null || showPlaceholders);
}

const COUNT_DURATION = 1400;

/**
 * A number that counts up once it scrolls into view. The server renders the
 * final figure and screen readers only ever read that one; the animation is
 * skipped while motion is paused or reduced.
 */
export function CountUp({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const { locale, paused } = usePreferences();
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const node = ref.current;
    if (paused || !node || typeof IntersectionObserver === 'undefined') {
      setShown(value);
      return;
    }
    let frame = 0;
    let started = false;
    const run = (start: number) => {
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / COUNT_DURATION);
        setShown(value * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || started) return;
        if (!entry.isIntersecting) {
          // Below the fold: wait at zero until the reader gets there.
          setShown(0);
          return;
        }
        started = true;
        observer.disconnect();
        setShown(0);
        run(performance.now());
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, paused]);
  const format = (number: number) =>
    prefix +
    new Intl.NumberFormat(locale === 'es' ? 'es-MX' : 'en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(number) +
    suffix;
  return (
    <span className="count-up" ref={ref}>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

/** Key figures as stat tiles; pending ones show their placeholder. */
export function ImpactStats({
  metrics,
  variant = 'full',
}: {
  metrics: Metric[];
  variant?: 'full' | 'compact';
}) {
  const { t } = usePreferences();
  const shown = visibleMetrics(metrics);
  if (!shown.length) return null;
  return (
    <ul
      className={`impact-stats is-${variant}`}
      aria-label={t(c('Cifras clave', 'Key figures'))}
      data-reveal-group
    >
      {shown.map((metric) => (
        <li
          key={metric.label.en}
          className={`impact-stat ${metric.value === null ? 'is-pending' : ''}`}
          data-reveal
        >
          <span className="impact-value">
            {metric.value === null ? (
              t(metric.placeholder ?? c('[X]', '[X]'))
            ) : (
              <CountUp
                value={metric.value}
                decimals={metric.decimals}
                prefix={metric.prefix}
                suffix={metric.suffix}
              />
            )}
          </span>
          <span className="impact-label">{t(metric.label)}</span>
          {metric.value === null && (
            <span className="impact-pending">
              {t(c('Dato por confirmar', 'Figure to confirm'))}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Results as cards: an icon, a headline and one sentence each. */
export function OutcomeGrid({ outcomes }: { outcomes: Outcome[] }) {
  const { t } = usePreferences();
  return (
    <ul className="outcome-grid" data-reveal-group>
      {outcomes.map((outcome, index) => {
        const Icon = outcomeIcons[outcome.icon];
        return (
          <li key={outcome.title.en} className="outcome-card" data-reveal>
            <span className="outcome-icon" aria-hidden="true">
              <Icon />
            </span>
            <span className="outcome-index" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3>{t(outcome.title)}</h3>
            <p>{t(outcome.detail)}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** The result headlines as badges, for the top of a case. */
export function OutcomeBadges({ outcomes }: { outcomes: Outcome[] }) {
  const { t } = usePreferences();
  return (
    <ul className="outcome-badges" data-reveal-group>
      {outcomes.map((outcome) => (
        <li key={outcome.title.en} data-reveal>
          <CircleCheckBig aria-hidden="true" />
          {t(outcome.title)}
        </li>
      ))}
    </ul>
  );
}

/** What changed for each group of people who use the system. */
export function BenefitColumns({ benefits }: { benefits: Benefit[] }) {
  const { t } = usePreferences();
  return (
    <div className="benefit-columns" data-reveal-group>
      {benefits.map((benefit) => {
        const { Icon } = audiences[benefit.audience];
        return (
          <article
            key={benefit.title.en}
            className={`benefit-card benefit-${benefit.audience}`}
            data-reveal
          >
            <h4>
              <span className="benefit-icon" aria-hidden="true">
                <Icon />
              </span>
              {t(benefit.title)}
            </h4>
            <ul>
              {benefit.items.map((item) => (
                <li key={item.en}>
                  <Check aria-hidden="true" />
                  {t(item)}
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}

/** Who a project serves, as small tags. */
export function AudienceTags({ benefits }: { benefits: Benefit[] }) {
  const { t } = usePreferences();
  const unique = benefits
    .map((benefit) => benefit.audience)
    .filter((audience, index, all) => all.indexOf(audience) === index);
  return (
    <ul
      className="audience-tags"
      aria-label={t(c('Para quién es', 'Who it serves'))}
    >
      {unique.map((audience) => {
        const { label, Icon } = audiences[audience];
        return (
          <li key={audience} className={`audience-${audience}`}>
            <Icon aria-hidden="true" />
            {t(label)}
          </li>
        );
      })}
    </ul>
  );
}
