'use client';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Ear,
  Hammer,
  ShieldCheck,
} from 'lucide-react';
import { c } from '@/lib/projects';
import { usePreferences } from './preferences';
import { SectionHeading } from './section-heading';

const steps = [
  {
    Icon: Ear,
    title: c('Escucho a quien lo va a usar', 'I listen to the people who’ll use it'),
    text: c(
      'Antes de programar, entiendo cómo trabaja el personal y qué espera la afición. Las mejores decisiones salen de ahí.',
      'Before writing code, I learn how staff work and what supporters expect. The best decisions come from there.',
    ),
  },
  {
    Icon: Hammer,
    title: c('Diseño y construyo de punta a punta', 'I design and build end to end'),
    text: c(
      'Apps, tiendas en línea y sistemas internos: la pantalla, los servidores en la nube, los pagos y los datos, conectados entre sí.',
      'Apps, online stores and internal systems: the screen, cloud servers, payments and data, all connected.',
    ),
  },
  {
    Icon: ShieldCheck,
    title: c('Cuido que funcione y mejore', 'I make sure it works and improves'),
    text: c(
      'Pruebas, publicación automática y monitoreo para que cada cambio llegue sin interrumpir la operación.',
      'Testing, automated releases and monitoring, so every change ships without interrupting operations.',
    ),
  },
];

const problems = [
  c(
    'Vender en línea sin errores de inventario ni de cobro.',
    'Selling online without stock or payment errors.',
  ),
  c(
    'Llevar un servicio al celular de tus clientes, en iPhone y Android.',
    'Bringing a service to your customers’ phones, on iPhone and Android.',
  ),
  c(
    'Ordenar la operación diaria: ventas, inventario, cortes de caja y permisos.',
    'Organizing daily operations: sales, inventory, cash closing and permissions.',
  ),
  c(
    'Conectar sistemas que hoy no se hablan entre sí.',
    'Connecting systems that don’t talk to each other today.',
  ),
  c(
    'Aprovechar la inteligencia artificial con control, sin que invente datos.',
    'Using artificial intelligence with control, without letting it invent data.',
  ),
];

const roles = [
  c('Liderazgo técnico (Tech Lead)', 'Technical leadership (Tech Lead)'),
  c('Arquitectura de software y nube', 'Software & cloud architecture'),
  c('Desarrollo full-stack web y móvil', 'Full-stack web & mobile development'),
  c('Producto digital y comercio en línea', 'Digital product & e-commerce'),
];

const facts = [
  {
    value: c('3', '3'),
    label: c('productos en producción', 'products in production'),
  },
  {
    value: c('Web + móvil', 'Web + mobile'),
    label: c('iPhone, Android y navegador', 'iPhone, Android and browser'),
  },
  {
    value: c('3 idiomas', '3 languages'),
    label: c('español, inglés B2 y francés B2', 'Spanish, English B2 and French B2'),
  },
];

/** Who I am and what I can do, for any reader, in under a minute. */
export function ProfileSummary() {
  const { t } = usePreferences();
  return (
    <section className="section profile-section shell" id="perfil">
      <SectionHeading
        index="01"
        label="PROFILE"
        title={c(
          'Convierto lo que la gente necesita en software que funciona todos los días.',
          'I turn what people need into software that works every day.',
        )}
        description={c(
          'En pocas palabras: qué hago, qué problemas resuelvo y qué puedo aportar a tu equipo.',
          'In short: what I do, which problems I solve and what I can bring to your team.',
        )}
      />
      <div className="profile-intro">
        <div className="profile-plain">
          <h3 className="profile-kicker">
            {t(c('Mi rol, en palabras simples', 'My role, in plain words'))}
          </h3>
          <p className="profile-lead">
            {t(
              c(
                'Soy Tech Lead Full-Stack. Dicho sin tecnicismos: tomo una necesidad —«queremos que la afición compre desde su celular», «necesitamos cobrar más rápido en el estadio»— y la convierto en una herramienta digital que funciona, desde la pantalla que ves hasta el sistema que la sostiene.',
                'I’m a Full-Stack Tech Lead. In plain terms: I take a need —“we want supporters to shop from their phones”, “we need to charge faster at the stadium”— and turn it into a digital tool that works, from the screen you see to the system behind it.',
              ),
            )}
          </p>
          <p>
            {t(
              c(
                'En Club León dirijo la tecnología de tres productos: la app oficial, la tienda en línea La Guarida y el punto de venta de los restaurantes y concesiones del estadio. Decido cómo se construyen, programo las partes más delicadas y me aseguro de que respondan cuando más se usan: el día del partido, en el lanzamiento de un jersey o al cerrar la caja.',
                'At Club León I lead the technology of three products: the official app, the La Guarida online store and the point of sale for the stadium’s restaurants and concession stands. I decide how they’re built, write the most delicate parts and make sure they hold up when they’re used the most: on match day, at a jersey launch or when closing out the register.',
              ),
            )}
          </p>
          <ul className="profile-facts">
            {facts.map((fact) => (
              <li key={fact.label.en}>
                <strong>{t(fact.value)}</strong>
                <span>{t(fact.label)}</span>
              </li>
            ))}
          </ul>
        </div>
        <aside className="profile-key mainframe-studio-bg">
          <span className="eyebrow">
            {t(c('Por qué mi rol es clave', 'Why my role matters'))}
          </span>
          <p className="profile-key-quote">
            {t(
              c(
                'Cuando la tecnología falla, lo nota la afición y lo paga la operación.',
                'When technology fails, supporters notice it and operations pay for it.',
              ),
            )}
          </p>
          <p>
            {t(
              c(
                'Una talla vendida dos veces, un aviso que abre la pantalla equivocada o una caja que no cuadra. Mi trabajo es que eso no pase y que, si algo se complica, el sistema lo detecte antes de que se vuelva el problema de alguien.',
                'A size sold twice, a notification that opens the wrong screen or a register that doesn’t add up. My job is to keep that from happening and, when something goes wrong, to make the system catch it before it becomes someone’s problem.',
              ),
            )}
          </p>
        </aside>
      </div>
      <div className="profile-method">
        <h3 className="profile-kicker">
          {t(
            c(
              'Cómo trabajo: las personas primero',
              'How I work: people first',
            ),
          )}
        </h3>
        <ol className="profile-steps">
          {steps.map(({ Icon, title, text }, index) => (
            <li key={title.en}>
              <div className="profile-step-top">
                <span className="profile-step-icon" aria-hidden="true">
                  <Icon />
                </span>
                <span className="profile-step-number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <h4>{t(title)}</h4>
              <p>{t(text)}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="profile-offer">
        <div>
          <h3 className="profile-kicker">
            {t(c('Problemas que resuelvo', 'Problems I solve'))}
          </h3>
          <ul className="profile-problems">
            {problems.map((problem) => (
              <li key={problem.en}>
                <Check aria-hidden="true" />
                {t(problem)}
              </li>
            ))}
          </ul>
        </div>
        <div className="profile-roles">
          <h3 className="profile-kicker">
            {t(
              c(
                'Dónde puedo aportar a tu equipo',
                'Where I can add value to your team',
              ),
            )}
          </h3>
          <ul>
            {roles.map((role) => (
              <li key={role.en}>{t(role)}</li>
            ))}
          </ul>
          <p>
            {t(
              c(
                'Lo que hago en Club León se traslada a cualquier organización que quiera atender mejor a sus clientes: deportes y entretenimiento, comercio, servicios y operación.',
                'What I do at Club León carries over to any organization that wants to serve its customers better: sports and entertainment, retail, services and operations.',
              ),
            )}
          </p>
          <div className="profile-actions">
            <a className="button secondary" href="#destacado">
              {t(c('Ver el proyecto destacado', 'See the featured project'))}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a className="text-link" href="#contacto">
              {t(c('Hablemos de tu proyecto o vacante', 'Let’s talk about your project or role'))}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
