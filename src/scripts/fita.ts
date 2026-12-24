// Fita 3D do topo. Todas as telas ficam numa única fita enrolada em hélice.
// Por fora: o projeto pronto. Por dentro da fita, e dentro da lente: a estrutura (contornos + grade).
// Rolar a página diminui a curvatura até a fita ficar reta.
import { Renderer, Camera, Transform, Program, Mesh, Plane, Texture, Vec3 } from 'ogl';

const VERT = /* glsl */ `#version 300 es
in vec3 position; in vec2 uv;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform float uS, uK, uSlope, uW, uH, uVel, uT;
out vec2 vUv; out float vFace;
void main() {
  vUv = uv;
  float s = uS + position.x * uW;
  float a = s * uK;
  vec3 p = uK < .002 ? vec3(s, 0., 0.) : vec3(sin(a) / uK, 0., (cos(a) - 1.) / uK);
  p.y = position.y * uH + uSlope * s + sin(s * .55 + uT) * .045;
  p.z += sin(position.x * 3.1416) * uVel * .25;
  vFace = cos(a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;

const FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uMap;
uniform vec2 uLente, uAspect;
uniform float uR, uAlpha, uVazio, uSoma, uPx;
in vec2 vUv; in float vFace; out vec4 cor;
const vec3 OURO = vec3(.86, .65, .26);
float lum(vec2 u) { return dot(texture(uMap, u).rgb, vec3(.3, .59, .11)); }
float caixa(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main() {
  bool costas = !gl_FrontFacing;
  vec2 p = (vUv - .5) * uAspect;
  float d = caixa(p, uAspect * .5, .055);
  float aa = fwidth(d);
  float forma = 1. - smoothstep(-aa, aa, d);
  if (forma < .01) discard;
  float dl = distance(gl_FragCoord.xy, uLente);
  float dentro = costas ? 1. : 1. - smoothstep(uR - 1.5 * uPx, uR + 1.5 * uPx, dl);
  // perto da borda da lente a imagem entorta de leve, como vidro
  float borda = smoothstep(uR * .72, uR, dl) * (1. - step(uR, dl));
  vec2 uv = vUv + (costas ? vec2(0.) : normalize(gl_FragCoord.xy - uLente + .001) * borda * .012);
  float luz = mix(.3, 1., smoothstep(-.1, .95, vFace));
  vec3 pele = texture(uMap, uv).rgb * luz;
  pele += OURO * .16 * pow(1. - abs(vFace), 2.);
  // estrutura: contorno da própria tela, grade e cantos
  vec2 e = vec2(1.6 / 960., 1.6 / 456.);
  float gx = lum(uv + vec2(e.x, 0.)) - lum(uv - vec2(e.x, 0.));
  float gy = lum(uv + vec2(0., e.y)) - lum(uv - vec2(0., e.y));
  float traco = smoothstep(.03, .22, length(vec2(gx, gy)));
  vec2 g = abs(fract(uv * vec2(16., 7.6)) - .5) / fwidth(uv * vec2(16., 7.6));
  float grade = 1. - min(min(g.x, g.y), 1.);
  float fio = 1. - smoothstep(0., aa * 1.6, abs(d + aa * 1.5));
  vec3 osso = vec3(.055, .055, .06) + OURO * (traco * .95 + grade * .1 + fio * .8);
  float forca = costas ? .5 : 1.;
  vec3 c = mix(pele, osso * forca, dentro);
  float al = forma * (costas ? .55 + .45 * max(traco, fio) : 1.);
  if (uVazio > .5) { // o quadro vazio do fim
    float tr = step(.5, fract((vUv.x * uAspect.x + vUv.y * uAspect.y) * 7.));
    float mais = step(abs(p.x), .006 + aa) * step(abs(p.y), .09) + step(abs(p.y), .006 + aa) * step(abs(p.x), .09);
    float m = clamp(fio * tr + mais, 0., 1.);
    c = OURO * (m + .05); al = forma * (.12 + m * .88);
  }
  al *= uAlpha * mix(1., .0, uSoma);
  cor = vec4(c * al, al);
}`;

export interface Quadro { slug: string; name: string; dentro: string }

export function criarFita(canvas: HTMLCanvasElement, quadros: Quadro[], opt: { onAlvo: (q: Quadro | null, x: number, y: number, r: number) => void }) {
  const celular = matchMedia('(max-width: 767px)').matches;
  const renderer = new Renderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, dpr: Math.min(devicePixelRatio || 1, celular ? 1.75 : 2) });
  const gl = renderer.gl;
  if (!(gl instanceof WebGL2RenderingContext)) throw new Error('sem WebGL2');
  gl.clearColor(0, 0, 0, 0);
  const camera = new Camera(gl, { fov: 34, near: 0.1, far: 60 });
  const cena = new Transform();
  const grupo = new Transform(); grupo.setParent(cena);

  const W = 2.9, H = W * 0.475, VAO = 0.2, PASSO = W + VAO, RAIO = 2.55, K = 1 / RAIO, INCL = 0.112;
  const N = quadros.length, L = N * PASSO;
  const geo = new Plane(gl, { width: 1, height: 1, widthSegments: 28, heightSegments: 1 });
  const comum = { uLente: { value: [-9999, -9999] }, uR: { value: 0 }, uK: { value: K }, uSlope: { value: INCL }, uVel: { value: 0 }, uT: { value: 0 }, uPx: { value: renderer.dpr } };

  const itens = quadros.map((q, i) => {
    const vazio = q.slug === '';
    const tex = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, anisotropy: 8 });
    const prog = new Program(gl, {
      vertex: VERT, fragment: FRAG, transparent: true, cullFace: false as unknown as GLenum, depthTest: true, depthWrite: true,
      uniforms: { ...comum, uMap: { value: tex }, uS: { value: 0 }, uW: { value: W }, uH: { value: H }, uAspect: { value: [W, H] }, uAlpha: { value: 0 }, uVazio: { value: vazio ? 1 : 0 }, uSoma: { value: 0 } },
    });
    prog.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const mesh = new Mesh(gl, { geometry: geo, program: prog, frustumCulled: false });
    mesh.setParent(grupo);
    const item = { q, i, mesh, u: prog.uniforms, pronta: vazio, a: 0, s: 0 };
    if (!vazio) {
      const img = new Image(); img.decoding = 'async';
      img.onload = () => { tex.image = img; item.pronta = true; };
      img.src = `/fita/${q.slug}.webp`;
    }
    return item;
  });

  let larg = 1, alt = 1, base = { x: 0, y: 0, z: 9, e: 1 };
  const medir = () => {
    canvas.style.width = canvas.style.height = ''; // o ogl fixa 300x150 ao criar
    larg = canvas.clientWidth || innerWidth; alt = canvas.clientHeight || innerHeight;
    renderer.setSize(larg, alt);
    canvas.style.width = canvas.style.height = '';
    camera.perspective({ aspect: larg / alt });
    const r = larg / alt;
    base = larg < 768 ? { x: 0.15, y: alt < 740 ? 1.75 : 1.3, z: 11.5, e: alt < 740 ? 0.8 : 0.86 } : { x: Math.min(2.15, r * 1.12), y: 0.1, z: 8.6, e: 1 };
  };
  medir();

  const est = { p: 0, mx: -1, my: -1, temMouse: false, lx: 0, ly: 0, r: 0, giro: 0, vel: 0, ini: performance.now(), rodando: false, t0: 0, arr: false, ax: 0, abertura: 0, media: 16, troca: 0 };
  est.lx = larg * 0.7; est.ly = alt * 0.45;
  const v = new Vec3();
  const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const quadro = (agora: number) => {
    if (!est.rodando) return;
    requestAnimationFrame(quadro);
    // máquina fraca: baixa a resolução em vez de perder quadros
    const bruto = agora - est.t0;
    if (est.abertura > 0.3 && bruto < 400) {
      est.media += (bruto - est.media) * 0.05;
      if (est.media > 26 && renderer.dpr > 0.8 && agora - est.troca > 1500) { est.troca = agora; renderer.dpr = Math.max(0.75, renderer.dpr * 0.75); comum.uPx.value = renderer.dpr; medir(); est.media = 16; }
    }
    const dt = Math.min(0.05, (agora - est.t0) / 1000 || 0.016); est.t0 = agora;
    // abertura: a fita chega girando, toda em estrutura; a tela pronta cobre depois
    const prontas = itens.filter((i) => i.pronta).length;
    if (prontas > 5 || agora - est.ini > 2500) est.abertura = Math.min(1, est.abertura + dt / 2.4);
    const ab = 1 - Math.pow(1 - est.abertura, 4);

    const u = suave(0.05, 0.72, est.p);
    est.vel += ((est.arr ? 0 : 0.34) - est.vel) * Math.min(1, dt * 2.2);
    est.giro += est.vel * dt;
    const desl = est.giro + (1 - ab) * -7 + est.p * PASSO * 3.2;

    comum.uK.value = K * (1 - u);
    comum.uSlope.value = INCL * (1 - u);
    comum.uVel.value += (Math.max(-1, Math.min(1, est.vel * 0.12)) - comum.uVel.value) * 0.1;
    comum.uT.value = agora / 1400;

    camera.position.set(0, 0, base.z - (1 - ab) * -3 );
    grupo.position.set(base.x * (1 - u), base.y * (1 - u) + (larg < 768 ? 0.1 : 0.05) * u, u * (larg < 768 ? 4.5 : 2.6));
    const mxn = est.temMouse ? (est.mx / larg - 0.5) : 0, myn = est.temMouse ? (est.my / alt - 0.5) : 0;
    grupo.rotation.z += ((-0.2 * (1 - u)) - grupo.rotation.z) * 0.12;
    grupo.rotation.x += ((0.1 * (1 - u) + myn * 0.08) - grupo.rotation.x) * 0.06;
    grupo.rotation.y += ((mxn * 0.14) - grupo.rotation.y) * 0.06;
    const esc = base.e * (0.82 + 0.18 * ab);
    grupo.scale.set(esc, esc, esc);

    for (const it of itens) {
      let s = (it.i * PASSO - desl) % L; if (s < -L / 2) s += L; if (s > L / 2) s -= L;
      it.s = s;
      it.u.uS.value = s;
      it.a += ((it.pronta ? 1 : 0) - it.a) * Math.min(1, dt * 5);
      it.u.uAlpha.value = it.a * (1 - suave(L / 2 - PASSO * 1.6, L / 2 - PASSO * 0.4, Math.abs(s)));
      const k = comum.uK.value;
      it.mesh.renderOrder = Math.round((k < 0.002 ? 0 : (Math.cos(s * k) - 1) / k) * 100) + 2000;
    }

    // lente: segue o cursor; sem cursor, passeia sozinha sobre a fita
    let tx = est.mx, ty = est.my;
    const passeio = !est.temMouse;
    if (passeio) {
      const cx = larg < 768 ? 0.5 : 0.7 - 0.2 * u, cy = larg < 768 ? 0.21 + 0.25 * u : 0.46;
      tx = larg * (cx + Math.sin(agora / 2300) * (larg < 768 ? 0.24 : 0.12)); ty = alt * (cy + Math.sin(agora / 1700) * (larg < 768 ? 0.03 : 0.1));
    }
    est.lx += (tx - est.lx) * 0.14; est.ly += (ty - est.ly) * 0.14;
    const alvoR = Math.min(larg, alt) * 0.155;
    est.r = alvoR + (1 - ab) * Math.hypot(larg, alt) * 1.1;
    const dpr = renderer.dpr;
    comum.uLente.value = [est.lx * dpr, (alt - est.ly) * dpr];
    comum.uR.value = est.r * dpr;

    renderer.render({ scene: cena, camera });

    // qual projeto está sob a lente
    let melhor: (typeof itens)[number] | null = null, md = 1e9;
    for (const it of itens) {
      const k = comum.uK.value, a = it.s * k;
      if (k > 0.002 && Math.cos(a) < 0.25) continue;
      v.set(k < 0.002 ? it.s : Math.sin(a) / k, comum.uSlope.value * it.s, k < 0.002 ? 0 : (Math.cos(a) - 1) / k);
      v.applyMatrix4(grupo.worldMatrix); camera.project(v);
      const px = (v[0] * 0.5 + 0.5) * larg, py = (0.5 - v[1] * 0.5) * alt;
      const d = Math.hypot((px - est.lx) * 0.5, py - est.ly);
      if (d < md) { md = d; melhor = it; }
    }
    opt.onAlvo(md < alt * 0.17 && est.abertura > 0.9 ? melhor!.q : null, est.lx, est.ly, est.r);
  };

  return {
    ligar() { if (!est.rodando) { est.rodando = true; est.t0 = performance.now(); requestAnimationFrame(quadro); } },
    desligar() { est.rodando = false; },
    progresso(p: number) { est.p = p; },
    mouse(x: number, y: number) { est.mx = x; est.my = y; est.temMouse = true; },
    semMouse() { est.temMouse = false; },
    pegar(x: number) { est.arr = true; est.ax = x; },
    arrastar(x: number) { if (!est.arr) return; const d = (est.ax - x) / larg * 9; est.ax = x; est.giro += d; est.vel = est.vel * 0.6 + (d / 0.016) * 0.4; },
    soltar() { est.arr = false; est.vel = Math.max(-9, Math.min(9, est.vel)); },
    medir,
  };
}
