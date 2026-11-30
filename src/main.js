import { gsap } from 'gsap';
import './motor/motor.css';
import './tema.css';
import { iniciar } from './motor/motor.js';
import { crearSonido } from './motor/sonido.js';
import { T, turnero } from './config.js';
import { iniciarParrillada } from './extra.js';

const PRE = {
  hero:  { camZ: 15, camY: 4.2, orbita: 0.2, lookY: 1, offX: -0.2, offY: 0, tilt: 0, fuego: 0.55, coccion: 0, carne: 0, glow: 0.5, chispas: 0.4, gira: 0, bloom: 1 },
  t1:    { camZ: 12, camY: 2.2, orbita: 0.1, lookY: 0.4, offX: -0.2, offY: 0, tilt: 0, fuego: 1, coccion: 0, carne: 0, glow: 0.8, chispas: 1, gira: -0.2, bloom: 1.05 },
  t2:    { camZ: 11, camY: 3.4, orbita: -0.3, lookY: 0.6, offX: -0.22, offY: 0, tilt: 0, fuego: 0.8, coccion: 0, carne: 0.3, glow: 0.7, chispas: 0.6, gira: 0.2, bloom: 1 },
  t3:    { camZ: 11.5, camY: 5, orbita: 0.3, lookY: 1.3, offX: -0.22, offY: 0, tilt: 0, fuego: 0.9, coccion: 1, carne: 1, glow: 0.8, chispas: 0.8, gira: 0.5, bloom: 1 },
  t4:    { camZ: 17, camY: 5.5, orbita: 0.7, lookY: 1, offX: -0.22, offY: 0, tilt: 0, fuego: 0.5, coccion: 1, carne: 1, glow: 0.4, chispas: 0.3, gira: 0.9, bloom: 0.9 },
  fuera: { camZ: 24, camY: 6, orbita: 0.8, lookY: 1, offX: -0.3, offY: 0, tilt: 0, fuego: 0.4, coccion: 1, carne: 1, glow: 0.3, chispas: 0.2, gira: 1.0, bloom: 0.8 },
};
const sonido = crearSonido({});
iniciar({
  clave: 'donciro', T, turnero, PRE, sonido,
  escena: () => import('./scene.js'),
  camEntrada: 28, volverA: 't4', apagarEn: '#oficio',
  fases: [['Encendido', '10:00'], ['Brasa', '12:00'], ['Parrilla', '12:30'], ['Mesa', 'sin apuro']],
  duraciones: [2.2, 1.8, 2.2, 2.2],
  encender(escena, g, quieto) {
    const S = escena.S;
    if (quieto) { S.ignite = 1; escena.dibujar(0); return g.timeline(); }
    return g.timeline().to(S, { ignite: 0.5, duration: 0.5 }).to(S, { ignite: 0.3, duration: 0.2 }).to(S, { ignite: 1, duration: 1.4, ease: 'power2.out' });
  },
  intro: {
    colores: ['#E2531F', '#FFC861'],
    html: `<div class="intro__caja">
      <svg class="intro__dibujo" viewBox="0 0 320 120" aria-hidden="true" focusable="false">
        <path class="d" d="M40 100H280"/>
        <path class="d s r" d="M160 96C120 96 108 66 130 44C132 60 142 62 146 56C140 36 156 18 168 6C170 30 200 44 196 72C194 88 180 96 160 96Z"/>
        <path class="d s b" d="M60 70H260M60 82H260"/>
      </svg>
      <p class="intro__marca">Don Ciro<small>Parrilla · Mataderos</small></p>
      <p class="intro__cuenta"><span id="intro-n">0</span>%</p>
      <button type="button" class="golpe intro__entrar" disabled>Entrar a la parrilla</button>
    </div>`,
  },
  modulos: [iniciarParrillada],
});
