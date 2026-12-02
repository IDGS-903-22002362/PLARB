'use client';
import { visibleSocialLinks, type SocialLink } from '@/lib/portfolio-data';
import { c } from '@/lib/projects';
import { usePreferences } from './preferences';
import { BrandLogo } from './tech-stack';

/**
 * Links to professional profiles, configured in lib/portfolio-data.ts. Renders
 * nothing until at least one profile is enabled there.
 */
export function SocialLinks({
  variant,
  links = visibleSocialLinks,
}: {
  variant: 'header' | 'contact' | 'footer';
  links?: SocialLink[];
}) {
  const { t } = usePreferences();
  if (!links.length) return null;
  return (
    <ul
      className={`social-links is-${variant}`}
      aria-label={t(c('Perfiles profesionales', 'Professional profiles'))}
    >
      {links.map((link) => (
        <li key={link.id}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={
              variant === 'header'
                ? `${link.label} ${t(c('(nueva pestaña)', '(new tab)'))}`
                : undefined
            }
            title={t(c('Se abre en una pestaña nueva', 'Opens in a new tab'))}
          >
            <BrandLogo id={link.id} />
            {variant !== 'header' && <span>{link.label}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
