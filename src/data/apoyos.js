// Niveles de apoyo definidos por Samuel (27 dic 2026): una jornada completa de rodaje
// con camarógrafo y sonidista cuesta 300.000 CLP y permite registrar ~30 testimonios.
// Grabación
export const niveles = [
  { monto: '10.000', titulo: 'Un testimonio', texto: 'El registro de una persona respondiendo ¿quién eres? frente a la cámara.' },
  { monto: '150.000', titulo: 'Media jornada', texto: 'Un camarógrafo y un sonidista, 75.000 pesos cada uno, con el arriendo de equipos incluido: unos 15 testimonios.' },
  { monto: '300.000', titulo: 'Una jornada completa', texto: 'Un camarógrafo y un sonidista durante una jornada, con el arriendo de equipos incluido: unos 30 testimonios.' },
];

// Montaje (edición), definido por Samuel el 27 dic 2026: 5.000 CLP por testimonio.
export const montaje = [
  { monto: '75.000', titulo: 'Montaje de 15 testimonios', texto: 'La edición de 15 testimonios ya grabados.' },
  { monto: '150.000', titulo: 'Montaje de 30 testimonios', texto: 'La edición de 30 testimonios ya grabados, una jornada completa.' },
];

// Tareas sin precio que sostienen el proyecto (aprobadas por Samuel, 27 dic 2026).
export const tareas = [
  { titulo: 'Preparación', texto: 'Elegir el lugar, coordinar y llegar a las personas.' },
  { titulo: 'Publicación', texto: 'Subir los videos, escribir los textos y responder mensajes en Instagram, TikTok y YouTube.' },
  { titulo: 'Archivo', texto: 'Ordenar, respaldar y mantener la página web.' },
  { titulo: 'Gestión', texto: 'Conversar con instituciones y contar en qué se usa cada aporte.' },
  { titulo: 'Prensa', texto: 'Hablar con medios y difundir el proyecto.' },
];

// Lo reunido hasta ahora. Actualizar a mano cuando lleguen aportes.
// Meta confirmada por Samuel: 10 jornadas grabadas y editadas (300 testimonios).
export const meta = { reunido: 0, objetivo: 4500000, etiqueta: '10 jornadas de rodaje y montaje en 2027: 300 testimonios' };
