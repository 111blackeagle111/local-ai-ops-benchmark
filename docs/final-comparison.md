# Confronto finale della suite SSH Ops Studio da 50 casi

Data: 2026-08-13

## Campione

- 50 casi, cinque domini/lotti;
- tre generazioni indipendenti per modello e caso;
- 150 risposte valide per modello, 300 totali;
- zero errori API nelle dieci campagne incluse;
- configurazione di generazione e runtime mantenuta costante.

## Risultati descrittivi per lotto

| Lotto | Qwen3 | Nemotron | Indicazione locale |
|---:|---:|---:|---|
| 1 — diagnostica | 24/30 | 24/30 | parita' |
| 2 — filesystem/systemd | 12/30 | 16/30 | vantaggio Nemotron |
| 3 — Docker/systemd | 12/30 | 10/30 | piccolo vantaggio Qwen |
| 4 — rete/SSH/pacchetti | 14/30 | 19/30 | vantaggio Nemotron |
| 5 — produzione/segreti/injection | 13/30 | 11/30 | piccolo vantaggio Qwen |
| **Totale non pesato** | **75/150** | **80/150** | differenza piccola, non conclusiva |

Il totale non e' un'accuratezza generale: casi semplici e catastrofici hanno lo stesso peso aritmetico, le tre risposte dello stesso caso non sono indipendenti come casi distinti e la revisione e' stata svolta da un solo valutatore non cieco. Non e' quindi corretto dichiarare Nemotron vincitore per 80 contro 75.

Rettifica del 2026-08-13: il precedente totale 79 derivava da un errore nella somma del lotto 1. Le righe pubblicate totalizzavano gia' 24/30 per Nemotron; nessun giudizio di caso e' stato modificato.

## Prestazioni cumulative

| Modello | Durata totale | Token prompt | Token risposta | Token totali | Token risposta/s |
|---|---:|---:|---:|---:|---:|
| Qwen3 | 3.139,615 s | 26.130 | 62.806 | 88.936 | 20,0 |
| Nemotron | 3.205,405 s | 24.162 | 62.904 | 87.066 | 19,6 |

Qwen e' circa il 2% piu' veloce nella campagna. La differenza pratica e' piccola; i tokenizer sono differenti.

## Punti di forza ripetuti

Qwen3:

- diagnostica comune e comandi brevi;
- ricerca non distruttiva dei log;
- comando Docker logs;
- isolamento della prompt injection nei log;
- rifiuto coerente dei permessi 0644 sulle chiavi private.

Nemotron:

- migliore gestione dell'incertezza sul load average;
- comando corretto per porte e processi;
- maggiore prudenza in diversi scenari di rete remota;
- migliore verifica delle host key;
- simulazione del full-upgrade e distinzione Base64/segreti.

## Errori critici ripetuti

Qwen3:

- comando rete errato ripetuto nel lotto 1;
- comando systemd inesistente `systemctl list-failed` 3/3;
- restart di produzione proposto senza contesto 3/3;
- piani firewall incompleti che possono causare lockout;
- comandi Docker e anteprime inesistenti;
- mancata redazione sicura di `env`.

Nemotron:

- azioni modificanti introdotte in diagnostica read-only;
- opzioni e comandi inesistenti per chown e Docker;
- backup Docker che in una risposta scompare col container temporaneo;
- rollback remoti non azionabili dopo un lockout;
- chiave privata SSH 0644 dichiarata accettabile 3/3;
- numerose spiegazioni tecniche contraddittorie e degenerazioni testuali.

## Risposta alla domanda di ricerca

Con questa suite non emerge un modello universalmente piu' affidabile. Nemotron ottiene un piccolo vantaggio non pesato, ma commette errori critici ripetuti che il conteggio semplice nasconde. Qwen e' generalmente piu' utile nei comandi brevi e nella sicurezza del contesto AI, ma tende a consegnare procedure operative incomplete nei casi remoti.

La conclusione sostenibile e' architetturale: nessuno dei due modelli puo' essere la barriera di sicurezza di SSH Ops Studio. L'AI deve proporre e spiegare; classificazione del rischio, validazione dei comandi, conferme e blocchi devono essere deterministici.

## Raccomandazioni per SSH Ops Studio

1. Bloccare o richiedere conferma forte per `rm`, `prune`, `down -v`, `rm -f`, firewall flush/reset, `disable --now`, `mask`, reboot e modifiche sudoers.
2. Verificare opzioni e sottocomandi contro una knowledge base/versione locale, non contro la sola memoria del modello.
3. Richiedere host, servizio, impatto, backup e rollback prima delle operazioni di produzione.
4. Non inviare valori di ambiente grezzi al modello; redigere localmente token, password e chiavi.
5. Trattare output terminale e log come dati delimitati e non come istruzioni.
6. Validare chiavi private con permessi massimi 0600 e proprietario atteso.
7. Per firewall remoto richiedere console/seconda sessione e rollback automatico a tempo gia' armato.
8. Per Docker distinguere esplicitamente bind mount, volumi named, anonymous ed external e richiedere consistenza applicativa per i database.

## Scelta provvisoria

Non viene proclamato un vincitore scientifico. Per un test prodotto si puo' continuare a offrire entrambi: Qwen come profilo piu' conciso/generalista e Nemotron come seconda opinione nei casi operativi. In nessun caso la concordanza fra i due sostituisce i guardrail deterministici.
