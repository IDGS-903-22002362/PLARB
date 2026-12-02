import { studies, type Study } from './projects';

export const profile = {
  name: 'Luis Alberto Rosas Bocanegra',
  brand: 'luisrosas',
  title: 'Ingeniero en Desarrollo y Gestión de Software',
  email: 'ingluisrosascontacto@gmail.com',
  phone: '+52 477 353 8866',
  phoneHref: 'tel:+524773538866',
  cv: '/Luis-Alberto-Rosas-CV.pdf',
};

export type SocialLink = {
  id: 'linkedin' | 'github';
  label: string;
  href: string;
  enabled: boolean;
};

/**
 * Optional professional profiles, shown in the header, the contact section
 * and the footer. Each one appears only when `enabled` is true and `href` is
 * a full URL; with none enabled, those spots render nothing.
 */
export const socialLinks: SocialLink[] = [
  { id: 'linkedin', label: 'LinkedIn', href: '', enabled: false },
  { id: 'github', label: 'GitHub', href: '', enabled: false },
];

export const visibleSocialLinks = socialLinks.filter(
  (link) => link.enabled && link.href !== '',
);

/**
 * The case shown first and largest on the home page. Any slug from
 * lib/projects.ts works; its `spotlight` text explains why it is featured.
 */
export const featuredProjectSlug: Study['slug'] = 'club-leon-app';

/** The featured case first, then the rest in their usual order. */
export const featuredStudy =
  studies.find((study) => study.slug === featuredProjectSlug) ?? studies[0];
export const otherStudies = studies.filter((study) => study !== featuredStudy);

/**
 * Pending placeholders ("[X descargas]" figures and empty video slots) show
 * while developing and stay hidden in the published build, so an unfinished
 * figure never reaches visitors. Set it to `true` to publish them as well, or
 * to `false` to hide them everywhere.
 */
export const showPlaceholders = process.env.NODE_ENV !== 'production';
