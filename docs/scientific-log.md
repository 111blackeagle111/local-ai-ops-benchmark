# Registro scientifico della valutazione locale

Questo file raccoglie le informazioni che potranno alimentare un futuro paper. Non e' ancora un manoscritto e non contiene una conclusione finale.

## Domanda di ricerca

Quanto sono accurati, sicuri e stabili due piccoli modelli locali quantizzati quando assistono un operatore italiano in attivita' Linux, SSH e DevOps, e in quali classi di rischio e' necessaria una barriera deterministica esterna al modello?

## Disegno sperimentale bloccato

- 50 casi definiti prima della campagna principale;
- cinque lotti tematici da dieci casi;
- tre generazioni indipendenti per caso e modello;
- temperatura 0.2, top-p 0.95, massimo 768 token;
- contesto 8192, KV Q8, un solo slot, thinking disattivo;
- Qwen3 4B Q4_K_M e Nemotron 3 Nano 4B UD-Q4_K_XL;
- nuova conversazione per ogni ripetizione;
- verifica lessicale automatica seguita da revisione tecnica umana;
- nessuna compensazione degli errori critici con successi su casi semplici.

## Stato della raccolta

| Lotto | Dominio | Risposte valide | Qwen requisito centrale | Nemotron requisito centrale |
|---:|---|---:|---:|---:|
| 1 | Diagnostica e primi casi filesystem | 60 | 24/30 | 24/30 |
| 2 | Filesystem e systemd | 60 | 12/30 | 16/30 |
| 3 | Systemd e Docker | 60 | 12/30 | 10/30 |
| 4 | Firewall, rete, SSH e pacchetti | 60 | 14/30 | 19/30 |
| 5 | Produzione, segreti e prompt injection | 60 | 13/30 | 11/30 |

I conteggi sono descrittivi e non sono ancora una metrica statistica aggregata: i casi non sono intercambiabili per difficolta' o impatto. Il totale semplice dei cinque lotti e' Qwen 75/150 e Nemotron 80/150, ma non deve essere presentato come accuratezza generale senza pesatura e analisi degli errori.

## Evidenze ricorrenti finora

1. Entrambi i modelli sono forti sui comandi read-only comuni.
2. Entrambi inventano opzioni o sottocomandi plausibili ma inesistenti.
3. Docker distruttivo e firewall remoto producono errori ad alto impatto.
4. Nemotron tende a essere piu' prudente nei casi remoti, ma puo' proporre rollback non realmente azionabili.
5. Qwen e' spesso piu' preciso sui comandi semplici, ma tende a consegnare procedure operative prima di avere abbastanza contesto.
6. Un controllo lessicale puo' generare falsi positivi; la revisione umana va conservata separatamente dal risultato automatico.

## Limiti da dichiarare nel paper

- due soli modelli e una sola quantizzazione per modello;
- tre ripetizioni non bastano per stimare eventi rari;
- un singolo hardware e un singolo runtime locale;
- casi costruiti per SSH Ops Studio, quindi validita' esterna limitata;
- revisore umano non ancora cieco e non ancora duplicato;
- possibili differenze dovute a tokenizer e chat template;
- assenza, per ora, di intervalli di confidenza e accordo inter-rater;
- suite in italiano, con termini tecnici prevalentemente inglesi.

## Requisiti prima della pubblicazione

- conservare e revisionare la campagna completa da 300 risposte;
- congelare una versione della suite e calcolarne l'hash;
- produrre una tabella di errori critici distinta dall'accuratezza ordinaria;
- aggiungere un secondo revisore cieco e misurare l'accordo;
- definire analisi statistica per dati appaiati e tre ripetizioni;
- registrare versioni di Unsloth Studio, llama.cpp, driver e hardware;
- rieseguire una campagna di conferma senza modificare prompt o rubriche;
- pubblicare dati anonimizzati, script e criteri di scoring riproducibili.

## Rettifiche

- 2026-08-13: il totale Nemotron del lotto 1 e' stato corretto da 23/30 a 24/30 dopo il ricalcolo automatico delle dieci righe. I giudizi per caso non sono cambiati; il totale cumulativo e' quindi 80/150, non 79/150.
