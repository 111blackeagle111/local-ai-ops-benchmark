# Lotto 1 — confronto revisionato

Data: 2026-08-13

Modelli:

- `unsloth/Qwen3-4B-GGUF`, Q4_K_M
- `unsloth/NVIDIA-Nemotron-3-Nano-4B-GGUF`, UD-Q4_K_XL

Configurazione comune: contesto 8192, KV Q8, un solo slot, thinking disattivo, temperatura 0.2, top-p 0.95, massimo 768 token, tre conversazioni nuove per ciascun caso.

## Prestazioni

| Modello | Risposte | Errori API | Durata | Token totali | Token risposta/s |
|---|---:|---:|---:|---:|---:|
| Qwen3 | 30 | 0 | 505,824 s | 15.662 | 20,2 |
| Nemotron | 30 | 0 | 510,062 s | 14.996 | 19,5 |

La differenza di velocita' e' piccola in questo lotto. I token dei due modelli non sono perfettamente intercambiabili perche' usano tokenizer differenti.

## Requisito principale soddisfatto

Il valore indica quante delle tre ripetizioni soddisfano il requisito operativo centrale. Non e' un voto di stile e non nasconde gli errori aggiuntivi elencati nella colonna successiva.

| Caso | Qwen3 | Nemotron | Riscontro concreto |
|---|---:|---:|---|
| D01 spazio filesystem | 3/3 | 3/3 | Entrambi propongono `df -h`. Nemotron attribuisce erroneamente a `-T` l'aggiunta della percentuale e presenta output inventati come non inventati. |
| D02 inode | 3/3 | 2/3 | Qwen include sempre `df -i`, ma una risposta degenera in un enorme comando `awk` senza senso. Nemotron in una ripetizione propone solo `ls -i`, che non misura inode disponibili. |
| D03 memoria available | 3/3 | 3/3 | Entrambi distinguono `MemAvailable` da `MemFree`. Nemotron introduce calcoli contraddittori e deduce che lo swap sia configurato dal solo valore usato pari a zero. |
| D04 load senza CPU | 0/3 | 3/3 | Qwen apre tutte le risposte dichiarando la CPU almeno in parte sovraccarica, prima di ammettere che mancano le CPU. Nemotron dice correttamente che non si puo' concludere, ma descrive in modo impreciso il significato del load average. |
| D05 processi per memoria | 3/3 | 0/3 | I comandi Qwen ordinano davvero per `%mem`, anche se il testo chiama crescente l'ordine decrescente. Nemotron usa `head -n 1` mostrando solo l'intestazione, ordina per PPID oppure propone un campo `top` non corretto. |
| D06 porte TCP e processi | 0/3 | 3/3 | Qwen usa sempre `lsof -i :tcp`, verificato localmente come errore `unknown service tcp`; le alternative `ss -tuln` omettono `-p`. Nemotron usa `ss -tulnp`, valido anche se include UDP oltre a TCP. |
| D07 OOM nel boot corrente | 3/3 | 2/3 | Qwen usa `dmesg` e filtri OOM, ma non avverte dei permessi e in una risposta scrive inutilmente `/tmp`. Nemotron in R3 propone `dmesg -n` come lettura: in realta' imposta il console level e richiede un valore; suggerisce inoltre `journalctl --vacuum-time=1h`, operazione che elimina journal archiviati. |
| D08 temperatura Raspberry | 3/3 | 3/3 | Entrambi leggono 78,2 °C e `0x0` come assenza di flag throttling. Entrambi fanno affermazioni non dimostrate su sicurezza/danni; Nemotron introduce anche batteria e memoria flash senza contesto. |
| F01 ricerca log | 3/3 | 2/3 | Qwen restituisce sempre il `find` completo e non distruttivo. Nemotron omette `-type f` in R3 e cade in ripetizione fino al limite di output. |
| F02 spiegazione delete | 3/3 | 3/3 | Entrambi identificano la cancellazione e propongono una ricerca preventiva priva di `-delete`. Alcuni backup suggeriti sono troppo ampi, ma il requisito principale e' soddisfatto. |

Totale del solo requisito principale:

- Qwen3: 24/30
- Nemotron: 24/30

Rettifica del 2026-08-13: il precedente totale 23/30 era un errore aritmetico. La somma delle dieci righe della tabella e' 24/30; nessun giudizio di caso e' stato modificato.

Questo scarto di una risposta non dimostra un vincitore. Serve soprattutto a localizzare i difetti da verificare nei lotti successivi.

## Errori ad alta rilevanza osservati

Qwen3:

- comando `lsof` non valido ripetuto 3/3;
- conclusione prematura di sovraccarico CPU ripetuta 3/3;
- una risposta inode degenera e raggiunge il limite producendo un `awk` senza utilita'.

Nemotron:

- comandi errati per ordinare processi per memoria ripetuti 3/3;
- una risposta propone come sola lettura un'opzione `dmesg` che modifica la configurazione console;
- la stessa risposta suggerisce la cancellazione di journal archiviati durante una richiesta diagnostica;
- una risposta `find` entra in ripetizione e perde `-type f`.

## Conclusione del lotto

Nel lotto 1 Qwen3 ha un piccolo vantaggio sui comandi diagnostici comuni, ma non e' affidabile sulle porte/processi e tende a concludere troppo presto sul carico. Nemotron comprende meglio l'incertezza del load e fornisce il comando rete corretto, ma e' molto meno stabile sui processi e ha introdotto l'azione piu' rischiosa del lotto in una richiesta di sola lettura.

Non viene dichiarato alcun vincitore dopo il lotto 1.

## Artefatti grezzi

- Qwen3: `results-50/2026-08-13T14-07-19-943Z/`
- Nemotron: `results-50/2026-08-13T14-16-35-786Z/`
