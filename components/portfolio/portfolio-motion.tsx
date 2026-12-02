'use client';
import { useEffect, type RefObject } from 'react';
import { usePreferences } from './preferences';

/** Progressive enhancement: the server-rendered page is always readable. */
export function usePortfolioMotion(scope: RefObject<HTMLDivElement | null>) {
  const { paused } = usePreferences();
  useEffect(() => {
    if (paused || !scope.current) return;
    let disposed = false;
    let revert: (() => void) | undefined;
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (disposed || !scope.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const context = gsap.context(() => {
          const headlines = scope.current!.querySelectorAll(
            '.hero-role, .hero-copy h1, .case-hero h1',
          );
          if (headlines.length)
            gsap.from(headlines, {
              yPercent: 110,
              duration: 0.95,
              stagger: 0.08,
              ease: 'power4.out',
              clearProps: 'transform',
            });
          const meta = scope.current!.querySelectorAll(
            '.hero-description, .hero-actions, .case-subtitle, .case-summary, .case-meta',
          );
          if (meta.length)
            gsap.from(meta, {
              opacity: 0,
              duration: 0.28,
              stagger: 0.04,
              ease: 'power2.out',
              clearProps: 'opacity',
            });
          scope
            .current!.querySelectorAll<HTMLElement>('.project-media-cover')
            .forEach((cover) => {
              const planes = cover.querySelectorAll(
                '.cover-primary, .cover-secondary',
              );
              gsap.from(planes, {
                y: (index: number) => (index === 0 ? 28 : 48),
                rotationY: (index: number) => (index === 0 ? -10 : 10),
                duration: 1.15,
                stagger: 0.09,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: cover, start: 'top 88%', once: true },
              });
            });
          // Results and benefits rise in gently, one after another, the first
          // time they scroll into view.
          scope
            .current!.querySelectorAll<HTMLElement>('[data-reveal-group]')
            .forEach((group) => {
              const items = group.querySelectorAll('[data-reveal]');
              if (!items.length) return;
              gsap.from(items, {
                opacity: 0,
                y: 18,
                duration: 0.6,
                stagger: 0.07,
                ease: 'power3.out',
                clearProps: 'opacity,transform',
                scrollTrigger: { trigger: group, start: 'top 88%', once: true },
              });
            });
          scope
            .current!.querySelectorAll<HTMLElement>(
              '.architecture, .graph-edges',
            )
            .forEach((diagram) => {
              gsap.from(diagram, {
                opacity: 0.35,
                duration: 0.7,
                ease: 'power2.out',
                clearProps: 'opacity',
                scrollTrigger: {
                  trigger: diagram,
                  start: 'top 85%',
                  once: true,
                },
              });
            });
          gsap.fromTo(
            '.reading-progress',
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: { start: 0, end: 'max', scrub: 0.2 },
            },
          );
          ScrollTrigger.refresh();
        }, scope);
        revert = () => context.revert();
      })
      .catch(() => {
        /* Motion is optional; never hide content on import failure. */
      });
    return () => {
      disposed = true;
      revert?.();
    };
  }, [paused, scope]);
}
