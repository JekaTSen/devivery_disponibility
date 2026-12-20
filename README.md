# 🍕 Turni corrieri – guida passo-passo

Due pagine:

- **index.html** → il link da mandare nel gruppo: ognuno scrive il nome e tocca i turni in cui è disponibile.
- **organizza.html** → per chi fa i turni: vede le disponibilità, genera i turni, li corregge, li esporta.

I dati vengono salvati in un **Foglio Google** (gratis). Le pagine stanno su **GitHub Pages** (gratis).
Ci vogliono circa 15 minuti, una volta sola.

---

## Prima di tutto: provala sul computer (2 minuti)

Finché `config.js` non contiene l'URL del Foglio Google, l'app funziona in **modalità prova**:
i dati restano salvati solo nel tuo browser. Niente da installare.

1. Apri la cartella del progetto e fai **doppio clic su `index.html`** (si apre in Chrome/Edge).
2. Scrivi un nome, tocca qualche turno, premi **Invia disponibilità**.
   Prova anche a cambiare nome e inviare di nuovo, o a reinviare con lo stesso nome.
3. Apri **`organizza.html`** (doppio clic) **nello stesso browser**: vedi le disponibilità inviate.
4. Premi **Aggiungi 12 persone di esempio** nel riquadro giallo, poi **Fai tu i turni**.
   Prova a togliere/aggiungere nomi, scaricare l'immagine e copiare il testo.
5. **Cancella dati di prova** svuota tutto per ricominciare.

Per vederla come su un telefono: in Chrome premi **F12**, poi l'icona del telefonino (o **Ctrl+Shift+M**).

> Se aprendo i file col doppio clic qualcosa non va, dalla cartella del progetto lancia
> `python -m http.server 8000` e apri <http://localhost:8000>.

---

## Passo 1 – Crea il Foglio Google

1. Vai su <https://sheets.google.com> e crea un **foglio vuoto**.
2. Dagli un nome, per esempio `Turni corrieri`.

## Passo 2 – Incolla lo script

1. Nel foglio, menu **Estensioni → Apps Script**. Si apre una nuova scheda.
2. Cancella tutto quello che c'è nel file `Codice.gs`.
3. Apri il file **`Code.gs`** di questo progetto, copia **tutto** e incollalo lì.
4. Premi l'icona del **dischetto** (Salva).
5. In alto, nel menu a tendina delle funzioni, scegli **`setup`** e premi **▶ Esegui**.
6. Google chiede l'autorizzazione: **Rivedi autorizzazioni** → scegli il tuo account →
   se compare "Google non ha verificato questa app" premi **Avanzate** → **Vai a … (non sicuro)** → **Consenti**.
   (È normale: l'app è tua e la stai autorizzando tu.)
7. Torna al foglio: ora c'è una scheda **Disponibilita** con le intestazioni.

## Passo 3 – Pubblica lo script come Web App

1. Nella pagina di Apps Script, in alto a destra: **Esegui il deployment → Nuovo deployment**.
2. Clicca sull'ingranaggio ⚙️ accanto a "Seleziona tipo" → **App web**.
3. Compila così:
   - Descrizione: `Turni` (quello che vuoi)
   - **Esegui come: Me**
   - **Chi ha accesso: Chiunque**
4. Premi **Esegui il deployment** (se chiede di nuovo l'autorizzazione, ripeti come al passo 2.6).
5. Copia l'**URL dell'app web** (inizia con `https://script.google.com/macros/s/…` e finisce con `/exec`).

✅ Prova: incolla l'URL nel browser aggiungendo `?settimana=2026-01-05` alla fine.
Devi vedere qualcosa come `{"ok":true,"settimana":"2026-01-05","dati":[]}`.

## Passo 4 – Metti l'URL nel file config.js

Apri **`config.js`** e sostituisci `INCOLLA_QUI_URL_WEB_APP` con l'URL copiato, tra virgolette:

```js
const CONFIG = {
  API_URL: "https://script.google.com/macros/s/AKfy....../exec",
};
```

Salva il file.

## Passo 5 – Pubblica su GitHub Pages

1. Crea un account gratis su <https://github.com> (se non ce l'hai).
2. In alto a destra **+ → New repository**.
   - Nome: per esempio `turni` · lascialo **Public** · premi **Create repository**.
3. Nella pagina del repository clicca **uploading an existing file** (oppure **Add file → Upload files**).
4. Trascina questi file: `index.html`, `organizza.html`, `style.css`, `common.js`, `config.js`
   (`Code.gs` e `README.md` non servono, ma puoi caricarli lo stesso).
5. Premi **Commit changes**.
6. Vai in **Settings → Pages**. Alla voce *Branch* scegli **main** e cartella **/ (root)** → **Save**.
7. Aspetta 1–2 minuti e ricarica: in alto compare il link, tipo
   `https://tuonome.github.io/turni/`

Fatto! 🎉

- Link per il gruppo: `https://tuonome.github.io/turni/`
- Link per organizzare: `https://tuonome.github.io/turni/organizza.html`

---

## Come si usa

### Corrieri (index.html)
- Scrivono il nome (il telefono se lo ricorda), toccano i turni, premono **Invia disponibilità**.
- Se rimandano, la nuova disponibilità **sostituisce** la vecchia (il nome si confronta ignorando maiuscole e spazi: "Luca", "luca " e "LUCA" sono la stessa persona).
- Riaprendo la pagina ritrovano le scelte già fatte e possono modificarle.
- Di default si apre la **settimana prossima**; con le frecce ‹ › si cambia settimana.

### Chi organizza (organizza.html)
1. **Disponibilità**: chi c'è in ogni turno, tra parentesi quanti turni ha offerto in tutto. Si aggiorna da sola ogni 30 secondi.
2. **Corrieri necessari**: quanti ne servono per turno (si ricordano su questo telefono/PC).
3. **Turni**:
   - Premi **Fai tu i turni**: crea una proposta nuova da zero, in modo equo, evitando se possibile pranzo+cena lo stesso giorno. Ripremi per una proposta diversa (sostituisce quella attuale).
   - Le celle rosse dicono **mancano N**.
   - Correggi a mano: × per togliere, "+ aggiungi" per aggiungere (anche chi non ha dato disponibilità, o un nome nuovo).
4. **Esporta**: **Scarica immagine** (PNG da mandare nel gruppo) o **Copia testo** per WhatsApp.

La bozza dei turni resta salvata sul dispositivo dove la prepari (non si perde chiudendo la pagina,
ma non si vede da un altro telefono).

---

## Domande frequenti

**Ho modificato `Code.gs`, ma non cambia niente.**
In Apps Script: **Esegui il deployment → Gestisci deployment → ✏️ Modifica → Versione: Nuova versione → Esegui il deployment**. L'URL resta lo stesso.

**Ho modificato un file della pagina.**
Ricaricalo su GitHub (Add file → Upload files, sovrascrive). Dopo 1–2 minuti è online.

**Voglio cancellare una disponibilità.**
Apri il Foglio Google ed elimina la riga.

**È sicuro?**
Non ci sono password: chi conosce il link può vedere e inviare disponibilità, e chi conosce il link di
`organizza.html` può vedere tutti i nomi. Per una pizzeria va bene; non metterci dati personali sensibili.
