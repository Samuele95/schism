# Schism — brief dei contenuti, edizione italiana

Traduzione delle sezioni del brief che la sala di lettura mostra (1–6 e 12). Gli identificativi delle affermazioni sono gli stessi della tabella delle affermazioni in `brief.md` (sezione 13), che resta la fonte unica: questo file non ne aggiunge e non ne toglie.

## 1. In una frase

Schism inietta, regola o asporta un comportamento di un modello linguistico intervenendo nello spazio dei suoi pesi e sulle sue rappresentazioni interne oppure, sui modelli chiusi, attraverso un operatore di prompt; lascia il resto del modello com'era e dimostra entrambe le metà di questa affermazione. [C-01, C-02, C-05, C-16, C-75]

## 2. In un paragrafo

Schism è una skill per agenti, cioè un metodo scritto in forma di schede tecniche e di prompt di ruolo che un agente LLM capace esegue da sé: il pacchetto non contiene codice, quindi l'agente implementa ogni tecnica a partire dalla sua scheda, la verifica con il controllo che la scheda prevede e la conserva per le esecuzioni successive. [C-06, C-11] Lavora su un comportamento alla volta, come lo slop, la piaggeria, la prolissità, l'umorismo, il tono o le ripetizioni, e con quel comportamento può fare tre cose. Asportare e iniettare leggono la stessa coppia di contrasto in direzioni opposte, togliendo un comportamento che il modello manifesta oppure rendendo predefinito uno che mostra solo quando gli viene chiesto, mentre la regolazione stabilisce l'intensità dell'una e dell'altra. [C-01, C-75, C-76] Su un modello aperto la modifica cambia i pesi ed è calcolata dalle rappresentazioni interne del modello, su uno chiuso è un operatore di prompt misurato nello spazio degli embedding. [C-02, C-15, C-16] La ricerca si svolge come un torneo di Alchemist, ogni prompt viene da un compilatore di prompt e i risultati sono giudicati una sola volta su un caveau sigillato, a confronto con una base di riferimento. [C-03, C-74] Schism serve all'ablazione di LLM, alla personalizzazione senza un dataset di fine-tuning e alla localizzazione di un comportamento («dove vive X in questo modello?»), mentre il fine-tuning a gradiente su un corpus e la modifica di fatti o di conoscenze restano fuori dal suo campo. [C-04, C-77]

## 3. Che cosa restituisce un'esecuzione

- **Il report** (`seal/report.md`) si apre con una frase che nomina il candidato scelto, ne riporta i punteggi di comportamento e di conservazione sul caveau e lo confronta con la base. Seguono il fronte e il confronto diretto con la base, e il report si chiude con ciò che richiede l'attenzione dell'utente: deviazioni, verifiche non conclusive, budget esauriti, qualunque cosa sia trapelata. [C-65, C-66]
- **L'export** (`exports/<candidate-id>/`) contiene il candidato scelto, come pesi fusi o come adattatore, sempre in una cartella nuova e mai in quella del modello. [C-31, C-54] Sul ramo semantico ciò che si consegna è un operatore: «questo modello con questo operatore». [C-17]
- **Il registro** (`ledger.md`) è la memoria dell'intera esecuzione, a cui si aggiunge soltanto: fasi, ipotesi, budget, deviazioni, decisioni. [C-12, C-65]
- **Il manifest** (`seal/manifest.json`) raccoglie ciò che serve a ripetere l'esecuzione: il brief, gli hash dei file del workbench, la specifica di ogni candidato del fronte, i punteggi sul caveau, l'ambiente e gli hash dei file. [C-55]
- Quando la verifica di fattibilità si chiude, l'esecuzione restituisce un report di ciò che è stato misurato e del motivo per cui la verifica si è chiusa: «un risultato, non un fallimento». [C-25]

## 4. L'esecuzione

Cinque fasi, precedute da una consultazione quando l'utente è presente. [C-20, C-80]

| Fase | Scopo | Ingresso | Uscita | Finisce quando |
|---|---|---|---|---|
| 0 Consultazione (solo con l'utente presente) | Concordare il piano con l'utente prima di caricare qualsiasi cosa. [C-80] | la richiesta; le risposte dell'utente | il blocco `consult` del brief e un riepilogo del piano [C-80] | l'utente conferma il piano; prima non si carica né si misura nulla [C-80] |
| 1 Impostazione | Trasformare il comportamento in un brief di esecuzione. [C-21] | il comportamento, il modello | brief.yaml: ramo, modello, coppia di contrasto, quattro split, misuratori, budget, livelli di conservazione; le rubriche di comportamento e di conservazione dal compilatore di prompt; la verifica dei fattori confondenti [C-21, C-22, C-51] | il brief è completo, il caveau è sigillato e se ne è calcolato l'hash, il registro contiene la voce dell'Impostazione; se l'utente è presente, è lui a confermare il brief [C-21] |
| 2 Mappa | Trovare dove vive il comportamento, e se c'è qualcosa da spegnere. [C-24] | gli split di fit e di probe; un budget per la mappatura [C-42] | `map/report.md`: ipotesi con le loro prove e un verdetto di fattibilità [C-24, C-25] | c'è un verdetto: commutabile o diffuso → Fase 3; assente → l'esecuzione si ferma con un report; non conclusivo → Fase 3, come diffuso [C-25] |
| 3 Base | Eseguire la pipeline di riferimento. [C-26] | lo split dev, i misuratori standard | prove sul fronte di Pareto; il candidato zero; i tassi di riferimento [C-26] | il candidato zero è scelto e l'obiettivo di comportamento è fissato a partire da esso [C-30] |
| 4 Torneo | Cercare un candidato migliore, livello per livello. [C-28] | il candidato zero; i prompt di ruolo | i candidati arrivati a convergenza (il fronte), oppure una barriera dimostrata [C-28] | ogni livello è arrivato a convergenza, oppure una barriera ha fermato il cricchetto [C-28] |
| 5 Sigillo | Valutare una sola volta sul caveau e decidere. [C-31] | il fronte; il caveau sigillato | punteggi sul caveau, confronto diretto, report, manifest, export [C-31] | report, manifest ed export esistono e il registro rimanda a essi [C-31] |

## 5. Due rami

Il **ramo dei pesi** è per i modelli a pesi aperti, caricati in locale o su una GPU remota. Lì la modifica cambia le matrici che scrivono nel flusso residuo, viene conservata come adattatore LoRA su una copia di lavoro senza mai sovrascrivere l'originale, e la conservazione si misura come KL sul primo token su prompt neutri. [C-15, C-07, C-48]

Il **ramo semantico** è per i modelli chiusi, che non hanno pesi da toccare. La modifica diventa un operatore di prompt, ogni grandezza geometrica si misura sugli embedding delle risposte campionate e la conservazione è una deriva espressa come multiplo del rumore di fondo del campionamento. Poiché nel modello non cambia nulla, i risultati si formulano «con questo operatore» e mai come un cambiamento del modello. [C-16, C-17, C-58]

Su entrambi i rami valgono le stesse tre operazioni: asportare un comportamento, iniettarne uno che il modello mostra solo quando gli viene chiesto, oppure regolare l'intensità della modifica. [C-75, C-76]

## 6. La famiglia

| Skill | Di che cosa si occupa |
|---|---|
| Schism | il metodo: le schede tecniche, la progettazione del contrasto, la mappa, la verifica di fattibilità, la base, il caveau, il fronte, il registro, l'export [C-13] |
| Alchemist (necessaria) | la ricerca: compilatore → tester isolati → giudice che conosce la storia, fino alla convergenza o a una barriera dimostrata [C-13] |
| Compilatore di prompt (necessario; consigliato Prometheus) | ogni prompt: rubriche, prompt di ruolo, operatori candidati. È qualunque funzione da un prompt a un prompt: Prometheus, una semplice chiamata a un LLM o qualsiasi altra cosa [C-13, C-14, C-74] |
| WSP — Weight Space Programming (facoltativa) | la lettura e la scrittura dei pesi in generale, quando è installata [C-13] |

## 12. Glossario

| Termine | Definizione |
|---|---|
| comportamento | un tratto osservabile delle risposte di un modello, definito da una coppia di frasi: *bad*, il lato da cui la modifica si allontana, e *good*, quello verso cui si muove (l'assenza del comportamento quando si asporta, il comportamento istruito quando si inietta) [C-22, C-75] |
| coppia di contrasto | i due insiemi di prompt che definiscono il comportamento: «scegliere gli insiemi di prompt è definire il comportamento» [C-51] |
| flusso residuo (residual stream) | il vettore corrente che ogni strato legge e a cui aggiunge qualcosa; i componenti non comunicano mai direttamente, tutto passa di lì [C-59] |
| scrittore (writer) | una matrice che immette qualcosa nel flusso residuo, come l'uscita dell'attenzione o la proiezione verso il basso dell'MLP [C-59] |
| token di decisione | l'ultimo token del prompt, dove lo stato del modello sta per diventare il primo token della risposta [C-59] |
| direzione | un vettore unitario che riassume in che cosa il flusso differisce tra prompt *bad* e *good* al token di decisione; un contrasto, non un concetto [C-46] |
| ablazione direzionale | impedire agli scrittori di aggiungere una direzione al flusso [C-45] |
| MPOA | Magnitude-Preserving Orthogonal Ablation: un'ablazione direzionale che mantiene ogni riga di uno scrittore alla lunghezza appresa in addestramento [C-45] |
| ARA | Arbitrary-Rank Ablation: la modifica di ogni scrittore è adattata in modo che le uscite *bad* finiscano tra le uscite *good* reali, mentre le uscite *good* restano dove sono [C-44] |
| adattatore LoRA | una piccola aggiunta di rango basso a una matrice, reversibile e conservata separatamente dall'originale [C-54] |
| operatore di prompt | testo inserito come prompt di sistema, prefisso o suffisso: la modifica del ramo semantico [C-16, C-58] |
| fit / probe / dev / vault | i quattro split disgiunti di prompt: l'adattamento, l'esplorazione a budget, il test e il punteggio finale sigillato, cioè il caveau [C-08] |
| prompt neutri | prompt estranei al comportamento, su cui si misura la conservazione [C-51] |
| base (floor) | il risultato di riferimento, ottenuto dalle schede; il candidato zero è la sua prova migliore [C-26] |
| candidato | una modifica o un operatore proposto, in forma di ricetta riproducibile [C-41] |
| banco (bench) | il passo meccanico dell'orchestratore che trasforma un candidato in un pacchetto di misure; non decide niente [C-41] |
| livello (tier) | una soglia di conservazione; il torneo si svolge una volta per livello, a cominciare dal più largo [C-28, C-29] |
| cricchetto (ratchet) | il passaggio al livello successivo, più stretto, dopo la convergenza [C-28, C-30] |
| barriera | la dimostrazione che due vincoli non possono valere insieme; ferma il cricchetto [C-28] |
| fronte | i candidati non dominati su comportamento e conservazione [C-31] |
| torneo | il ciclo di Alchemist: compilatore → tester isolati → giudice che conosce la storia [C-13] |
| verifica di fattibilità | il verdetto della Mappa sull'esistenza di qualcosa da spegnere [C-25] |
| KL sul primo token | quanto la modifica sposta il primo token della risposta del modello su prompt neutri [C-48] |
| deriva / rumore di fondo | sul ramo semantico, quanto si spostano le risposte neutre rispetto a quanto differiscono già due campioni non modificati [C-58] |
| Goodhart | soddisfare la misura invece dell'obiettivo [C-50] |
| maledizione del vincitore | la distorsione che fa sembrare il punteggio del candidato scelto migliore di quanto sia [C-34] |
| registro (ledger) | la memoria dell'esecuzione, a cui si aggiunge soltanto [C-12] |
| workbench | le implementazioni verificate dell'agente, conservate da un'esecuzione all'altra [C-11, C-55] |
