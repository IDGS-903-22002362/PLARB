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
  context: Copy;
  problem: Copy;
  contribution: Copy;
  systems: Copy;
  scope: Scope;
  requirements: Copy[];
  stack: string[];
  links: { label: string; href: string }[];
  nodes: SystemNode[];
  flow: FlowStep[];
  architecture: Copy;
  decisions: Decision[];
  implementation: Copy[];
  security: Copy;
  results: Copy[];
  lessons: Copy;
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
      'La app oficial para iOS y Android. Calendarios, Fiera Racha, notificaciones y acceso a La Guarida sobre Flutter y un backend cloud compartido con el ecosistema del club.',
      'The official iOS and Android app. Calendars, Fiera Racha, notifications and access to La Guarida, built on Flutter and a cloud backend shared with the club’s ecosystem.',
    ),
    context: c(
      'La afición sigue equipos, consulta partidos y compra productos del club desde el teléfono. La app reúne esos recorridos y comparte identidad y backend con La Guarida, así que cada decisión de arquitectura en la app repercute en el resto del ecosistema.',
      'Supporters follow teams, check matches and shop from their phones. The app brings these journeys together and shares identity and backend with La Guarida, so every architecture decision in the app reaches the rest of the ecosystem.',
    ),
    problem: c(
      'Mantener el calendario correcto al cambiar de categoría, abrir el destino exacto de una notificación y llevar la racha diaria a la pantalla de inicio exige coordinar estado, servicios en la nube y código nativo en dos plataformas.',
      'Keeping the right calendar when switching teams, opening the exact destination of a notification and bringing a daily streak to the home screen requires coordinating state, cloud services and native code on two platforms.',
    ),
    contribution: c(
      'Como Tech Lead defino la arquitectura de la app y sus contratos con el backend: Flutter y Provider para interfaz y estado; Firebase para identidad, datos y mensajería; Cloud Functions para sincronizar datos deportivos y orquestar notificaciones. Sigo implementando las piezas críticas, del estado de calendarios a los widgets de Fiera Racha en Swift/WidgetKit y Kotlin/RemoteViews.',
      'As Tech Lead I define the app’s architecture and its contracts with the backend: Flutter and Provider for interface and state; Firebase for identity, data and messaging; Cloud Functions to synchronize sports data and orchestrate notifications. I still implement the critical pieces, from calendar state to the Fiera Racha widgets in Swift/WidgetKit and Kotlin/RemoteViews.',
    ),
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
      { label: 'App Store', href: publicLinks.apple },
      { label: 'Google Play', href: publicLinks.android },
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
    results: [
      c(
        'Aplicación oficial publicada para iOS y Android.',
        'Official application published for iOS and Android.',
      ),
      c(
        'Calendario, racha y tienda conectados en una experiencia móvil.',
        'Calendar, streak and store connected in a mobile experience.',
      ),
      c(
        'Widgets con implementaciones específicas para ambos sistemas.',
        'Widgets with implementations for both operating systems.',
      ),
      c(
        'Datos deportivos y notificaciones resueltos en la nube para ambas plataformas.',
        'Sports data and notifications resolved in the cloud for both platforms.',
      ),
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
      'La tienda oficial de Club León. Catálogo por talla, checkout con Stripe y Aplazo, reservas de inventario, gestión de pedidos e IA integrada, sobre Next.js y un backend en Cloud Functions.',
      'Club León’s official store. Size-based catalog, Stripe and Aplazo checkout, inventory reservations, order management and integrated AI, on Next.js and a Cloud Functions backend.',
    ),
    context: c(
      'Una tienda de mercancía oficial coordina variantes, descuentos, disponibilidad, cobro y entrega. Como Tech Lead definí cómo se reparte esa operación entre frontend, BFF y servicios en la nube, y cómo entra la IA —asistente de compra, probador virtual y analítica administrativa— sin convertirse en la fuente de verdad.',
      'An official merchandise store coordinates variants, discounts, availability, payment and delivery. As Tech Lead I defined how that operation is split across frontend, BFF and cloud services, and how AI —shopping assistant, virtual try-on and administrative analytics— comes in without becoming the source of truth.',
    ),
    problem: c(
      'Dos compras pueden competir por la última talla. Un pago puede confirmarse más tarde o reenviar su evento. El precio y el inventario deben conservar su coherencia durante todo el recorrido.',
      'Two checkouts can compete for the last size. A payment can be confirmed later or resend its event. Pricing and inventory must stay consistent throughout the journey.',
    ),
    contribution: c(
      'Como Tech Lead defino la arquitectura de punta a punta: storefront y panel admin en Next.js sobre Firebase App Hosting, un BFF que reenvía cada petición a la API en Cloud Functions y servicios separados para precio, reservas, pagos y órdenes. Establezco los contratos con Stripe, Aplazo, Gemini y Vertex AI, el despliegue continuo del backend y el monitoreo, y sigo implementando checkout, reservas y las superficies de IA.',
      'As Tech Lead I define the end-to-end architecture: a Next.js storefront and admin panel on Firebase App Hosting, a BFF that forwards every request to the Cloud Functions API, and separate services for pricing, reservations, payments and orders. I set the contracts with Stripe, Aplazo, Gemini and Vertex AI, continuous backend deployment and monitoring, and I keep implementing checkout, reservations and the AI surfaces.',
    ),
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
    results: [
      c(
        'Tienda oficial disponible en tiendalaguarida.com.',
        'Official store available at tiendalaguarida.com.',
      ),
      c(
        'Catálogo, pago, orden e inventario conectados por servicios de backend.',
        'Catalog, payment, order and inventory connected through backend services.',
      ),
      c(
        'Flujos de excepción definidos para reservas y eventos de pago.',
        'Defined exception flows for reservations and payment events.',
      ),
      c(
        'Las tres superficies de IA están implementadas; la evidencia del backend, no el modelo, determina KPIs, gráficas y bloques de decisión.',
        'The three AI surfaces are implemented; backend evidence, not the model, determines KPIs, charts and decision blocks.',
      ),
      c(
        'Backend con despliegue automatizado desde el repositorio y conciliación programada de pagos.',
        'Backend with automated deployment from the repository and scheduled payment reconciliation.',
      ),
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
      'Punto de venta para la operación de concesiones del estadio: productos y combos, inventario por jornada, cortes por conteo y pedidos VIP, con acceso por rol y backend propio en Cloud Functions.',
      'Point of sale for stadium concession operations: products and combos, match-day inventory, count-based cash reconciliation and VIP orders, with role-based access and its own Cloud Functions backend.',
    ),
    context: c(
      'Vendedores, administradores de concesión y superadministradores operan el sistema en cada jornada de estadio. Necesitan registrar ventas, conciliar existencias y cerrar caja sin duplicar operaciones; los pedidos VIP añaden un canal de compra conectado con el inventario del punto de venta.',
      'Sellers, concession admins and super admins operate the system on every stadium match day. They need to record sales, reconcile stock and close cash without duplicating operations; VIP orders add a purchasing channel connected to point-of-sale inventory.',
    ),
    problem: c(
      'Cada rol debe ver y operar solo su concesión y sucursal, y un pedido online pagado no debe duplicar la venta ni confirmarse cuando su reserva dejó de ser válida.',
      'Each role must see and operate only its own concession and branch, and a paid online order must not duplicate a sale or be confirmed after its reservation becomes invalid.',
    ),
    contribution: c(
      'Como Tech Lead defino la arquitectura del sistema: un proyecto cloud propio con base de datos Firestore dedicada, una API Express en Cloud Functions de segunda generación y un modelo de acceso por rol con alcance por concesión y sucursal. Dirigí la migración de los datos existentes a ese modelo, establecí la integración continua que compila cada cambio antes de desplegar y sigo implementando ventas, inventario, cortes y el módulo VIP.',
      'As Tech Lead I define the system architecture: a dedicated cloud project with its own Firestore database, an Express API on second-generation Cloud Functions and a role-based access model scoped by concession and branch. I led the migration of existing data to that model, set up continuous integration that builds every change before deployment, and keep implementing sales, inventory, cash closing and the VIP module.',
    ),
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
    links: [],
    architecture: c(
      'El operador trabaja en el POS web con su sesión de Firebase; la API en Cloud Functions valida rol y alcance antes de coordinar venta, inventario y corte sobre una base de datos Firestore dedicada. El canal VIP comparte disponibilidad y valida la reserva antes de confirmar el pedido.',
      'Operators work in the POS web with their Firebase session; the Cloud Functions API validates role and scope before coordinating sales, inventory and cash closing on a dedicated Firestore database. The VIP channel shares availability and validates reservations before confirming orders.',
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
        c('Pedidos online', 'Online orders'),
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
    results: [
      c(
        'Sistema de concesiones utilizado en producción por Club León.',
        'Concession system used in production by Club León.',
      ),
      c(
        'Ventas, inventario, cortes y pedidos VIP forman parte del mismo flujo operativo.',
        'Sales, inventory, reconciliation and VIP orders belong to the same operational flow.',
      ),
      c(
        'Despliegues trazables: cada versión en producción se identifica por su commit.',
        'Traceable deployments: every production version is identified by its commit.',
      ),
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
      'E-commerce con .NET y Angular, junto a una aplicación Android para controlar riego y consultar telemetría y alertas mediante Firebase.',
      'E-commerce with .NET and Angular, alongside an Android application to control irrigation and receive telemetry and alerts through Firebase.',
    ),
    context: c(
      'Proyecto de 2025 que combina comercio electrónico y control móvil de riego. La información disponible procede del CV: describe tecnologías, módulos y responsabilidades.',
      'A 2025 project combining e-commerce and mobile irrigation control. Available information comes from the CV: technologies, modules and responsibilities.',
    ),
    problem: c(
      'Implementar recorridos de compra en web y control de dispositivos en Android, con servicios y almacenamiento adecuados para cada parte.',
      'Implement web purchasing journeys and Android device control with services and storage suited to each part.',
    ),
    contribution: c(
      'Backend .NET con Entity Framework y JWT, frontend Angular, SQL Server y aplicación Kotlin para riego, telemetría y alertas con Firebase.',
      '.NET backend with Entity Framework and JWT, Angular frontend, SQL Server and a Kotlin application for irrigation, telemetry and alerts with Firebase.',
    ),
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
    results: [
      c(
        'Implementación full stack y móvil documentada en el CV de 2025.',
        'Full-stack and mobile implementation documented in the 2025 CV.',
      ),
      c(
        'Experiencia con comercio relacional e integración de dispositivos.',
        'Experience with relational commerce and device integration.',
      ),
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
