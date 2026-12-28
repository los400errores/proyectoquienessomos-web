/**
 * Pantallas: recibe las respuestas a "¿Quién eres?" que llegan desde el sitio
 * y las guarda en una carpeta privada de tu Drive, con una fila por envío en
 * una planilla. Todo llega "Por revisar": solo se ve en el sitio lo que tú
 * marcas como "Publicar" en la columna Estado.
 *
 * Instalación: ver LEEME.md en esta misma carpeta.
 */

const LIMITES = {
  maxMB: 30,            // tamaño máximo de la grabación ya decodificada
  maxSegundos: 65,      // duración máxima declarada (el sitio corta a los 60)
  maxTexto: 600,        // caracteres de una respuesta escrita
  maxTitulo: 80,        // caracteres del título que pone la persona
  maxPortadaKB: 400,    // tamaño máximo de la imagen de portada de un video
  minSegundos: 3,       // menos que esto desde abrir el formulario = robot
  porHora: 30,          // envíos aceptados por hora, en total
  porDia: 150           // envíos aceptados por día, en total
};

const TIPOS = {
  video: ['video/webm', 'video/mp4', 'video/quicktime', 'video/x-matroska'],
  audio: ['audio/webm', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/mpeg', 'audio/x-m4a']
};

/** Ejecuta esto UNA vez desde el editor: crea la carpeta y la planilla. */
function configurar() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('CARPETA') && props.getProperty('PLANILLA')) {
    Logger.log('Ya estaba configurado. Carpeta: ' + DriveApp.getFolderById(props.getProperty('CARPETA')).getName());
    return;
  }
  const raiz = DriveApp.createFolder('Pantallas');
  const porRevisar = raiz.createFolder('Por revisar');
  const planilla = SpreadsheetApp.create('Pantallas – registro');
  DriveApp.getFileById(planilla.getId()).moveTo(raiz);
  const hoja = planilla.getSheets()[0];
  hoja.setName('Envíos');
  hoja.appendRow(ENCABEZADOS);
  hoja.setFrozenRows(1);
  props.setProperties({ CARPETA: porRevisar.getId(), PLANILLA: planilla.getId() });
  ponerListaDeEstados(hoja);
  Logger.log('Listo. Carpeta "Pantallas/Por revisar" y planilla "Pantallas – registro" creadas en tu Drive (privadas).');
}

/**
 * Lo que el sitio puede leer. Solo entrega respuestas con Estado "Publicar":
 *  ?accion=publicadas        lista de respuestas aprobadas (sin datos de la planilla)
 *  ?accion=audio&id=...      el audio de una respuesta aprobada
 *  ?accion=video&id=...      el video de una respuesta aprobada (para verlo dentro del sitio)
 */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.accion === 'publicadas') return respuesta({ ok: true, respuestas: publicadas() });
    if (p.accion === 'audio' || p.accion === 'video') return archivoPublicado(String(p.id || ''), p.accion);
    return respuesta({ ok: true, servicio: 'pantallas' });
  } catch (err) {
    console.error(err);
    return error('No pudimos leer las respuestas.');
  }
}

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Protección básica
    if (d.web) return respuesta({ ok: true });                 // trampa para robots: fingimos éxito
    if (!(Number(d.segundos) >= LIMITES.minSegundos)) return error('Envío demasiado rápido.');
    if (d.acepto !== true) return error('Falta aceptar las condiciones.');
    if (['video', 'audio', 'texto'].indexOf(d.tipo) === -1) return error('Tipo no válido.');
    if (!cupoDisponible()) return error('Recibimos muchas respuestas en este momento. Intenta más tarde.');

    const props = PropertiesService.getScriptProperties();
    const carpeta = DriveApp.getFolderById(props.getProperty('CARPETA'));
    const hoja = SpreadsheetApp.openById(props.getProperty('PLANILLA')).getSheets()[0];
    const fecha = new Date();
    let nombreBase = Utilities.formatDate(fecha, 'America/Santiago', 'yyyy-MM-dd_HH-mm-ss') + '_' + Utilities.getUuid().slice(0, 6);

    let archivo = '', texto = '', mb = '', duracion = '', portada = '';
    const titulo = limpiarTitulo(d.titulo);
    if (titulo) nombreBase += ' ' + titulo.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim();

    if (d.tipo === 'texto') {
      texto = String(d.texto || '').trim();
      if (!texto) return error('La respuesta está vacía.');
      if (texto.length > LIMITES.maxTexto) return error('La respuesta es muy larga.');
    } else {
      const mime = String(d.mime || '').split(';')[0];
      if (TIPOS[d.tipo].indexOf(mime) === -1) return error('Formato no válido.');
      duracion = Number(d.duracion) || 0;
      if (duracion <= 0 || duracion > LIMITES.maxSegundos) return error('La grabación es muy larga.');
      const base64 = String(d.datos || '');
      if (base64.length > LIMITES.maxMB * 1024 * 1024 * 4 / 3 + 16) return error('La grabación es muy pesada.');
      const bytes = Utilities.base64Decode(base64);
      if (!bytes.length || bytes.length > LIMITES.maxMB * 1024 * 1024) return error('La grabación es muy pesada.');
      const ext = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/x-matroska': 'mkv', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/webm': 'weba' }[mime] || 'webm';
      const blob = Utilities.newBlob(bytes, mime, nombreBase + '.' + ext);
      const f = carpeta.createFile(blob);       // hereda los permisos de la carpeta: privado
      archivo = f.getUrl();
      mb = (bytes.length / 1048576).toFixed(1);
      // Portada del video: un cuadro con el rostro, tomado en el navegador al grabar.
      const p64 = String(d.portada || '');
      if (d.tipo === 'video' && p64 && p64.length < LIMITES.maxPortadaKB * 1024 * 4 / 3) {
        try {
          const img = Utilities.base64Decode(p64);
          if (img.length > 2 && img[0] === -1 && img[1] === -40) { // empieza como un JPEG
            portada = carpeta.createFile(Utilities.newBlob(img, 'image/jpeg', nombreBase + ' (portada).jpg')).getUrl();
          }
        } catch (err) { console.error(err); }
      }
    }

    // Lo que escribe el visitante (texto y título) se guarda como texto literal, nunca como fórmula.
    hoja.appendRow([fecha, d.tipo, archivo, literal(texto), duracion, mb, 'Sí', TEXTO_ACEPTADO, 'Por revisar', literal(titulo), portada]);
    return respuesta({ ok: true });
  } catch (err) {
    console.error(err);
    return error('No pudimos guardar tu respuesta.');
  }
}

/** El texto que la persona acepta en el sitio; se copia en cada fila como registro. */
const TEXTO_ACEPTADO = 'Acepto que Quiénes Somos revise mi respuesta y pueda publicarla en este sitio y en sus redes.'; // igual al del sitio

function cupoDisponible() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    const ahora = new Date();
    const hora = Utilities.formatDate(ahora, 'UTC', 'yyyyMMddHH');
    const dia = hora.slice(0, 8);
    const nHora = props.getProperty('H_' + hora) | 0;
    const nDia = props.getProperty('D_' + dia) | 0;
    if (nHora >= LIMITES.porHora || nDia >= LIMITES.porDia) return false;
    // limpia contadores viejos
    props.getKeys().forEach(function (k) {
      if ((k.indexOf('H_') === 0 && k !== 'H_' + hora) || (k.indexOf('D_') === 0 && k !== 'D_' + dia)) props.deleteProperty(k);
    });
    props.setProperty('H_' + hora, String(nHora + 1));
    props.setProperty('D_' + dia, String(nDia + 1));
    return true;
  } finally {
    lock.releaseLock();
  }
}

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function error(mensaje) {
  return respuesta({ ok: false, error: mensaje });
}

// ---------- Revisión y publicación ----------
// En la planilla, la columna "Estado" tiene tres opciones:
//   Por revisar: queda privada (así llega cada respuesta).
//   Publicar:    se muestra en el sitio. El video se comparte solo para verlo, con el enlace;
//                el audio sigue privado y el script lo entrega al sitio.
//   Descartar:   no se muestra y el archivo vuelve a ser privado.
// Los cambios se aplican solos la próxima vez que alguien abre el sitio (en menos de un minuto).
// Para aplicarlos al tiro, ejecuta aplicarRevision() desde el editor.

const ESTADOS = ['Por revisar', 'Publicar', 'Descartar'];
const ENCABEZADOS = ['Fecha', 'Tipo', 'Archivo', 'Respuesta escrita', 'Duración (s)', 'Tamaño (MB)', 'Aceptó condiciones', 'Texto aceptado', 'Estado', 'Título', 'Portada'];
const COL = { fecha: 1, tipo: 2, archivo: 3, texto: 4, estado: 9, titulo: 10, portada: 11 };

/**
 * Sheets toma como fórmula lo que empieza con = + - @ (y algunos caracteres invisibles).
 * El apóstrofo inicial lo deja como texto: no se ve en la planilla ni lo devuelve getValues().
 */
function literal(v) {
  const t = String(v || '');
  return /^[=+\-@\s\u0000-\u001f\u007f-\u00a0\u200b-\u200f\u2028-\u202f\u2060\ufeff]/.test(t) ? "'" + t : t;
}

function limpiarTitulo(t) {
  return String(t || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LIMITES.maxTitulo);
}

/** Ejecuta esto UNA vez después de actualizar el script: agrega la lista desplegable y aplica los estados. */
function prepararRevision() {
  const hoja = hojaRegistro();
  // Agrega las columnas Título y Portada sin tocar las filas que ya existen.
  ENCABEZADOS.forEach(function (t, i) { if (!hoja.getRange(1, i + 1).getValue()) hoja.getRange(1, i + 1).setValue(t); });
  ponerListaDeEstados(hoja);
  aplicarRevision();
  Logger.log('Listo. Columnas Título y Portada agregadas. En Estado puedes elegir Por revisar, Publicar o Descartar.');
}

function ponerListaDeEstados(hoja) {
  const regla = SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build();
  hoja.getRange(2, COL.estado, Math.max(hoja.getMaxRows() - 1, 1), 1).setDataValidation(regla);
}

function hojaRegistro() {
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('PLANILLA')).getSheets()[0];
}

function idDeArchivo(enlace) {
  const m = String(enlace || '').match(/[-\w]{25,}/);
  return m ? m[0] : '';
}

/** Lee la planilla, deja compartido solo lo aprobado y devuelve la lista pública. */
function aplicarRevision() {
  const hoja = hojaRegistro();
  const filas = hoja.getLastRow() > 1 ? hoja.getRange(2, 1, hoja.getLastRow() - 1, COL.portada).getValues() : [];
  const props = PropertiesService.getScriptProperties();
  const compartidos = JSON.parse(props.getProperty('COMPARTIDOS') || '{}');
  const nombres = JSON.parse(props.getProperty('NOMBRES') || '{}');
  const lista = [], aprobadas = {}, aCompartir = {}, nuevosNombres = {};
  filas.forEach(function (f) {
    if (String(f[COL.estado - 1]).trim() !== 'Publicar') return;
    const tipo = String(f[COL.tipo - 1]);
    const titulo = limpiarTitulo(f[COL.titulo - 1]);
    if (tipo === 'texto') {
      const texto = String(f[COL.texto - 1] || '').trim();
      if (texto) lista.push({ tipo: 'texto', titulo: titulo, texto: texto });
      return;
    }
    const id = idDeArchivo(f[COL.archivo - 1]);
    if (!id) return;
    aprobadas[id] = tipo;
    const r = { tipo: tipo, titulo: titulo, id: id };
    if (tipo === 'video') {
      aCompartir[id] = 1;
      const portada = idDeArchivo(f[COL.portada - 1]);
      if (portada) { aCompartir[portada] = 1; r.portada = portada; }
    }
    // El nombre del archivo en Drive es el que se ve al abrir el video: usa el título.
    const nombre = (titulo || 'Respuesta a ¿quién eres?') + (tipo === 'video' ? '' : ' (voz)');
    nuevosNombres[id] = nombre;
    if (nombres[id] !== nombre) {
      try { const a = DriveApp.getFileById(id); const ext = (a.getName().match(/\.\w+$/) || [''])[0]; a.setName(nombre + ext); } catch (err) { console.error(err); }
    }
    lista.push(r);
  });
  // Compartir lo aprobado (solo ver, con el enlace) y volver a privado lo que ya no lo está.
  Object.keys(aCompartir).forEach(function (id) {
    if (!compartidos[id]) DriveApp.getFileById(id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  });
  Object.keys(compartidos).forEach(function (id) {
    if (!aCompartir[id]) {
      try { DriveApp.getFileById(id).setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (err) { console.error(err); }
    }
  });
  props.setProperty('COMPARTIDOS', JSON.stringify(aCompartir));
  props.setProperty('NOMBRES', JSON.stringify(Object.assign(nombres, nuevosNombres)));
  props.setProperty('PUBLICADAS', JSON.stringify(aprobadas));
  lista.reverse(); // la más nueva primero
  CacheService.getScriptCache().put('publicadas', JSON.stringify(lista), 60);
  return lista;
}

function publicadas() {
  const guardada = CacheService.getScriptCache().get('publicadas');
  if (guardada) return JSON.parse(guardada);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return aplicarRevision(); } finally { lock.releaseLock(); }
}

/** Entrega el audio o el video solo si su respuesta está aprobada. */
function archivoPublicado(id, tipo) {
  publicadas();
  const aprobadas = JSON.parse(PropertiesService.getScriptProperties().getProperty('PUBLICADAS') || '{}');
  if (!id || aprobadas[id] !== tipo) return error('No disponible.');
  const blob = DriveApp.getFileById(id).getBlob();
  return respuesta({ ok: true, mime: blob.getContentType(), datos: Utilities.base64Encode(blob.getBytes()) });
}
