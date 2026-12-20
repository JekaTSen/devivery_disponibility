// Funzioni condivise tra index.html e organizza.html

const GIORNI = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];
const GIORNI_BREVI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
const TURNI = [
  { id: "P", nome: "Pranzo" },
  { id: "C", nome: "Cena" },
];
// Chiavi dei turni: "0P" = Lunedì pranzo, "6C" = Domenica cena
const SLOTS = [];
for (let g = 0; g < 7; g++) for (const t of TURNI) SLOTS.push(g + t.id);

// ---------- Nomi ----------
// Per confrontare i nomi: niente maiuscole, niente spazi, niente accenti
function normalizzaNome(nome) {
  return String(nome || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "");
}
function pulisciNome(nome) {
  return String(nome || "").trim().replace(/\s+/g, " ").slice(0, 40);
}

// ---------- Date e settimane ----------
function pad2(n) { return String(n).padStart(2, "0"); }
function isoDate(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
function parseIso(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function lunediDi(data) {
  const d = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}
function settimanaCorrente() { return isoDate(lunediDi(new Date())); }
function settimanaProssima() { return spostaSettimana(settimanaCorrente(), 1); }
function spostaSettimana(iso, n) { const d = parseIso(iso); d.setDate(d.getDate() + 7 * n); return isoDate(d); }
function giornoDellaSettimana(iso, i) { const d = parseIso(iso); d.setDate(d.getDate() + i); return d; }
function ggmm(d) { return pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1); }
function etichettaSettimana(iso) {
  return "dal " + ggmm(giornoDellaSettimana(iso, 0)) + " al " + ggmm(giornoDellaSettimana(iso, 6));
}
function settimanaRelativa(iso) {
  const diff = Math.round((parseIso(iso) - parseIso(settimanaCorrente())) / (7 * 86400000));
  if (diff === 0) return "Questa settimana";
  if (diff === 1) return "Settimana prossima";
  if (diff === -1) return "Settimana scorsa";
  if (diff > 1) return "Tra " + diff + " settimane";
  return diff * -1 + " settimane fa";
}

// ---------- Server (Google Apps Script) ----------
function apiConfigurata() {
  return typeof CONFIG !== "undefined" && /^https:\/\//.test(CONFIG.API_URL || "");
}
// MODALITÀ PROVA: se config.js non ha ancora l'URL, i dati restano in questo browser (localStorage).
// Utile per provare l'app sul computer aprendo i file con un doppio clic.
function modalitaProva() { return !apiConfigurata(); }

async function apiLeggiSettimana(settimana) {
  if (modalitaProva()) return lsGet("prova_disp_" + settimana, []);
  const url = CONFIG.API_URL + "?settimana=" + encodeURIComponent(settimana) + "&t=" + Date.now();
  const r = await fetch(url);
  const j = await r.json();
  if (!j.ok) throw new Error(j.errore || "Errore del server");
  return j.dati || [];
}
async function apiSalvaDisponibilita(settimana, nome, turni) {
  if (modalitaProva()) {
    const lista = lsGet("prova_disp_" + settimana, []).filter((p) => normalizzaNome(p.nome) !== normalizzaNome(nome));
    lista.push({ nome, turni });
    lsSet("prova_disp_" + settimana, lista);
    return { ok: true };
  }
  // Content-Type text/plain: così il browser non fa la richiesta "preflight" e non ci sono problemi di CORS
  const r = await fetch(CONFIG.API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ settimana, nome, turni }),
  });
  const j = await r.json();
  if (!j.ok) throw new Error(j.errore || "Errore del server");
  return j;
}

// ---------- localStorage ----------
function lsGet(chiave, def) {
  try {
    const v = localStorage.getItem(chiave);
    return v == null ? def : JSON.parse(v);
  } catch (e) { return def; }
}
function lsSet(chiave, valore) {
  try { localStorage.setItem(chiave, JSON.stringify(valore)); } catch (e) { /* spazio pieno o privato */ }
}

// ---------- Varie ----------
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function mescola(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function nomeTurno(k) { return GIORNI[+k[0]] + " " + (k[1] === "P" ? "pranzo" : "cena"); }
function altroTurnoStessoGiorno(k) { return k[0] + (k[1] === "P" ? "C" : "P"); }
