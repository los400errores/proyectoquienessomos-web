// Muestra las respuestas de Pantallas que Samuel marcó como "Publicar" en su planilla.
// Videos: collage de rostros (la portada tomada al grabar o, si no hay, la miniatura de Drive).
// Voz y texto: tarjetas aparte. El video se reproduce en su mismo recuadro.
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
  tocar.append(crear('span', 'play', '▶'));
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
    o.videos.replaceChildren(...videos.slice(0, o.maxVideos ?? Infinity).map((r) => tarjetaVideo(r, o.fuente)));
    o.videos.classList.add('con-respuestas');
    o.videos.removeAttribute('aria-hidden');
  }
  if (o.voces && voces.length) {
    o.voces.replaceChildren(...voces.slice(0, o.maxVoces ?? Infinity).map((r) => (r.tipo === 'audio' ? tarjetaVoz(r, o.fuente) : tarjetaTexto(r))));
    o.voces.hidden = false;
  }
  return lista;
}
