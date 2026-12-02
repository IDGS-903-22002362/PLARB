import { c, type Copy, type Study } from './projects';

/**
 * Short clips that show each system working: muted, looping and played only
 * while on screen. They complement the screenshots in the gallery.
 *
 * To add one, copy the file into public/projects/clips/ and write its path in
 * `src` (for example '/projects/clips/app-aviso.mp4'). MP4 (H.264) is the
 * lightest option; GIF also works (`type: 'gif'`). A `poster` (a still frame,
 * .webp or .jpg) is shown before playback and when animations are paused.
 * While `src` is empty, a placeholder marks the slot during development.
 */
export type ProjectClip = {
  type: 'video' | 'gif';
  /** Path under public/; empty keeps the placeholder. */
  src: string;
  /** Suggested path, shown in the placeholder. */
  suggested: string;
  poster?: string;
  /** Recording size; sets the frame's proportions. */
  width: number;
  height: number;
  caption: Copy;
  /** What to record, shown in the placeholder. */
  hint: Copy;
};

const phone = { width: 720, height: 1560 };
const screen = { width: 1280, height: 720 };

export const projectClips: Record<Study['kind'], ProjectClip[]> = {
  app: [
    {
      type: 'video',
      src: '',
      suggested: '/projects/clips/app-aviso.mp4',
      ...phone,
      caption: c(
        'Un aviso que abre la pantalla exacta',
        'A notification that opens the exact screen',
      ),
      hint: c(
        'Graba 5–10 s: tocar una notificación y llegar al producto, pedido o racha que anuncia.',
        'Record 5–10 s: tap a notification and land on the product, order or streak it announces.',
      ),
    },
    {
      type: 'video',
      src: '',
      suggested: '/projects/clips/app-racha.mp4',
      ...phone,
      caption: c(
        'Fiera Racha en la pantalla de inicio',
        'Fiera Racha on the home screen',
      ),
      hint: c(
        'Graba el widget de la racha y cómo abre la app al tocarlo.',
        'Record the streak widget and how it opens the app when tapped.',
      ),
    },
  ],
  store: [
    {
      type: 'video',
      src: '',
      suggested: '/projects/clips/guarida-compra.mp4',
      ...screen,
      caption: c(
        'De elegir la talla al pedido confirmado',
        'From picking a size to a confirmed order',
      ),
      hint: c(
        'Graba una compra de prueba: talla, carrito, pago y confirmación.',
        'Record a test purchase: size, cart, payment and confirmation.',
      ),
    },
    {
      type: 'video',
      src: '',
      suggested: '/projects/clips/guarida-asistente.mp4',
      ...screen,
      caption: c(
        'El asistente de compra respondiendo con datos reales',
        'The shopping assistant answering with real data',
      ),
      hint: c(
        'Graba una pregunta al asistente sobre tallas o disponibilidad.',
        'Record a question to the assistant about sizes or availability.',
      ),
    },
  ],
  pos: [
    {
      type: 'video',
      src: '',
      suggested: '/projects/clips/pos-venta.mp4',
      ...screen,
      caption: c(
        'Una venta con combo en segundos',
        'A combo sale in seconds',
      ),
      hint: c(
        'Graba una venta completa en el punto de venta, sin datos reales de clientes.',
        'Record a full sale at the point of sale, without real customer data.',
      ),
    },
    {
      type: 'video',
      src: '',
      suggested: '/projects/clips/pos-corte.mp4',
      ...screen,
      caption: c('El corte de caja por conteo', 'Cash closing by count'),
      hint: c(
        'Graba el cierre de caja de una jornada de prueba.',
        'Record the cash closing of a test match day.',
      ),
    },
  ],
  iot: [
    {
      type: 'video',
      src: '',
      suggested: '/projects/clips/iot-riego.mp4',
      ...phone,
      caption: c(
        'Encender el riego y ver los sensores',
        'Turning on irrigation and checking the sensors',
      ),
      hint: c(
        'Graba la app encendiendo la bomba y mostrando las lecturas.',
        'Record the app turning on the pump and showing the readings.',
      ),
    },
  ],
};
