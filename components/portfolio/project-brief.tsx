'use client';
import { CircleAlert, CircleCheckBig, History, Lightbulb } from 'lucide-react';
import { c, type Study } from '@/lib/projects';
import { usePreferences } from './preferences';

/** The four parts every case is told in, in reading order. */
export const storyParts = [
  {
    key: 'background',
    id: 'antecedentes',
    label: c('Antecedentes', 'Background'),
    Icon: History,
  },
  {
    key: 'problem',
    id: 'problema',
    label: c('Problema', 'Problem'),
    Icon: CircleAlert,
  },
  {
    key: 'solution',
    id: 'solucion',
    label: c('Solución', 'Solution'),
    Icon: Lightbulb,
  },
  {
    key: 'results',
    id: 'resultados',
    label: c('Resultados', 'Results'),
    Icon: CircleCheckBig,
  },
] as const;

/**
 * One sentence per part of the story. `card` is a compact list for the home
 * grid, `featured` a two-by-two grid for the featured project and `overview`
 * the four-step summary at the top of a case. Results always stand out.
 */
export default function ProjectBrief({
  project,
  variant,
}: {
  project: Study;
  variant: 'card' | 'featured' | 'overview';
}) {
  const { t } = usePreferences();
  return (
    <dl className={`project-brief is-${variant}`}>
      {storyParts.map(({ key, label, Icon }, index) => (
        <div key={key} className={`brief-part brief-${key}`}>
          <dt>
            <Icon aria-hidden="true" focusable="false" />
            {variant === 'overview' && (
              <span className="brief-step" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
            )}
            {t(label)}
          </dt>
          <dd>{t(project.brief[key])}</dd>
        </div>
      ))}
    </dl>
  );
}
