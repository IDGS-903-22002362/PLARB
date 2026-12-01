'use client';
import { useId, useState, type CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { c, type Study } from '@/lib/projects';
import { usePreferences } from './preferences';
import { uiCopy } from '@/lib/ui-copy';

/**
 * System flow: one column per component and one row per numbered step, read
 * top to bottom. Selecting a component explains its role and isolates its
 * steps; below 860px the steps become a plain ordered list.
 */
export default function Architecture({ project }: { project: Study }) {
  const { t } = usePreferences();
  const uid = useId();
  const [active, setActive] = useState<string | null>(null);
  const column = (id: string) =>
    project.nodes.findIndex((node) => node.id === id);
  const name = (id: string) =>
    t(uiCopy(project.nodes[column(id)].title));
  const selected = project.nodes.find((node) => node.id === active);
  return (
    <figure
      className={`system-flow ${active ? 'has-selection' : ''}`}
      style={{ '--columns': project.nodes.length } as CSSProperties}
    >
      <figcaption className="flow-intro">{t(project.architecture)}</figcaption>
      <div className="flow-legend" aria-hidden="true">
        <span className="flow-legend-main">
          {t(c('Flujo principal', 'Main flow'))}
        </span>
        <span className="flow-legend-side">
          {t(c('En segundo plano o de solo lectura', 'Background or read-only'))}
        </span>
      </div>
      <div className="flow-diagram">
        <div className="flow-nodes">
          {project.nodes.map((node) => (
            <button
              key={node.id}
              type="button"
              className="flow-node"
              aria-pressed={node.id === active}
              aria-controls={`${uid}-detail`}
              aria-label={`${t(uiCopy(node.title))} ${t(node.label)}`}
              onClick={() =>
                setActive((current) => (current === node.id ? null : node.id))
              }
            >
              <strong>{t(uiCopy(node.title))}</strong>
              <span>{t(node.label)}</span>
            </button>
          ))}
        </div>
        <ol className="flow-steps">
          {project.flow.map((step, index) => {
            const from = column(step.from);
            const to = column(step.to);
            const start = Math.min(from, to);
            const end = Math.max(from, to);
            const involved = step.from === active || step.to === active;
            return (
              <li
                key={`${step.from}-${step.to}-${index}`}
                className={[
                  'flow-step',
                  to < from ? 'is-reverse' : '',
                  step.side ? 'is-side' : '',
                  involved ? 'is-involved' : '',
                ].join(' ')}
                style={
                  {
                    '--start': start + 1,
                    '--end': end + 2,
                    '--span': end - start + 1,
                  } as CSSProperties
                }
              >
                <span className="flow-route">
                  {name(step.from)}
                  <ArrowRight size={13} aria-hidden="true" />
                  <span className="sr-only">{t(c(' hacia ', ' to '))}</span>
                  {name(step.to)}
                </span>
                <span className="flow-label">
                  <span className="flow-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  {t(step.label)}
                </span>
                <span className="flow-arrow" aria-hidden="true" />
              </li>
            );
          })}
        </ol>
      </div>
      <div className="flow-detail" id={`${uid}-detail`} aria-live="polite">
        {selected ? (
          <>
            <strong>
              {t(uiCopy(selected.title))} · {t(selected.label)}
            </strong>
            <p>{t(selected.detail)}</p>
          </>
        ) : (
          <p className="flow-hint">
            {t(
              c(
                'Elige un componente para ver qué hace y resaltar sus pasos.',
                'Pick a component to see what it does and highlight its steps.',
              ),
            )}
          </p>
        )}
      </div>
    </figure>
  );
}
