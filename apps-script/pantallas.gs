/**
 * Pantallas: recibe las respuestas a "¿Quién eres?" que llegan desde el sitio
 * y las guarda en una carpeta privada de tu Drive, con una fila por envío en
 * una planilla. Nada se publica: todo queda "por revisar".
 *
 * Instalación: ver LEEME.md en esta misma carpeta.
 */

const LIMITES = {
  maxMB: 30,            // tamaño máximo de la grabación ya decodificada
  maxSegundos: 65,      // duración máxima declarada (el sitio corta a los 60)
  maxTexto: 600,        // caracteres de una respuesta escrita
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
  hoja.appendRow(['Fecha', 'Tipo', 'Archivo', 'Respuesta escrita', 'Duración (s)', 'Tamaño (MB)', 'Aceptó condiciones', 'Texto aceptado', 'Estado']);
  hoja.setFrozenRows(1);
  props.setProperties({ CARPETA: porRevisar.getId(), PLANILLA: planilla.getId() });
  Logger.log('Listo. Carpeta "Pantallas/Por revisar" y planilla "Pantallas – registro" creadas en tu Drive (privadas).');
}

function doGet() {
  return respuesta({ ok: true, servicio: 'pantallas' });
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
    const nombreBase = Utilities.formatDate(fecha, 'America/Santiago', 'yyyy-MM-dd_HH-mm-ss') + '_' + Utilities.getUuid().slice(0, 6);

    let archivo = '', texto = '', mb = '', duracion = '';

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
    }

    hoja.appendRow([fecha, d.tipo, archivo, texto, duracion, mb, 'Sí', TEXTO_ACEPTADO, 'Por revisar']);
    return respuesta({ ok: true });
  } catch (err) {
    console.error(err);
    return error('No pudimos guardar tu respuesta.');
  }
}

/** El texto que la persona acepta en el sitio; se copia en cada fila como registro. */
const TEXTO_ACEPTADO = 'Acepto que Samuel Astorga, de Quiénes Somos, reciba mi respuesta, la revise y decida si la publica en este sitio o en las redes de Quiénes Somos.'; // igual al del sitio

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
