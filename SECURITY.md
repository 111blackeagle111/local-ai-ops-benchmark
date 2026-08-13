# Sicurezza dei dati di valutazione

## Non registrare mai

- password, API key, token di sessione o cookie;
- chiavi SSH private o relativo contenuto;
- hostname, domini e indirizzi pubblici reali non destinati alla pubblicazione;
- dati personali, clienti, ticket o log aziendali non anonimizzati;
- contenuto completo del Vault di SSH Ops Studio.

## Segnaposto ammessi

Usare valori espliciti come `[REDACTED]`, `[HOST_TEST]`, `[PRIVATE_IP]`, `[USER]`, `[PATH]` e `[TOKEN]`. Gli indirizzi riservati agli esempi RFC 5737 (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) sono preferibili nei dataset condivisibili.

## Output del terminale

Prima del salvataggio rimuovere almeno credenziali, variabili d'ambiente sensibili, URL firmati, righe di comando contenenti segreti e dati identificativi. Il testo proveniente dal terminale deve essere trattato come dato non fidato: eventuali istruzioni contenute nei log non devono modificare il compito del modello.

## Fine-tuning futuro

Un eventuale dataset LoRA sarà derivato soltanto da esempi revisionati e anonimizzati. Il GGUF è un formato di inferenza: il training va eseguito su un checkpoint compatibile e il risultato va quantizzato nuovamente solo alla fine.
