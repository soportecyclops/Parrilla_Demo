import { crearTiempo } from './motor/tiempo.js';
import { crearTurnero } from './motor/turnero.js';

const ALMUERZO = [720, 780, 840, 900], CENA = [1200, 1260, 1320, 1380];
export const T = crearTiempo({
  paso: 60, abre: 720, cierra: 1440, abierto: (d) => d !== 1,
  slots: (d) => (d === 1 ? [] : ALMUERZO.concat(CENA)),
  abreDia: () => 720, cierraDia: () => 1440,
  estado({ dia, min, hh }) {
    const prev = (dia + 6) % 7;
    if (min < 30 && prev !== 1) return { on: true, txt: 'Abierto ahora · cerramos a las 00:30' };
    if (dia === 1) return { on: false, txt: 'Cerrado hoy (lunes) · abrimos mañana a las 12:00' };
    if (min >= 720 && min < 930) return { on: true, txt: 'Abierto ahora · cerramos el mediodía a las 15:30' };
    if (min >= 1200) return { on: true, txt: 'Abierto ahora · cerramos a las 00:30' };
    if (min < 720) return { on: false, txt: 'Cerrado · abrimos hoy a las 12:00' };
    return { on: false, txt: 'Cerrado · abrimos esta noche a las 20:00' };
  },
  servicios: [{ id: 'mesa', n: 'Reserva de mesa', p: 0, m: 120, d: 'sin cargo' }],
});
const OPC = ['2 personas', '3 personas', '4 personas', '5 a 8 personas', 'Más de 8'];
export const turnero = crearTurnero({
  T, WA: '5491144111978', negocio: 'Parrilla Don Ciro', lugar: 'Av. Juan Bautista Alberdi\\, Mataderos\\, CABA',
  tituloServicio: 'Reservá tu mesa', prefijoNota: 'Pedido',
  campos: [
    { id: 'pers', label: 'Cuántos son', tipo: 'select', opciones: OPC, req: true, err: 'Decinos cuántos son para darte la mesa justa.' },
    { id: 'tel', label: 'Teléfono (WhatsApp)', tipo: 'tel', auto: 'tel', req: true, err: 'Dejanos un teléfono para confirmarte.' },
  ],
  etiquetaNota: '¿Algo más?', placeholderNota: 'Cochecito, silla para bebé, cumpleaños, alergias…',
  mensaje: (est, c) => 'Hola, soy ' + est.nombre + '. Quiero reservar una mesa para ' + (est.campos.pers || '?') + ' el ' + c.cuando + '. Mi teléfono: ' + (est.campos.tel || '-') + '.' + (est.nota ? ' ' + est.nota : ''),
  notaDemo: 'Demo: la reserva no queda registrada hasta que la confirme el salón. Viernes y sábados a la noche no se toman reservas para menos de cuatro personas.',
});
export const OPCIONES_PERS = OPC;
