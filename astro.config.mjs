import { defineConfig } from 'astro/config';

// El sitio vive en su dominio propio, www.proyectoquienessomos.com (desde el 29 dic 2026).
// Para volver a la dirección de GitHub: SITE=https://los400errores.github.io y BASE=/proyectoquienessomos-web.
export default defineConfig({
  site: process.env.SITE || 'https://www.proyectoquienessomos.com',
  base: process.env.BASE || '/',
  trailingSlash: 'ignore',
});
