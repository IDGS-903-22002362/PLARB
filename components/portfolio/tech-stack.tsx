'use client';
import type { CSSProperties } from 'react';
import {
  Code2,
  CreditCard,
  Infinity as InfinityIcon,
  IterationCw,
  type LucideIcon,
} from 'lucide-react';
import type { Copy } from '@/lib/projects';
import { logos, techLogos, type Logo, type LogoKey } from '@/lib/tech-logos';
import { uiCopy } from '@/lib/ui-copy';
import { usePreferences } from './preferences';

/** Technologies without a published mark get a neutral icon instead. */
const neutralIcons: Record<string, LucideIcon> = {
  Aplazo: CreditCard,
  Scrum: IterationCw,
  'CI/CD básico': InfinityIcon,
};

/** One brand mark, decorative: the text beside it names the brand. */
export function BrandLogo({ id }: { id: LogoKey }) {
  const logo: Logo = logos[id];
  const size = Number(logo.viewBox.split(' ')[2]);
  // Inset keeps the backdrop inside the mark's rounded corners.
  const inset = size / 60;
  return (
    <svg
      className="tech-logo"
      viewBox={logo.viewBox}
      aria-hidden="true"
      focusable="false"
      style={
        {
          '--logo-dark': logo.dark,
          '--logo-light': logo.light,
        } as CSSProperties
      }
    >
      {logo.backdrop && (
        <rect
          x={inset}
          y={inset}
          width={size - inset * 2}
          height={size - inset * 2}
          fill={logo.backdrop}
        />
      )}
      {logo.parts ? (
        logo.parts.map((part) => (
          <path key={part.d} d={part.d} fill={part.fill} />
        ))
      ) : (
        <path d={logo.path} />
      )}
    </svg>
  );
}

/** The mark(s) of one technology. Decorative: the visible label names it. */
export function TechMark({ name }: { name: string }) {
  const ids = techLogos[name];
  if (ids?.length)
    return (
      <span className="tech-mark">
        {ids.map((id) => (
          <BrandLogo key={id} id={id} />
        ))}
      </span>
    );
  const Icon = neutralIcons[name] ?? Code2;
  return (
    <span className="tech-mark is-neutral">
      <Icon aria-hidden="true" focusable="false" />
    </span>
  );
}

/** Technologies as chips: logo and name. */
export function TechList({
  names,
  label,
  className = '',
}: {
  names: readonly string[];
  label?: Copy;
  className?: string;
}) {
  const { t } = usePreferences();
  return (
    <ul
      className={`tech-list ${className}`.trim()}
      aria-label={label ? t(label) : undefined}
    >
      {names.map((name) => (
        <li key={name} className="tech-chip">
          <TechMark name={name} />
          <span>{t(uiCopy(name))}</span>
        </li>
      ))}
    </ul>
  );
}

/** Logos only, for prose that already names the technologies. */
export function TechStrip({
  names,
  label,
}: {
  names: readonly string[];
  label: Copy;
}) {
  const { t } = usePreferences();
  return (
    <ul className="tech-strip" aria-label={t(label)}>
      {names.map((name) => {
        const text = t(uiCopy(name));
        return (
          <li key={name} title={text}>
            <TechMark name={name} />
            <span className="sr-only">{text}</span>
          </li>
        );
      })}
    </ul>
  );
}
