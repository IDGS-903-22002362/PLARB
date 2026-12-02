'use client';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/lib/portfolio-data';
import { c } from '@/lib/projects';
import { usePreferences } from './preferences';
import { CVLink } from './shell';
import { SocialLinks } from './social-links';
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
              '¿Un reto, una vacante o una idea? Platiquemos.',
              'A challenge, a role or an idea? Let’s talk.',
            ),
          )}
        </h2>
        <p>
          {t(
            c(
              'Puedo ayudarte a llevar un servicio al celular de tus clientes, vender en línea sin errores u ordenar la operación de tu negocio. Escríbeme directo y te respondo personalmente.',
              'I can help you bring a service to your customers’ phones, sell online without errors or organize how your business runs. Write to me directly and I’ll reply personally.',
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
        <SocialLinks variant="contact" />
      </div>
    </section>
  );
}
