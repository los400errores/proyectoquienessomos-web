// Novedades de la columna lateral de la portada "Quiénes somos", la más nueva primero.
// Para sumar una, agrega un objeto al comienzo de la lista.
//   titulo y texto: admiten <mark class="obra">…</mark> para el nombre de una obra (resaltado amarillo);
//   enlace (ruta interna o https://); foto (de public/fotos/) o rostros (mosaico de fotos del archivo).
export const novedades = [
  {
    titulo: '<mark class="obra">Pantallas</mark>: ¿quién eres?',
    texto: '100% digital. Responde la pregunta de Quiénes Somos desde tu casa, en tu celular o computador: con un video, con tu voz o por escrito. Tu testimonio es parte del archivo.',
    enlace: '#pantallas-portada',
    // Rostros del archivo (no respuestas de visitantes, que pueden retirarse).
    rostros: ['archivo/nunoa.jpg', 'archivo/lota.jpg', 'archivo/independencia.jpg', 'archivo/barrio-franklin.jpg', 'archivo/cerro-chuno-arica.jpg', 'archivo/temuco.jpg'],
    rotulo: '¿Quién eres?',
  },
  {
    titulo: '<mark class="obra">Textos</mark> en la ciudad.',
    texto: 'Las respuestas de Espejos vuelven a la calle tras la experiencia en “<mark class="obra">Una exhibición de Quiénes Somos y ReSources</mark>”. Cada papel, escrito a mano, vuelve a la calle.',
    enlace: 'proyectos/textos',
    foto: 'textos/texto-01.jpg',
    alta: true, // 4:3 para que se lea el papel completo
    alt: 'Papel escrito a mano pegado en un muro: “Solo trato de ser buena persona”',
  },
  {
    titulo: 'Quiénes Somos en tu empresa o institución',
    texto: 'Con el programa Exposiciones de Identidad creamos, diseñamos y producimos exhibiciones con los relatos reales de tu comunidad o territorio.',
    enlace: 'programas',
    foto: 'programa-cousino-2025.jpg',
    alt: 'Visitantes en la exhibición del Museo Palacio Cousiño',
  },
];
