// Novedades de la columna lateral de la portada "Quiénes somos", la más nueva primero.
// Para sumar una, agrega un objeto al comienzo de la lista.
//   titulo y texto: admiten <mark class="obra">…</mark> para el nombre de una obra (resaltado amarillo);
//   enlace (ruta interna o https://); foto (de public/fotos/) o mosaico { columnas, fotos }; rotulo (opcional, sobre el mosaico).
//   Todas las imágenes de la columna van en 2:1.
export const novedades = [
  {
    titulo: '<mark class="obra">Pantallas</mark>: ¿quién eres?',
    texto: '100% digital. Responde la pregunta de Quiénes Somos desde tu casa, en tu celular o computador: con un video, con tu voz o por escrito. Tu testimonio es parte del archivo.',
    enlace: '#pantallas-portada',
    // Portada: entrevistas digitales de Samuel, como una videollamada (recortes en public/fotos/pantallas-portada/).
    mosaico: { columnas: 2, fotos: ['pantallas-portada/entrevista-1.jpg', 'pantallas-portada/entrevista-2.jpg', 'pantallas-portada/entrevista-3.jpg', 'pantallas-portada/entrevista-4.jpg'] },
    rotulo: '¿Quién eres?',
  },
  {
    titulo: '<mark class="obra">Textos</mark> en la ciudad.',
    texto: 'Las respuestas de <mark class="obra">Espejos</mark> vuelven a Santiago tras la experiencia en “<mark class="obra">Una exhibición de Quiénes Somos y ReSources</mark>”. Cada papel, escrito a mano, vuelve a la calle.',
    enlace: 'proyectos/textos',
    // Dos papeles lado a lado, para que se lea cada uno completo en el formato horizontal.
    mosaico: { columnas: 2, fotos: ['textos/texto-01-mini.jpg', 'textos/texto-02-mini.jpg'] },
    alt: 'Papeles escritos a mano pegados en la ciudad: “Solo trato de ser buena persona” y “Amor, respeto, igualdad”',
  },
  {
    titulo: 'Quiénes Somos en tu empresa o institución',
    texto: 'Con el programa <mark class="obra">Exposiciones de Identidad</mark> creamos, diseñamos y producimos exhibiciones con los relatos reales de tu comunidad, para aportar a la cultura de tu empresa o institución.',
    enlace: 'programas',
    // Portada del programa (recorte 4:3 de la diapositiva). Para cambiarla, reemplaza public/fotos/programa-portada.jpg.
    foto: 'programa-portada.jpg',
    alt: 'Programa Exposiciones de Identidad de Quiénes Somos',
  },
];
