import { describe, expect, it, vi } from 'vitest';
import { render, within } from '@testing-library/react';
import Portfolio from '../app/page';
import { studies, technologyGroups } from '../lib/projects';
import { logos, techLogos, type Logo } from '../lib/tech-logos';
vi.mock('../components/portfolio/system-scene', () => ({
  default: () => <div />,
}));

/** Technologies without a published mark: they get a neutral icon on purpose. */
const unbranded = ['Aplazo', 'Scrum', 'CI/CD básico'];

describe('Technology logos', () => {
  it('gives every technology the site names a logo or a deliberate neutral icon', () => {
    const names = new Set([
      ...studies.flatMap((study) => study.stack),
      ...technologyGroups.flatMap((group) => group.items),
    ]);
    for (const name of names) {
      if (unbranded.includes(name))
        expect(techLogos[name], name).toBeUndefined();
      else expect(techLogos[name]?.length, name).toBeGreaterThan(0);
    }
  });
  it('keeps every mark drawable in both themes', () => {
    for (const [key, logo] of Object.entries(logos) as [string, Logo][]) {
      expect(logo.path, key).toMatch(/^M[\d.-].*[\dzZ]$/);
      expect(logo.viewBox, key).toMatch(/^0 0 (24|128) \1$/);
      for (const colour of [logo.dark, logo.light])
        expect(colour, key).toMatch(/^(#[0-9A-F]{6}|currentColor)$/);
      // Multicolour marks redraw the same shape facet by facet.
      for (const part of logo.parts ?? []) {
        expect(part.d, key).toMatch(/^M[\d.-].*[zZ]$/);
        expect(part.fill, key).toMatch(/^#[0-9A-F]{6}$/);
      }
    }
    expect(logos.googleplay.parts).toHaveLength(4);
  });
  it('shows each logo beside its name in the stack section', () => {
    render(<Portfolio />);
    const stack = document.getElementById('stack')!;
    for (const name of technologyGroups.flatMap((group) => group.items)) {
      const chip = within(stack).getByText(name).closest('li')!;
      expect(chip.querySelector('svg'), name).not.toBeNull();
    }
  });
});
