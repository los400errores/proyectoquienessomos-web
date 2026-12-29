// Encuadre de cada foto de public/fotos/: tamaño y punto del rostro (x, y en % de la foto).
// Para una foto nueva, agrega su línea; si falta, se centra.
export const focos = {
  'exhibicion-portada.jpg': { w: 1600, h: 2000, x: 50, y: 45 },
  'colab-afiche-exhibicion.jpg': { w: 720, h: 900, x: 50, y: 50 },
  'colab-te-falta-calle-foto.jpg': { w: 1920, h: 1080, x: 57, y: 22 },
  'colab-seleccion-descarte.jpg': { w: 900, h: 1351, x: 57, y: 22 },
  'barrio-santiago-centro.jpg': { w: 960, h: 1200, x: 52, y: 28 },
  'colab-todo-por-la-meta-h.jpg': { w: 951, h: 535, x: 50, y: 50 },
  'programa-diario.jpg': { w: 1600, h: 800, x: 50, y: 50 },
  'meta-diario.jpg': { w: 1600, h: 900, x: 50, y: 50 },
  'programa-portada-texto.jpg': { w: 1454, h: 727, x: 50, y: 50 },
  'programa-portada.jpg': { w: 1459, h: 892, x: 60, y: 45 },
  'textos/texto-01-mini.jpg': { w: 640, h: 800, x: 50, y: 47 },
  'textos/texto-02-mini.jpg': { w: 640, h: 800, x: 50, y: 45 },
  'textos/texto-01.jpg': { w: 1600, h: 2000, x: 50, y: 43 },
  'textos-pared.jpg': { w: 602, h: 933, x: 50, y: 40 },
  'archivo/las-condes.jpg': { w: 1200, h: 675, x: 50, y: 45 },
  'colab-todo-por-la-meta.jpg': { w: 559, h: 756, x: 50, y: 50 },
  'colab-world-vision.jpg': { w: 1920, h: 1080, x: 52, y: 38 },
  'archivo/artistas.jpg': { w: 800, h: 1200, x: 48, y: 65 },
  'archivo/asuncion-paraguay.jpg': { w: 1200, h: 674, x: 70, y: 27 },
  'archivo/barrio-franklin.jpg': { w: 1200, h: 675, x: 50, y: 35 },
  'archivo/barrio-universitario.jpg': { w: 864, h: 1080, x: 50, y: 40 },
  'archivo/cerro-chuno-arica.jpg': { w: 1200, h: 675, x: 52, y: 40 },
  'archivo/cerro-el-pintor.jpg': { w: 1200, h: 803, x: 46, y: 33 },
  'archivo/cerro-navia.jpg': { w: 960, h: 1200, x: 57, y: 16 },
  'archivo/estacion-central.jpg': { w: 1200, h: 675, x: 50, y: 40 },
  'archivo/independencia.jpg': { w: 959, h: 1200, x: 70, y: 15 },
  'archivo/la-florida-macul.jpg': { w: 1200, h: 675, x: 50, y: 40 },
  'archivo/la-moneda-paseo-ahumada.jpg': { w: 801, h: 1200, x: 48, y: 15 },
  'archivo/lo-barnechea.jpg': { w: 1200, h: 675, x: 52, y: 40 },
  'archivo/lota.jpg': { w: 1200, h: 675, x: 50, y: 30 },
  'archivo/nunoa.jpg': { w: 1200, h: 801, x: 63, y: 40 },
  'archivo/parque-bustamante.jpg': { w: 1200, h: 675, x: 50, y: 35 },
  'archivo/penalolen.jpg': { w: 1200, h: 675, x: 65, y: 35 },
  'archivo/providencia.jpg': { w: 1200, h: 675, x: 40, y: 40 },
  'archivo/san-felipe.jpg': { w: 1200, h: 801, x: 50, y: 40 },
  'archivo/san-vicente.jpg': { w: 801, h: 1200, x: 51, y: 24 },
  'archivo/santiago-centro.jpg': { w: 1200, h: 801, x: 50, y: 30 },
  'meta-titulo.jpg': { w: 1080, h: 1920, x: 50, y: 50 },
  'sesiones-titulo.jpg': { w: 1080, h: 1350, x: 50, y: 50 },
  'archivo/sesiones.jpg': { w: 1440, h: 810, x: 46, y: 22 },
  'archivo/te-falta-calle.jpg': { w: 1080, h: 1080, x: 62, y: 72 },
  'archivo/temuco.jpg': { w: 1200, h: 742, x: 50, y: 40 },
  'colab-te-falta-calle.jpg': { w: 1080, h: 1080, x: 62, y: 72 },
  'colaboraciones.jpg': { w: 1080, h: 1080, x: 62, y: 72 },
  'exhibicion-2025.jpg': { w: 1400, h: 933, x: 50, y: 50 },
  'portada.jpg': { w: 1200, h: 742, x: 50, y: 40 },
  'seleccion-descarte.jpg': { w: 787, h: 1400, x: 50, y: 42 },
  'programa-exposiciones.jpg': { w: 689, h: 998, x: 80, y: 40 },
  'programa-cousino-2025.jpg': { w: 1125, h: 631, x: 50, y: 45 },
  'afiche-santiago.jpg': { w: 828, h: 1036, x: 50, y: 52 },
  'afiche-seleccion-descarte.jpg': { w: 1000, h: 1333, x: 50, y: 30 },
};

// object-position que deja el rostro en el punto (tx, ty) de un marco de proporción `proporcion` (ancho/alto),
// con la foto en object-fit: cover.
export function encuadre(archivo, proporcion, tx = 50, ty = 40) {
  const f = focos[archivo];
  if (!f) return '50% 50%';
  const eje = (fi, ti, sobra) => (sobra <= 0.0001 ? 50 : Math.max(0, Math.min(100, ((fi / 100) * (1 + sobra) - ti / 100) / sobra * 100)));
  // Con el marco de ancho 1: alto del marco = 1/proporcion; la foto escalada sobra en un solo eje.
  const pf = f.w / f.h;
  const sobraX = pf > proporcion ? pf / proporcion - 1 : 0; // en unidades del ancho del marco
  const sobraY = pf < proporcion ? proporcion / pf - 1 : 0; // en unidades del alto del marco
  return `${Math.round(eje(f.x, tx, sobraX))}% ${Math.round(eje(f.y, ty, sobraY))}%`;
}
