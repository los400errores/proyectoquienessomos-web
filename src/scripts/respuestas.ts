// Muestra las respuestas de Pantallas que Samuel marcó como "Publicar" en su planilla.
// Videos: collage de rostros (la portada tomada al grabar o, si no hay, la miniatura de Drive).
// Voz y texto: tarjetas aparte. El video se reproduce en su mismo recuadro.
type Resp = { tipo: 'video' | 'audio' | 'texto' | 'youtube'; id?: string; titulo?: string; texto?: string; portada?: string };
type Opciones = { fuente: string; videos?: HTMLElement | null; voces?: HTMLElement | null; maxVideos?: number; maxVoces?: number; youtube?: { id: string; titulo?: string }[] };

const limpio = (v?: string) => String(v || '').replace(/[^-\w]/g, '');
const miniatura = (id: string) => `https://drive.google.com/thumbnail?id=${limpio(id)}&sz=w800`;
const crear = <K extends keyof HTMLElementTagNameMap>(tag: K, clase?: string, texto?: string) => {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
};

let enCurso: (() => void) | null = null;
const yaCargados = new Map<string, string>(); // id → URL local del video, para no volver a bajarlo

// El video lo entrega el script (como el audio) y se reproduce en un reproductor propio,
// recortado a 4:5 igual que la portada: un solo toque y sin saltos.
function bajarVideo(fuente: string, id: string): Promise<string> {
  const hecho = yaCargados.get(id);
  if (hecho) return Promise.resolve(hecho);
  return fetch(`${fuente}?accion=video&id=${encodeURIComponent(limpio(id))}`)
    .then((x) => x.json())
    .then((a) => {
      if (!a.ok || !a.datos) throw new Error('no');
      const bytes = Uint8Array.from(atob(a.datos), (c) => c.charCodeAt(0));
      const enlace = URL.createObjectURL(new Blob([bytes], { type: a.mime || 'video/mp4' }));
      yaCargados.set(id, enlace);
      return enlace;
    });
}

function tarjetaVideo(r: Resp, fuente: string) {
  const caja = crear('div', 'cara-resp');
  const img = crear('img');
  img.alt = '';
  img.loading = 'lazy';
  img.referrerPolicy = 'no-referrer';
  img.src = miniatura(r.portada || r.id!);
  img.addEventListener('error', () => { if (r.portada && !img.dataset.otra) { img.dataset.otra = '1'; img.src = miniatura(r.id!); } else img.remove(); });
  const tocar = crear('button', 'tocar');
  tocar.type = 'button';
  tocar.setAttribute('aria-label', r.titulo ? `Reproducir: ${r.titulo}` : 'Reproducir respuesta en video');
  tocar.append(crear('span', 'play'));
  const cargando = crear('span', 'cargando', 'Cargando…');
  const ampliar = crear('button', 'ampliar', '⤢');
  ampliar.type = 'button';
  ampliar.setAttribute('aria-label', 'Ver en grande');
  // El reproductor existe desde el comienzo, oculto bajo la portada; así el toque lo "desbloquea" en iPhone.
  const video = crear('video');
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  video.controls = false;
  video.preload = 'none';
  caja.append(video, img, tocar, cargando, ampliar);
  if (r.titulo) caja.append(crear('span', 'nombre', r.titulo));

  let turno = 0;
  const detener = () => {
    turno++;
    video.pause();
    caja.querySelector('iframe')?.remove();
    caja.classList.remove('sonando', 'esperando', 'con-drive');
  };
  const iniciar = () => {
    if (enCurso && enCurso !== detener) enCurso();
    enCurso = detener;
    const mio = ++turno;
    caja.classList.add('esperando');
    caja.querySelector('iframe')?.remove(); caja.classList.remove('con-drive');
    // Dentro del toque: play() en el mismo elemento, para que el navegador permita el sonido después.
    if (!video.src) { video.load(); video.play().catch(() => {}); }
    bajarVideo(fuente, r.id!)
      .then((enlace) => {
        if (mio !== turno) return;
        if (video.src !== enlace) video.src = enlace;
        return video.play().then(() => {
          if (mio !== turno) return video.pause();
          caja.classList.remove('esperando');
          caja.classList.add('sonando');
          video.controls = true;
        });
      })
      .catch(() => {
        if (mio !== turno) return;
        caja.classList.remove('esperando');
        // Si el navegador no dejó partir con sonido, queda listo: el siguiente toque lo reproduce.
        if (video.src) { video.controls = true; caja.classList.add('sonando'); }
        else {
          video.pause();
          // Respaldo: el reproductor de Drive en el mismo recuadro (pide un segundo toque).
          const f = crear('iframe');
          f.src = `https://drive.google.com/file/d/${limpio(r.id)}/preview`;
          f.title = r.titulo || 'Respuesta en video';
          f.allow = 'autoplay; fullscreen';
          f.setAttribute('allowfullscreen', '');
          caja.querySelector('iframe')?.remove();
          caja.append(f);
          caja.classList.add('sonando', 'con-drive');
        }
      });
  };
  tocar.addEventListener('click', iniciar);
  video.addEventListener('ended', () => { video.controls = false; video.currentTime = 0; caja.classList.remove('sonando'); });
  ampliar.addEventListener('click', () => {
    const v = video as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (!caja.classList.contains('sonando')) iniciar();
    if (v.requestFullscreen) v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
    else v.webkitEnterFullscreen?.();
  });
  return caja;
}


// Entrevistas en YouTube: miniatura recortada a 4:5 (sin franjas) y el reproductor de YouTube
// en el mismo recuadro, centrado. En celular el reproductor se carga antes, para que el primer toque sea el suyo.
const tactil = typeof matchMedia === 'function' && matchMedia('(hover: none) and (pointer: coarse)').matches;
const observador = tactil && 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { observador!.unobserve(e.target); (e.target as HTMLElement & { cargar?: () => void }).cargar?.(); } }), { rootMargin: '300px 0px' })
  : null;

const cuandoCargue = new Promise<void>((listo) => {
  const luego = () => setTimeout(listo, 1200);
  if (document.readyState === 'complete') luego(); else addEventListener('load', luego, { once: true });
});

function tarjetaYoutube(r: Resp) {
  const id = limpio(r.id);
  const caja = crear('div', 'cara-resp yt') as HTMLDivElement & { cargar?: () => void };
  const img = crear('img');
  img.alt = '';
  img.loading = 'lazy';
  img.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  const respaldo = () => { if (!img.dataset.hq) { img.dataset.hq = '1'; img.classList.add('hq'); img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; } };
  img.addEventListener('load', () => { if (img.naturalWidth <= 120) respaldo(); });
  img.addEventListener('error', respaldo);
  const tocar = crear('button', 'tocar');
  tocar.type = 'button';
  tocar.setAttribute('aria-label', r.titulo ? `Reproducir: ${r.titulo}` : 'Reproducir entrevista en video');
  tocar.append(crear('span', 'play'));
  const ampliar = crear('button', 'ampliar', '⤢');
  ampliar.type = 'button';
  ampliar.setAttribute('aria-label', 'Ver en grande');
  caja.append(img, tocar, ampliar);
  if (r.titulo) caja.append(crear('span', 'nombre', r.titulo));
  const marco = (auto: boolean) => {
    const f = crear('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&enablejsapi=1${auto ? '&autoplay=1' : ''}`;
    f.title = r.titulo || 'Entrevista en video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.setAttribute('allowfullscreen', '');
    return f;
  };
  const detener = () => {
    const f = caja.querySelector('iframe');
    if (!f) return;
    if (tactil) f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
    else { f.remove(); caja.classList.remove('sonando'); }
  };
  const iniciar = () => {
    if (enCurso && enCurso !== detener) enCurso();
    enCurso = detener;
    if (!caja.querySelector('iframe')) caja.append(marco(true));
    caja.classList.add('sonando');
  };
  if (observador) {
    // Celular: el reproductor queda puesto sobre la miniatura; el toque lo recibe YouTube.
    caja.cargar = () => { caja.append(marco(false)); caja.classList.add('sonando', 'yt-listo'); };
    // Se esperan la carga de la página y un momento más, para que la portada aparezca rápido en celular.
    cuandoCargue.then(() => observador.observe(caja));
    caja.addEventListener('pointerdown', () => { if (enCurso && enCurso !== detener) enCurso(); enCurso = detener; });
  }
  tocar.addEventListener('click', iniciar);
  ampliar.addEventListener('click', () => {
    if (!caja.querySelector('iframe')) iniciar();
    const f = caja.querySelector('iframe');
    f?.requestFullscreen?.().catch(() => {});
  });
  return caja;
}

// Mezcla las entrevistas de YouTube con las respuestas de Drive, alternando.
function mezclar<T>(a: T[], b: T[]) {
  const out: T[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); }
  return out;
}

function tarjetaVoz(r: Resp, fuente: string) {
  const el = crear('article', 'voz');
  el.append(crear('p', 'etiqueta-resp', 'Voz'), crear('h3', '', r.titulo || 'Respuesta en voz'));
  const b = crear('button', 'boton', 'Escuchar');
  b.type = 'button';
  b.addEventListener('click', () => {
    b.disabled = true; b.textContent = 'Cargando…';
    fetch(`${fuente}?accion=audio&id=${encodeURIComponent(limpio(r.id))}`)
      .then((x) => x.json())
      .then((a) => {
        if (!a.ok) throw new Error();
        const bytes = Uint8Array.from(atob(a.datos), (c) => c.charCodeAt(0));
        const audio = crear('audio');
        audio.controls = true;
        audio.setAttribute('playsinline', '');
        audio.src = URL.createObjectURL(new Blob([bytes], { type: a.mime }));
        b.replaceWith(audio);
        audio.play().catch(() => {});
      })
      .catch(() => { b.disabled = false; b.textContent = 'No se pudo cargar. Reintentar'; });
  });
  el.append(b);
  return el;
}

function tarjetaTexto(r: Resp) {
  const el = crear('article', 'texto');
  el.append(crear('p', 'etiqueta-resp', 'Texto'));
  if (r.titulo) el.append(crear('h3', '', r.titulo));
  const completo = String(r.texto || '');
  const corto = completo.length > 170 ? completo.slice(0, completo.lastIndexOf(' ', 165) > 80 ? completo.lastIndexOf(' ', 165) : 165) + '…' : completo;
  const q = crear('blockquote', '', corto);
  el.append(q);
  if (corto !== completo) {
    const b = crear('button', 'leer', 'Leer completo');
    b.type = 'button';
    b.addEventListener('click', () => { const abierto = q.textContent !== corto; q.textContent = abierto ? corto : completo; b.textContent = abierto ? 'Leer completo' : 'Leer menos'; });
    el.append(b);
  }
  return el;
}

export async function mostrarRespuestas(o: Opciones): Promise<Resp[]> {
  let lista: Resp[] = [];
  try {
    const d = await (await fetch(`${o.fuente}?accion=publicadas`)).json();
    lista = d && d.ok && Array.isArray(d.respuestas) ? d.respuestas : [];
  } catch { lista = []; }
  const deYoutube: Resp[] = (o.youtube || []).filter((v) => v.id).map((v) => ({ tipo: 'youtube', id: v.id, titulo: v.titulo }));
  const videos = mezclar(deYoutube, lista.filter((r) => r.tipo === 'video' && r.id));
  const voces = lista.filter((r) => (r.tipo === 'audio' && r.id) || (r.tipo === 'texto' && r.texto));
  if (o.videos && videos.length) {
    o.videos.replaceChildren(...videos.slice(0, o.maxVideos ?? Infinity).map((r) => (r.tipo === 'youtube' ? tarjetaYoutube(r) : tarjetaVideo(r, o.fuente))));
    o.videos.classList.add('con-respuestas');
    o.videos.removeAttribute('aria-hidden');
  }
  if (o.voces && voces.length) {
    o.voces.replaceChildren(...voces.slice(0, o.maxVoces ?? Infinity).map((r) => (r.tipo === 'audio' ? tarjetaVoz(r, o.fuente) : tarjetaTexto(r))));
    o.voces.hidden = false;
  }
  return [...deYoutube, ...lista];
}
