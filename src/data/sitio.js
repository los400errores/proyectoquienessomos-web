// Datos generales del sitio. Cambia aquí y se actualiza en todas las páginas.
export const sitio = {
  nombre: 'Quiénes Somos',
  lema: 'Un archivo contemporáneo de identidad',
  // Total de testimonios grabados (más que los que hoy están en el Archivo por lugar).
  testimonios: 820,
  correo: 'contacto@proyectoquienessomos.com',
  // Link de pago (Mercado Pago u otro). Mientras esté vacío, la página Apoyar
  // invita a escribir por correo.
  linkDonacion: 'https://link.mercadopago.cl/aporteaquienessomos',
  // Dirección del Apps Script que recibe las respuestas de Pantallas (ver
  // apps-script/LEEME.md). Mientras esté vacía, Pantallas se muestra como "muy pronto".
  pantallas: 'https://script.google.com/macros/s/AKfycbwUuTuKSabE03t28Q_--0sZJ51gZNRah_TYzWUQUmB9tu3PHhEdznGusTz6UwFTHVHj/exec',
  // true cuando el script instalado es la versión con 'Solo voz' (apps-script/pantallas.gs de hoy).
  pantallasVoz: true,
  cifras: [
    { valor: '10', texto: 'años escuchando a Santiago (2016–2026)' },
    { valor: '820', texto: 'testimonios audiovisuales en el archivo' },
    { valor: '3.000+', texto: 'textos testimoniales reunidos en la exhibición 2025' },
    { valor: '47.000', texto: 'personas siguen el proyecto en redes' },
  ],
  redes: [
    { nombre: 'Instagram', url: 'https://www.instagram.com/proyectoquienessomos/' },
    { nombre: 'TikTok', url: 'https://www.tiktok.com/@proyectoquienessomos' },
    { nombre: 'YouTube', url: 'https://www.youtube.com/@proyectoquienessomos' },
    { nombre: 'LinkedIn', url: 'https://www.linkedin.com/company/qui%C3%A9nessomos' },
    { nombre: 'Facebook', url: 'https://www.facebook.com/proyectoquienessomos' },
  ],
};

export const menu = [
  {
    href: 'archivo', texto: 'Archivo QS',
    sub: [
      { href: 'proyectos', texto: 'Obras' },
      { href: 'proyectos/colaboraciones', texto: 'Colaboraciones' },
      { href: 'proyectos/textos', texto: 'Textos' },
    ],
  },
  { href: 'programas', texto: 'Programas' },
  { href: 'somos', texto: 'Somos' },
  { href: 'apoyar', texto: 'Apoyar' },
  // Prensa queda fuera por ahora: la página está en src/pages/_prensa.astro (quitar el "_" para reponerla).
];

// Arma una URL interna respetando la "base" del sitio.
export const url = (ruta = '') =>
  (import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + ruta.replace(/^\//, '')).replace(/\/$/, '') || '/';
