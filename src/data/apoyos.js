// Niveles de apoyo. Cálculo base: una tarde de rodaje cuesta ~70.000 CLP
// y permite registrar ~20 testimonios (≈3.500 CLP por testimonio).
export const niveles = [
  { monto: '5.000', titulo: 'Un testimonio', texto: 'Cubre el registro y la edición básica de una historia.' },
  { monto: '10.000', titulo: 'Tres testimonios', texto: 'Tres personas más respondiendo ¿quién eres? frente a la cámara.' },
  { monto: '35.000', titulo: 'Media jornada', texto: 'Una mañana de rodaje en un barrio de Santiago: cerca de 10 testimonios.' },
  { monto: '70.000', titulo: 'Una tarde de rodaje', texto: 'Una jornada completa en terreno: alrededor de 20 testimonios nuevos.' },
];

// Lo reunido hasta ahora. Actualizar a mano cuando lleguen aportes.
export const meta = { reunido: 0, objetivo: 700000, etiqueta: '10 tardes de rodaje en 2027' };
