import { describe, it, expect } from 'vitest';
import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CaseStudy from '../components/portfolio/case-study';
import { SiteShell } from '../components/portfolio/shell';
import { studies } from '../lib/projects';
import { projectMetadata, siteOrigin, studySchema } from '../lib/metadata';
describe('Case studies', () => {
  it.each(studies)(
    '$slug renders a complete case and the next project',
    (project) => {
      const index = studies.indexOf(project);
      const next = studies[(index + 1) % studies.length];
      render(
        <SiteShell>
          <CaseStudy project={project} next={next} />
        </SiteShell>,
      );
      expect(
        screen.getByRole('heading', { level: 1, name: project.title }),
      ).toBeTruthy();
      for (const a of within(
        screen.getByRole('navigation', { name: 'Contenido del caso' }),
      ).getAllByRole('link')) {
        expect(
          document.querySelector(
            new URL(a.getAttribute('href')!, 'http://localhost').hash,
          ),
        ).not.toBeNull();
      }
      expect(
        screen
          .getByRole('link', {
            name: new RegExp('SIGUIENTE CASO.*' + next.number),
          })
          .getAttribute('href'),
      ).toBe('/projects/' + next.slug);
      const metadata = projectMetadata(project);
      expect(metadata.alternates?.canonical).toBe(
        siteOrigin + '/projects/' + project.slug,
      );
      expect(studySchema(project).creator['@id']).toBe(siteOrigin + '/#person');
      expect(projectMetadata(project).openGraph?.images).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            url: `${siteOrigin}/social/${project.slug}.png`,
          }),
        ]),
      );
      expect(
        screen.getByRole('heading', { name: 'Mi implementación' }),
      ).toBeTruthy();
      expect(
        screen.getByRole('heading', { name: 'Sistemas conectados' }),
      ).toBeTruthy();
    },
  );
  it.each(studies)(
    '$slug tells background, problem, solution and results in order',
    (project) => {
      render(
        <SiteShell>
          <CaseStudy project={project} next={studies[0]} />
        </SiteShell>,
      );
      const overview = screen.getByRole('region', {
        name: 'El caso en un vistazo',
      });
      expect(
        within(overview)
          .getAllByRole('term')
          .map((term) => term.textContent),
      ).toEqual(['01Antecedentes', '02Problema', '03Solución', '04Resultados']);
      expect(within(overview).getByText(project.brief.results.es)).toBeTruthy();
      const sections = [
        'antecedentes',
        'problema',
        'solucion',
        'resultados',
        'detalle-tecnico',
      ].map((id) => document.getElementById(id)!);
      for (let i = 1; i < sections.length; i++)
        expect(
          sections[i - 1].compareDocumentPosition(sections[i]) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
      expect(sections[1].textContent).toContain(project.challenges[0].es);
      expect(sections[2].textContent).toContain(project.features[0].es);
      for (const outcome of project.outcomes) {
        expect(sections[3].textContent).toContain(outcome.title.es);
        expect(sections[3].textContent).toContain(outcome.detail.es);
      }
      for (const benefit of project.benefits)
        for (const item of benefit.items)
          expect(sections[3].textContent).toContain(item.es);
      for (const metric of project.metrics)
        expect(sections[3].textContent).toContain(metric.label.es);
      for (const name of project.stack)
        expect(
          within(
            screen.getByRole('heading', { name: 'Con qué está construido' })
              .parentElement!,
          ).getByText(name),
        ).toBeTruthy();
    },
  );
  it('leads with key results and keeps pending figures as visible placeholders', () => {
    const project = studies[0];
    render(
      <SiteShell>
        <CaseStudy project={project} next={studies[1]} />
      </SiteShell>,
    );
    const hero = document.querySelector<HTMLElement>('.case-hero')!;
    for (const outcome of project.outcomes)
      expect(within(hero).getByText(outcome.title.es)).toBeTruthy();
    const results = document.getElementById('resultados')!;
    const figures = within(results).getByRole('list', { name: 'Cifras clave' });
    for (const metric of project.metrics)
      expect(figures.textContent).toContain(
        metric.value === null ? metric.placeholder!.es : String(metric.value),
      );
    expect(
      within(results).getAllByText('Dato por confirmar').length,
    ).toBe(project.metrics.filter((metric) => metric.value === null).length);
  });
  it('marks where the clips of each system go until they are added', () => {
    render(
      <SiteShell>
        <CaseStudy project={studies[1]} next={studies[2]} />
      </SiteShell>,
    );
    const solution = document.getElementById('solucion')!;
    expect(
      within(solution).getByRole('heading', { name: 'Míralo en acción' }),
    ).toBeTruthy();
    expect(
      within(solution).getAllByText('Espacio para video o GIF').length,
    ).toBeGreaterThan(0);
    expect(solution.textContent).toContain(
      'public/projects/clips/guarida-compra.mp4',
    );
  });
  it('updates architecture detail by keyboard activation', async () => {
    const user = userEvent.setup();
    render(
      <SiteShell>
        <CaseStudy project={studies[1]} next={studies[2]} />
      </SiteShell>,
    );
    const node = screen.getByRole('button', { name: /Webhooks/ });
    await act(async () => node.focus());
    await user.keyboard('{Enter}');
    expect(node.getAttribute('aria-pressed')).toBe('true');
    const panel = document.getElementById(node.getAttribute('aria-controls')!);
    expect(panel?.textContent).toContain('Comprueba importes');
    const ai = screen.getByRole('button', { name: /Gemini/ });
    await act(async () => ai.focus());
    await user.keyboard('{Enter}');
    expect(ai.getAttribute('aria-pressed')).toBe('true');
    expect(
      document.getElementById(ai.getAttribute('aria-controls')!)?.textContent,
    ).toContain('interpreta');
  });
  it('translates case content and navigation together', async () => {
    render(
      <SiteShell>
        <CaseStudy project={studies[0]} next={studies[1]} />
      </SiteShell>,
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Switch to English' }),
    );
    expect(
      screen.getByRole('heading', { name: 'What needed solving.' }),
    ).toBeTruthy();
    expect(screen.getByText(studies[0].brief.problem.en)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to work' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
  });
});
