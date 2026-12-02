import type { LogoKey } from './tech-logos';
export type Locale = 'es' | 'en';
export type Copy = { es: string; en: string };
export const c = (es: string, en: string): Copy => ({ es, en });
export type Decision = {
  title: Copy;
  problem: Copy;
  decision: Copy;
  reason: Copy;
  tradeoff: Copy;
  outcome: Copy;
};
/** A component of the system map; its position in `nodes` is its column. */
export type SystemNode = {
  id: string;
  title: string;
  label: Copy;
  detail: Copy;
};
/** One numbered step of the system flow, read in array order. */
export type FlowStep = {
  from: string;
  to: string;
  label: Copy;
  /** Background or read-only interaction, drawn apart from the main flow. */
  side?: boolean;
};
export type Scope = {
  product: Copy;
  team: Copy;
  mine: Copy;
  connected: Copy;
};
/** The four parts every case is told in, one short sentence each. */
export type Brief = {
  background: Copy;
  problem: Copy;
  solution: Copy;
  results: Copy;
};
/**
 * A key figure, drawn as a stat tile with an animated counter.
 *
 * `value: null` keeps a visible placeholder such as "[X descargas]" while the
 * real number is unknown. To publish a figure, write it in `value` (a plain
 * number: 15000, 4.7, 35) and, if needed, `prefix`, `suffix` and `decimals`.
 * Never invent a number: every value must be one the owner can back up.
 */
export type Metric = {
  value: number | null;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** What is measured, read under the number. */
  label: Copy;
  /** Shown in place of the number while `value` is null. */
  placeholder?: Copy;
};
/** Icons for results; the component maps each key to a Lucide icon. */
export type OutcomeIcon =
  | 'launch'
  | 'layers'
  | 'devices'
  | 'shield'
  | 'store'
  | 'payment'
  | 'tests'
  | 'ai'
  | 'automation'
  | 'matchday'
  | 'roles'
  | 'data'
  | 'version'
  | 'irrigation';
/** One result for a decision maker: a short headline and one sentence. */
export type Outcome = { icon: OutcomeIcon; title: Copy; detail: Copy };
/** Who a system serves. */
export type Audience = 'fans' | 'staff' | 'customers' | 'users';
/** What changes for one group of people who use the system. */
export type Benefit = { audience: Audience; title: Copy; items: Copy[] };
export type Study = {
  slug: string;
  number: string;
  title: string;
  subtitle: Copy;
  category: string;
  kind: 'app' | 'store' | 'pos' | 'iot';
  status: Copy;
  role: Copy;
  period: Copy;
  summary: Copy;
  /** The story for any reader, in plain language. */
  brief: Brief;
  /** Why this case matters most, shown when it is the featured project. */
  spotlight?: Copy;
  background: Copy;
  users: Copy;
  myRole: Copy;
  problem: Copy;
  challenges: Copy[];
  solution: Copy;
  features: Copy[];
  /** Key figures for the results; see `Metric` for placeholders. */
  metrics: Metric[];
  /** What was achieved, each as a headline and one sentence. */
  outcomes: Outcome[];
  /** What changed for each group of people who use it. */
  benefits: Benefit[];
  lessons: Copy;
  stack: string[];
  /** Where the product can be seen live; store links name their store's logo. */
  links: { label: string; href: string; logo?: LogoKey }[];
  /** Technical detail, for readers who want to see how it works inside. */
  systems: Copy;
  scope: Scope;
  requirements: Copy[];
  nodes: SystemNode[];
  flow: FlowStep[];
  architecture: Copy;
  decisions: Decision[];
  implementation: Copy[];
  security: Copy;
};
const node = (
  id: string,
  title: string,
  label: Copy,
  detail: Copy,
): SystemNode => ({ id, title, label, detail });
const step = (
  from: string,
  to: string,
  label: Copy,
  side = false,
): FlowStep => ({ from, to, label, ...(side ? { side } : {}) });
export const publicLinks = {
  store: 'https://tiendalaguarida.com/',
  apple: 'https://apps.apple.com/mx/app/club-le%C3%B3n-fc/id6770619269',
  android:
    'https://play.google.com/store/apps/details?id=mx.clubleon.oficial&hl=es_MX',
  suites: 'https://foodmarket.clubleon.mx/servicio-palcos/',
};
/** Rol en los tres sistemas de Club León; una sola fuente para casos y experiencia. */
export const clubLeonRole = c(
  'Tech Lead Full-Stack (Arquitectura & Cloud)',
  'Full-Stack Tech Lead (Architecture & Cloud)',
);
export const studies: Study[] = [
  {
    slug: 'club-leon-app',
    number: '01',
    title: 'Club León FC',
    kind: 'app',
    subtitle: c(
      'El club, dentro y fuera de la cancha.',
      'The club, on and off the pitch.',
    ),
    category: 'MOBILE / NATIVE INTEGRATIONS',
    status: c('App publicada', 'Published app'),
    period: c('Club León · Actualidad', 'Club León · Current'),
    role: clubLeonRole,
    summary: c(
      'La app oficial de Club León para iPhone y Android: calendario de los equipos, notificaciones, la racha diaria Fiera Racha y acceso a la tienda La Guarida, sobre Flutter y un backend en la nube compartido con el resto del club.',
      'Club León’s official app for iPhone and Android: team calendars, notifications, the Fiera Racha daily streak and access to the La Guarida store, built on Flutter and a cloud backend shared with the rest of the club.',
    ),
    brief: {
      background: c(
        'Club León necesitaba una app oficial para su afición, en iPhone y Android y conectada con su tienda en línea.',
        'Club León needed an official app for its supporters, on iPhone and Android and connected to its online store.',
      ),
      problem: c(
        'La afición la abre en momentos clave —antes del partido o al recibir un aviso— y justo ahí no puede fallar.',
        'Supporters open it at key moments —before a match or when a notification arrives— and right then it can’t fail.',
      ),
      solution: c(
        'Una sola app para iPhone y Android, conectada a la nube y a la tienda con la misma cuenta.',
        'One app for iPhone and Android, connected to the cloud and to the store with the same account.',
      ),
      results: c(
        'Publicada en App Store y Google Play: calendario, avisos, racha diaria y tienda en un solo lugar.',
        'Live on the App Store and Google Play: calendar, notifications, daily streak and store in one place.',
      ),
    },
    spotlight: c(
      'Es la cara digital de Club León: la app oficial que la afición lleva en el bolsillo. Ahí se junta todo mi trabajo —móvil, nube, avisos y la tienda— y es donde la experiencia del aficionado se gana o se pierde en segundos.',
      'It’s Club León’s digital face: the official app supporters carry in their pocket. It brings together all my work —mobile, cloud, notifications and the store— and it’s where a supporter’s experience is won or lost in seconds.',
    ),
    background: c(
      'Club León es un equipo de futbol profesional de la Liga MX con sede en León, Guanajuato. Su afición sigue a los equipos varonil y femenil, consulta partidos y compra productos oficiales desde el teléfono. El club necesitaba una app oficial que reuniera todo eso en un solo lugar y que usara la misma cuenta que su tienda en línea, La Guarida.',
      'Club León is a professional Liga MX football club based in León, Guanajuato. Its supporters follow the men’s and women’s teams, check matches and buy official merchandise from their phones. The club needed an official app that brought all of this together and used the same account as its online store, La Guarida.',
    ),
    users: c(
      'Aficionados del club en iPhone y Android.',
      'Club supporters on iPhone and Android.',
    ),
    myRole: c(
      'Como Tech Lead definí la arquitectura de la app y su conexión con la nube, y programé las piezas más delicadas: calendarios, notificaciones y widgets nativos.',
      'As Tech Lead I defined the app’s architecture and its connection to the cloud, and built the most delicate pieces: calendars, notifications and native widgets.',
    ),
    problem: c(
      'Una app de un club se usa sobre todo en momentos clave: antes de un partido, al recibir un aviso o al abrir la racha del día. En esos momentos no puede fallar ni mostrar información equivocada. El reto era ofrecer esa confianza en dos sistemas operativos distintos, con datos deportivos que vienen de proveedores externos.',
      'A club app is used most at key moments: before a match, when a notification arrives or when opening the day’s streak. At those moments it can’t fail or show the wrong information. The challenge was to deliver that reliability on two different operating systems, with sports data that comes from external providers.',
    ),
    challenges: [
      c(
        'Al cambiar entre el equipo varonil y el femenil, el calendario no debía mezclar datos aunque la conexión respondiera tarde.',
        'When switching between the men’s and women’s teams, the calendar couldn’t mix data, even if the connection answered late.',
      ),
      c(
        'Cada notificación tenía que abrir exactamente lo que anunciaba: un producto, un pedido, el carrito o la racha.',
        'Every notification had to open exactly what it announced: a product, an order, the cart or the streak.',
      ),
      c(
        'La racha diaria también debía verse en la pantalla de inicio, y iPhone y Android resuelven los widgets de forma distinta.',
        'The daily streak also had to appear on the home screen, and iPhone and Android handle widgets differently.',
      ),
      c(
        'Consultar a los proveedores de datos deportivos desde cada teléfono habría expuesto credenciales y multiplicado las llamadas.',
        'Querying sports-data providers from every phone would have exposed credentials and multiplied the calls.',
      ),
    ],
    solution: c(
      'La app se construyó con Flutter, que usa un solo código para iPhone y Android, y se conectó a servicios en la nube de Firebase y Google Cloud. Ahí, procesos programados sincronizan calendarios y estadísticas y envían los avisos respetando zona horaria y horario de silencio; la app solo lee datos ya preparados. Lo que cada sistema resuelve a su manera —los widgets de la pantalla de inicio— se programó de forma nativa en Swift y Kotlin.',
      'The app was built with Flutter, which uses one codebase for iPhone and Android, and connected to Firebase and Google Cloud services. There, scheduled jobs sync calendars and stats and send notifications that respect time zones and quiet hours; the app only reads prepared data. What each system handles its own way —home-screen widgets— was built natively in Swift and Kotlin.',
    ),
    features: [
      c(
        'Calendarios varonil y femenil que muestran al instante lo último guardado mientras se actualizan.',
        'Men’s and women’s calendars that instantly show the last saved data while they refresh.',
      ),
      c(
        'Notificaciones que llevan directo a un producto, un pedido, el carrito o la racha.',
        'Notifications that go straight to a product, an order, the cart or the streak.',
      ),
      c(
        'Fiera Racha: una racha diaria con widget en la pantalla de inicio de iPhone y Android.',
        'Fiera Racha: a daily streak with a home-screen widget on iPhone and Android.',
      ),
      c(
        'Acceso a la tienda La Guarida sin volver a iniciar sesión.',
        'Access to the La Guarida store without signing in again.',
      ),
      c(
        'Datos deportivos y avisos programados desde la nube, con las credenciales fuera del teléfono.',
        'Sports data and scheduled notices handled in the cloud, with credentials kept off the phone.',
      ),
    ],
    systems: c(
      'App Flutter, widgets nativos, Firebase, Cloud Functions y acceso a La Guarida.',
      'Flutter app, native widgets, Firebase, Cloud Functions and access to La Guarida.',
    ),
    scope: {
      product: c(
        'La app oficial de Club León para iOS y Android: calendarios, Fiera Racha, notificaciones y entrada a la tienda.',
        'Club León’s official iOS and Android app: calendars, Fiera Racha, notifications and an entry to the store.',
      ),
      team: c(
        'Lidero la dirección técnica: arquitectura, contratos entre app y backend, criterios de calidad y decisiones de plataforma. Diseño de marca y operación de contenidos son de otras áreas del club; el motor de lealtad lo presento como backend de ecosistema, no como una pantalla de la app.',
        'I lead the technical direction: architecture, app-to-backend contracts, quality criteria and platform decisions. Brand design and content operations belong to other club areas; I present the loyalty engine as an ecosystem backend, not as an app screen.',
      ),
      mine: c(
        'Definí qué se comparte en Flutter y qué se resuelve en nativo, el modelo de estado y caché de los calendarios y el enrutamiento desde notificaciones y widgets. Implementé ese estado, las rutas de notificación y la sincronización de Fiera Racha con WidgetKit y RemoteViews.',
        'I defined what is shared in Flutter and what is solved natively, the calendar state and cache model, and routing from notifications and widgets. I implemented that state, the notification routes and Fiera Racha synchronization with WidgetKit and RemoteViews.',
      ),
      connected: c(
        'La app comparte identidad con La Guarida y consume el backend en Cloud Functions: datos deportivos sincronizados en Firestore y notificaciones por evento o programadas. La compra y el pago se resuelven en la tienda, no en la app.',
        'The app shares identity with La Guarida and consumes the Cloud Functions backend: sports data synchronized into Firestore and event-driven or scheduled notifications. Purchases and payments are resolved in the store, not in the app.',
      ),
    },
    requirements: [
      c(
        'Calendarios masculino y femenil con estado independiente.',
        'Independent men’s and women’s calendar state.',
      ),
      c(
        'Conservar contenido previo mientras se actualiza.',
        'Keep previous content visible while refreshing.',
      ),
      c(
        'Abrir rutas concretas desde notificaciones y widgets.',
        'Open specific routes from notifications and widgets.',
      ),
      c(
        'Enviar notificaciones con zona horaria y horario de silencio definidos en el backend.',
        'Send notifications with time zone and quiet hours defined in the backend.',
      ),
    ],
    stack: [
      'Flutter',
      'Dart',
      'Firebase',
      'Cloud Functions',
      'Firestore',
      'Swift / WidgetKit',
      'Kotlin / RemoteViews',
    ],
    links: [
      { label: 'App Store', href: publicLinks.apple, logo: 'appstore' },
      { label: 'Google Play', href: publicLinks.android, logo: 'googleplay' },
    ],
    architecture: c(
      'Flutter organiza la interfaz y los proveedores de estado; el código nativo se limita a los widgets. En la nube, Cloud Functions programadas sincronizan datos deportivos en Firestore y orquestan las notificaciones, de modo que la app consume un modelo propio y estable en lugar de llamar a terceros desde cada teléfono.',
      'Flutter organizes the interface and state providers; native code is limited to widgets. In the cloud, scheduled Cloud Functions synchronize sports data into Firestore and orchestrate notifications, so the app consumes its own stable model instead of calling third parties from every phone.',
    ),
    nodes: [
      node(
        'app',
        'Flutter',
        c('Aplicación', 'Application'),
        c(
          'Interfaz compartida para iOS y Android; navegación entre calendario, racha y tienda.',
          'Shared iOS and Android interface; navigation between calendars, streaks and the store.',
        ),
      ),
      node(
        'native',
        'Swift · Kotlin',
        c('Widgets nativos', 'Native widgets'),
        c(
          'home_widget sincroniza la racha y enlaza de vuelta a la aplicación.',
          'home_widget synchronizes the streak and links back into the application.',
        ),
      ),
      node(
        'state',
        'Providers',
        c('Estado + caché', 'State + cache'),
        c(
          'Caché por división y club. Un identificador de petición evita aplicar respuestas antiguas.',
          'Cache per division and club. A request identifier prevents stale responses from being applied.',
        ),
      ),
      node(
        'data',
        'Firestore',
        c('Datos deportivos', 'Sports data'),
        c(
          'Calendarios y estadísticas ya sincronizados. La app los lee y refresca el contenido masculino y femenil al recuperar conectividad.',
          'Already-synced calendars and stats. The app reads them and refreshes men’s and women’s content when connectivity returns.',
        ),
      ),
      node(
        'jobs',
        'Cloud Functions',
        c('Jobs programados', 'Scheduled jobs'),
        c(
          'Sincronizan datos de liga y estadísticas de partido con credenciales en Secret Manager, y orquestan los avisos con zona horaria y horario de silencio.',
          'Synchronize league data and match stats with credentials in Secret Manager, and orchestrate notices with time zone and quiet hours.',
        ),
      ),
      node(
        'firebase',
        'Firebase',
        c('Auth + mensajes', 'Auth + messages'),
        c(
          'Identidad compartida con la tienda y notificaciones que abren un destino concreto dentro del producto.',
          'Identity shared with the store and notifications that open a specific in-product destination.',
        ),
      ),
      node(
        'store',
        'La Guarida',
        c('Tienda integrada', 'Integrated store'),
        c(
          'Acceso web a la tienda con continuidad de sesión desde la aplicación.',
          'Web access to the store with session continuity from the app.',
        ),
      ),
    ],
    flow: [
      step(
        'jobs',
        'data',
        c('Sincroniza calendarios y estadísticas', 'Syncs calendars and stats'),
        true,
      ),
      step('app', 'firebase', c('Inicia sesión', 'Signs in')),
      step(
        'app',
        'state',
        c('Pide el calendario de la división', 'Asks for the division calendar'),
      ),
      step(
        'state',
        'data',
        c('Lee datos ya sincronizados', 'Reads already-synced data'),
      ),
      step('jobs', 'firebase', c('Programa avisos', 'Schedules notices'), true),
      step(
        'firebase',
        'app',
        c('Abre el destino exacto', 'Opens the exact destination'),
      ),
      step('app', 'native', c('Sincroniza la racha', 'Syncs the streak')),
      step(
        'app',
        'store',
        c('Abre la tienda con la sesión', 'Opens the store with the session'),
      ),
    ],
    decisions: [
      {
        title: c(
          'Un calendario que respeta la selección.',
          'A calendar that respects the selection.',
        ),
        problem: c(
          'Una petición lenta puede llegar después de cambiar de categoría.',
          'A slow request can arrive after switching categories.',
        ),
        decision: c(
          'Separar caché por división y club; descartar respuestas con un requestId anterior.',
          'Separate cache by division and club; discard responses with an older requestId.',
        ),
        reason: c(
          'La respuesta válida depende de la selección actual, no del orden en que termina la red.',
          'A valid response depends on the current selection, not the order in which network requests finish.',
        ),
        tradeoff: c(
          'Se puede mostrar información anterior mientras llega la actualización.',
          'Previously stored information may be shown while an update arrives.',
        ),
        outcome: c(
          'El estado mantiene el calendario seleccionado y aprovecha contenido persistido.',
          'State preserves the selected calendar and reuses persisted content.',
        ),
      },
      {
        title: c(
          'Flutter donde se comparte. Nativo donde hace falta.',
          'Flutter for shared UI. Native code where needed.',
        ),
        problem: c(
          'La racha debe estar disponible también en la pantalla de inicio.',
          'The streak also needs a presence on the home screen.',
        ),
        decision: c(
          'Sincronizar datos mediante home_widget y construir las superficies nativas de iOS y Android.',
          'Synchronize data with home_widget and build native iOS and Android surfaces.',
        ),
        reason: c(
          'Los widgets tienen ciclos de vida y APIs propios de cada sistema operativo.',
          'Widgets have lifecycles and APIs specific to each operating system.',
        ),
        tradeoff: c(
          'Las integraciones Swift y Kotlin requieren mantenimiento por separado.',
          'Swift and Kotlin integrations require separate maintenance.',
        ),
        outcome: c(
          'El widget muestra la racha y recupera la navegación hacia ella.',
          'The widget displays the streak and restores navigation to it.',
        ),
      },
      {
        title: c(
          'Los datos deportivos llegan ya sincronizados.',
          'Sports data arrives already synchronized.',
        ),
        problem: c(
          'Consultar a los proveedores de datos deportivos desde cada teléfono expondría credenciales, multiplicaría llamadas y ataría la app a la disponibilidad de terceros.',
          'Querying sports-data providers from every phone would expose credentials, multiply calls and tie the app to third-party availability.',
        ),
        decision: c(
          'Sincronizar calendarios y estadísticas con Cloud Functions programadas, con credenciales en Secret Manager, y servir a la app desde Firestore.',
          'Synchronize calendars and stats with scheduled Cloud Functions, keep credentials in Secret Manager and serve the app from Firestore.',
        ),
        reason: c(
          'El backend controla credenciales y ritmo de consultas; la app lee un modelo propio, estable y cacheable.',
          'The backend controls credentials and request pacing; the app reads its own stable, cacheable model.',
        ),
        tradeoff: c(
          'La frescura de los datos depende del intervalo de sincronización, y el modelo intermedio requiere mantenimiento propio.',
          'Data freshness depends on the sync interval, and the intermediate model needs its own maintenance.',
        ),
        outcome: c(
          'Calendario y clasificación leen datos propios en Firestore; las credenciales de los proveedores permanecen en el backend.',
          'Calendar and standings read first-party data in Firestore; provider credentials stay in the backend.',
        ),
      },
    ],
    implementation: [
      c(
        'Proveedores de estado y caché persistida para los calendarios.',
        'State providers and persisted calendar cache.',
      ),
      c(
        'Notificaciones por evento con destinos de producto, pedidos y carrito, y recordatorios de racha.',
        'Event-driven notifications with product, order and cart destinations, plus streak reminders.',
      ),
      c(
        'Servicio Flutter de sincronización y widgets nativos de Fiera Racha.',
        'Flutter synchronization service and native Fiera Racha widgets.',
      ),
      c(
        'Jobs programados en Cloud Functions que sincronizan datos de liga y estadísticas de partido en Firestore.',
        'Scheduled Cloud Functions jobs that synchronize league data and match stats into Firestore.',
      ),
    ],
    security: c(
      'Identidad con Firebase Auth compartida con la tienda, acceso a datos acotado por reglas de Firestore y credenciales de proveedores fuera de la app. La estrategia de caché controla respuestas fuera de orden; no se presenta como funcionamiento completo sin conexión.',
      'Firebase Auth identity shared with the store, data access bounded by Firestore rules and provider credentials kept out of the app. The cache strategy handles out-of-order responses; it is not a claim of full offline operation.',
    ),
    metrics: [
      {
        value: null,
        label: c(
          'Descargas en App Store y Google Play',
          'Downloads on the App Store and Google Play',
        ),
        placeholder: c('[X descargas]', '[X downloads]'),
      },
      {
        value: null,
        label: c('Aficionados activos cada mes', 'Monthly active supporters'),
        placeholder: c('[X usuarios activos]', '[X active users]'),
      },
      {
        value: null,
        decimals: 1,
        suffix: ' ★',
        label: c('Calificación promedio en las tiendas', 'Average store rating'),
        placeholder: c('[X.X ★]', '[X.X ★]'),
      },
      {
        value: 2,
        label: c(
          'Plataformas con un solo desarrollo: iPhone y Android',
          'Platforms from a single build: iPhone and Android',
        ),
      },
    ],
    outcomes: [
      {
        icon: 'launch',
        title: c('Publicada en las tiendas oficiales', 'Live on the official stores'),
        detail: c(
          'La app oficial del club está disponible en App Store y Google Play.',
          'The club’s official app is available on the App Store and Google Play.',
        ),
      },
      {
        icon: 'layers',
        title: c('Todo el club en un solo lugar', 'The whole club in one place'),
        detail: c(
          'Calendario, avisos, racha diaria y tienda en una sola app, con una sola cuenta.',
          'Calendar, notifications, daily streak and store in one app, with one account.',
        ),
      },
      {
        icon: 'devices',
        title: c('Un desarrollo para dos sistemas', 'One build for two platforms'),
        detail: c(
          'El mismo código sirve a iPhone y Android; solo los widgets se hicieron a la medida de cada uno, lo que simplifica el mantenimiento.',
          'The same code serves iPhone and Android; only the widgets were built for each one, which keeps maintenance simpler.',
        ),
      },
      {
        icon: 'shield',
        title: c('Datos y claves protegidos', 'Data and keys protected'),
        detail: c(
          'La información deportiva se prepara en la nube y las claves de los proveedores nunca llegan al teléfono.',
          'Sports data is prepared in the cloud, and provider keys never reach the phone.',
        ),
      },
    ],
    benefits: [
      {
        audience: 'fans',
        title: c('Para la afición', 'For supporters'),
        items: [
          c(
            'Ve el calendario al instante, incluso mientras se actualiza.',
            'Sees the calendar instantly, even while it refreshes.',
          ),
          c(
            'Cada aviso la lleva directo a lo que anuncia: un producto, su pedido o su racha.',
            'Every notification takes them straight to what it announces: a product, their order or their streak.',
          ),
          c(
            'Compra en La Guarida sin volver a iniciar sesión.',
            'Shops at La Guarida without signing in again.',
          ),
        ],
      },
      {
        audience: 'staff',
        title: c('Para el club', 'For the club'),
        items: [
          c(
            'Un canal directo con su afición, con avisos que respetan horario y zona horaria.',
            'A direct channel to its supporters, with notifications that respect quiet hours and time zones.',
          ),
          c(
            'Una sola cuenta de aficionado para la app y la tienda.',
            'One supporter account for the app and the store.',
          ),
        ],
      },
    ],
    lessons: c(
      'Una base compartida no elimina las diferencias entre plataformas. Como Tech Lead, la decisión clave es dónde vive cada responsabilidad: la interfaz en Flutter, lo propio de cada sistema operativo en nativo y los datos y horarios en la nube.',
      'A shared codebase does not eliminate platform differences. As Tech Lead, the key decision is where each responsibility lives: the interface in Flutter, what belongs to each operating system in native code, and data and schedules in the cloud.',
    ),
  },
  {
    slug: 'la-guarida',
    number: '02',
    title: 'La Guarida',
    kind: 'store',
    category: 'COMMERCE / PAYMENTS / INVENTORY / APPLIED AI',
    subtitle: c(
      'Del catálogo a una orden confirmada.',
      'From catalog to a confirmed order.',
    ),
    status: c('En producción', 'In production'),
    period: c('Club León · Actualidad', 'Club León · Current'),
    role: clubLeonRole,
    summary: c(
      'La tienda en línea oficial de Club León: catálogo por talla, pagos con Stripe y Aplazo, inventario que se aparta durante la compra, gestión de pedidos e inteligencia artificial integrada, sobre Next.js y un backend en Cloud Functions.',
      'Club León’s official online store: size-based catalog, Stripe and Aplazo payments, stock held during checkout, order management and built-in artificial intelligence, on Next.js and a Cloud Functions backend.',
    ),
    brief: {
      background: c(
        'La tienda en línea oficial del club: jerseys y artículos por talla, con envío a domicilio o recolección.',
        'The club’s official online store: jerseys and merchandise by size, with home delivery or pickup.',
      ),
      problem: c(
        'Muchas personas compran a la vez: no se puede vender dos veces la última talla ni cobrar distinto a lo mostrado.',
        'Many people buy at once: the last size can’t be sold twice, and no one can be charged differently from what was shown.',
      ),
      solution: c(
        'Un sistema que aparta la talla mientras el cliente paga y confirma el pedido solo con el pago verificado.',
        'A system that holds the size while the customer pays and confirms the order only once payment is verified.',
      ),
      results: c(
        'En línea en tiendalaguarida.com, con pago con tarjeta o a plazos e IA que ayuda sin inventar datos.',
        'Live at tiendalaguarida.com, with card or installment payments and AI that helps without inventing data.',
      ),
    },
    spotlight: c(
      'Es donde la tecnología se convierte en ventas: la tienda oficial del club, con pagos, inventario e inteligencia artificial trabajando juntos sin que el cliente note la complejidad.',
      'It’s where technology turns into sales: the club’s official store, with payments, inventory and artificial intelligence working together without the customer noticing the complexity.',
    ),
    background: c(
      'La Guarida es la tienda en línea oficial de Club León. Vende mercancía del club, como jerseys, organizada por talla, con pago en línea y envío a domicilio o recolección. Comparte la cuenta del aficionado con la app oficial e incluye un panel donde el personal del club administra pedidos, inventario y promociones.',
      'La Guarida is Club León’s official online store. It sells club merchandise, such as jerseys, organized by size, with online payment and home delivery or pickup. It shares the supporter’s account with the official app and includes a panel where club staff manage orders, inventory and promotions.',
    ),
    users: c(
      'Aficionados que compran en línea y personal del club que administra la tienda.',
      'Supporters who shop online and club staff who run the store.',
    ),
    myRole: c(
      'Como Tech Lead diseñé la arquitectura de punta a punta —tienda, panel, servicios en la nube, pagos e IA— y sigo programando el checkout, las reservas de inventario y las funciones de IA.',
      'As Tech Lead I designed the end-to-end architecture —store, admin panel, cloud services, payments and AI— and I keep building checkout, inventory reservations and the AI features.',
    ),
    problem: c(
      'Una tienda en línea parece sencilla hasta que varias personas compran al mismo tiempo. Si el sistema se equivoca, puede vender una pieza que ya no existe, cobrar un monto distinto al mostrado o confirmar un pedido que nunca se pagó. Además, la tienda incorpora inteligencia artificial, y había que evitar que la IA inventara datos o tomara decisiones que le corresponden al sistema.',
      'An online store seems simple until several people buy at the same time. If the system gets it wrong, it can sell an item that no longer exists, charge a different amount than shown or confirm an order that was never paid. The store also includes artificial intelligence, and the AI had to be kept from inventing data or making decisions that belong to the system.',
    ),
    challenges: [
      c(
        'Dos clientes pueden intentar comprar la última pieza de una talla en el mismo instante.',
        'Two customers can try to buy the last item in a size at the same instant.',
      ),
      c(
        'Un pago puede confirmarse minutos después o avisar dos veces; ninguno de los dos casos debe duplicar ni perder un pedido.',
        'A payment can be confirmed minutes later or notify twice; neither case should duplicate or lose an order.',
      ),
      c(
        'El precio con promociones debe ser idéntico en el carrito, en el cobro y en el pedido.',
        'The price with promotions must be identical in the cart, the charge and the order.',
      ),
      c(
        'La IA —asistente de compra, probador virtual y reportes— no debe inventar cifras ni confirmar cobros.',
        'The AI —shopping assistant, virtual try-on and reports— must not invent figures or confirm charges.',
      ),
    ],
    solution: c(
      'La tienda y el panel se construyeron con Next.js, conectados a un backend propio en la nube que toma las decisiones importantes. Ese backend calcula el precio final, aparta la talla mientras el cliente paga y solo confirma el pedido cuando Stripe o Aplazo envían un aviso de pago verificado. Si el pago no se completa, la pieza vuelve a estar disponible, y los pagos que llegan tarde se concilian automáticamente. La IA funciona como asistente: consulta el catálogo y los datos reales del sistema, pero no puede cobrar, cambiar el inventario ni inventar cifras.',
      'The store and admin panel were built with Next.js, connected to a dedicated cloud backend that makes the important decisions. That backend calculates the final price, holds the size while the customer pays and confirms the order only when Stripe or Aplazo sends a verified payment notice. If payment isn’t completed, the item becomes available again, and late payments are reconciled automatically. The AI works as an assistant: it reads the catalog and the system’s real data, but it can’t charge, change inventory or invent figures.',
    ),
    features: [
      c(
        'Catálogo por talla, carrito y pago con envío o recolección.',
        'Size-based catalog, cart and checkout with delivery or pickup.',
      ),
      c(
        'Pagos en línea con Stripe y a plazos con Aplazo.',
        'Online payments with Stripe and installments with Aplazo.',
      ),
      c(
        'La talla queda apartada mientras se paga y se libera si la compra no se concreta.',
        'The size is held during payment and released if the purchase doesn’t go through.',
      ),
      c(
        'Panel para administrar pedidos, recepción de inventario y promociones.',
        'Admin panel for orders, inventory intake and promotions.',
      ),
      c(
        'Asistente de compra con IA, probador virtual con consentimiento y reportes de analítica para administración.',
        'AI shopping assistant, consent-based virtual try-on and analytics reports for admins.',
      ),
      c(
        'Publicación automática de cambios y monitoreo de errores.',
        'Automated deployments and error monitoring.',
      ),
    ],
    systems: c(
      'Storefront y admin, BFF, API en Cloud Functions, pagos, inventario, jobs programados e IA.',
      'Storefront and admin, BFF, Cloud Functions API, payments, inventory, scheduled jobs and AI.',
    ),
    scope: {
      product: c(
        'La tienda oficial: catálogo, checkout, pedidos, inventario y asistencia de compra o administración.',
        'The official store: catalog, checkout, orders, inventory and shopping or admin assistance.',
      ),
      team: c(
        'Lidero la arquitectura y la dirección técnica de la tienda y su backend, y participo como desarrollador full-stack en las piezas críticas. Campaña, fotografía de producto y operación comercial del club son de otras áreas y no las presento como trabajo mío.',
        'I lead the architecture and technical direction of the store and its backend, and work hands-on as a full-stack developer on the critical pieces. Campaigns, product photography and the club’s commercial operations belong to other areas, and I do not present them as my work.',
      ),
      mine: c(
        'Diseñé el reparto entre App Hosting, BFF y Cloud Functions, los contratos de checkout, las reservas por variante y la validación de eventos de pago. En IA definí e implementé las tres superficies —asistente de compra, try-on y analítica administrativa— con cuenta de servicio dedicada, límites de uso y evidencia reconciliada en el backend.',
        'I designed the split between App Hosting, the BFF and Cloud Functions, the checkout contracts, variant reservations and payment-event validation. For AI I defined and implemented the three surfaces —shopping assistant, try-on and administrative analytics— with a dedicated service account, usage limits and backend-reconciled evidence.',
      ),
      connected: c(
        'Stripe y Aplazo confirman cobros; Gemini y Vertex interpretan, pero no confirman órdenes. La identidad es la misma de la app oficial: la app puede abrir la tienda, pero el pago y el inventario se resuelven aquí.',
        'Stripe and Aplazo confirm charges; Gemini and Vertex interpret but do not confirm orders. Identity is shared with the official app: the app can open the store, but payment and inventory are resolved here.',
      ),
    },
    requirements: [
      c(
        'Calcular el importe final en el backend.',
        'Calculate the final amount in the backend.',
      ),
      c(
        'Reservar existencias antes de confirmar una compra.',
        'Reserve stock before confirming a purchase.',
      ),
      c(
        'Procesar reintentos de pago sin repetir efectos.',
        'Process payment retries without repeating effects.',
      ),
      c(
        'La IA interpreta catálogo, try-on y analítica; el backend conserva evidencia y no deja que el modelo confirme un cobro.',
        'AI interprets catalog, try-on and analytics; the backend keeps evidence and does not let the model confirm a charge.',
      ),
      c(
        'Conciliar en segundo plano los pagos que se confirman tarde.',
        'Reconcile late-confirmed payments in the background.',
      ),
    ],
    stack: [
      'Next.js',
      'TypeScript',
      'Cloud Functions',
      'Firestore',
      'Firebase App Hosting',
      'Node.js / Express',
      'Stripe',
      'Aplazo',
      'Zod',
      'Gemini',
      'Vertex AI',
      'Firebase Storage',
      'GitHub Actions',
      'Sentry',
    ],
    links: [{ label: 'La Guarida', href: publicLinks.store }],
    architecture: c(
      'Storefront y panel admin corren en Firebase App Hosting; su BFF reenvía cada petición a la API en Cloud Functions con el token de Firebase. La API calcula el precio y reserva inventario en Firestore; los eventos de pago validados llevan la orden a su siguiente estado, el stock se confirma o se libera según el resultado y un job programado concilia los pagos que llegan tarde. Gemini y Vertex se conectan desde la API como un lado de interpretación, no como confirmación de cobro.',
      'The storefront and admin panel run on Firebase App Hosting; their BFF forwards every request to the Cloud Functions API with the Firebase token. The API calculates pricing and reserves inventory in Firestore; validated payment events advance the order, stock is confirmed or released according to the outcome, and a scheduled job reconciles late payments. Gemini and Vertex connect from the API as an interpretation side path, not as payment confirmation.',
    ),
    nodes: [
      node(
        'web',
        'Next.js',
        c('Catálogo + checkout', 'Catalog + checkout'),
        c(
          'Productos, variantes, carrito, entrega y panel admin en Firebase App Hosting; un BFF reenvía a la API con el token de sesión.',
          'Products, variants, cart, delivery and admin panel on Firebase App Hosting; a BFF forwards to the API with the session token.',
        ),
      ),
      node(
        'api',
        'Cloud Functions',
        c('Reglas de negocio', 'Business rules'),
        c(
          'API Express que valida entradas y construye en servidor el precio y los snapshots del checkout; los secretos se inyectan en tiempo de ejecución.',
          'Express API that validates inputs and builds checkout pricing and snapshots on the server; secrets are injected at runtime.',
        ),
      ),
      node(
        'stock',
        'Inventory',
        c('Reservas por variante', 'Variant reservations'),
        c(
          'Transacciones en Firestore para reservar, confirmar, liberar y caducar existencias.',
          'Firestore transactions to reserve, confirm, release and expire stock.',
        ),
      ),
      node(
        'orders',
        'Orders',
        c('Estados de orden', 'Order states'),
        c(
          'La orden conserva la relación con el pago y los artículos reservados.',
          'Orders retain their relationship to payment and reserved items.',
        ),
      ),
      node(
        'pay',
        'Stripe · Aplazo',
        c('Pagos', 'Payments'),
        c(
          'Los proveedores envían eventos; el backend comprueba firma o validación del proveedor e importes.',
          'Providers send events; the backend checks signatures or provider validation and amounts.',
        ),
      ),
      node(
        'events',
        'Webhooks',
        c('Validación + reintentos', 'Validation + retries'),
        c(
          'Comprueba importes e identifica eventos repetidos antes de aplicar su resultado; los pagos tardíos se concilian con un job programado.',
          'Checks amounts and identifies repeated events before applying their result; late payments are reconciled by a scheduled job.',
        ),
      ),
      node(
        'ai',
        'Gemini · Vertex',
        c('IA aplicada', 'Applied AI'),
        c(
          'Asistente de compra, try-on y analítica administrativa. El modelo interpreta; no confirma pagos ni altera inventario. El try-on corre como job asíncrono con cuenta de servicio dedicada.',
          'Shopping assistant, try-on and administrative analytics. The model interprets; it does not confirm payments or change inventory. Try-on runs as an async job with a dedicated service account.',
        ),
      ),
    ],
    flow: [
      step('web', 'api', c('Pide el checkout con token', 'Requests checkout with a token')),
      step('api', 'stock', c('Reserva la variante', 'Reserves the variant')),
      step(
        'api',
        'orders',
        c('Registra la orden con su snapshot', 'Records the order with its snapshot'),
      ),
      step(
        'api',
        'pay',
        c(
          'Crea el cobro con el importe del servidor',
          'Creates the charge with the server amount',
        ),
      ),
      step('pay', 'events', c('Envía el evento firmado', 'Sends the signed event')),
      step(
        'events',
        'orders',
        c(
          'Valida el importe y avanza el estado',
          'Validates the amount and advances the state',
        ),
      ),
      step(
        'events',
        'stock',
        c('Confirma o libera la reserva', 'Confirms or releases the reservation'),
      ),
      step(
        'api',
        'ai',
        c('Pide interpretación de solo lectura', 'Asks for read-only interpretation'),
        true,
      ),
    ],
    decisions: [
      {
        title: c(
          'Reservas para proteger la última talla.',
          'Protecting the last available size.',
        ),
        problem: c(
          'Los checkouts concurrentes compiten por una misma variante.',
          'Concurrent checkouts compete for the same variant.',
        ),
        decision: c(
          'Comprobar disponibilidad y crear reservas dentro de una transacción; confirmar o liberar según el pago.',
          'Check availability and create reservations in a transaction; confirm or release according to payment.',
        ),
        reason: c(
          'Una comprobación visual de stock no protege frente a otra compra simultánea.',
          'A stock check in the interface does not protect against a simultaneous purchase.',
        ),
        tradeoff: c(
          'Una reserva temporal reduce la disponibilidad hasta su confirmación o caducidad.',
          'A temporary reservation reduces availability until confirmation or expiry.',
        ),
        outcome: c(
          'El checkout cuenta con estados explícitos de reserva, confirmación, liberación y caducidad.',
          'Checkout has explicit reservation, confirmation, release and expiry states.',
        ),
      },
      {
        title: c(
          'La IA interpreta; el backend conserva la evidencia.',
          'AI interprets; the backend preserves the evidence.',
        ),
        problem: c(
          'Un asistente puede completar huecos, inventar un KPI o tratar un cobro como si lo hubiera confirmado si sus herramientas no están acotadas.',
          'An assistant can fill gaps, invent a KPI or treat a charge as confirmed when its tools are not bounded.',
        ),
        decision: c(
          'Tres superficies separadas: asistente de compra con herramientas de catálogo y pedidos; try-on en Vertex con consentimiento, jobs asíncronos y borrado de la foto; analítica administrativa de solo lectura con Gemini, gráficas reconciliadas y decision intelligence (cohortes, segmentos, afinidad y escenarios) calificada por el backend.',
          'Three separate surfaces: a shopping assistant with catalog and order tools; Vertex try-on with consent, async jobs and photo deletion; read-only administrative analytics with Gemini, reconciled charts and decision intelligence (cohorts, segments, affinity and scenarios) graded by the backend.',
        ),
        reason: c(
          'Disponibilidad, permisos y métricas pertenecen a servicios verificables. El modelo interpreta y presenta; no es fuente de verdad ni parte del camino que confirma una orden.',
          'Availability, permissions and metrics belong to verifiable services. The model interprets and presents; it is not the source of truth and it is not on the path that confirms an order.',
        ),
        tradeoff: c(
          'Hay más contratos y reconciliación. A cambio, una gráfica sin evidencia compatible se omite; el informe no fabrica números ni ejecuta escrituras.',
          'There are more contracts and more reconciliation. In exchange, a chart without compatible evidence is omitted; the report does not fabricate numbers or perform writes.',
        ),
        outcome: c(
          'Asistente de compra para productos, precios, tallas y stock; try-on asíncrono con consentimiento; reportes admin con KPIs, tablas y gráficas respaldadas por tools; bloques de decisión solo cuando la evidencia alcanza el umbral del backend.',
          'Shopping assistant for products, prices, sizes and stock; async consent-based try-on; admin reports with KPIs, tables and tool-backed charts; decision blocks only when backend evidence meets its threshold.',
        ),
      },
      {
        title: c(
          'El pago se confirma por un evento validado.',
          'Payment confirmation follows a validated event.',
        ),
        problem: c(
          'Una redirección del navegador no prueba que el importe se haya pagado.',
          'A browser redirect does not prove that the amount was paid.',
        ),
        decision: c(
          'Verificar firma de Stripe, identificar eventos duplicados y comparar el importe con el snapshot interno.',
          'Verify Stripe signatures, identify duplicate events and compare the amount against the internal snapshot.',
        ),
        reason: c(
          'El servidor conserva la referencia que relaciona el cobro con la orden.',
          'The server retains the reference linking a charge to its order.',
        ),
        tradeoff: c(
          'Los estados asíncronos necesitan conciliación y tratamiento de eventos tardíos.',
          'Asynchronous states need reconciliation and handling of late events.',
        ),
        outcome: c(
          'Los importes incompatibles se rechazan y los eventos repetidos tienen una respuesta específica.',
          'Mismatched amounts are rejected and repeated events have a specific response.',
        ),
      },
      {
        title: c(
          'Una regla de precio, también con promociones.',
          'One pricing rule, including promotions.',
        ),
        problem: c(
          'El carrito, el proveedor de pago y la orden necesitan el mismo total.',
          'The cart, payment provider and order need the same total.',
        ),
        decision: c(
          'Calcular artículos y envío en el backend; rechazar cupones si el carrito contiene productos con oferta.',
          'Calculate items and shipping in the backend; reject coupons when the cart contains discounted products.',
        ),
        reason: c(
          'Centralizar la regla evita que cada cliente interprete los descuentos de forma distinta.',
          'A centralized rule prevents clients from interpreting discounts differently.',
        ),
        tradeoff: c(
          'La interfaz debe explicar por qué un cupón no combina con una oferta.',
          'The interface must explain why a coupon cannot be combined with an offer.',
        ),
        outcome: c(
          'El checkout obtiene un cálculo consistente con la política de promociones implementada.',
          'Checkout gets a calculation consistent with the implemented promotion policy.',
        ),
      },
    ],
    implementation: [
      c(
        'Catálogo por variante, carrito y checkout con entrega o recolección.',
        'Variant catalog, cart and checkout with delivery or pickup.',
      ),
      c(
        'Servicios separados para cálculo, reservas, proveedores de pago y finalización de órdenes.',
        'Separate services for pricing, reservations, payment providers and order finalization.',
      ),
      c(
        'Administración de pedidos, recepción de inventario y promociones.',
        'Order management, inventory reception and promotions.',
      ),
      c(
        'IA aplicada al comercio: asistente de compra, try-on con consentimiento, analítica administrativa con gráficas reconciliadas y decision intelligence de solo lectura.',
        'Applied AI for commerce: shopping assistant, consent-based try-on, administrative analytics with reconciled charts and read-only decision intelligence.',
      ),
      c(
        'Procesamiento de eventos de pago en segundo plano y conciliación programada de pagos de Aplazo.',
        'Background payment-event processing and scheduled reconciliation of Aplazo payments.',
      ),
      c(
        'Despliegue del backend con GitHub Actions en lotes con reintentos, secretos en Secret Manager y monitoreo con Sentry.',
        'Backend deployment with GitHub Actions in batches with retries, secrets in Secret Manager and monitoring with Sentry.',
      ),
    ],
    security: c(
      'Validación Zod, autorización de operaciones y verificación de eventos de pago. En la nube: App Check, CSP y protección CSRF en el frontend; secretos fuera del código; cuenta de servicio dedicada para el try-on, URLs firmadas con caducidad y límites de uso en la IA. Las pruebas existentes cubren concurrencia por última unidad, carrito atómico, webhook duplicado y caducidad de reservas.',
      'Zod validation, operation authorization and payment event verification. In the cloud: App Check, CSP and CSRF protection in the frontend; secrets kept out of the code; a dedicated service account for try-on, expiring signed URLs and usage limits on AI. Existing tests cover last-unit concurrency, atomic carts, duplicate webhooks and reservation expiry.',
    ),
    metrics: [
      {
        value: null,
        label: c('Pedidos procesados en línea', 'Orders processed online'),
        placeholder: c('[X pedidos]', '[X orders]'),
      },
      {
        value: null,
        prefix: '+',
        suffix: '%',
        label: c('Crecimiento de las ventas en línea', 'Online sales growth'),
        placeholder: c('[+X% ventas]', '[+X% sales]'),
      },
      {
        value: 2,
        label: c(
          'Formas de pago: con tarjeta y a plazos',
          'Ways to pay: by card and in installments',
        ),
      },
      {
        value: 3,
        label: c(
          'Funciones de IA que trabajan con datos reales',
          'AI features that work with real data',
        ),
      },
    ],
    outcomes: [
      {
        icon: 'store',
        title: c('Tienda oficial en producción', 'Official store in production'),
        detail: c(
          'Abierta al público en tiendalaguarida.com.',
          'Open to the public at tiendalaguarida.com.',
        ),
      },
      {
        icon: 'payment',
        title: c('Un mismo precio, del carrito al cobro', 'One price, from cart to charge'),
        detail: c(
          'El precio se calcula en el servidor y un pedido solo se confirma con un pago verificado.',
          'Prices are calculated on the server and an order is confirmed only with a verified payment.',
        ),
      },
      {
        icon: 'tests',
        title: c('Los casos difíciles, previstos', 'The hard cases, planned for'),
        detail: c(
          'La última pieza disputada, los avisos de pago duplicados y las reservas vencidas están cubiertos por pruebas automáticas.',
          'A contested last item, duplicate payment notices and expired reservations are covered by automated tests.',
        ),
      },
      {
        icon: 'ai',
        title: c('IA que ayuda sin inventar', 'AI that helps without inventing'),
        detail: c(
          'Asistente de compra, probador virtual y reportes: las cifras vienen del sistema, no del modelo.',
          'Shopping assistant, virtual try-on and reports: the figures come from the system, not the model.',
        ),
      },
      {
        icon: 'automation',
        title: c('Publicación y conciliación automáticas', 'Automated releases and reconciliation'),
        detail: c(
          'Los cambios se publican de forma automática y los pagos que llegan tarde se concilian solos.',
          'Changes ship automatically and payments that arrive late are reconciled on their own.',
        ),
      },
    ],
    benefits: [
      {
        audience: 'fans',
        title: c('Para la afición', 'For supporters'),
        items: [
          c(
            'Compra su talla con la certeza de que existe: queda apartada mientras paga.',
            'Buys their size knowing it exists: it’s held while they pay.',
          ),
          c(
            'Paga con tarjeta o a plazos, y elige envío a domicilio o recolección.',
            'Pays by card or in installments, and picks home delivery or pickup.',
          ),
          c(
            'Un asistente le ayuda a encontrar producto, talla y disponibilidad.',
            'An assistant helps them find products, sizes and availability.',
          ),
        ],
      },
      {
        audience: 'staff',
        title: c('Para el personal del club', 'For club staff'),
        items: [
          c(
            'Administra pedidos, inventario y promociones desde un solo panel.',
            'Manages orders, inventory and promotions from a single panel.',
          ),
          c(
            'Consulta reportes con cifras reales del sistema para decidir mejor.',
            'Gets reports with real system figures to make better decisions.',
          ),
          c(
            'Los pagos que se confirman tarde se concilian sin revisarlos a mano.',
            'Payments confirmed late are reconciled without checking them by hand.',
          ),
        ],
      },
    ],
    lessons: c(
      'El checkout también incluye reintentos, esperas y cancelaciones, y la arquitectura debe asumirlos desde el diseño, no como parches. La misma disciplina aplica a la IA: el modelo interpreta, pero permisos, inventario, pagos y métricas siguen siendo responsabilidad de servicios verificables.',
      'Checkout includes retries, delays and cancellations, and the architecture has to assume them by design, not as patches. The same discipline applies to AI: the model interprets, but permissions, inventory, payments and metrics remain the responsibility of verifiable services.',
    ),
  },
  {
    slug: 'pos-concesiones',
    number: '03',
    title: 'POS · Concesiones',
    kind: 'pos',
    category: 'OPERATIONS / FULL STACK',
    subtitle: c(
      'Ventas, existencias y cortes conectados.',
      'Connected sales, stock and cash reconciliation.',
    ),
    status: c(
      'Sistema interno · En producción',
      'Internal system · In production',
    ),
    period: c('Club León · Actualidad', 'Club León · Current'),
    role: clubLeonRole,
    summary: c(
      'El punto de venta de los restaurantes y concesiones del estadio: productos y combos, inventario por jornada, corte de caja por conteo y pedidos desde palcos, con acceso por rol y backend propio en Cloud Functions.',
      'The point of sale for the stadium’s restaurants and concession stands: products and combos, match-day inventory, count-based cash closing and orders from suites, with role-based access and its own Cloud Functions backend.',
    ),
    brief: {
      background: c(
        'En cada partido, los restaurantes y puestos del Estadio León venden alimentos y bebidas, y los palcos piden desde su asiento.',
        'On every match day, Estadio León’s restaurants and stands sell food and drinks, and suites order from their seats.',
      ),
      problem: c(
        'Vender rápido cuando hay más fila, controlar el inventario y cerrar la caja sin diferencias.',
        'Sell fast when lines are longest, keep inventory under control and close out the register with no discrepancies.',
      ),
      solution: c(
        'Un punto de venta web donde cada persona opera solo su puesto, con inventario, corte de caja y pedidos de palco integrados.',
        'A web point of sale where each person runs only their own stand, with inventory, cash closing and suite orders built in.',
      ),
      results: c(
        'En producción: el personal de concesiones lo usa en cada jornada del estadio.',
        'In production: concession staff use it on every match day at the stadium.',
      ),
    },
    background: c(
      'En cada partido en el Estadio León, varios restaurantes y concesiones venden alimentos y bebidas a la afición. Además, quienes están en palcos pueden pedir en línea desde su asiento, y una central recibe esos pedidos y los despacha. Vendedores, administradores de cada concesión y superadministradores necesitaban una sola herramienta para operar todo eso durante la jornada.',
      'At every match at Estadio León, several restaurants and concession stands sell food and drinks to supporters. Suite guests can also order online from their seats, and a central desk receives and dispatches those orders. Sellers, concession admins and super admins needed a single tool to run all of it during the match.',
    ),
    users: c(
      'Vendedores, administradores de concesión y superadministradores; en palcos, la afición pide desde su asiento.',
      'Sellers, concession admins and super admins; in the suites, supporters order from their seats.',
    ),
    myRole: c(
      'Como Tech Lead definí la arquitectura, el modelo de permisos y la infraestructura en la nube; dirigí la migración de los datos existentes y programé ventas, inventario, cortes y el módulo de palcos.',
      'As Tech Lead I defined the architecture, the permission model and the cloud infrastructure; I led the migration of existing data and built sales, inventory, cash closing and the suites module.',
    ),
    problem: c(
      'Durante un partido la operación es intensa: muchas ventas en poco tiempo y personal trabajando en varios puestos a la vez. Un error se nota al cerrar la caja o cuando un pedido pagado no se puede entregar. El sistema tenía que ser ágil para vender y, al mismo tiempo, estricto con los permisos, el inventario y el dinero.',
      'During a match, operations are intense: many sales in a short time and staff working at several stands at once. A mistake shows up when closing out the cash or when a paid order can’t be delivered. The system had to be quick for selling and, at the same time, strict about permissions, inventory and money.',
    ),
    challenges: [
      c(
        'Cada persona debía ver y operar solo su concesión y sucursal.',
        'Each person had to see and operate only their own concession and branch.',
      ),
      c(
        'Cada venta, carga o ajuste tenía que quedar registrado para que el corte de caja cuadrara.',
        'Every sale, restock or adjustment had to be recorded so the cash count would add up.',
      ),
      c(
        'Un pedido de palco pagado en línea no debía despacharse si su reserva venció o el inventario ya se cerró.',
        'A suite order paid online couldn’t be dispatched if its reservation expired or inventory was already closed.',
      ),
      c(
        'Un fallo o un cambio en este sistema no debía afectar a la tienda en línea.',
        'A failure or change in this system couldn’t affect the online store.',
      ),
    ],
    solution: c(
      'Se construyó un punto de venta web con permisos por rol —vendedor, administrador de concesión y superadministrador— que el servidor valida en cada operación. Cada venta, carga o ajuste se registra como un movimiento de inventario, y el corte de caja se hace por conteo. Los pedidos de palco se cobran con Stripe, pero solo avanzan si el inventario del punto de venta los respalda; si no, quedan marcados para reembolso. El sistema vive en su propia infraestructura en la nube, separada de la tienda.',
      'A web point of sale was built with role-based permissions —seller, concession admin and super admin— that the server validates on every operation. Every sale, restock or adjustment is recorded as an inventory movement, and the cash closing is done by count. Suite orders are charged with Stripe but only move forward if point-of-sale inventory backs them; otherwise they’re flagged for a refund. The system runs on its own cloud infrastructure, separate from the store.',
    ),
    features: [
      c(
        'Venta de productos y combos con descuentos.',
        'Product and combo sales with discounts.',
      ),
      c(
        'Inventario por jornada con historial de cargas, ajustes y ventas.',
        'Match-day inventory with a history of restocks, adjustments and sales.',
      ),
      c(
        'Corte de caja por conteo y documentos PDF de la operación.',
        'Count-based cash closing and operational PDF documents.',
      ),
      c(
        'Pedidos de palco con pago en línea y seguimiento por estados.',
        'Suite orders with online payment and status tracking.',
      ),
      c(
        'Permisos por rol, limitados a cada concesión y sucursal.',
        'Role-based permissions scoped to each concession and branch.',
      ),
      c(
        'Infraestructura propia con publicación automática de cambios.',
        'Dedicated infrastructure with automated deployments.',
      ),
    ],
    systems: c(
      'POS web, API en Cloud Functions con roles, inventario por jornada, cortes y canal VIP.',
      'POS web, role-based Cloud Functions API, match-day inventory, cash closing and VIP channel.',
    ),
    scope: {
      product: c(
        'Punto de venta interno de concesiones: ventas, existencias, cortes y pedidos VIP.',
        'Internal concessions point of sale: sales, stock, cash closing and VIP orders.',
      ),
      team: c(
        'Lidero la arquitectura y la dirección técnica; el personal de concesiones opera el sistema en cada jornada. No presento este POS como el punto de venta Flask de 2024 ni como la tienda pública.',
        'I lead the architecture and technical direction; concession staff operate the system on each match day. I do not present this POS as the 2024 Flask point of sale or as the public store.',
      ),
      mine: c(
        'Definí el modelo de roles —superadministrador, administrador de concesión y vendedor—, el alcance por concesión y sucursal y el registro de movimientos de inventario. Implementé ventas, productos, combos, inventario, cortes por conteo y el módulo VIP con estados de pedido.',
        'I defined the role model —super admin, concession admin and seller—, the concession and branch scope and the inventory movement log. I implemented sales, products, combos, inventory, count-based cash closing and the VIP module with order states.',
      ),
      connected: c(
        'Stripe confirma el cobro VIP, pero el inventario del POS decide si el pedido puede continuar. El POS vive en su propio proyecto cloud, separado de la tienda; la lealtad de la tienda no se atribuye a este sistema.',
        'Stripe confirms the VIP charge, but POS inventory decides whether the order can continue. The POS lives in its own cloud project, separate from the store; store loyalty is not attributed to this system.',
      ),
    },
    requirements: [
      c(
        'Acotar cada rol a su concesión y sucursal desde la API, nunca desde el cliente.',
        'Scope each role to its concession and branch in the API, never in the client.',
      ),
      c(
        'Registrar cada carga, ajuste y venta como movimiento de inventario.',
        'Record every load, adjustment and sale as an inventory movement.',
      ),
      c(
        'Conciliar pagos VIP con reservas vigentes.',
        'Reconcile VIP payments with valid reservations.',
      ),
    ],
    stack: [
      'Next.js',
      'TypeScript',
      'Cloud Functions',
      'Firestore',
      'Express',
      'Firebase Auth',
      'Zod',
      'Stripe',
      'GitHub Actions',
    ],
    links: [{ label: 'Servicio Palcos', href: publicLinks.suites }],
    architecture: c(
      'El operador trabaja en el POS web con su sesión de Firebase; la API en Cloud Functions valida rol y alcance antes de coordinar venta, inventario y corte sobre una base de datos Firestore dedicada. El canal VIP —los pedidos desde palcos— comparte disponibilidad y valida la reserva antes de confirmar el pedido.',
      'Operators work in the POS web with their Firebase session; the Cloud Functions API validates role and scope before coordinating sales, inventory and cash closing on a dedicated Firestore database. The VIP channel —orders from suites— shares availability and validates reservations before confirming orders.',
    ),
    nodes: [
      node(
        'pos',
        'POS Web',
        c('Operación', 'Operations'),
        c(
          'Productos, combos y registro de ventas por concesión.',
          'Products, combos and sales recording per concession.',
        ),
      ),
      node(
        'vip',
        'VIP',
        c('Pedidos de palco', 'Suite orders'),
        c(
          'Pedido, reserva y pago con Stripe vinculados con la operación del POS.',
          'Order, reservation and Stripe payment linked to POS operations.',
        ),
      ),
      node(
        'api',
        'Cloud Functions',
        c('API + roles', 'API + roles'),
        c(
          'API Express que valida entrada, rol y alcance por concesión y sucursal.',
          'Express API that validates input, role and concession or branch scope.',
        ),
      ),
      node(
        'stock',
        'Inventory',
        c('Existencias', 'Stock'),
        c(
          'Inventario por jornada con movimientos de carga, ajuste y venta; disponibilidad y reservas.',
          'Match-day inventory with load, adjustment and sale movements; availability and reservations.',
        ),
      ),
      node(
        'sales',
        'Sales',
        c('Ventas', 'Sales'),
        c(
          'Registro de ventas y estados terminales para evitar duplicados.',
          'Sales records and terminal states to prevent duplicates.',
        ),
      ),
      node(
        'cash',
        'Cash closing',
        c('Cortes', 'Reconciliation'),
        c(
          'Conteo y conciliación de la operación.',
          'Operational counting and reconciliation.',
        ),
      ),
    ],
    flow: [
      step(
        'pos',
        'api',
        c(
          'Registra la venta con su rol y alcance',
          'Records the sale with its role and scope',
        ),
      ),
      step(
        'api',
        'stock',
        c('Descuenta y registra el movimiento', 'Deducts and logs the movement'),
      ),
      step(
        'api',
        'sales',
        c('Guarda la venta en estado final', 'Stores the sale in a final state'),
      ),
      step(
        'sales',
        'cash',
        c('Alimenta el corte por conteo', 'Feeds the count-based closing'),
      ),
      step(
        'vip',
        'api',
        c('Llega el pedido pagado con Stripe', 'A paid Stripe order arrives'),
      ),
      step(
        'api',
        'stock',
        c(
          'Valida la reserva antes de despachar',
          'Validates the reservation before dispatch',
        ),
      ),
    ],
    decisions: [
      {
        title: c(
          'Roles y módulos para no mezclar la operación.',
          'Roles and modules so operations stay separate.',
        ),
        problem: c(
          'Ventas, existencias y cortes tienen responsables distintos; un acceso plano mezcla permisos y estados.',
          'Sales, stock and cash closing have different owners; a flat access model mixes permissions and states.',
        ),
        decision: c(
          'Separar la operación en ventas, inventario y cortes, y validar en la API el rol y el alcance por concesión y sucursal de cada acción.',
          'Separate operations into sales, inventory and cash closing, and validate each action’s role and concession or branch scope in the API.',
        ),
        reason: c(
          'El corte y el inventario no deben depender de lo que una pantalla permita pulsar.',
          'Cash closing and inventory should not depend on what a screen allows someone to tap.',
        ),
        tradeoff: c(
          'Hay más contratos y pantallas. A cambio, un operador no concentra permisos de toda la concesión.',
          'There are more contracts and screens. In exchange, one operator does not hold every concession permission.',
        ),
        outcome: c(
          'Ventas, existencias y cortes quedan como módulos con acceso explícito, no como un único formulario.',
          'Sales, stock and cash closing remain modules with explicit access, not a single form.',
        ),
      },
      {
        title: c(
          'Pago recibido no siempre significa pedido despachable.',
          'A received payment does not always mean a dispatchable order.',
        ),
        problem: c(
          'Un pago puede llegar después de que la reserva expire o el inventario se cierre.',
          'A payment may arrive after its reservation expires or inventory closes.',
        ),
        decision: c(
          'Validar importe, moneda, estados y reserva en la transacción de finalización; señalar devolución cuando no puede continuar.',
          'Validate amount, currency, states and reservation in the finalization transaction; flag a refund when it cannot proceed.',
        ),
        reason: c(
          'El cobro debe conciliarse con la disponibilidad operativa real.',
          'The charge must be reconciled against actual operational availability.',
        ),
        tradeoff: c(
          'Es necesario gestionar devoluciones y pagos tardíos además de ventas exitosas.',
          'Refunds and late payments need handling alongside successful sales.',
        ),
        outcome: c(
          'El módulo relaciona pago, pedido e inventario antes de continuar el despacho.',
          'The module relates payment, order and inventory before continuing dispatch.',
        ),
      },
      {
        title: c(
          'Infraestructura propia para la operación del estadio.',
          'Dedicated infrastructure for stadium operations.',
        ),
        problem: c(
          'Compartir proyecto con la tienda mezclaría permisos, datos y despliegues de dos operaciones con ritmos distintos.',
          'Sharing a project with the store would mix permissions, data and deployments of two operations with different rhythms.',
        ),
        decision: c(
          'Desplegar el POS en su propio proyecto, con base de datos Firestore dedicada y una API de segunda generación; la CI compila cada cambio y solo despliega desde la rama principal.',
          'Deploy the POS in its own project, with a dedicated Firestore database and a second-generation API; CI builds every change and deploys only from the main branch.',
        ),
        reason: c(
          'Un despliegue o un fallo del POS no debe alcanzar al checkout de la tienda, y las reglas de acceso se diseñan para la operación de concesiones.',
          'A POS deployment or failure should not reach the store’s checkout, and access rules are designed for concession operations.',
        ),
        tradeoff: c(
          'Hay más configuración y credenciales que administrar, y compartir datos con otros sistemas exige integraciones explícitas.',
          'There is more configuration and more credentials to manage, and sharing data with other systems requires explicit integrations.',
        ),
        outcome: c(
          'Despliegues independientes y trazables: el endpoint de salud informa qué commit corre en producción.',
          'Independent, traceable deployments: the health endpoint reports which commit runs in production.',
        ),
      },
    ],
    implementation: [
      c(
        'Venta de productos y combos con descuentos y control de existencias.',
        'Product and combo sales with discounts and stock control.',
      ),
      c(
        'Cortes por conteo y documentos PDF de operación.',
        'Count-based reconciliation and operational PDF documents.',
      ),
      c(
        'Pedidos VIP con Stripe, reservas y estados explícitos.',
        'VIP orders with Stripe, reservations and explicit states.',
      ),
      c(
        'Modelo de roles por concesión y sucursal, con migración de los datos existentes.',
        'Role model by concession and branch, with migration of existing data.',
      ),
      c(
        'Integración continua: compilación en cada cambio y despliegue a Cloud Functions desde la rama principal.',
        'Continuous integration: a build on every change and deployment to Cloud Functions from the main branch.',
      ),
    ],
    security: c(
      'Acceso por roles con alcance por concesión y sucursal validado en la API, token de Firebase en cada petición, reglas de Firestore y Storage, validación de entrada y webhooks firmados. La finalización VIP comprueba estados terminales y disponibilidad antes de aplicar cambios.',
      'Role-based access with concession and branch scope validated in the API, a Firebase token on every request, Firestore and Storage rules, input validation and signed webhooks. VIP finalization checks terminal states and availability before applying changes.',
    ),
    metrics: [
      {
        value: null,
        label: c('Ventas registradas por jornada', 'Sales recorded per match day'),
        placeholder: c('[X ventas]', '[X sales]'),
      },
      {
        value: null,
        prefix: '−',
        suffix: ' min',
        label: c(
          'Tiempo ahorrado en cada corte de caja',
          'Time saved on every cash closing',
        ),
        placeholder: c('[−X min]', '[−X min]'),
      },
      {
        value: null,
        label: c(
          'Restaurantes y puestos que lo operan',
          'Restaurants and stands running it',
        ),
        placeholder: c('[X puestos]', '[X stands]'),
      },
      {
        value: 3,
        label: c(
          'Niveles de acceso: vendedor, administrador y superadministrador',
          'Access levels: seller, admin and super admin',
        ),
      },
    ],
    outcomes: [
      {
        icon: 'matchday',
        title: c('En uso cada día de partido', 'In use every match day'),
        detail: c(
          'Sistema interno en producción, operado por el personal de concesiones en cada jornada.',
          'Internal system in production, run by concession staff on every match day.',
        ),
      },
      {
        icon: 'layers',
        title: c('Toda la operación en un solo flujo', 'All operations in one flow'),
        detail: c(
          'Ventas, inventario, cortes de caja y pedidos de palco en la misma herramienta.',
          'Sales, inventory, cash closing and suite orders in the same tool.',
        ),
      },
      {
        icon: 'roles',
        title: c('Cada quien, en su puesto', 'Everyone at their own stand'),
        detail: c(
          'Cada persona opera solo su concesión y sucursal; el servidor valida cada permiso, no la pantalla.',
          'Each person runs only their concession and branch; the server checks every permission, not the screen.',
        ),
      },
      {
        icon: 'data',
        title: c('Información existente, migrada', 'Existing data, migrated'),
        detail: c(
          'Los datos que ya existían se trasladaron al nuevo modelo de permisos.',
          'The data that already existed was moved to the new permission model.',
        ),
      },
      {
        icon: 'version',
        title: c('Cada versión, rastreable', 'Every release, traceable'),
        detail: c(
          'Siempre se sabe exactamente qué versión del sistema está funcionando.',
          'It’s always clear exactly which version of the system is running.',
        ),
      },
    ],
    benefits: [
      {
        audience: 'staff',
        title: c('Para el personal de concesiones', 'For concession staff'),
        items: [
          c(
            'Vende productos y combos rápido, con los descuentos ya calculados.',
            'Sells products and combos quickly, with discounts already calculated.',
          ),
          c(
            'Cierra la caja por conteo, con el historial de cada movimiento.',
            'Closes out the register by count, with a history of every movement.',
          ),
          c(
            'Solo ve y opera su puesto: menos errores y más control.',
            'Sees and runs only their own stand: fewer mistakes, more control.',
          ),
        ],
      },
      {
        audience: 'fans',
        title: c('Para la afición en palcos', 'For supporters in the suites'),
        items: [
          c('Pide desde su asiento y paga en línea.', 'Orders from their seat and pays online.'),
          c(
            'Si su pedido ya no puede surtirse, queda marcado para reembolso en lugar de perderse.',
            'If their order can no longer be filled, it’s flagged for a refund instead of getting lost.',
          ),
        ],
      },
    ],
    lessons: c(
      'Una integración de pago también debe entender el cierre de inventario y la caducidad de reservas: son condiciones del negocio, no detalles de la pantalla. Y aislar la infraestructura importa tanto como el código: permisos, datos y despliegues propios evitan que un cambio en un sistema ponga en riesgo a otro.',
      'A payment integration must also understand inventory closing and reservation expiry: these are business conditions, not screen details. Isolating infrastructure matters as much as the code: separate permissions, data and deployments keep a change in one system from putting another at risk.',
    ),
  },
  {
    slug: 'commerce-iot',
    number: '04',
    title: 'Commerce & IoT',
    kind: 'iot',
    category: 'SYSTEMS INTEGRATION / 2025',
    subtitle: c(
      'Comercio web y control de riego móvil.',
      'Web commerce and mobile irrigation control.',
    ),
    status: c('Proyecto previo · 2025', 'Previous project · 2025'),
    period: c('2025 · Proyecto del CV', '2025 · CV project'),
    role: c('Desarrollo full stack y móvil', 'Full-stack & mobile development'),
    summary: c(
      'Una tienda en línea con .NET y Angular para un producto de riego inteligente, y la app Android en Kotlin que lo controla, con telemetría y alertas mediante Firebase.',
      'An online store built with .NET and Angular for a smart irrigation product, and the Kotlin Android app that controls it, with telemetry and alerts through Firebase.',
    ),
    brief: {
      background: c(
        'Proyecto de 2025: una tienda en línea para un sistema de riego inteligente y la app Android que lo controla.',
        'A 2025 project: an online store for a smart irrigation system and the Android app that controls it.',
      ),
      problem: c(
        'La tienda necesitaba pedidos y cuentas seguras; el riego, control a distancia y alertas en el teléfono.',
        'The store needed orders and secure accounts; irrigation needed remote control and alerts on the phone.',
      ),
      solution: c(
        'Una tienda web con su propio servidor y base de datos, y una app que enciende el riego y muestra lo que miden los sensores.',
        'A web store with its own server and database, and an app that turns on irrigation and shows what the sensors measure.',
      ),
      results: c(
        'Ambas partes construidas de punta a punta: tienda, servidor, base de datos y app móvil.',
        'Both parts built end to end: store, server, database and mobile app.',
      ),
    },
    background: c(
      'Proyecto de 2025 documentado en el CV. Combina dos sistemas: una tienda en línea donde se vende un producto de riego inteligente y una aplicación Android para controlarlo desde el teléfono. Este caso se basa en el CV y en las capturas del proyecto.',
      'A 2025 project documented in the CV. It combines two systems: an online store that sells a smart irrigation product and an Android app to control it from the phone. This case is based on the CV and the project’s screenshots.',
    ),
    users: c(
      'Clientes de la tienda y usuarios que controlan su riego desde el teléfono.',
      'Store customers and users who control their irrigation from their phone.',
    ),
    myRole: c(
      'Desarrollo full-stack y móvil: programé los módulos de la tienda (catálogo, carrito, pago y pedidos), su API y la app Android de riego.',
      'Full-stack and mobile development: I built the store modules (catalog, cart, checkout and orders), its API and the Android irrigation app.',
    ),
    problem: c(
      'Una tienda y un sistema de riego tienen necesidades muy distintas. La tienda maneja productos, cuentas de clientes y pedidos, que requieren datos bien relacionados y acceso seguro. El riego necesita responder desde el teléfono: consultar lo que miden los sensores, activar la bomba y avisar cuando algo requiere atención.',
      'A store and an irrigation system have very different needs. The store handles products, customer accounts and orders, which require well-related data and secure access. Irrigation needs to respond from the phone: check what the sensors measure, turn on the pump and alert when something needs attention.',
    ),
    challenges: [
      c(
        'Vender en línea: catálogo, carrito, pago y un panel de pedidos con datos consistentes.',
        'Sell online: catalog, cart, checkout and an order panel with consistent data.',
      ),
      c(
        'Proteger las cuentas y el acceso a la API.',
        'Protect accounts and access to the API.',
      ),
      c(
        'Controlar el riego a distancia y consultar luz, humedad del suelo y nivel de agua.',
        'Control irrigation remotely and check light, soil moisture and water level.',
      ),
      c(
        'Avisar en el teléfono cuando algo requiere atención.',
        'Alert the phone when something needs attention.',
      ),
    ],
    solution: c(
      'Cada parte usa la tecnología que mejor se ajusta a su tipo de datos. La tienda tiene una API en C# y .NET con Entity Framework sobre SQL Server, protegida con tokens JWT, y una interfaz web en Angular. La app de riego está hecha en Kotlin y usa Firebase para enviar órdenes al sistema y recibir telemetría y alertas.',
      'Each part uses the technology that best fits its kind of data. The store has a C# and .NET API with Entity Framework on SQL Server, secured with JWT tokens, and an Angular web interface. The irrigation app is built in Kotlin and uses Firebase to send commands to the system and receive telemetry and alerts.',
    ),
    features: [
      c(
        'Tienda web con catálogo, carrito, pago y panel de pedidos.',
        'Web store with catalog, cart, checkout and order panel.',
      ),
      c(
        'API con autenticación JWT y base de datos relacional.',
        'API with JWT authentication and a relational database.',
      ),
      c(
        'App Android con lecturas de sensores y encendido de la bomba.',
        'Android app with sensor readings and pump control.',
      ),
      c(
        'Telemetría y alertas a través de Firebase.',
        'Telemetry and alerts through Firebase.',
      ),
    ],
    systems: c(
      'Comercio .NET/Angular y control móvil Kotlin/Firebase.',
      '.NET/Angular commerce and Kotlin/Firebase mobile control.',
    ),
    scope: {
      product: c(
        'Dos dominios documentados en el CV de 2025: comercio web y control de riego en Android.',
        'Two domains documented in the 2025 CV: web commerce and Android irrigation control.',
      ),
      team: c(
        'El alcance proviene del CV. No atribuyo un equipo, un protocolo IoT ni un despliegue de producción no verificado.',
        'The scope comes from the CV. I do not attribute a team, an IoT protocol or an unverified production deployment.',
      ),
      mine: c(
        'Implementé los módulos de comercio (catálogo, carrito, checkout, órdenes) y la app Android de riego, telemetría y alertas según lo documentado.',
        'I implemented the commerce modules (catalog, cart, checkout, orders) and the Android irrigation, telemetry and alerts app as documented.',
      ),
      connected: c(
        'El comercio usa SQL Server; el móvil usa Firebase. No se afirma un bus compartido ni métricas de uso.',
        'Commerce uses SQL Server; mobile uses Firebase. No shared bus or usage metrics are claimed.',
      ),
    },
    requirements: [
      c(
        'Catálogo, carrito, checkout y panel de órdenes.',
        'Catalog, cart, checkout and order administration.',
      ),
      c(
        'APIs autenticadas y persistencia relacional.',
        'Authenticated APIs and relational persistence.',
      ),
      c(
        'Control móvil de riego, telemetría y alertas.',
        'Mobile irrigation control, telemetry and alerts.',
      ),
    ],
    stack: [
      'C# / .NET',
      'Entity Framework',
      'SQL Server',
      'Angular',
      'Kotlin',
      'Firebase',
    ],
    links: [],
    architecture: c(
      'Mapa funcional basado en el CV. El dominio de comercio usa Angular, .NET y SQL Server. El dominio móvil conecta control de riego, telemetría y alertas mediante Kotlin y Firebase.',
      'Functional map based on the CV. Commerce uses Angular, .NET and SQL Server. The mobile domain connects irrigation control, telemetry and alerts through Kotlin and Firebase.',
    ),
    nodes: [
      node(
        'web',
        'Angular',
        c('Comercio web', 'Web commerce'),
        c(
          'Catálogo, carrito y administración de órdenes.',
          'Catalog, cart and order administration.',
        ),
      ),
      node(
        'api',
        '.NET / EF',
        c('API + autenticación', 'API + authentication'),
        c(
          'API con JWT y persistencia mediante Entity Framework.',
          'JWT API and persistence through Entity Framework.',
        ),
      ),
      node(
        'sql',
        'SQL Server',
        c('Comercio', 'Commerce'),
        c(
          'Persistencia relacional del sistema de comercio.',
          'Relational persistence for the commerce system.',
        ),
      ),
      node(
        'mobile',
        'Kotlin',
        c('Aplicación Android', 'Android app'),
        c(
          'Control de riego y consulta de información del dispositivo.',
          'Irrigation control and device information.',
        ),
      ),
      node(
        'firebase',
        'Firebase',
        c('Datos móviles', 'Mobile data'),
        c(
          'Integración de telemetría y alertas para la aplicación.',
          'Telemetry and alert integration for the application.',
        ),
      ),
      node(
        'iot',
        'IoT',
        c('Riego + telemetría', 'Irrigation + telemetry'),
        c(
          'Dispositivos de riego conectados con el recorrido móvil.',
          'Irrigation devices connected to the mobile journey.',
        ),
      ),
    ],
    flow: [
      step(
        'web',
        'api',
        c('Catálogo, carrito y órdenes con JWT', 'Catalog, cart and orders with JWT'),
      ),
      step(
        'api',
        'sql',
        c('Persiste con Entity Framework', 'Persists with Entity Framework'),
      ),
      step('mobile', 'firebase', c('Envía el control de riego', 'Sends irrigation control')),
      step('iot', 'firebase', c('Telemetría y alertas', 'Telemetry and alerts')),
      step(
        'firebase',
        'mobile',
        c('Muestra telemetría y alertas', 'Shows telemetry and alerts'),
      ),
    ],
    decisions: [
      {
        title: c(
          'Tecnología según el dominio del sistema.',
          'Technology matched to the system domain.',
        ),
        problem: c(
          'Comercio y telemetría tienen recorridos y datos diferentes.',
          'Commerce and telemetry have different journeys and data.',
        ),
        decision: c(
          'Usar .NET/EF con SQL Server para comercio, y Kotlin con Firebase para la integración móvil.',
          'Use .NET/EF with SQL Server for commerce, and Kotlin with Firebase for mobile integration.',
        ),
        reason: c(
          'La implementación combina persistencia relacional con servicios disponibles para la aplicación Android.',
          'The implementation combines relational persistence with services available to the Android app.',
        ),
        tradeoff: c(
          'Convivir con dos conjuntos de servicios exige delimitar contratos y responsabilidades.',
          'Two service sets require clear contracts and responsibilities.',
        ),
        outcome: c(
          'El proyecto integra web, backend y móvil alrededor de compra y control de riego.',
          'The project integrates web, backend and mobile around purchasing and irrigation control.',
        ),
      },
    ],
    implementation: [
      c(
        'Módulos de catálogo, carrito, checkout y órdenes.',
        'Catalog, cart, checkout and order modules.',
      ),
      c(
        'API .NET con Entity Framework, SQL Server y autenticación JWT.',
        '.NET API with Entity Framework, SQL Server and JWT authentication.',
      ),
      c(
        'Aplicación Android con control de riego, telemetría y alertas.',
        'Android app with irrigation control, telemetry and alerts.',
      ),
    ],
    security: c(
      'El CV documenta autenticación JWT en las APIs. Sin el repositorio o evidencia operativa adicional no se atribuyen políticas específicas de dispositivos, protocolos IoT ni garantías de entrega.',
      'The CV documents JWT authentication in the APIs. Without the repository or additional operational evidence, no specific device policies, IoT protocols or delivery guarantees are attributed.',
    ),
    metrics: [
      {
        value: 2,
        label: c(
          'Sistemas en un mismo proyecto: tienda y riego',
          'Systems in one project: store and irrigation',
        ),
      },
      {
        value: 3,
        label: c(
          'Lecturas de sensores: luz, humedad del suelo y nivel de agua',
          'Sensor readings: light, soil moisture and water level',
        ),
      },
      {
        value: 4,
        label: c(
          'Módulos de la tienda: catálogo, carrito, pago y pedidos',
          'Store modules: catalog, cart, checkout and orders',
        ),
      },
    ],
    outcomes: [
      {
        icon: 'layers',
        title: c('Dos sistemas, un proyecto', 'Two systems, one project'),
        detail: c(
          'Tienda y app de riego construidas de punta a punta, según lo documentado en el CV de 2025.',
          'Store and irrigation app built end to end, as documented in the 2025 CV.',
        ),
      },
      {
        icon: 'irrigation',
        title: c('El riego, desde el teléfono', 'Irrigation from the phone'),
        detail: c(
          'La app consulta los sensores, enciende la bomba y avisa cuando algo requiere atención.',
          'The app checks the sensors, turns on the pump and alerts when something needs attention.',
        ),
      },
      {
        icon: 'devices',
        title: c('Web, servidor, datos y móvil', 'Web, server, data and mobile'),
        detail: c(
          'Experiencia integrando interfaz web, API, base de datos relacional y app móvil en un mismo proyecto.',
          'Experience integrating a web interface, an API, a relational database and a mobile app in one project.',
        ),
      },
    ],
    benefits: [
      {
        audience: 'customers',
        title: c('Para los clientes de la tienda', 'For store customers'),
        items: [
          c(
            'Catálogo, carrito y pago en un mismo lugar.',
            'Catalog, cart and checkout in one place.',
          ),
          c(
            'Compran con una cuenta protegida.',
            'Shop with a protected account.',
          ),
        ],
      },
      {
        audience: 'users',
        title: c('Para quien usa el riego', 'For irrigation users'),
        items: [
          c('Controla el riego a distancia.', 'Controls irrigation remotely.'),
          c(
            'Recibe alertas en el teléfono cuando algo requiere atención.',
            'Gets phone alerts when something needs attention.',
          ),
        ],
      },
    ],
    lessons: c(
      'La integración exige definir qué responsabilidad pertenece a cada servicio. Este caso presenta el alcance documentado; no atribuye métricas de uso ni despliegues no verificados.',
      'Integration requires defining the responsibility of each service. This case presents the documented scope; it does not attribute unverified usage metrics or deployments.',
    ),
  },
];

export const technologyGroups = [
  {
    title: c('Lenguajes', 'Languages'),
    items: [
      'C#',
      'Java',
      'Kotlin',
      'JavaScript',
      'TypeScript',
      'Python',
      'Dart',
    ],
  },
  {
    title: c('Interfaces', 'Interfaces'),
    items: ['React / Next.js', 'Angular / RxJS', 'Flutter', 'Tailwind CSS'],
  },
  {
    title: c('Backend y datos', 'Backend & data'),
    items: [
      'Node.js / Express',
      '.NET / EF',
      'Flask / SQLAlchemy',
      'SQL Server',
      'MySQL',
      'MongoDB',
      'Firebase',
      'Gemini',
      'Vertex AI',
    ],
  },
  {
    title: c('Herramientas y método', 'Tools & method'),
    items: [
      'Git / GitHub',
      'GitHub Actions',
      'Postman',
      'Scrum',
      'CI/CD básico',
    ],
  },
];
