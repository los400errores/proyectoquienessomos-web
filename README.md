# Quiénes Somos · sitio web

Sitio de [proyectoquienessomos.com](https://www.proyectoquienessomos.com), hecho con [Astro](https://astro.build) y publicado con GitHub Pages. Cada cambio en `main` se publica solo.

## Dónde se cambia cada cosa

| Qué | Archivo |
|---|---|
| Correo, redes, cifras, link de donación | `src/data/sitio.js` |
| Niveles de apoyo y meta reunida | `src/data/apoyos.js` |
| Testimonios en video y escritos del Archivo | `src/data/testimonios.js` |
| Fotos | `public/fotos/` (los nombres esperados aparecen en los recuadros grises del sitio) |
| Textos de cada página | `src/pages/` |
| Colores y tipografía | `src/styles/global.css` (fondo #f9f4f4, letra #0c0b0b) |
| Logos de Kotomonk | `public/marca/` |
| Fuente Museo (500 y 700, con licencia web) | Secretos de GitHub, no el repositorio (ver abajo). Si faltan se usa Kreon (OFL) |

## Trabajar en local

```sh
npm install
npm run dev
```

## Conectar el dominio propio

1. En GitHub: Settings → Secrets and variables → Actions → Variables: `SITE=https://www.proyectoquienessomos.com` y `BASE=/`.
2. Settings → Pages → Custom domain: `www.proyectoquienessomos.com`.
3. En el DNS del dominio: registros A de `@` a 185.199.108.153, 185.199.109.153, 185.199.110.153 y 185.199.111.153, y `www` como CNAME a `los400errores.github.io`. No tocar los registros MX del correo.
4. Activar "Enforce HTTPS".

Las URLs antiguas de Wix (`/documental`, `/colaboracion`, etc.) redirigen a las nuevas.

## Fuente Museo (licencia web)

La licencia de Fontspring no permite redistribuir los archivos, así que no se guardan en este repositorio público. La publicación automática los agrega desde dos secretos:

1. Convertir el .woff2 a texto base64 (en Mac: `base64 -i Museo500-Regular-webfont.woff2 | pbcopy`).
2. Settings → Secrets and variables → Actions → New repository secret.
3. Nombre `MUSEO_500_WOFF2` (o `MUSEO_700_WOFF2`), pegar el texto y guardar.
4. Volver a publicar: Actions → Publicar sitio → Run workflow.
