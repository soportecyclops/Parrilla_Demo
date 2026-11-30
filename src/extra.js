/* "Armá tu parrillada": comensales + apetito + entradas → cortes de la carta, kilos y total aproximado. */
import { OPCIONES_PERS } from './config.js';
const fmt = (n) => '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const APE = {
  liviano: { n: 'Liviano', corte: 'Entraña', g: 350, p: 19800, tx: 'una entraña por persona' },
  normal: { n: 'Normal', corte: 'Bife de chorizo', g: 400, p: 18500, tx: 'un bife de chorizo por persona' },
  parrillero: { n: 'Parrillero', corte: 'Asado de tira', g: 500, p: 17200, tx: 'un asado de tira por persona' },
};
const NS = 'http://www.w3.org/2000/svg';
const SVG = `
<svg class="par-svg" viewBox="0 0 520 280" role="img" aria-labelledby="pr-t" focusable="false">
  <title id="pr-t">La mesa que armaste, con un plato por comensal</title>
  <rect x="20" y="60" width="480" height="170" rx="14" fill="#4a2a18"/><rect x="20" y="60" width="480" height="170" rx="14" fill="none" stroke="#7a4a2a" stroke-width="2"/>
  <g id="platos"></g>
  <text id="par-t" x="260" y="38" text-anchor="middle" class="p-v">$0</text>
  <text id="par-k" x="260" y="260" text-anchor="middle" class="p-s"></text>
</svg>`;

export function iniciarParrillada({ gsap: g, turnero, irA, quieto }) {
  const raiz = document.getElementById('armar'); if (!raiz) return;
  raiz.querySelector('.armar__escena').insertAdjacentHTML('afterbegin', SVG);
  const $ = (s) => raiz.querySelector(s);
  const sel = { pers: '4', ape: 'normal', pic: 'si' };
  const pl = $('#platos'), A = { v: 0 };
  function pintar() {
    const n = +sel.pers, a = APE[sel.ape], pic = sel.pic === 'si';
    const carne = n * a.p, prov = pic ? Math.ceil(n / 2) * 8400 : 0, chori = pic ? n * 4200 : 0, papas = Math.ceil(n / 2) * 5800, ens = Math.ceil(n / 3) * 5200;
    const total = carne + prov + chori + papas + ens, kg = (n * a.g) / 1000;
    pl.innerHTML = '';
    const cols = Math.min(n, 4), filas = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const f = Math.floor(i / cols), c = i % cols, en = Math.min(cols, n - f * cols);
      const x = 260 + (c - (en - 1) / 2) * 105, y = 92 + f * 80 + (filas === 1 ? 24 : 0);
      const r = document.createElementNS(NS, 'circle'); r.setAttribute('cx', x); r.setAttribute('cy', y + 32); r.setAttribute('r', 34); r.setAttribute('fill', '#f6eddf'); pl.appendChild(r);
      const b = document.createElementNS(NS, 'ellipse'); b.setAttribute('cx', x); b.setAttribute('cy', y + 32); b.setAttribute('rx', 14 + a.g / 40); b.setAttribute('ry', 9 + a.g / 80); b.setAttribute('fill', '#7a3524'); b.setAttribute('stroke', '#3b1608'); b.setAttribute('stroke-width', 2); pl.appendChild(b);
      for (let k = -1; k <= 1; k++) { const l = document.createElementNS(NS, 'path'); l.setAttribute('d', `M${x + k * 7 - 6} ${y + 26} l12 12`); l.setAttribute('stroke', '#3b1608'); l.setAttribute('stroke-width', 2); pl.appendChild(l); }
      if (!quieto) g.from([r, b], { scale: 0, svgOrigin: x + ' ' + (y + 32), duration: 0.45, delay: i * 0.05, ease: 'back.out(2)' });
    }
    if (quieto) { $('#par-t').textContent = fmt(total); } else g.to(A, { v: total, duration: 0.6, ease: 'power2.out', onUpdate: () => { $('#par-t').textContent = fmt(A.v); } });
    $('#par-k').textContent = n + ' comensales · ' + kg.toFixed(kg % 1 ? 1 : 0).replace('.', ',') + ' kg de carne';
    $('#armar-lectura').innerHTML =
      '<li><b>Carne</b><span>' + a.tx + ': ' + n + ' × ' + a.corte + ' (' + a.g + ' g) <em>' + fmt(carne) + '</em></span></li>' +
      (pic ? '<li><b>Para picar</b><span>' + Math.ceil(n / 2) + ' provoleta' + (Math.ceil(n / 2) > 1 ? 's' : '') + ' de cabra + ' + n + ' chorizo' + (n > 1 ? 's' : '') + ' criollo' + (n > 1 ? 's' : '') + ' <em>' + fmt(prov + chori) + '</em></span></li>' : '') +
      '<li><b>Guarniciones</b><span>' + Math.ceil(n / 2) + ' papas a la provenzal + ' + Math.ceil(n / 3) + ' ensalada' + (Math.ceil(n / 3) > 1 ? 's' : '') + ' mixta' + (Math.ceil(n / 3) > 1 ? 's' : '') + ' <em>' + fmt(papas + ens) + '</em></span></li>' +
      '<li><b>Total</b><span>' + fmt(total) + ' aprox., sin bebida ni postre <em>precios de noviembre</em></span></li>' +
      (n < 4 ? '<li><b>Ojo</b><span>Viernes y sábados a la noche no tomamos reservas para menos de cuatro.</span></li>' : '');
    const b = $('#armar-reservar'); b.dataset.pers = n <= 4 ? OPCIONES_PERS[n - 2] : n <= 8 ? OPCIONES_PERS[3] : OPCIONES_PERS[4];
    b.dataset.nota = 'Pedido armado: ' + n + ' × ' + a.corte + (pic ? ' + entradas' : '') + ' (' + fmt(total) + ' aprox.)';
  }
  raiz.querySelectorAll('input[type=radio]').forEach((i) => i.addEventListener('change', () => { sel[i.name] = i.value; pintar(); }));
  $('#armar-reservar').addEventListener('click', (e) => { turnero.preparar('mesa', e.currentTarget.dataset.nota); turnero.campo && turnero.campo('pers', e.currentTarget.dataset.pers); irA('#turnero'); });
  pintar();
}
