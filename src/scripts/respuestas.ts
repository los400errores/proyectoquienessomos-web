// Muestra las respuestas de Pantallas que Samuel marcó como "Publicar" en su planilla.
// Videos: collage de rostros (la portada tomada al grabar o, si no hay, la miniatura de Drive).
// Voz y texto: tarjetas aparte. El video se abre dentro del sitio.
type Resp = { tipo: 'video' | 'audio' | 'texto'; id?: string; titulo?: string; texto?: string; portada?: string };
type Opciones = { fuente: string; videos?: HTMLElement | null; voces?: HTMLElement | null; maxVideos?: number; maxVoces?: number };

const limpio = (v?: string) => String(v || '').replace(/[^-\w]/g, '');
const miniatura = (id: string) => `https://drive.google.com/thumbnail?id=${limpio(id)}&sz=w800`;
const crear = <K extends keyof HTMLElementTagNameMap>(tag: K, clase?: string, texto?: string) => {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
};

let visor: HTMLDialogElement | null = null;
function abrirVideo(r: Resp) {
  if (!visor) {
    visor = crear('dialog', 'visor-resp');
    visor.innerHTML = '<button type="button" class="cerrar" aria-label="Cerrar">×</button><div class="marco"></div><p class="titulo-video"></p>';
    document.body.append(visor);
    const cerrar = () => { visor!.querySelector('.marco')!.replaceChildren(); visor!.close(); };
    visor.querySelector('.cerrar')!.addEventListener('click', cerrar);
    visor.addEventListener('cancel', cerrar);
    visor.addEventListener('click', (e) => { if (e.target === visor) cerrar(); });
  }
  const f = crear('iframe');
  f.src = `https://drive.google.com/file/d/${limpio(r.id)}/preview`;
  f.title = r.titulo || 'Respuesta en video';
  f.allow = 'autoplay; fullscreen';
  f.setAttribute('allowfullscreen', '');
  visor.querySelector('.marco')!.replaceChildren(f);
  visor.querySelector('.titulo-video')!.textContent = r.titulo || '';
  visor.showModal();
}

// Archivo del video servido directo desde Drive, para reproducirlo en su propio recuadro.
const archivoVideo = (id: string) => `https://drive.usercontent.google.com/download?id=${limpio(id)}&export=download`;
let enCurso: (() => void) | null = null;

function tarjetaVideo(r: Resp) {
  const caja = crear('div', 'cara-resp');
  const img = crear('img');
  img.alt = '';
  img.loading = 'lazy';
  img.referrerPolicy = 'no-referrer';
  img.src = miniatura(r.portada || r.id!);
  // Si la portada no carga, prueba con la miniatura del video; si tampoco, queda el recuadro oscuro.
  img.addEventListener('error', () => { if (r.portada && !img.dataset.otra) { img.dataset.otra = '1'; img.src = miniatura(r.id!); } else img.remove(); });
  const tocar = crear('button', 'tocar');
  tocar.type = 'button';
  tocar.setAttribute('aria-label', r.titulo ? `Reproducir: ${r.titulo}` : 'Reproducir respuesta en video');
  tocar.append(crear('span', 'play', '▶'));
  const ampliar = crear('button', 'ampliar', '⤢');
  ampliar.type = 'button';
  ampliar.setAttribute('aria-label', 'Ver en grande');
  caja.append(img, tocar, ampliar);
  if (r.titulo) caja.append(crear('span', 'nombre', r.titulo));

  let video: HTMLVideoElement | null = null;
  let respaldo = false; // true cuando se usa el reproductor de Drive porque el archivo directo no cargó
  const detener = () => {
    video?.pause();
    video?.remove(); video = null;
    caja.querySelector('iframe')?.remove();
    caja.classList.remove('sonando');
  };
  const usarDrive = () => {
    if (respaldo) return;
    respaldo = true;
    detener();
    caja.classList.add('sonando');
    const f = crear('iframe');
    f.src = `https://drive.google.com/file/d/${limpio(r.id)}/preview`;
    f.title = r.titulo || 'Respuesta en video';
    f.allow = 'autoplay; fullscreen';
    f.setAttribute('allowfullscreen', '');
    caja.append(f);
  };
  tocar.addEventListener('click', () => {
    if (enCurso && enCurso !== detener) enCurso();
    enCurso = detener;
    if (respaldo) return usarDrive();
    caja.classList.add('sonando');
    video = crear('video');
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.controls = true;
    video.preload = 'auto';
    if (img.isConnected && img.complete) video.poster = img.src;
    video.src = archivoVideo(r.id!);
    caja.insertBefore(video, tocar);
    const v = video;
    let arranco = false;
    v.addEventListener('playing', () => { arranco = true; }, { once: true });
    v.addEventListener('ended', () => { if (video === v) detener(); });
    v.addEventListener('error', () => { if (video === v) usarDrive(); });
    // Si en 8 segundos no empezó (Drive no entrega el archivo directo), se cambia al reproductor de Drive.
    setTimeout(() => { if (video === v && !arranco && v.readyState < 2) usarDrive(); }, 8000);
    v.play().catch(() => {});
  });
  ampliar.addEventListener('click', () => {
    const v = video as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (v && !respaldo) {
      if (v.requestFullscreen) v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
      else v.webkitEnterFullscreen?.();
      return;
    }
    if (enCurso) enCurso();
    abrirVideo(r);
  });
  return caja;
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
  } catch { return []; }
  const videos = lista.filter((r) => r.tipo === 'video' && r.id);
  const voces = lista.filter((r) => (r.tipo === 'audio' && r.id) || (r.tipo === 'texto' && r.texto));
  if (o.videos && videos.length) {
    o.videos.replaceChildren(...videos.slice(0, o.maxVideos ?? Infinity).map(tarjetaVideo));
    o.videos.classList.add('con-respuestas');
    o.videos.removeAttribute('aria-hidden');
  }
  if (o.voces && voces.length) {
    o.voces.replaceChildren(...voces.slice(0, o.maxVoces ?? Infinity).map((r) => (r.tipo === 'audio' ? tarjetaVoz(r, o.fuente) : tarjetaTexto(r))));
    o.voces.hidden = false;
  }
  return lista;
}
