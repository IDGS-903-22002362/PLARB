'use client';
import { useId, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { careerStages } from '@/lib/career';
import { c } from '@/lib/projects';
import { usePreferences } from './preferences';
import { TechStrip } from './tech-stack';

const technologiesLabel = c('Tecnologías', 'Technologies');

/**
 * Career stages on a vertical line, newest first. Each stage shows one plain
 * sentence; opening it reveals what I did, the highlights and the stack.
 */
export function CareerTimeline() {
  const { t } = usePreferences();
  const uid = useId();
  const [open, setOpen] = useState<string[]>([careerStages[0].id]);
  const toggle = (id: string) =>
    setOpen((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id],
    );
  return (
    <ol className="career-timeline">
      {careerStages.map((stage) => {
        const expanded = open.includes(stage.id);
        const detail = `${uid}-${stage.id}`;
        return (
          <li
            key={stage.id}
            className={`career-stage ${expanded ? 'is-open' : ''} ${stage.current ? 'is-current' : ''}`}
          >
            <span className="career-period">{t(stage.period)}</span>
            <span className="career-rail" aria-hidden="true">
              <span className="career-node" />
            </span>
            <div className="career-card">
              <h3>
                <button
                  type="button"
                  className="career-toggle"
                  aria-expanded={expanded}
                  aria-controls={detail}
                  onClick={() => toggle(stage.id)}
                >
                  <span className="career-heading">
                    <span className="career-title">{t(stage.title)}</span>
                    <span className="career-role">{t(stage.role)}</span>
                  </span>
                  <ChevronDown className="career-chevron" aria-hidden="true" />
                </button>
              </h3>
              <p className="career-summary">{t(stage.summary)}</p>
              <div className="career-detail" id={detail} inert={!expanded}>
                <div className="career-detail-inner">
                  <ul className="career-points">
                    {stage.details.map((point) => (
                      <li key={point.en}>{t(point)}</li>
                    ))}
                  </ul>
                  {stage.highlights && (
                    <ul className="career-highlights">
                      {stage.highlights.map((highlight) => (
                        <li key={highlight.en}>{t(highlight)}</li>
                      ))}
                    </ul>
                  )}
                  {stage.stack && (
                    <TechStrip names={stage.stack} label={technologiesLabel} />
                  )}
                  {stage.links && (
                    <div className="timeline-links">
                      {stage.links.map((link) => (
                        <Link href={link.href} key={link.href}>
                          {t(link.label)}
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}
                  {stage.note && (
                    <span className="timeline-note">{t(stage.note)}</span>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
