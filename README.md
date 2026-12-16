# Tra le Mura — ViviAMO Castiglione del Lago

Bozza di sito per **Tra le Mura di Castiglione del Lago**, il progetto che racconta le attività, le persone e le tradizioni del centro storico.
Design e sviluppo: **CORE829 SRL**.

> Stato: **bozza di presentazione**. Testi, immagini e posizioni sulla mappa sono provvisori. Il sito ha `noindex` attivo e non viene indicizzato dai motori di ricerca.

## Struttura del sito

| Sezione | Contenuto |
|---|---|
| Hero | Illustrazione vettoriale del borgo sul Trasimeno, di notte. Il titolo “Mura” passa dietro i tetti, con parallasse su 4 livelli e riflessi animati sull'acqua. |
| Il progetto | Manifesto che si rivela parola per parola con lo scroll, i tre pilastri del profilo Instagram e tre numeri sul borgo. |
| Benvenuti da… | La serie di reel, in una galleria orizzontale bloccata durante lo scroll (su mobile si scorre col dito). |
| Mappa | Mappa illustrativa del centro storico: le mura si disegnano con lo scroll, con filtri Attività/Luoghi e lista collegata ai pin. |
| Eventi | Calendario editoriale: passando il mouse su una riga, l'anteprima segue il cursore. |
| Partecipa | Vantaggi per le attività e modulo di candidatura. |
| Community | Nastro scorrevole con il claim e griglia Instagram. |

## Tecnologia

- HTML, CSS e JavaScript puri: **nessuna dipendenza** e nessun passaggio di build.
- Font self-hosted (Cormorant Garamond e Manrope, licenza OFL): nessuna chiamata a Google, quindi niente problemi GDPR.
- Animazioni gestite da un unico ciclo `requestAnimationFrame`. Con `prefers-reduced-motion` le animazioni sono disattivate.
- Accessibilità: HTML semantico, link “Vai al contenuto”, focus visibile, testi alternativi, `aria` su menu, filtri e form.

```
index.html
assets/
  css/style.css
  js/main.js
  fonts/       font self-hosted (woff2)
  img/         immagini e favicon
vercel.json    header di sicurezza, cache e noindex
```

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

- [ ] **Foto originali**: le immagini in `assets/img/` sono ritagliate da uno screenshot del profilo Instagram, quindi sono a bassa risoluzione. Vanno sostituite con i file originali dei reel o con uno shooting dedicato (proposta: shooting CORE829). Basta usare **gli stessi nomi di file**.
- [ ] **Mappa**: mettere le posizioni reali delle attività e dei luoghi (oggi sono illustrative).
- [ ] **Modulo “Partecipa”**: oggi mostra solo il messaggio di conferma. Va collegato a un endpoint (Vercel Function, Formspree o simili) e a una informativa privacy vera.
- [ ] **Link Facebook**: sostituire il link di ricerca con l'URL esatto della pagina.
- [ ] **Contenuti**: far confermare al cliente testi, date degli eventi e descrizioni delle attività.
- [ ] **Lancio**: togliere `noindex` da `index.html` e da `vercel.json`, aggiungere dominio, Open Graph image, sitemap e analytics con consenso cookie.
