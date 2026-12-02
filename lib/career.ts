import { c, clubLeonRole, studies, type Copy } from './projects';

/** One stage of the career timeline, newest first. */
export type CareerStage = {
  id: string;
  period: Copy;
  title: Copy;
  role: Copy;
  /** One plain sentence, always visible. */
  summary: Copy;
  /** Shown when the stage is opened. */
  details: Copy[];
  highlights?: Copy[];
  stack?: string[];
  links?: { href: string; label: Copy }[];
  note?: Copy;
  current?: boolean;
};

export const careerStages: CareerStage[] = [
  {
    id: 'club-leon',
    current: true,
    period: c('Actualidad', 'Current'),
    title: c('Club León', 'Club León'),
    role: clubLeonRole,
    summary: c(
      'Lidero la tecnología de tres productos del club: la app oficial, la tienda en línea y el punto de venta del estadio.',
      'I lead the technology behind three of the club’s products: the official app, the online store and the stadium point of sale.',
    ),
    details: [
      c(
        'Defino cómo se construye cada producto y cómo se conectan entre sí, para que la afición use una sola cuenta.',
        'I define how each product is built and how they connect, so supporters use a single account.',
      ),
      c(
        'Programo las piezas más delicadas: pagos, inventario, avisos e inteligencia artificial.',
        'I build the most delicate pieces: payments, inventory, notifications and artificial intelligence.',
      ),
      c(
        'Mantengo la infraestructura en la nube y la publicación automática de cambios.',
        'I run the cloud infrastructure and automated releases.',
      ),
      c(
        'Convierto lo que necesitan la afición y las áreas del club en mejoras concretas.',
        'I turn what supporters and club departments need into concrete improvements.',
      ),
    ],
    highlights: [
      c('3 productos en producción', '3 products in production'),
      c('App en App Store y Google Play', 'App on the App Store and Google Play'),
      c('Tienda en tiendalaguarida.com', 'Store at tiendalaguarida.com'),
    ],
    stack: [
      'Flutter',
      'Next.js',
      'Node.js',
      'Firebase',
      'Google Cloud',
      'GitHub Actions',
    ],
    links: studies.slice(0, 3).map((study) => ({
      href: `/projects/${study.slug}`,
      label: c(study.title, study.title),
    })),
  },
  {
    id: 'commerce-iot',
    period: c('2025', '2025'),
    title: c('Commerce & IoT', 'Commerce & IoT'),
    role: c('Desarrollo full-stack y móvil', 'Full-stack & mobile development'),
    summary: c(
      'Una tienda en línea y una app Android para controlar un sistema de riego inteligente.',
      'An online store and an Android app to control a smart irrigation system.',
    ),
    details: [
      c(
        'Tienda con catálogo, carrito, pago y panel de pedidos, con su propio servidor y base de datos.',
        'A store with catalog, cart, checkout and an order panel, with its own server and database.',
      ),
      c(
        'App en Kotlin que muestra las lecturas de los sensores, enciende la bomba y envía alertas.',
        'A Kotlin app that shows sensor readings, turns on the pump and sends alerts.',
      ),
    ],
    stack: ['C#', '.NET', 'Angular', 'SQL Server', 'Kotlin', 'Firebase'],
    links: [
      {
        href: '/projects/commerce-iot',
        label: c('Ver el caso', 'View the case'),
      },
    ],
  },
  {
    id: 'pos-web',
    period: c('2024', '2024'),
    title: c('Punto de venta web', 'Web point of sale'),
    role: c('Full stack', 'Full stack'),
    summary: c(
      'Un sistema de ventas, inventario y cortes de caja para un negocio, con acceso por roles.',
      'A sales, inventory and cash-closing system for a business, with role-based access.',
    ),
    details: [
      c(
        'Reportes diarios, semanales y mensuales exportables a CSV y PDF.',
        'Daily, weekly and monthly reports exportable to CSV and PDF.',
      ),
      c(
        'Construido con Flask, MySQL y SQLAlchemy, con transacciones que protegen cada venta.',
        'Built with Flask, MySQL and SQLAlchemy, with transactions that protect every sale.',
      ),
    ],
    stack: ['Python', 'Flask', 'MySQL', 'SQLAlchemy', 'Tailwind CSS'],
    note: c(
      'Proyecto anterior documentado en el CV',
      'Previous project documented in the CV',
    ),
  },
  {
    id: 'education',
    period: c('2022 — 2026', '2022 — 2026'),
    title: c('Formación', 'Education'),
    role: c('Universidad Tecnológica de León', 'Universidad Tecnológica de León'),
    summary: c(
      'De técnico superior a ingeniero en desarrollo de software, con certificaciones en Scrum y redes.',
      'From an associate degree to a software development engineering degree, with Scrum and networking certifications.',
    ),
    details: [
      c(
        'TSU en Desarrollo de Software Multiplataforma (2022 — 2024).',
        'Associate degree in Multiplatform Software Development (2022 — 2024).',
      ),
      c(
        'Ingeniería en Desarrollo y Gestión de Software (2024 — 2026).',
        'Engineering in Software Development & Management (2024 — 2026).',
      ),
      c(
        'Scrum Developer Certified (2023) y redes CCNA en Cisco NetAcad (2022).',
        'Scrum Developer Certified (2023) and CCNA networking at Cisco NetAcad (2022).',
      ),
      c('Inglés B2 (TOEFL) y francés B2 (DELF).', 'English B2 (TOEFL) and French B2 (DELF).'),
    ],
    links: [{ href: '#sobre-mi', label: c('Ver formación', 'See education') }],
  },
];
