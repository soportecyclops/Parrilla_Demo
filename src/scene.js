/* Don Ciro: la parrilla desde adentro. Cama de brasas de quebracho que respira, parrilla de hierro, llamas y chispas en GPU,
   y un bife que se hace con el scroll (crudo → punto) mientras se cuenta cómo se enciende y se atiende el fuego. */
import { EscenaBase, THREE, brillo, particulas, rnd } from './motor/base3d.js';

function texMarcas() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(40,12,4,.8)'; g.lineWidth = 12; g.lineCap = 'round';
  for (let i = -1; i < 6; i++) { g.beginPath(); g.moveTo(-20, 30 + i * 50); g.lineTo(276, 0 + i * 50); g.stroke(); }
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.12})`; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function formaBife() {
  const s = new THREE.Shape(); s.moveTo(-1.5, -0.4); s.bezierCurveTo(-1.7, 0.4, -1.1, 0.95, -0.1, 0.9); s.bezierCurveTo(1.0, 0.9, 1.75, 0.35, 1.5, -0.35); s.bezierCurveTo(1.2, -0.95, -0.4, -0.85, -1.5, -0.4);
  return s;
}

export class Escena extends EscenaBase {
  constructor(canvas, o = {}) {
    super(canvas, { ...o, fondo: 0x0f0806, bloomBase: 0.75, bloomUmbral: 0.85, exposicion: 1.0, fov: 30, envInt: 0.25, extraS: { fuego: 0.2, coccion: 0, carne: 0, glow: 0.5, chispas: 0.3, gira: 0 } });
  }
  construir(scene, grupo) {
    scene.fog = new THREE.FogExp2(0x0f0806, 0.03);
    // cama de brasas: leños de quebracho
    this.leños = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.085, 0.075, 1, 10), new THREE.MeshStandardMaterial({ color: 0x1a0d08, roughness: 0.9, emissive: 0xff5a1a, emissiveIntensity: 1, emissiveMap: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#220900'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,${80 + rnd() * 120 | 0},20,${0.3 + rnd() * 0.7})`; g.fillRect(rnd() * 64, rnd() * 64, 3 + rnd() * 9, 2 + rnd() * 3); } return new THREE.CanvasTexture(c); })() }), 130);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    for (let i = 0; i < 230; i++) {
      e.set((rnd() - 0.5) * 0.7, rnd() * 3.14, Math.PI / 2 + (rnd() - 0.5) * 0.9); q.setFromEuler(e);
      v.set((rnd() - 0.5) * 6.4, -0.2 + rnd() * 0.5, (rnd() - 0.5) * 2.8); sc.set(1, 0.7 + rnd() * 1.1, 1);
      m4.compose(v, q, sc); this.leños.setMatrixAt(i, m4);
    }
    grupo.add(this.leños);
    // parrilla
    const hierro = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, metalness: 0.9, roughness: 0.45, envMapIntensity: 0.6 });
    const pa = new THREE.Group(); pa.position.y = 1.0; grupo.add(pa);
    for (let i = 0; i < 17; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 6.2, 8), hierro); r.rotation.z = Math.PI / 2; r.position.z = -1.5 + i * 0.19; pa.add(r); }
    for (const x of [-3, -1, 1, 3]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 8), hierro); r.rotation.x = Math.PI / 2; r.position.set(x, -0.04, 0); pa.add(r); }
    const marco = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.12, 3.4), new THREE.MeshStandardMaterial({ color: 0x141416, metalness: 0.8, roughness: 0.5 })); marco.position.y = -1.1; 
    // bife
    const geo = new THREE.ExtrudeGeometry(formaBife(), { depth: 0.3, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 5, curveSegments: 28 });
    geo.center(); geo.rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) * 0.3 + 0.5, pos.getZ(i) * 0.3 + 0.5);
    this.matBife = new THREE.MeshStandardMaterial({ color: 0xb5463e, roughness: 0.55, metalness: 0, map: texMarcas(), envMapIntensity: 0.4 });
    this.bife = new THREE.Mesh(geo, this.matBife); this.bife.position.set(-0.4, 1.35, 0.1); this.bife.rotation.y = 0.3; grupo.add(this.bife);
    this.chori = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.5, 6, 16), new THREE.MeshStandardMaterial({ color: 0x8a3a24, roughness: 0.6 })); m.rotation.z = Math.PI / 2; m.rotation.y = 0.15 * (i ? 1 : -1); m.position.set(2.0, 1.28, -0.7 + i * 1.3); grupo.add(m); return m; });
    // llamas y chispas
    this.llamas = particulas({ n: this.movil ? 140 : 360, caja: [5.2, 1.2, 2.2], color: [1, 0.42, 0.1], alfa: 0.7, sube: 1.6, tam: [5, 11], px: this.renderer.getPixelRatio() });
    this.llamas.position.y = 0.2; scene.add(this.llamas);
    this.chispas = particulas({ n: this.movil ? 60 : 160, caja: [5, 6, 3], color: [1, 0.75, 0.3], alfa: 0.9, sube: 0.9, tam: [1.5, 3.2], px: this.renderer.getPixelRatio() });
    this.chispas.position.y = 0.6; scene.add(this.chispas);
    // luces
    scene.add(new THREE.AmbientLight(0x3a2218, 0.35));
    this.luz = new THREE.PointLight(0xff6a1f, 60, 18, 1.6); this.luz.position.set(0, 0.8, 1.2); scene.add(this.luz);
    this.luz2 = new THREE.PointLight(0xff8a3d, 25, 14, 1.8); this.luz2.position.set(-3, 2.5, 3); scene.add(this.luz2);
    this.halo = brillo(scene, '255,110,40', 0, 1.5, -2.5, 16, 0);
  }
  puntosPx() { return [this.llamas, this.chispas]; }
  actualizar(u, dt, S) {
    const ig = S.ignite, fu = S.fuego * ig, pulso = 0.85 + Math.sin(u * 3.1) * 0.08 + Math.sin(u * 7.3) * 0.05;
    this.leños.material.emissiveIntensity = (0.2 + fu * 2.4) * pulso;
    this.luz.intensity = 60 * fu * pulso * (0.8 + Math.sin(u * 11) * 0.1); this.luz2.intensity = 25 * fu;
    this.halo.opacity = (0.05 + S.glow * 0.2) * fu;
    this.llamas.material.uniforms.uT.value = u; this.llamas.material.uniforms.uAlfa.value = 0.75 * Math.min(1, fu * 1.1); this.llamas.material.uniforms.uSube.value = 0.9 + fu * 0.9;
    this.chispas.material.uniforms.uT.value = u; this.chispas.material.uniforms.uAlfa.value = 0.9 * S.chispas * ig;
    // bife: baja a la parrilla, se hace, y los chorizos lo acompañan
    const c = S.coccion;
    this.matBife.color.setRGB(0.71 - c * 0.45, 0.27 - c * 0.17, 0.24 - c * 0.17);
    const t = S.carne, y = 1.35 + (1 - t) * 4;
    this.bife.visible = t > 0.01; this.bife.position.y = y;
    this.chori.forEach((m) => { m.visible = t > 0.01; m.position.y = 1.28 + (1 - t) * 4.5; m.material.color.setRGB(0.54 - c * 0.2, 0.23 - c * 0.1, 0.14 - c * 0.07); });
    this.grupo.rotation.y = S.gira + Math.sin(u * 0.2) * 0.04;
  }
}
