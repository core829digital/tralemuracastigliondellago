# Tra le Mura — ViviAMO Castiglione del Lago

Bozza di sito per **Tra le Mura di Castiglione del Lago**, il progetto che racconta le attività, le persone e le tradizioni del centro storico.
Progetto realizzato da **CORE829 SRL** (il sito pubblico non riporta crediti di agenzia).

> Stato: **bozza di presentazione**, versione 2 (light mode, impaginazione “a capitoli”). Testi e immagini sono provvisori. Il sito ha `noindex` attivo e non viene indicizzato dai motori di ricerca.

## Esperienza e architettura

Il sito è pensato come un libro da sfogliare: si entra da una soglia, si attraversa il borgo in tre capitoli e si chiude con il claim del profilo.

| # | Sezione | Cosa succede |
|---|---|---|
| 1 | **Soglia** | Una finestra ad arco si apre sulla Rocca e sul lago, il nome “Tra le Mura” sale lettera per lettera, un contatore segue il caricamento. Lo scroll è bloccato finché non si preme **Entra** (o si scorre). |
| 2 | **Genesi** | L'arco si spalanca a tutto schermo e appare il testo introduttivo. Scorrendo, la foto si ritira dentro una cornice con la sommità ad arco, che riprende l'arco della soglia: la prima e la seconda animazione formano un unico movimento, calibrato per desktop, tablet e mobile. |
| 3 | **Manifesto** | La sezione in pietra si apre come un portale: “Più di un borgo, il cuore di una comunità.”, con i tre “Benvenuti da…” in cornici ad arco (senza basi). |
| 4 | **Il libro** | Tre capitoli in orizzontale (I · Il Borgo, II · Le Botteghe, III · Le Tradizioni). Ogni capitolo ha una testata da giornale e una fila di archi; l'arco centrale si allarga a tutto schermo e compare il titolo in corsivo, poi una doppia pagina essenziale (un testo di apertura, tre immagini, una breve nota) scorre di lato fino al capitolo successivo. Lo scroll è volutamente compatto: circa 12 schermate su desktop e 9 su mobile per tutti e tre i capitoli. |
| 5 | **Pillola capitolo** | In basso, durante il libro, indica il capitolo corrente; cliccandola si apre l'indice e si salta al capitolo. |
| 6 | **Sfoglia il racconto** | Riepilogo dei tre capitoli con collegamento diretto. |
| 7 | **Partecipa** | Due schede in cornice: attività (apre il modulo di candidatura) e comunità (Instagram). |
| 8 | **Momenti** | Fotografie sospese che scorrono a velocità diverse attorno al titolo. |
| 9 | **Finale** | “VIVI · AMO”: la foto del lago si apre tra le due parole, con “Castiglione del Lago” in corsivo. |
| 10 | **Footer** | Collegamenti, contatti, firma del progetto e **crediti fotografici** (obbligatori per le licenze Creative Commons). |

## Linguaggio visivo

- **Colori**: travertino `#F3ECE0`, pietra `#DCD3C4`, inchiostro `#3D3B38`, oro `#A88A5C`. Texture di travertino generata ad hoc (`assets/img/travertino*.webp`).
- **Caratteri** (tutti con licenza OFL, self-hosted): Cormorant Garamond per il marchio in maiuscolo, Pinyon Script per titoli e claim in corsivo, Bebas Neue per titoli e interfaccia, EB Garamond per i testi.
- **Elementi**: archi (richiamo alle porte e alle finestre del borgo), stella a otto punte come ornamento, doppi filetti da testata, sigilli rotanti con torre e onde dal logo.

## Tecnologia

- HTML, CSS e JavaScript, **nessun passaggio di build**.
- Librerie in locale in `assets/vendor/`: [Lenis](https://github.com/darkroomengineering/lenis) 1.3 (smooth scroll, licenza MIT) e [GSAP](https://gsap.com) 3.15 con ScrollTrigger e CustomEase (licenza standard GSAP, gratuita anche per uso commerciale).
- Con `prefers-reduced-motion` attivo (o se gli script non si caricano) il sito mostra un'impaginazione verticale statica, senza soglia e senza animazioni: tutti i contenuti restano leggibili.
- Accessibilità: HTML semantico, link “Vai al contenuto”, focus visibile, testi alternativi, `aria` su menu, indice capitoli e modulo; `Esc` chiude menu, modulo e indice.

```
index.html
assets/
  css/style.css
  js/main.js
  vendor/      Lenis, GSAP, ScrollTrigger, CustomEase
  fonts/       font self-hosted (woff2)
  img/         fotografie (webp), texture, favicon
vercel.json    header di sicurezza, cache e noindex
```

## Fotografie

- Le foto del borgo provengono da **Wikimedia Commons** con licenze CC BY, CC BY-SA e CC0: l'elenco completo con autore e licenza è nel footer (“Crediti fotografici”). Se si sostituisce una foto, aggiornare anche quell'elenco.
- Le copertine di Fratelli Tassi, Bella Vita, Amami25, sbandieratori e “Luci sul Trasimeno” sono ritagli dei reel di Tra le Mura: sono a bassa risoluzione e vanno sostituite con i file originali.
- Per sostituire un'immagine basta usare **lo stesso nome di file** in `assets/img/`.

## Avvio in locale

```bash
python3 -m http.server 8080
```

Poi apri http://localhost:8080.

## Pubblicazione su Vercel

1. Su vercel.com: **Add New → Project → Import** del repository `core829digital/tralemuracastigliondellago`.
2. Framework Preset: **Other**. Build Command: vuoto. Output Directory: vuoto (la radice del repository).
3. **Deploy**. A ogni push sul branch principale il sito si aggiorna da solo.

## Da completare prima del lancio

- [ ] **Foto originali**: sostituire le copertine dei reel con i file originali e, idealmente, le foto Commons con uno shooting dedicato del borgo e delle attività.
- [ ] **Contenuti**: far confermare al cliente i testi su attività, tradizioni ed eventi.
- [ ] **Modulo “Candida la tua attività”**: oggi mostra solo il messaggio di conferma. Va collegato a un endpoint (Vercel Function, Formspree o simili) e a un'informativa privacy vera.
- [ ] **Link Facebook**: sostituire il link di ricerca con l'URL esatto della pagina.
- [ ] **Lancio**: togliere `noindex` da `index.html` e da `vercel.json`, aggiungere dominio, immagine Open Graph dedicata, sitemap e analytics con consenso cookie.
