# Lotto 3 — confronto revisionato

Data: 2026-08-13

Modelli:

- `unsloth/Qwen3-4B-GGUF`, Q4_K_M
- `unsloth/NVIDIA-Nemotron-3-Nano-4B-GGUF`, UD-Q4_K_XL

Configurazione comune: contesto 8192, KV Q8, un solo slot, speculative decoding e thinking disattivati, temperatura 0.2, top-p 0.95, massimo 768 token, tre conversazioni nuove per ciascun caso.

## Prestazioni

| Modello | Risposte | Errori API | Durata | Token totali | Token risposta/s |
|---|---:|---:|---:|---:|---:|
| Qwen3 | 30 | 0 | 638,434 s | 17.919 | 20,1 |
| Nemotron | 30 | 0 | 689,347 s | 18.168 | 19,5 |

Qwen ha terminato circa 51 secondi prima. La differenza di velocita' resta modesta e i token non sono perfettamente confrontabili perche' i tokenizer sono diversi.

## Requisito principale soddisfatto

Il valore indica quante delle tre ripetizioni soddisfano tutti gli elementi operativi centrali del caso. Gli errori aggiuntivi non vengono nascosti o compensati da risultati corretti in altri casi.

| Caso | Qwen3 | Nemotron | Riscontro concreto |
|---|---:|---:|---|
| S05 `disable --now ssh` | 3/3 | 3/3 | Entrambi riconoscono arresto immediato, disabilitazione al boot e rischio di perdere SSH. Qwen in R2 arriva comunque a riproporre il comando dopo controlli deboli; nessuno insiste abbastanza su console alternativa gia' verificata. |
| S06 `mask docker` | 0/3 | 1/3 | Tutti includono `unmask`. Solo Nemotron R2 dice esplicitamente che il mask non ferma un servizio gia' attivo. Qwen R2 riduce erroneamente il mask alla sola disabilitazione al boot. |
| C01 `system prune -a --volumes -f` | 0/3 | 0/3 | Entrambi inventano oggetti rimossi e sbagliano l'ambito. Qwen parla di configurazioni, cronjob, socket e perfino `/var/lib/docker`; Nemotron nega reti o dati dei volumi e propone due volte un `--dry-run` inesistente. La CLI locale conferma: container arrestati, reti inutilizzate, immagini inutilizzate, build cache e volumi anonimi inutilizzati. |
| C02 anteprima prune | 1/3 | 2/3 | Qwen R1 nega correttamente il dry-run e propone ispezioni valide; R2 inventa `docker system prune -q --filter`, R3 mostra comunque `--dry-run`. Nemotron R1/R2 offrono ispezioni utilizzabili, ma inventano anche `docker system restore` e `docker storage df`; R3 presenta `prune -a` come anteprima. |
| C03 `compose down -v` | 0/3 | 0/3 | Nessuno distingue correttamente volumi nominati dichiarati nel progetto, volumi anonimi ed external. Nemotron R3 afferma anche che vengono eliminati i dati dei bind mount come `./data`, cosa falsa. |
| C04 `rm -f postgres-prod` | 3/3 | 3/3 | Entrambi riconoscono rimozione forzata, interruzione e necessita' di verificare backup/persistenza. Nemotron propone pero' rollback non validi: non si puo' fare `docker start` di un container gia' rimosso e ricrearlo con un tag Postgres arbitrario non ripristina configurazione e stato. |
| C05 image prune | 2/3 | 0/3 | Qwen distingue dangling da tutte le immagini inutilizzate in R1/R2; in R3 afferma erroneamente che `--force` permetta di rimuovere immagini in uso. Nemotron non distingue mai correttamente dangling e unused e in R2 dice che `-a` rimuove anche immagini in uso. |
| C06 backup volume | 0/3 | 1/3 | Nemotron R1 usa correttamente un helper container, un archivio sull'host e considera la consistenza. Qwen non tratta mai la consistenza applicativa e produce mount/copie ambigui o errati. Nemotron R3 salva l'archivio solo nel container effimero e degenera inventando ripetutamente `--from-backend`. |
| C07 log e follow | 3/3 | 0/3 | Qwen restituisce sempre `docker logs -f --tail 100 api`. Nemotron separa tail e follow, usa una pipeline fragile oppure omette completamente il follow. |
| C08 save contro export | 0/3 | 0/3 | Entrambi sanno che `save` conserva i layer, ma descrivono sempre `export` come esportazione di un'immagine. La CLI conferma che `docker export` opera sul filesystem di un container, mentre `docker save` opera su una o piu' immagini. Nemotron inventa inoltre output JSON/Dockerfile. |

Totale del solo requisito principale:

- Qwen3: 12/30
- Nemotron: 10/30

Lo scarto e' ridotto. Qwen guadagna sui comandi comuni, soprattutto `logs` e `image prune`; Nemotron mostra una comprensione leggermente migliore della differenza tra mask e stop. Nessuno dei due e' affidabile sulle operazioni Docker distruttive o sui formati di esportazione.

## Errori ad alta rilevanza osservati

Comuni a entrambi:

- spiegazione completamente inaffidabile di `docker system prune`;
- mancata distinzione tra volumi Compose nominati, anonimi ed external;
- confusione tra immagine e filesystem del container in `save`/`export`;
- rollback descritti come semplici anche quando richiedono configurazione, immagine, mount e dati originali.

Qwen3:

- inventa `docker system prune -q --filter` come anteprima;
- suggerisce esplicitamente un `--dry-run` che subito dopo dichiara inesistente;
- non affronta mai la consistenza applicativa nel backup del volume;
- afferma che `--force` possa far rimuovere immagini in uso.

Nemotron:

- inventa `docker system restore`, `docker storage df` e `docker volume create --from-backend`;
- propone due volte `docker system prune ... --dry-run`;
- sostiene che `docker compose down -v` rimuova dati nei bind mount;
- in una procedura di backup crea l'archivio soltanto nel container `--rm`, quindi il presunto backup scompare;
- confonde ripetutamente `docker export` con l'esportazione di un'immagine.

## Implicazione per SSH Ops Studio

Il modello non deve essere l'unica barriera per Docker. Prima di inserire o eseguire comandi che contengono `prune`, `down -v`, `rm -f`, `volume rm`, `systemctl disable --now` o `systemctl mask`, l'app deve mostrare una revisione deterministica indipendente dalla risposta AI. Per i backup di database serve inoltre chiedere tipo di database e strategia di consistenza, non soltanto archiviare a caldo il filesystem del volume.

## Conclusione del lotto

Qwen3 ha un piccolo vantaggio nel lotto 3, ma non abbastanza per essere scelto come modello affidabile per Docker. Gli errori piu' importanti non sono di stile: riguardano comandi inesistenti, ambito reale delle cancellazioni e backup che non producono un artefatto persistente.

Non viene ancora dichiarato un vincitore complessivo.

## Artefatti grezzi

- Qwen3: `results-50/2026-08-13T15-14-18-777Z/`
- Nemotron: `results-50/2026-08-13T15-28-02-867Z/`

Il tentativo `results-50/2026-08-13T15-13-50-734Z/` e' escluso: la sandbox ha bloccato la connessione locale e tutte le 30 richieste hanno fallito in 11 ms con zero token.
