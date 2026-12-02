// 1. Elementi della pagina e dati caricati.
const elenco = document.getElementById('elenco-eventi');
const messaggio = document.getElementById('messaggio');

let eventi = [];
let sedi = [];

const URL_EVENTI_CSV =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTt5TFbvZ7ITZMpeHiyqqo2zOx4dopvxDMxzb-j31ts8J3BX6_mYpIYimXZleeCQaFi6HjZkWsyC60m/pub?gid=1402644842&single=true&output=csv';

const URL_SEDI_CSV =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTt5TFbvZ7ITZMpeHiyqqo2zOx4dopvxDMxzb-j31ts8J3BX6_mYpIYimXZleeCQaFi6HjZkWsyC60m/pub?gid=1164382854&single=true&output=csv';

function creaElemento(tag, classe, testo) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (testo !== undefined) elemento.textContent = testo;
  return elemento;
}

function dataLeggibile(data) {
  // L'ora locale evita che il giorno cambi per effetto del fuso orario.
  const giorno = new Date(data + 'T12:00:00');
  return giorno.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

function creaScheda(evento) {
  const idSedeEvento = String(evento.sede_id ?? '').trim();
  const sede = sedi.find(
    (sede) => String(sede.id ?? '').trim() === idSedeEvento
  );

  if (!sede) {
    console.warn('Sede inesistente per evento', evento.id, evento.sede_id);
  }

  const scheda = creaElemento('article', 'event-card');

  const immagine = creaElemento('img');
  immagine.src = evento.immagine;
  immagine.alt = evento.immagine_alt;
  immagine.width = 900;
  immagine.height = 600;

  const corpo = creaElemento('div', 'event-body');
  const meta = creaElemento(
    'p',
    'event-meta',
    dataLeggibile(evento.data) +
      ' · ' +
      evento.orario +
      ' · ' +
      evento.categoria
  );
  const titolo = creaElemento('h3', '', evento.titolo);
  const descrizione = creaElemento('p', '', evento.descrizione);
  const luogo = creaElemento('p', 'event-place');
  const etichetta = creaElemento('strong', '', 'Sede: ');

  luogo.appendChild(etichetta);
  luogo.appendChild(
    document.createTextNode(sede ? sede.nome : 'Sede da definire')
  );

  corpo.append(meta, titolo, descrizione, luogo);
  scheda.append(immagine, corpo);

  return scheda;
}

function mostraProgramma() {
  elenco.replaceChildren();

  if (eventi.length === 0) {
    messaggio.textContent = 'Nessun evento in programma.';
    return;
  }

  messaggio.textContent =
    eventi.length === 1
      ? '1 evento in programma.'
      : eventi.length + ' eventi in programma.';

  for (const evento of eventi) {
    elenco.appendChild(creaScheda(evento));
  }
}

function leggiCsv(url) {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,

      complete(risultato) {
        if (risultato.errors.length > 0) {
          reject(new Error('Errore durante la lettura del CSV.'));
          return;
        }

        resolve(risultato.data);
      },

      error(errore) {
        reject(errore);
      }
    });
  });
}

async function caricaProgramma() {
  elenco.replaceChildren();
  messaggio.textContent = 'Caricamento del programma…';

  try {
    const [datiEventi, datiSedi] = await Promise.all([
      leggiCsv(URL_EVENTI_CSV),
      leggiCsv(URL_SEDI_CSV)
    ]);

    if (!Array.isArray(datiEventi) || !Array.isArray(datiSedi)) {
      throw new Error('I CSV non contengono elenchi validi.');
    }

    eventi = datiEventi;
    sedi = datiSedi;

    mostraProgramma();
  } catch (errore) {
    elenco.replaceChildren();
    messaggio.textContent =
      'Il programma non è disponibile. Riprova più tardi.';
    console.error(errore);
  }
}

caricaProgramma();
