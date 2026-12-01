'use client';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/lib/portfolio-data';
import { c } from '@/lib/projects';
import { usePreferences } from './preferences';
import { CVLink } from './shell';
export function Contact() {
  const { t } = usePreferences();
  return (
    <section className="contact-section shell" id="contacto">
      <div>
        <span className="eyebrow">
          {t(
            c(
              'CONTACTO / SIGUIENTE CONVERSACIÓN',
              'CONTACT / NEXT CONVERSATION',
            ),
          )}
        </span>
        <h2>
          {t(
            c(
              'Buen gusto confirmado. ¿Qué construimos?',
              'Good taste confirmed. What are we building?',
            ),
          )}
        </h2>
        <p>
          {t(
            c(
              'Interfaces en tiempo real, servicios transaccionales y datos que coinciden de extremo a extremo. Si ese es el reto, escríbeme directo.',
              'Real-time interfaces, transactional services and data that agree end to end. If that is the challenge, write to me directly.',
            ),
          )}
        </p>
      </div>
      <div className="contact-links">
        <a className="contact-email" href={`mailto:${profile.email}`}>
          {profile.email}
          <ArrowUpRight size={25} />
        </a>
        <div>
          <a href={profile.phoneHref}>{profile.phone}</a>
          <CVLink className="text-link" />
        </div>
      </div>
    </section>
  );
}
