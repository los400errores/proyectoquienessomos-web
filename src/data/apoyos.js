// Niveles de apoyo definidos por Samuel (27 dic 2026): una jornada completa de rodaje
// con camarógrafo y sonidista cuesta 300.000 CLP y permite registrar 30 a 40 testimonios.
// Grabación
export const niveles = [
  { monto: '10.000', titulo: 'Un testimonio', texto: 'El registro de una persona respondiendo ¿quién eres? frente a la cámara.' },
  { monto: '150.000', titulo: 'Media jornada', texto: 'Un camarógrafo y un sonidista, 75.000 pesos cada uno, con el arriendo de equipos incluido: entre 15 y 20 testimonios.' },
  { monto: '300.000', titulo: 'Una jornada completa', texto: 'Un camarógrafo y un sonidista durante un día completo, con el arriendo de equipos incluido: entre 30 y 40 testimonios.' },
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
  { titulo: 'Gestión', texto: 'Conversar con instituciones y prensa, difundir el proyecto y contar en qué se usa cada aporte.' },
];

// Lo reunido hasta ahora. Actualizar a mano cuando lleguen aportes.
// Meta 2027 de Samuel (30 dic): rodaje y montaje por separado. 10 × $300.000 + 10 × $150.000.
export const meta = { reunido: 0, objetivo: 4500000, lineas: ['10 jornadas de rodaje.', '10 jornadas de montaje.', '300 nuevos testimonios para el archivo.'] };
