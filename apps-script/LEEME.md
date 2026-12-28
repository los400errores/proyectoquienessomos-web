# Pantallas: recibir respuestas en tu Drive

Las respuestas grabadas o escritas en el sitio llegan a una carpeta **privada**
de tu Google Drive (`Pantallas/Por revisar`) y cada una queda anotada en la
planilla `Pantallas – registro`, con la fecha, el archivo, la aceptación de la
persona y el estado "Por revisar". Nada se publica solo.

## Instalación (una vez, unos 10 minutos)

1. Entra a <https://script.google.com> con tu cuenta de Google y pulsa **Nuevo proyecto**.
2. Ponle de nombre `Pantallas`. Borra lo que trae el editor y pega todo el
   contenido de `pantallas.gs`. Guarda (Ctrl+S).
3. Arriba, en el selector de funciones, elige **configurar** y pulsa **Ejecutar**.
   Google pedirá permisos (Drive y Hojas de cálculo): acepta con tu cuenta.
   Si dice "Google no verificó esta app", pulsa *Configuración avanzada* →
   *Ir a Pantallas*. Es tu propio script.
4. Revisa tu Drive: debe aparecer la carpeta `Pantallas` con `Por revisar` y la planilla.
   No la compartas con nadie.
5. Pulsa **Implementar → Nueva implementación**, tipo **Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**

   (Esto solo permite *enviar* al script; nadie puede ver tu carpeta ni los videos.)
6. Copia la **URL de la aplicación web** (termina en `/exec`) y pásamela.
   Yo la pongo en el sitio y activo Pantallas.

## Qué protege

- Solo acepta envíos con la casilla de aceptación marcada; el texto aceptado queda en la planilla.
- Videos o grabaciones de voz de hasta un minuto y 30 MB; respuestas escritas de hasta 600 caracteres.
- Descarta envíos de robots (campo trampa y envíos en menos de 3 segundos).
- Máximo 30 envíos por hora y 150 por día en total. Se cambia en `LIMITES` al comienzo del script.

## Si cambias el script

Después de editarlo: **Implementar → Gestionar implementaciones → editar (lápiz) →
Versión: nueva → Implementar**. La URL no cambia.

## Publicar respuestas en el sitio

En la planilla, la columna **Estado** tiene tres opciones:

- **Por revisar**: así llega cada respuesta. Es privada.
- **Publicar**: aparece en la sección Pantallas del sitio. Si es video, el archivo se comparte solo para verlo, con el enlace.
- **Descartar**: no aparece, y el archivo vuelve a ser privado.

Si cambias una a Por revisar o Descartar, sale del sitio y su archivo vuelve a ser privado. Los cambios se ven en el sitio en menos de un minuto.
Los audios nunca se comparten: el script los entrega al sitio solo mientras estén en Publicar.

Después de actualizar el script, ejecuta una vez `prepararRevision` (pone la lista desplegable).

## Título y portada

Cada respuesta puede traer un título (el nombre o una frase que pone la persona). Queda en la columna **Título**, donde puedes corregirlo o ponerle uno a las que no tienen. Al publicar, el archivo en Drive toma ese nombre.
Los videos traen una portada (un cuadro 4:5 con el rostro, tomado al grabar) en la columna **Portada**. Si no hay, el sitio usa la miniatura que hace Drive.
Después de actualizar el script, ejecuta otra vez `prepararRevision` para agregar las columnas Título y Portada.
