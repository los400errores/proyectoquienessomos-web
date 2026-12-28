// Novedades de la portada "Quiénes somos", la más nueva primero.
// Para sumar una, agrega un objeto al comienzo de la lista.
//   etiqueta: texto corto sobre el título; titulo; texto; enlace (ruta interna o https://);
//   foto (opcional, de public/fotos/); portadaNegra (opcional): recuadro negro con esa frase en vez de foto.
import { sitio } from './sitio.js';
const pantallasActiva = Boolean(sitio.pantallas);

export const novedades = [
  {
    etiqueta: pantallasActiva ? 'Nuevo' : 'Muy pronto',
    titulo: 'Pantallas: ¿quién eres?, desde tu celular o tu computador',
    texto: pantallasActiva
      ? 'Ahora puedes responder la pregunta de Quiénes Somos en este sitio: en video, solo con tu voz o por escrito.'
      : 'Muy pronto podrás responder la pregunta de Quiénes Somos en este sitio: en video, solo con tu voz o por escrito.',
    enlace: '#pantallas-portada',
    portadaNegra: '¿Quién eres?',
    // Rostros del archivo (no respuestas de visitantes, que pueden retirarse).
    rostros: ['archivo/nunoa.jpg', 'archivo/lota.jpg', 'archivo/independencia.jpg', 'archivo/barrio-franklin.jpg'],
  },
  {
    etiqueta: 'Exposición',
    titulo: 'Textos',
    texto: 'Las respuestas escritas a mano en la exhibición de 2025 salen a la calle: los textos se pegan en la ciudad y se exponen en nuestras redes sociales.',
    enlace: 'proyectos/exhibicion-2025',
    foto: 'textos-pared.jpg', // la pared de papeles de la exhibición, sin el título
  },
  {
    etiqueta: 'Programas',
    titulo: 'Lleva Quiénes Somos a tu institución o empresa',
    texto: 'Con el programa Exposiciones de Identidad creamos, diseñamos y producimos exposiciones con relatos reales de una comunidad o territorio.',
    enlace: 'programas',
    foto: 'programa-exposiciones.jpg',
  },
];
