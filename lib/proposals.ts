import { c, type Copy } from './projects';

/**
 * Improvement ideas for the current systems. They are proposals, not shipped
 * work: the page labels them as such. Edit, reorder or remove them freely.
 */
export type Proposal = {
  icon: 'queue' | 'restock' | 'dashboard' | 'voice';
  title: Copy;
  /** Who it helps. */
  audience: Copy;
  /** The problem or opportunity today. */
  opportunity: Copy;
  /** The idea, in one sentence. */
  idea: Copy;
  /** What already exists that the idea builds on. */
  builtOn: Copy;
  /** How success would be measured. */
  measure: Copy;
};

export const proposals: Proposal[] = [
  {
    icon: 'queue',
    title: c(
      'Pedir desde la tribuna, sin hacer fila',
      'Order from the stands, no lines',
    ),
    audience: c(
      'Afición en tribuna y concesiones',
      'Supporters in the stands and concessions',
    ),
    opportunity: c(
      'En el medio tiempo se forman filas y se pierden ventas; hoy solo los palcos piden en línea.',
      'At halftime lines build up and sales are lost; today only the suites can order online.',
    ),
    idea: c(
      'Llevar el pedido en línea de los palcos a toda la afición desde la app oficial: pide, paga y recoge con un código en el puesto.',
      'Extend suite ordering to every supporter through the official app: order, pay and pick up with a code at the stand.',
    ),
    builtOn: c(
      'La app oficial y el punto de venta, que ya valida inventario y pagos de los palcos.',
      'The official app and the point of sale, which already checks stock and payments for the suites.',
    ),
    measure: c(
      'Tiempo de espera por pedido y ventas por jornada.',
      'Wait time per order and sales per match day.',
    ),
  },
  {
    icon: 'restock',
    title: c(
      '«Avísame cuando vuelva mi talla»',
      '“Let me know when my size is back”',
    ),
    audience: c(
      'Afición que compra en La Guarida',
      'Supporters shopping at La Guarida',
    ),
    opportunity: c(
      'Cuando una talla se agota, la venta se pierde y el aficionado no vuelve a enterarse.',
      'When a size sells out, the sale is lost and the supporter never hears about it again.',
    ),
    idea: c(
      'Un botón que guarda el interés del cliente y le envía un aviso a la app en cuanto la talla regresa al inventario.',
      'A button that saves the customer’s interest and sends an app notification as soon as the size is back in stock.',
    ),
    builtOn: c(
      'El inventario por talla de La Guarida y los avisos de la app.',
      'La Guarida’s size-level inventory and the app’s notifications.',
    ),
    measure: c(
      'Ventas recuperadas después de cada reabasto.',
      'Sales recovered after each restock.',
    ),
  },
  {
    icon: 'dashboard',
    title: c(
      'Tablero en vivo para el día de partido',
      'A live dashboard for match day',
    ),
    audience: c(
      'Gerencia de concesiones y operación',
      'Concession managers and operations',
    ),
    opportunity: c(
      'El panorama completo llega hasta el cierre de caja, cuando ya no se puede corregir nada.',
      'The full picture only arrives at cash closing, when nothing can be fixed anymore.',
    ),
    idea: c(
      'Una pantalla con ventas por puesto, productos más vendidos y alertas de inventario bajo, actualizada durante el partido.',
      'A screen with sales per stand, best sellers and low-stock alerts, updated during the match.',
    ),
    builtOn: c(
      'Los movimientos de inventario que el punto de venta ya registra.',
      'The inventory movements the point of sale already records.',
    ),
    measure: c(
      'Productos agotados por jornada y tiempo de reabasto.',
      'Sold-out products per match day and restocking time.',
    ),
  },
  {
    icon: 'voice',
    title: c('La voz de la afición, en datos', 'The supporters’ voice, as data'),
    audience: c('Afición y áreas del club', 'Supporters and club departments'),
    opportunity: c(
      'Las mejoras se deciden mejor escuchando a quien usa la app y la tienda, no solo por intuición.',
      'Improvements are better decided by listening to the people who use the app and store, not by intuition alone.',
    ),
    idea: c(
      'Encuestas de una sola pregunta dentro de la app —después de un partido o de una compra— y un tablero que muestre qué funciona y qué no.',
      'One-question surveys inside the app —after a match or a purchase— and a dashboard showing what works and what doesn’t.',
    ),
    builtOn: c(
      'La app oficial, sus avisos y la cuenta única del aficionado.',
      'The official app, its notifications and the single supporter account.',
    ),
    measure: c(
      'Satisfacción por función y participación en las encuestas.',
      'Satisfaction per feature and survey participation.',
    ),
  },
];
