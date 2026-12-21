// Datos generales del sitio. Cambia aquí y se actualiza en todas las páginas.
export const sitio = {
  nombre: 'Quiénes Somos',
  lema: 'Un archivo contemporáneo de identidad',
  correo: 'contacto@proyectoquienessomos.com',
  // Link de pago (Mercado Pago u otro). Mientras esté vacío, la página Apoyar
  // invita a escribir por correo.
  linkDonacion: '',
  cifras: [
    { valor: '10', texto: 'años escuchando a Santiago (2016–2026)' },
    { valor: '800+', texto: 'testimonios audiovisuales en el archivo' },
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
  { href: 'archivo', texto: 'Archivo' },
  { href: 'proyectos', texto: 'Proyectos' },
  { href: 'programas', texto: 'Programas' },
  { href: 'somos', texto: 'Somos' },
  { href: 'prensa', texto: 'Prensa' },
  { href: 'apoyar', texto: 'Apoyar' },
];

// Arma una URL interna respetando la "base" del sitio.
export const url = (ruta = '') =>
  (import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + ruta.replace(/^\//, '')).replace(/\/$/, '') || '/';
