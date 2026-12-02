'use client';
import { ArrowUpRight, Star } from 'lucide-react';
import { c, type Study } from '@/lib/projects';
import { uiCopy } from '@/lib/ui-copy';
import { usePreferences } from './preferences';
import { ProductLinks } from './shell';
import ProjectVisual from './project-visual';
import ProjectBrief from './project-brief';
import TransitionLink from './transition-link';
import { TechList } from './tech-stack';
import { AudienceTags, ImpactStats } from './impact';

const technologiesLabel = c('Tecnologías', 'Technologies');

function CardFooter({ project, title }: { project: Study; title: string }) {
  const { t } = usePreferences();
  return (
    <div className="project-card-footer">
      <span className={`status ${project.kind === 'iot' ? 'historical' : ''}`}>
        <i />
        {t(project.status)}
      </span>
      {project.links.length > 0 && <ProductLinks links={project.links} />}
      <TransitionLink
        className="project-card-link"
        href={`/projects/${project.slug}`}
        aria-label={`${t(c('Ver caso', 'View case'))}: ${title}`}
      >
        {t(c('Ver caso', 'View case'))}
        <ArrowUpRight size={18} aria-hidden="true" />
      </TransitionLink>
    </div>
  );
}

/** A case on the home grid: who it serves, four short points and its stack. */
export function ProjectCard({ project }: { project: Study }) {
  const { t } = usePreferences();
  const title = t(uiCopy(project.title));
  return (
    <li className={`project-card project-card-${project.kind}`}>
      <ProjectVisual kind={project.kind} />
      <div className="project-card-body">
        <AudienceTags benefits={project.benefits} />
        <h3>{title}</h3>
        <p className="project-card-subtitle">{t(project.subtitle)}</p>
        <ProjectBrief project={project} variant="card" />
        <TechList
          names={project.stack.slice(0, 4)}
          label={technologiesLabel}
          className="project-card-stack"
        />
        <CardFooter project={project} title={title} />
      </div>
    </li>
  );
}

/** The flagship case, larger and first: why it matters and its key figures. */
export function FeaturedProject({ project }: { project: Study }) {
  const { t } = usePreferences();
  const title = t(uiCopy(project.title));
  return (
    <article
      className={`project-card project-card-featured project-card-${project.kind}`}
      id="destacado"
      aria-labelledby="featured-project-title"
    >
      <div className="featured-visual">
        <span className="featured-badge">
          <Star aria-hidden="true" />
          {t(c('Proyecto destacado', 'Featured project'))}
        </span>
        <ProjectVisual kind={project.kind} />
      </div>
      <div className="project-card-body featured-body">
        <AudienceTags benefits={project.benefits} />
        <h3 id="featured-project-title">{title}</h3>
        <p className="project-card-subtitle">{t(project.subtitle)}</p>
        {project.spotlight && (
          <p className="featured-why">
            <strong>
              {t(c('Por qué es mi proyecto estrella', 'Why it’s my flagship'))}
            </strong>
            {t(project.spotlight)}
          </p>
        )}
        <ImpactStats metrics={project.metrics} variant="compact" />
        <ProjectBrief project={project} variant="featured" />
        <CardFooter project={project} title={title} />
      </div>
    </article>
  );
}
