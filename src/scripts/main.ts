import Lenis from 'lenis';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
const calmo = reduce || saver;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const raiz = document.documentElement;
const desktop = matchMedia('(min-width: 768px)');
const cursor = matchMedia('(hover: hover) and (pointer: fine)');
const lim = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/* ---------- Rolagem suave ---------- */
const lenis = calmo ? null : new Lenis({ lerp: 0.11, anchors: { offset: 0 } });
if (lenis) { const raf = (t: number) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }

/* ---------- Letras do título entrando com desfoque ---------- */
const blurEls = $$('[data-blur]');
if (!reduce) blurEls.forEach((el) => {
  el.setAttribute('aria-label', (el.textContent ?? '').replace(/\s+/g, ' ').trim());
  if (!/^H\d$/.test(el.tagName)) el.setAttribute('role', 'text');
  let i = 0;
  [...el.childNodes].forEach((n) => {
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    (n.textContent ?? '').split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(' '); return; }
      const w = document.createElement('span');
      w.className = 'bword'; w.setAttribute('aria-hidden', 'true');
      [...part].forEach((ch) => {
        const s = document.createElement('span');
        s.className = 'bchar'; s.textContent = ch; s.style.setProperty('--i', String(i++));
        w.append(s);
      });
      frag.append(w);
    });
    n.replaceWith(frag);
  });
});
const aoVer = (els: Element[], threshold: number, fn: (el: HTMLElement) => void) => {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fn(e.target as HTMLElement); io.unobserve(e.target); } }), { threshold });
  els.forEach((el) => io.observe(el));
};
aoVer(blurEls, 0.4, (el) => el.classList.add('is-in'));
aoVer($$('[data-reveal]'), 0.12, (el) => el.classList.add('is-in'));

/* ---------- Vídeos: só carregam e tocam quando aparecem ---------- */
const vio = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target as HTMLVideoElement;
  if (e.isIntersecting && !calmo) { if (!v.src) v.src = v.dataset.src ?? ''; v.play().catch(() => {}); } else v.pause();
}), { threshold: 0.5 });
// baixa uma tela antes de aparecer: assim o vídeo já começa cheio e não engasga
const pre = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target as HTMLVideoElement;
  if (!e.isIntersecting || calmo) return;
  if (!v.src) { v.preload = 'auto'; v.src = v.dataset.src ?? ''; }
  pre.unobserve(v);
}), { rootMargin: '80% 80%' });
$$<HTMLVideoElement>('video[data-src]').forEach((v) => { vio.observe(v); pre.observe(v); });

const cta = $<HTMLVideoElement>('[data-cta]');
if (cta && !calmo) new IntersectionObserver(([e]) => { if (e.isIntersecting) cta.play().catch(() => {}); else cta.pause(); }, { threshold: 0.1 }).observe(cta);

/* ---------- Menu ---------- */
const btn = $<HTMLButtonElement>('#menuBtn'), panel = $('#menuPanel'), overlay = $('#menuOverlay'), label = $('#menuLabel'), main = $('#main');
if (btn && panel && overlay) {
  const setMenu = (open: boolean, foco = true) => {
    panel.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    btn.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Fechar' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) lenis?.stop(); else lenis?.start();
    main?.toggleAttribute('inert', open);
    if (foco) { if (open) panel.querySelector<HTMLElement>('a')?.focus(); else btn.focus(); }
  };
  btn.addEventListener('click', () => setMenu(!panel.classList.contains('is-open')));
  overlay.addEventListener('click', () => setMenu(false));
  // fecha antes de rolar até a seção (fase de captura: vem antes do Lenis)
  panel.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) setMenu(false, false); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) setMenu(false); });
}

/* ---------- Topo: fita 3D ---------- */
const topo = $('[data-topo]'), canvas = $<HTMLCanvasElement>('[data-fita]');
type Fita = ReturnType<typeof import('./fita').criarFita>;
let fita: Fita | null = null;
const brasa = $<HTMLVideoElement>('[data-brasa]');
if (brasa && calmo) { brasa.removeAttribute('autoplay'); brasa.pause(); }
if (topo && canvas) {
  if (calmo) raiz.classList.add('sem-fita');
  else import('./fita').then(({ criarFita }) => {
    const lente = $('[data-lente]')!, nome = $('[data-lente-nome]')!, dentro = $('[data-lente-dentro]')!;
    let atual = '';
    fita = criarFita(canvas, JSON.parse(canvas.dataset.quadros ?? '[]'), {
      onAlvo(q, x, y, r) {
        lente.style.transform = `translate3d(${x}px,${y}px,0)`;
        lente.style.setProperty('--r', `${r}px`);
        lente.classList.toggle('a-esquerda', x > innerWidth * (desktop.matches ? 0.76 : 0.45));
        const id = q ? q.name : '';
        if (id !== atual) { atual = id; lente.classList.toggle('tem-alvo', !!q); if (q) { nome.textContent = q.name; dentro.textContent = q.dentro; } }
      },
    });
    lente.style.setProperty('--lente', '1');
    const palco = canvas.parentElement!;
    palco.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') fita!.mouse(e.clientX, e.clientY - palco.getBoundingClientRect().top); fita!.arrastar(e.clientX); });
    palco.addEventListener('pointerleave', () => fita!.semMouse());
    canvas.addEventListener('pointerdown', (e) => { fita!.pegar(e.clientX); });
    ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => fita!.soltar()));
    new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? fita!.ligar() : fita!.desligar())).observe(topo);
    document.addEventListener('visibilitychange', () => { const r = topo.getBoundingClientRect(); if (!document.hidden && r.bottom > 0) fita!.ligar(); else fita!.desligar(); });
    let lw = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== lw || desktop.matches) { lw = innerWidth; fita!.medir(); } });
    pintar();
  }).catch(() => raiz.classList.add('sem-fita'));
}

/* ---------- Um só leitor de rolagem: topo, faixa horizontal e cabeçalho ---------- */
const nav = $('#nav'), claras = $$('[data-light-sec]');
const texto = $('[data-topo-texto]'), palco = $('.topo__palco');
const faixa = $('[data-faixa]'), trilho = $('[data-trilho]');
const casos = $$('[data-caso]');
const sobe = casos.map((c) => $('[data-sobe]', c)!);
let sobra = 0;
const medirFaixa = () => {
  if (!faixa || !trilho) return;
  if (!desktop.matches) { faixa.style.height = ''; trilho.style.transform = ''; sobe.forEach((s) => (s.style.transform = '')); return; }
  sobra = Math.max(0, trilho.scrollWidth - innerWidth);
  faixa.style.height = `${innerHeight + sobra}px`;
};
let marcado = false;
function pintar() {
  marcado = false;
  const h = innerHeight, vw = innerWidth;
  if (topo && palco && !raiz.classList.contains('sem-fita')) {
    const p = lim(-topo.getBoundingClientRect().top / Math.max(1, topo.offsetHeight - palco.offsetHeight));
    const t = 1 - lim((p - 0.04) / 0.26);
    palco.style.setProperty('--texto', t.toFixed(3));
    palco.style.setProperty('--reta', lim((p - 0.58) / 0.2).toFixed(3));
    if (texto) { texto.classList.toggle('is-fora', t < 0.3); texto.toggleAttribute('inert', t < 0.3); }
    fita?.progresso(p);
  }
  if (faixa && trilho && desktop.matches) {
    const x = lim(sobra > 0 ? -faixa.getBoundingClientRect().top / sobra : 0) * sobra;
    trilho.style.transform = `translate3d(${-x}px,0,0)`;
    casos.forEach((c, i) => {
      const esq = (c.offsetLeft - x) / vw;
      const t = lim((1 - esq) / 0.62);
      sobe[i].style.transform = reduce || i === 0 ? '' : `translate3d(0,${(h * 0.5 * Math.pow(1 - t, 3)).toFixed(1)}px,0)`;
      if (esq < 0.9 && faixa.getBoundingClientRect().top < h * 0.6) c.classList.add('is-in');
    });
  }
  if (nav) {
    nav.classList.toggle('is-stuck', scrollY > 30);
    const em = (s: Element | null) => { if (!s) return false; const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; };
    nav.classList.toggle('on-faixa', em(topo) || (desktop.matches && em(faixa)));
    nav.classList.toggle('on-light', claras.some(em));
  }
}
const marcar = () => { if (!marcado) { marcado = true; requestAnimationFrame(pintar); } };
const tudo = () => { medirFaixa(); marcar(); };
tudo();
addEventListener('scroll', marcar, { passive: true });
addEventListener('resize', tudo);
addEventListener('load', () => {
  tudo();
  // quem chega de outra página com #seção: a faixa só ganha altura agora, então reposiciona
  const alvo = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (alvo) requestAnimationFrame(() => { if (lenis) { lenis.resize(); lenis.scrollTo(alvo, { immediate: true, force: true }); } else alvo.scrollIntoView(); });
});
document.fonts?.ready.then(tudo);
// foco pelo teclado dentro da faixa: leva a rolagem até o cartão
casos.forEach((c) => c.addEventListener('focusin', () => {
  if (!faixa || !desktop.matches || !c.matches(':has(:focus-visible)')) return;
  $('.faixa__presa')!.scrollLeft = 0;
  scrollTo({ top: faixa.getBoundingClientRect().top + scrollY + Math.min(sobra, c.offsetLeft) });
}));

/* ---------- Raio-X nos projetos ---------- */
$$('[data-raio]').forEach((el) => {
  const caso = el.closest('[data-caso]')!;
  const abre = $<HTMLButtonElement>('[data-abre]', caso), passos = $('[data-passos]', caso);
  let r = 0, alvo = 0, x = 0.5, y = 0.5, tx = 0.5, ty = 0.5, vivo = false, aberto = false;
  const lado = () => el.clientWidth;
  const passo = () => {
    r += (alvo - r) * (reduce ? 1 : 0.13); x += (tx - x) * 0.24; y += (ty - y) * 0.24;
    el.style.setProperty('--r', `${r.toFixed(1)}px`); el.style.setProperty('--x', `${(x * 100).toFixed(2)}%`); el.style.setProperty('--y', `${(y * 100).toFixed(2)}%`);
    if (Math.abs(alvo - r) > 0.3 || Math.abs(tx - x) + Math.abs(ty - y) > 0.001) requestAnimationFrame(passo); else vivo = false;
  };
  const anda = () => { if (!vivo) { vivo = true; requestAnimationFrame(passo); } };
  const pos = (e: PointerEvent) => { const b = el.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height; };
  const alternar = () => {
    aberto = !aberto; alvo = aberto ? lado() * 1.25 : 0;
    abre?.setAttribute('aria-pressed', String(aberto));
    const s = abre?.querySelector('span'); if (s) s.textContent = aberto ? 'Voltar para fora' : 'Abrir por dentro';
    passos?.classList.toggle('is-aberto', aberto); anda();
  };
  el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; pos(e); if (r < 2) { x = tx; y = ty; } if (!aberto) alvo = lado() * 0.17; anda(); });
  el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; pos(e); anda(); });
  el.addEventListener('pointerleave', () => { if (!aberto) alvo = 0; anda(); });
  el.addEventListener('click', (e) => { pos(e as PointerEvent); alternar(); });
  abre?.addEventListener('click', () => { tx = 0.12; ty = 1; if (r < 2) { x = tx; y = ty; } alternar(); });
  // ao entrar em cena, o projeto chega aberto e a tela se fecha por cima: primeiro a engenharia, depois a pele
  if (!reduce) {
    r = 0;
    aoVer([el], 0.55, () => { if (aberto) return; r = lado() * 0.75; alvo = r; x = y = tx = ty = 0.5; anda(); setTimeout(() => { if (!aberto) { alvo = el.matches(':hover') ? lado() * 0.17 : 0; anda(); } }, 520); });
  }
});

/* ---------- Corrida em tempo real ---------- */
const corrida = $('[data-corrida]');
if (corrida) {
  const pistas = $$('.pista', corrida).map((el) => ({ el, seg: Number(el.dataset.seg), tempo: $('[data-tempo]', el)! }));
  const bt = $<HTMLButtonElement>('[data-corre]', corrida)!;
  let id = 0;
  const rodar = () => {
    const meu = ++id, t0 = performance.now(); bt.textContent = 'Recomeçar';
    const q = (t: number) => {
      if (meu !== id) return;
      const s = Math.max(0, (t - t0) / 1000);
      pistas.forEach((p) => { const v = Math.min(s, p.seg); p.el.style.setProperty('--p', String(v / p.seg)); p.tempo.textContent = `${v.toFixed(1).replace('.', ',')} s`; });
      if (s < 15.8) requestAnimationFrame(q); else bt.textContent = 'Rodar de novo';
    };
    requestAnimationFrame(q);
  };
  bt.addEventListener('click', rodar);
  if (!reduce) aoVer([corrida], 0.5, rodar);
}

/* ---------- Terminal ---------- */
const term = $('[data-term]');
if (term) {
  const saida = $('[data-saida]', term)!, form = $<HTMLFormElement>('[data-form]', term)!, inp = $<HTMLInputElement>('input', form)!;
  const linha = (txt: string, cls = '', cmd = false) => { const p = document.createElement('p'); p.className = cls; if (cmd) { const i = document.createElement('i'); i.textContent = '$'; p.append(i); } p.append(txt); saida.append(p); while (saida.children.length > 9) saida.firstElementChild!.remove(); };
  const rodar = (c: string) => {
    linha(c, '', true);
    if (/push\b.*(--force|\s-f\b|\s\+\w)/i.test(c)) linha('Bloqueado. Push forçado apaga o histórico de quem trabalha junto.', 'nao');
    else if (/(db|database|migrate|banco).*(reset|fresh)|drop\s+(database|schema|table)/i.test(c)) linha('Bloqueado. Isso apagaria o banco. Só uma pessoa roda esse comando.', 'nao');
    else if (/^git\s+(commit|add|status|diff|log|switch|checkout|branch|push)/i.test(c)) linha('Liberado. Dá para revisar e desfazer.', 'sim');
    else linha('Fora desta demonstração. Aqui só estão as travas de push forçado e de reset de banco.');
  };
  $$<HTMLButtonElement>('[data-cmd]', term).forEach((b) => b.addEventListener('click', () => rodar(b.dataset.cmd!)));
  form.addEventListener('submit', (e) => { e.preventDefault(); const c = inp.value.trim().slice(0, 120); if (c) rodar(c); inp.value = ''; });
}

/* ---------- Índice: prévia que segue o cursor ---------- */
const indice = $('[data-indice]'), previa = $('[data-previa]');
if (indice && previa && cursor.matches && desktop.matches) {
  const img = $<HTMLImageElement>('img', previa)!, vid = $<HTMLVideoElement>('video', previa)!;
  let x = 0, y = 0, tx = 0, ty = 0, on = false, vivo = false, espera = 0;
  const passo = () => {
    x += (tx - x) * (reduce ? 1 : 0.13); y += (ty - y) * (reduce ? 1 : 0.13);
    previa.style.transform = `translate3d(${x}px,${y}px,0) rotate(${reduce ? 0 : lim((tx - x) * 0.03, -7, 7)}deg)`;
    if (on || Math.abs(tx - x) + Math.abs(ty - y) > 0.5) requestAnimationFrame(passo); else vivo = false;
  };
  const alvo = (e: PointerEvent) => { const w = previa.offsetWidth, h = previa.offsetHeight; tx = Math.min(innerWidth - w - 20, e.clientX + 36); ty = lim(e.clientY - h / 2, 80, innerHeight - h - 16); };
  $$<HTMLAnchorElement>('a[data-slug]', indice).forEach((a) => {
    a.addEventListener('pointerenter', (e) => {
      alvo(e); if (!on) { x = tx; y = ty; } on = true; previa.classList.add('is-on');
      img.src = `/fita/${a.dataset.slug}.webp`; vid.classList.remove('is-on'); vid.pause(); clearTimeout(espera);
      if (a.dataset.video !== undefined && !calmo) espera = window.setTimeout(() => { vid.src = `/videos/${a.dataset.slug}.mp4`; vid.play().then(() => vid.classList.add('is-on')).catch(() => {}); }, 260);
      if (!vivo) { vivo = true; requestAnimationFrame(passo); }
    });
    a.addEventListener('pointermove', alvo);
  });
  const some = () => { on = false; previa.classList.remove('is-on'); clearTimeout(espera); vid.pause(); };
  $('.ind__l', indice)!.addEventListener('pointerleave', some);
  addEventListener('scroll', () => { if (on && !indice.querySelector('.ind__l:hover')) some(); }, { passive: true });
}

/* ---------- /projetos: filtro ---------- */
const filtros = $('[data-filtros]'), grade = $('[data-grade]');
if (filtros && grade) {
  $$<HTMLButtonElement>('button', filtros).forEach((b) => b.addEventListener('click', () => {
    const aplicar = () => {
      $$('button', filtros).forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      $$('[data-tipo]', grade).forEach((c) => { c.hidden = b.dataset.f !== 'todos' && c.dataset.tipo !== b.dataset.f; });
    };
    if (document.startViewTransition && !reduce) document.startViewTransition(aplicar); else aplicar();
  }));
}
