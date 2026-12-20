/**
 * Turni corrieri – script per Google Apps Script.
 * Incollalo nell'editor (Estensioni → Apps Script) del tuo Foglio Google
 * e pubblicalo come Web App con accesso "Chiunque". Vedi README.md.
 *
 * Foglio "Disponibilita": Settimana | Chiave | Nome | Turni | Aggiornato
 *   Settimana = data del lunedì (YYYY-MM-DD)
 *   Chiave    = nome normalizzato (minuscolo, senza spazi né accenti)
 *   Turni     = elenco JSON, es. ["0P","4C"] (0=lunedì … 6=domenica, P=pranzo, C=cena)
 */

const NOME_FOGLIO = 'Disponibilita';
const INTESTAZIONI = ['Settimana', 'Chiave', 'Nome', 'Turni', 'Aggiornato', 'Leggibile'];
const GIORNI_BREVI = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

function doGet(e) {
  try {
    const settimana = String((e && e.parameter && e.parameter.settimana) || '').trim();
    if (!settimanaValida_(settimana)) return json_({ ok: false, errore: 'Settimana non valida' });

    const valori = foglio_().getDataRange().getValues();
    const dati = [];
    for (let i = 1; i < valori.length; i++) {
      const r = valori[i];
      if (testoSettimana_(r[0]) !== settimana) continue;
      dati.push({ nome: String(r[2]), turni: leggiTurni_(r[3]) });
    }
    return json_({ ok: true, settimana: settimana, dati: dati });
  } catch (err) {
    return json_({ ok: false, errore: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const body = JSON.parse(e.postData.contents);
    const settimana = String(body.settimana || '').trim();
    const nome = String(body.nome || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const chiave = normalizza_(nome);
    if (!settimanaValida_(settimana)) return json_({ ok: false, errore: 'Settimana non valida' });
    if (!chiave) return json_({ ok: false, errore: 'Nome mancante' });

    const turni = [];
    (Array.isArray(body.turni) ? body.turni : []).forEach(function (t) {
      t = String(t);
      if (/^[0-6][PC]$/.test(t) && turni.indexOf(t) < 0) turni.push(t);
    });
    turni.sort();

    const sh = foglio_();
    const valori = sh.getDataRange().getValues();
    let riga = -1;
    for (let i = 1; i < valori.length; i++) {
      if (testoSettimana_(valori[i][0]) === settimana && String(valori[i][1]) === chiave) { riga = i + 1; break; }
    }
    const nuova = [settimana, chiave, nome, JSON.stringify(turni), new Date(), leggibile_(turni)];
    if (riga < 0) riga = sh.getLastRow() + 1;
    sh.getRange(riga, 1, 1, 2).setNumberFormat('@'); // settimana e chiave come testo
    sh.getRange(riga, 1, 1, nuova.length).setValues([nuova]);

    return json_({ ok: true, settimana: settimana, nome: nome, turni: turni });
  } catch (err) {
    return json_({ ok: false, errore: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/** Da eseguire UNA volta dall'editor: crea il foglio e chiede le autorizzazioni. */
function setup() {
  foglio_();
  Logger.log('Tutto pronto! Foglio "' + NOME_FOGLIO + '" creato.');
}

// ---------- utilità ----------
function foglio_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NOME_FOGLIO);
  if (!sh) {
    sh = ss.insertSheet(NOME_FOGLIO);
    sh.getRange(1, 1, 1, INTESTAZIONI.length).setValues([INTESTAZIONI]).setFontWeight('bold');
    sh.getRange('A:B').setNumberFormat('@');
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function settimanaValida_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s); }

// Se Fogli ha trasformato la data in un oggetto Date, la riportiamo a testo
function testoSettimana_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v).trim();
}

function leggiTurni_(v) {
  try { const t = JSON.parse(v || '[]'); return Array.isArray(t) ? t : []; } catch (x) { return []; }
}

function normalizza_(nome) {
  return String(nome || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '');
}

function leggibile_(turni) {
  return turni.map(function (t) { return GIORNI_BREVI[+t[0]] + ' ' + (t[1] === 'P' ? 'pranzo' : 'cena'); }).join(', ');
}
