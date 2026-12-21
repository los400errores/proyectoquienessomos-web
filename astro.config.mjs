import { defineConfig } from 'astro/config';

// Mientras el sitio vive en los400errores.github.io/proyectoquienessomos-web,
// necesita la "base". Cuando se conecte el dominio propio, cambiar a
// SITE=https://www.proyectoquienessomos.com y BASE=/ (ver README).
export default defineConfig({
  site: process.env.SITE || 'https://los400errores.github.io',
  base: process.env.BASE || '/proyectoquienessomos-web',
  trailingSlash: 'ignore',
});
