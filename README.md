# PONY84

Versione **0.14.1** · [novità](https://app.sadponygirl.com/novita/) · [CHANGELOG](CHANGELOG.md)

Groovebox ispirata a Elektron Model:Cycles e alla Roland SP-404, con i colori della 808.
Motori FM e sample → sequencer a 16 step → scatter, delay, riverbero e mixer a 6 canali.

## Struttura

- `web/manifest.webmanifest`, `web/sw.js`, `web/icons/` — app installabile (PWA): icona, avvio a tutto schermo, funzionamento offline. `web/_headers` evita che Cloudflare tenga in cache il service worker.

- `web/guide/` — la guida completa (italiano/inglese), online su `/guide/`.
- `web/crediti/` — crediti e licenze (MIT, movewire, caratteri), online su `/crediti/`.
- `web/novita/` — le novità di ogni versione (italiano/inglese), online su `/novita/`; la stessa lista è in `CHANGELOG.md`.
- `web/lab/` — laboratorio dei motori di sintesi (confronto, decay prima/dopo, test di carico), online su `/lab/`.
- `web/vendor/movewire/` — libreria movewire 0.1.0 di Aureliano Bergese (MIT) per l'Ableton Move.
- `web/` — la webapp giocabile (un solo file `index.html`, Web Audio API). È la cartella che pubblica Cloudflare.
- `archive/ponydrone/` — **PonyDrone** 0.1.1 (ambient, drone, glitch), archiviata a ottobre 2026: non viene pubblicata. In `web/drone/` resta solo una pagina che rimanda a PONY84 e un service worker che toglie la vecchia app dai dispositivi. Per riprenderla: rimetti la cartella in `web/drone/`. Specifica nel Project (`claude/ponydrone-design.md`).
- `prototype/` — il prototipo Python che genera un groove in `groove.wav`.
- `prototype/samples/` — i WAV per il motore SAMPLE.

## Provare la webapp

Online: **https://app.sadponygirl.com** (anche https://pony84.raptuzbass.workers.dev) (la guida è su `/guide/`). In locale: apri `web/index.html` nel browser.

- **Tracce**: 6 tracce, ognuna assegnabile a KICK, SNARE, METAL, PERC, SYNTH o SAMPLE. DECAY a 0 = un "tic" di pochi millisecondi.
- **SYNTH**: quattro modelli: FM2 (il vecchio TONE), FM4 (4 operatori, algoritmi e feedback), CZ (phase distortion stile Casio) e MOD (modale: marimba, campana, metallo, vetro, tamburo). I modelli nuovi girano in un AudioWorklet.
- **WAVE** (motore SAMPLE): editor della forma d'onda con maniglie START/END; END prima di START = suono al contrario. Zoom a due dita fino a 64×, ascolto automatico quando lasci la maniglia, aggancio allo zero, PITCH/DECAY/FILTER/GAIN nell'editor, interruttore TRACCIA/STEP per i p-lock. Su Android, CARICA WAV permette anche di registrare un audio al momento.
- **CHOPY84** (dall'editor WAVE): fino a 16 fette nella stessa traccia, a griglia (4/8/16) o sui colpi; tocca per ascoltare, trascina per spostare, tieni premuto per aggiungere/togliere un taglio. Le manopole START/END diventano SLICE/LEN (anche in P-LOCK); in ROLL → KEYS ogni pad è una fetta; ESPORTA SLICE scarica uno .zip con un WAV per fetta.
- **STEP**: tocca gli step per accenderli. **Pagine 1–4**: pattern da 16 a 64 step (tocca una pagina tratteggiata per allungare, copiando la precedente; tieni premuto per accorciare); SEGUI fa seguire alla vista la pagina che suona.
- **P-LOCK**: scegli uno step e gira le manopole per dargli valori propri; tutte e 8 si bloccano, anche DELAY e REVERB (la mandata si apre solo per quel colpo: dub throw). La velocity si trascina sullo step, come in STEP.
- **Velocity**: in STEP trascina su o giù su uno step; la barretta nello step mostra i colpi piano, che suonano anche più scuri.
- **PROB**: tocca uno step acceso per cambiare quando suona: sempre → 75% → 50% → 25% → 1:2 → 2:2 → 1:4 → 4:4 (1:2 = prima battuta ogni due, 4:4 = quarta battuta ogni quattro).
- **PATTERN**: 128 pattern in 8 banchi (A–H × 16). Scegli il banco nella fila A…H e il pattern con i 16 tasti; durante la riproduzione il cambio avviene a fine battuta. **COPIA / INCOLLA** copia un pattern intero (in PATTERN) o una sola traccia (in STEP), con conferma prima di sovrascrivere.
- **FX**: BPM, swing, delay, riverbero, drive e volume master.
- **SCATTER**: tieni premuto un pad (o attiva LATCH): REPEAT, STUTTER, REVERSE, GATE, TAPESTOP, RANDOM.
- **MIXER · CANALI**: volume, pan, mandata delay, mute/solo; il tasto sotto il nome sceglie l'uscita del canale: MAIN o BUS A/B/C.
- **MIXER · BUS · FX**: 3 bus (A, B, C) più MASTER, ognuno con 3 slot di effetti: FILTER (DJ, con LFO a tempo), SIDECHAIN (pompa con la traccia scelta), LO-FI, VINYL, DRIVE, CHORUS, TAPE ECHO, ISOLATOR, REVERB. I bus hanno volume e mute; il MASTER lavora su tutto il mix dopo lo scatter.
- **Annulla / ripeti**: le frecce ↶ ↷ accanto a TAP (60 passi), Ctrl+Z su PC, Undo sulla Move.
- **Registra WAV** (menu PROGETTO): LOOP di 1/2/4/8 battute esatte o JAM LIBERA; il file va nella cartella Download.
- **TAP / BPM**: tocca TAP a tempo, oppure trascina su e giù il numero dei BPM sul display.
- **ROLL**: pad da suonare. KEYS = note del motore della traccia scelta (scala, tonica, ottava); KIT = le 6 tracce. RIPETI ripete la nota a tempo finché tieni premuto; in alto sul pad suona più forte. REC registra nel pattern.
- **Viste**: sul telefono SEQ → MIXER → ROLL con i tab o con lo swipe verso destra. Su tablet in orizzontale e PC (almeno 900×600) le tre viste sono affiancate.
- **Tastiera (PC)**: barra spaziatrice = play/pausa.

- **Menu PROGETTO & MIDI**: tocca il logo PONY84.
  - **Audio**: BASSA LATENZA o STABILE (se senti click o crepitii).
  - **Esporta / Importa**: file `.pony84` con pattern, suoni, mixer, effetti e WAV, da riaprire su qualsiasi dispositivo.
  - **Nuovo vuoto / Nuovo da demo**: due tocchi per confermare.
  - **Skin**: NOTTE (predefinita: grigio scuro piatto, accento con il colore della traccia selezionata), 808 oppure SAD PONY GIRL (giallo acido, maschere rosa, display VHS in stile weirdcore/nostalgiacore). La scelta resta salvata.
  - **Controller MIDI** (Chrome su PC e Android, sul telefono con adattatore USB-C OTG): pad sul canale 10: note 36–41 → tracce 1–6, note 44–49 (banco B dell'MPK Mini) → mute tenuto delle tracce 1–6; tastiera sugli altri canali → note della traccia scelta (C4 = intonazione della traccia); CC 70–77 → le 8 manopole della pagina aperta; program change 1–128 → pattern A01–H16; Start/Stop MIDI → play/stop. Con **MIDI LEARN** tocchi una manopola o un fader e muovi un controllo del controller per assegnarlo; toccando un tasto traccia e premendo un pad assegni il mute tenuto.
  - **Ableton Move**: COLLEGA MOVE trasforma la Move nel controller di PONY84 (step, pad, encoder, LED), grazie a [movewire](https://github.com/auridevil/movewire) di Auri, incluso in `web/vendor/movewire/` (licenza MIT). Mappatura completa nella guida.

Il progetto e i WAV caricati vengono salvati nel browser in automatico.

## Prototipo Python

```
cd prototype
pip install numpy
python groovebox.py
```

## Pubblicare su Cloudflare

Il sito è un Worker di Cloudflare con soli file statici, collegato a questo repository: ogni commit su `main` viene pubblicato da solo in circa mezzo minuto (scheda *Deployments* nella dashboard di Cloudflare).

- La configurazione è in `wrangler.jsonc`: nome del Worker (`pony84`) e cartella da pubblicare (`web`). Non serve nessun comando di build.
- Le richieste ai file statici non hanno costi né limiti mensili sul piano gratuito.
- Nota: progetto, WAV e mappature MIDI salvati nel browser sono legati all'indirizzo del sito. Cambiando indirizzo, usa ESPORTA FILE sul vecchio e IMPORTA FILE sul nuovo.

## Licenza

© 2026 Fabio Anghilante · Sad Pony Girl. Codice con [licenza MIT](LICENSE). movewire (`web/vendor/movewire/`) è © 2026 Aureliano Bergese, licenza MIT. I nomi PONY84 e Sad Pony Girl e le grafiche della band (maschera, icona, skin) identificano l'autore: se fai una tua versione, dalle un nome e un aspetto diversi. Crediti completi: https://app.sadponygirl.com/crediti/

## Tab Sampler (v0.15.0+)

Interfaccia unificata per importare e registrare campioni audio. Accessibile dal menu PROGETTO con il bottone **SAMPLER**.

### Sorgenti audio

1. **MIC RECORDING**: Registra dal microfono del dispositivo (max 30 secondi, 48 kHz / 16-bit stereo)
2. **TAB CAPTURE**: Cattura audio da un'altra scheda del browser (desktop only: Chrome, Edge)
3. **URL IMPORT**: Carica un file audio da URL (mp3, wav, m4a, ogg, flac)
4. **FILE UPLOAD**: Carica un file dal dispositivo

### File e struttura

- `web/sampler-sheet.css` — styling completo (responsive, supporta i 3 skin: notte, 808, spg)
- `web/sampler-base.js` — controller di base per sheet open/close e tab switching
- Fasi future (PHASE 2+):
  - `web/sampler-recording.js` — MediaRecorder per mic recording, level meters
  - `web/sampler-capture.js` — getDisplayMedia per tab capture
  - `web/sampler-import.js` — URL e file import con fetch + decodeAudioData
  - `web/sampler-waveform.js` — canvas rendering della forma d'onda con AnalyserNode
  - `web/sampler-preview.js` — playback preview prima dell'import

### Workflow

1. Apri menu PROGETTO → **SAMPLER**
2. Scegli una sorgente (tab MIC, TAB, URL, FILE)
3. Registra/carica l'audio
4. Vedi l'anteprima della forma d'onda (PHASE 2+)
5. Seleziona traccia destinazione
6. Clicca IMPORTA
7. Il campione si salva nella traccia come IndexedDB BLOB

### Specifications

- **Sample rate**: 48 kHz (standard PONY84)
- **Bit depth**: 16-bit stereo
- **Max duration**: 30 secondi (troncamento automatico)
- **Formato output**: WAV interno (codifica Web Audio API)
- **Storage**: IndexedDB (lo stesso sistema dei campioni caricati manualmente)

