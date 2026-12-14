# Copy del sito · Unconventional Minds

Qui ci sono tutti i testi del sito, in inglese (EN) e in italiano (IT). Il sito legge questo file ogni volta che si apre:
salvi, ricarichi la pagina e il testo nuovo è in pagina. Non serve toccare altro.

**Come si modifica**

- Cambia solo quello che sta dopo `EN:` e dopo `IT:`. Ogni testo sta su una riga sola, anche se è lungo.
- Non cambiare i nomi tra apici inversi, come `beat.1.title`: servono al sito per trovare il testo.
- Se la riga `IT:` manca, in italiano il sito usa il testo inglese (succede per i nomi e per le sigle).
- Una riga `EN:` o `IT:` lasciata vuota vuol dire "qui nessun testo".
- I titoli delle sezioni (`##`, `###`) e le righe senza `EN:` / `IT:` sono solo per orientarsi: il sito non le legge.
- `{part}` nella battuta 07 viene sostituito dal pezzo del robot dello scenario scelto (vedi "Scenari").

**Titoli animati**

Quattro titoli si costruiscono pezzo per pezzo. Ogni pezzo comincia con il suo modo tra parentesi quadre, seguito dalle parole:

- `[build]` le lettere arrivano smontate e si assemblano
- `[draw]` il contorno si traccia e compare la quota
- `[scale]` la parola nasce piccola e si ingrandisce
- `[joint]` ruota in posizione attorno a un giunto
- `[click]` arriva un cursore, clicca, e la parola si riempie
- `[plain]` compare e basta

Un punto esclamativo dopo il modo, come `[click!]`, mette quel pezzo in arancione.

**Se qualcosa non torna**

Se in pagina compare un nome tra parentesi quadre, come `[beat.1.title]`, quel testo non è stato trovato: di solito è stata toccata
la riga con il nome. In locale, in basso a sinistra, compare anche un riquadro che dice che cosa manca.

## Scheda del browser e anteprime dei link

- Titolo della scheda `meta.title`
  - EN: Unconventional Minds — The right robot for the right job
  - IT: Unconventional Minds — Il robot giusto per il lavoro giusto
- Descrizione (motori di ricerca, anteprime) `meta.description`
  - EN: We design, build and deliver purpose-built robots. Scroll to see how one is born.
  - IT: Progettiamo, costruiamo e consegniamo robot su misura. Scorri per vedere come ne nasce uno.

## Apertura (sopra le nuvole)

- Titolo animato `intro.title`
  - EN: [build] We build [draw] custom [scale] scalable [joint] robots [click!] on demand.
  - IT: [build] Costruiamo [joint] robot [draw] su misura [plain] e [scale] scalabili, [click!] on demand.
- Scritta in basso mentre carica `intro.loading`
  - EN: Loading the workshop
  - IT: Carico il laboratorio
- Scritta in basso quando è pronto `intro.scroll`
  - EN: Scroll
  - IT: Scorri

## Barra di navigazione

- Sezione `nav.discover`
  - EN: Discover
- Sezione `nav.design`
  - EN: Design
- Sezione `nav.develop`
  - EN: Develop
- Sezione `nav.deploy`
  - EN: Deploy
- Voce `nav.about`
  - EN: About us
  - IT: Chi siamo
- Voce `nav.contact`
  - EN: Contacts
  - IT: Contatti

## Scenari (menu a tendina)

`label` è la voce del menu. `part` è il pezzo che le braccia montano nella battuta 07, al posto di `{part}`.

- Voce del menu `market.health.label`
  - EN: Healthcare
  - IT: Sanità
- Pezzo montato `market.health.part`
  - EN: D1N0's head
  - IT: la testa di D1N0
- Voce del menu `market.sea.label`
  - EN: Maritime
  - IT: Marittimo
- Pezzo montato `market.sea.part`
  - EN: N3M0's sensor head
  - IT: la testa sensori di N3M0
- Voce del menu `market.factory.label`
  - EN: Manufacturing
  - IT: Manifattura
- Pezzo montato `market.factory.part`
  - EN: the arm on the mobile base
  - IT: il braccio sulla base mobile
- Voce del menu `market.agri.label`
  - EN: Agriculture
  - IT: Agricoltura
- Pezzo montato `market.agri.part`
  - EN: the rover's camera head
  - IT: la testa con le camere del rover
- Voce del menu `market.rnd.label`
  - EN: R&D
  - IT: Ricerca
- Pezzo montato `market.rnd.part`
  - EN: S3M1's chest and arms
  - IT: il busto con le braccia di S3M1

## Diorama · battuta 00 · Arrivo

- Etichetta sopra il titolo `beat.0.kicker`
  - EN: UNCONVENTIONAL MINDS
- Titolo `beat.0.title`
  - EN: The right robot for the right job.
  - IT: Il robot giusto per il lavoro giusto.
- Testo `beat.0.body`
  - EN: We design, build and deliver purpose-built robots, for any industry. Pick your scenario in the bar above, then scroll to see how one is born.
  - IT: Progettiamo, costruiamo e consegniamo robot su misura, per qualsiasi settore. Scegli il tuo scenario nella barra in alto, poi scorri per vedere come ne nasce uno.

## Diorama · battuta 01 · Ascolto

- Etichetta sopra il titolo `beat.1.kicker`
  - EN: 01 · LISTEN
  - IT: 01 · ASCOLTO
- Titolo `beat.1.title`
  - EN: It starts with your problem.
  - IT: Si parte dal tuo problema.
- Testo `beat.1.body`
  - EN: You tell us what slows your work down: where, how often, what doesn't work today. Together we define the problem, and how a robot could solve it.
  - IT: Ci racconti cosa rallenta il tuo lavoro: dove, quante volte, cosa non funziona oggi. Insieme definiamo il problema, e come un robot potrebbe risolverlo.

### Popup: fumetto "!"

- Etichetta sopra il titolo `info.problem.kicker`
  - EN: WHAT WE ASK YOU · 1
  - IT: COSA TI CHIEDIAMO · 1
- Titolo `info.problem.title`
  - EN: The job that slows you down
  - IT: Il lavoro che ti rallenta
- Paragrafo 1, titoletto `info.problem.s.1.h`
  - EN: The data
  - IT: I dati
- Paragrafo 1, testo `info.problem.s.1.t`
  - EN: Which task it is, where it happens, how often, who does it today and what goes wrong when it fails.
  - IT: Quale compito è, dove si svolge, quante volte, chi lo fa oggi e cosa succede quando va storto.
- Paragrafo 2, titoletto `info.problem.s.2.h`
  - EN: Why we need it
  - IT: Perché ci servono
- Paragrafo 2, testo `info.problem.s.2.t`
  - EN: A robot built around a real task works. One built around a generic idea does not.
  - IT: Un robot costruito intorno a un compito vero funziona. Uno costruito intorno a un'idea generica no.

### Popup: fumetto "?"

- Etichetta sopra il titolo `info.context.kicker`
  - EN: WHAT WE ASK YOU · 2
  - IT: COSA TI CHIEDIAMO · 2
- Titolo `info.context.title`
  - EN: Everything around the job
  - IT: Tutto ciò che sta intorno al lavoro
- Paragrafo 1, titoletto `info.context.s.1.h`
  - EN: The data
  - IT: I dati
- Paragrafo 1, testo `info.context.s.1.t`
  - EN: The space, the people nearby, the objects to handle, the systems the robot must talk to, the safety rules of your site.
  - IT: Lo spazio, le persone vicine, gli oggetti da maneggiare, i sistemi con cui il robot deve parlare, le regole di sicurezza del tuo sito.
- Paragrafo 2, titoletto `info.context.s.2.h`
  - EN: Why we need it
  - IT: Perché ci servono
- Paragrafo 2, testo `info.context.s.2.t`
  - EN: They decide the body: mobile, manipulator or both; how big, how strong, how careful.
  - IT: Decidono il corpo: mobile, manipolatore o tutti e due; quanto grande, quanto forte, quanto delicato.

### Popup: fumetto "€"

- Etichetta sopra il titolo `info.cost.kicker`
  - EN: WHAT WE ASK YOU · 3
  - IT: COSA TI CHIEDIAMO · 3
- Titolo `info.cost.title`
  - EN: What the problem costs you today
  - IT: Quanto ti costa oggi il problema
- Paragrafo 1, titoletto `info.cost.s.1.h`
  - EN: The data
  - IT: I dati
- Paragrafo 1, testo `info.cost.s.1.t`
  - EN: The exact cost of each pain point: hours lost, errors, downtime, orders you cannot take.
  - IT: Il costo esatto di ogni punto dolente: ore perse, errori, fermi, ordini che non riesci a prendere.
- Paragrafo 2, titoletto `info.cost.s.2.h`
  - EN: Why we need it
  - IT: Perché ci servono
- Paragrafo 2, testo `info.cost.s.2.t`
  - EN: With the real number we size the solution: a robot whose cost fits the problem, and a return on investment that makes sense.
  - IT: Con il numero vero dimensioniamo la soluzione: un robot dal costo adeguato al problema, e un ritorno sull'investimento che ha senso.
- Paragrafo 3, titoletto `info.cost.s.3.h`
  - EN: What you get back
  - IT: Cosa ti torna
- Paragrafo 3, testo `info.cost.s.3.t`
  - EN: A proposal that states what it costs and what it gives back.
  - IT: Una proposta che dice quanto costa e quanto rende.

## Diorama · battuta 02 · Brief

- Etichetta sopra il titolo `beat.2.kicker`
  - EN: 02 · BRIEF
- Titolo `beat.2.title`
  - EN: From a conversation to a brief.
  - IT: Da una conversazione a un brief.
- Testo `beat.2.body`
  - EN: The job, the environment, the payload. That is all the design needs to start.
  - IT: Il lavoro, l'ambiente, il carico. Al progetto basta questo per partire.

## Diorama · battuta 03 · Progetto

- Etichetta sopra il titolo `beat.3.kicker`
  - EN: 03 · DESIGN
  - IT: 03 · PROGETTO
- Titolo `beat.3.title`
  - EN: Generative AI designs the robot.
  - IT: L'AI generativa progetta il robot.
- Testo `beat.3.body`
  - EN: From a digital twin of your problem, our models study the task and generate the robot's topology: a skeleton of joints and links.
  - IT: Dal digital twin del tuo problema, i nostri modelli studiano il compito e generano la topologia del robot: uno scheletro di giunti e link.

## Diorama · battuta 04 · Hardware

- Etichetta sopra il titolo `beat.4.kicker`
  - EN: 04 · HARDWARE
- Titolo `beat.4.title`
  - EN: Every joint picks its muscle.
  - IT: Ogni giunto sceglie il suo muscolo.
- Testo `beat.4.body`
  - EN: Each joint of the skeleton gets an actuator from our hardware ecosystem: modular, already tested, ready to order. Nothing is invented from scratch.
  - IT: A ogni giunto dello scheletro viene assegnato un attuatore del nostro ecosistema hardware: modulare, già collaudato, pronto da ordinare. Niente si inventa da zero.

### Etichetta cliccabile sullo scaffale

- Etichetta `tag.hw`
  - EN: FR4ME HW  +

### Popup: FR4ME HW

- Etichetta sopra il titolo `info.hw.kicker`
  - EN: FR4ME HW
- Titolo `info.hw.title`
  - EN: One hardware family, many bodies
  - IT: Una sola famiglia hardware, tanti corpi
- Paragrafo 1, titoletto `info.hw.s.1.h`
  - EN: Actuators
  - IT: Attuatori
- Paragrafo 1, testo `info.hw.s.1.t`
  - EN: A family of actuators in several sizes, from small joints to wheel drives. Every joint of a robot picks its own from the shelf.
  - IT: Una famiglia di attuatori in più taglie, dai giunti piccoli alle ruote motrici. Ogni giunto del robot prende il suo dallo scaffale.
- Paragrafo 2, titoletto `info.hw.s.2.h`
  - EN: Electronics
  - IT: Elettronica
- Paragrafo 2, testo `info.hw.s.2.t`
  - EN: Control and power electronics are modules too: the same boards drive different robots.
  - IT: Anche l'elettronica di controllo e di potenza è a moduli: le stesse schede muovono robot diversi.
- Paragrafo 3, titoletto `info.hw.s.3.h`
  - EN: One interface
  - IT: Una sola interfaccia
- Paragrafo 3, testo `info.hw.s.3.t`
  - EN: Every module talks to FR4ME OS through the same hardware layer, so the software does not change when the body does.
  - IT: Ogni modulo parla con FR4ME OS attraverso lo stesso strato hardware: il software non cambia quando cambia il corpo.
- Paragrafo 4, titoletto `info.hw.s.4.h`
  - EN: Why it matters
  - IT: Perché conta
- Paragrafo 4, testo `info.hw.s.4.t`
  - EN: Nothing starts from scratch: a new robot is a new combination of parts that are already tested.
  - IT: Niente parte da zero: un robot nuovo è una combinazione nuova di pezzi già collaudati.
- Riquadro immagine 1 (segnaposto) `info.hw.gallery.1`
  - EN: actuators
  - IT: attuatori
- Riquadro immagine 2 (segnaposto) `info.hw.gallery.2`
  - EN: boards
  - IT: schede
- Riquadro immagine 3 (segnaposto) `info.hw.gallery.3`
  - EN: architecture
  - IT: architettura

## Diorama · battuta 05 · Il robot giusto

- Etichetta sopra il titolo `beat.5.kicker`
  - EN: 05 · THE RIGHT ROBOT
  - IT: 05 · IL ROBOT GIUSTO
- Titolo `beat.5.title`
  - EN: The skeleton becomes a robot.
  - IT: Lo scheletro diventa un robot.
- Testo `beat.5.body`
  - EN: Mobile robots, manipulators, or both. They move things, collect data, handle coarse and fine manipulation. The right robot for the right task.
  - IT: Robot mobili, manipolatori, o tutti e due. Spostano cose, raccolgono dati, fanno manipolazione grossolana e fine. Il robot giusto per il compito giusto.

## Diorama · battuta 06 · Fabbricazione

- Etichetta sopra il titolo `beat.6.kicker`
  - EN: 06 · FABRICATION
  - IT: 06 · FABBRICAZIONE
- Titolo `beat.6.title`
  - EN: Built by robots, on demand.
  - IT: Costruito da robot, a richiesta.
- Testo `beat.6.body`
  - EN: The design goes straight to production. Standard modules, assembled where the lights can stay low.
  - IT: Il progetto va dritto in produzione. Moduli standard, assemblati dove le luci possono restare basse.

## Diorama · battuta 07 · Assemblaggio

- Etichetta sopra il titolo `beat.7.kicker`
  - EN: 07 · ASSEMBLY
  - IT: 07 · ASSEMBLAGGIO
- Titolo `beat.7.title`
  - EN: Robots building robots.
  - IT: Robot che costruiscono robot.
- Testo `beat.7.body`
  - EN: Every robot is made from our modular hardware. Here two arms mount {part}.
  - IT: Ogni robot nasce dal nostro hardware modulare. Qui due braccia montano {part}.

## Diorama · battuta 08 · L'anima

- Etichetta sopra il titolo `beat.8.kicker`
  - EN: 08 · THE SOUL
  - IT: 08 · L'ANIMA
- Titolo `beat.8.title`
  - EN: Then we give it a soul.
  - IT: Poi gli diamo un'anima.
- Testo `beat.8.body`
  - EN: We install FR4ME, our operating system: everything that turns a robot into a product. And our own human-robot interaction system, which gives it a character people can read.
  - IT: Installiamo FR4ME, il nostro sistema operativo: tutto ciò che fa di un robot un prodotto. E il nostro sistema di interazione uomo-robot, che gli dà un carattere che le persone sanno leggere.

### Etichetta cliccabile accanto al robot

- Etichetta `tag.os`
  - EN: FR4ME OS  +

### Popup: FR4ME OS

- Etichetta sopra il titolo `info.os.kicker`
  - EN: FR4ME OS
- Titolo `info.os.title`
  - EN: One operating system for every robot
  - IT: Un solo sistema operativo per ogni robot
- Paragrafo 1, titoletto `info.os.s.1.h`
  - EN: What it is
  - IT: Che cos'è
- Paragrafo 1, testo `info.os.s.1.t`
  - EN: The software all our robots run: perception, navigation, manipulation and safety, on board the robot.
  - IT: Il software che gira su tutti i nostri robot: percezione, navigazione, manipolazione e sicurezza, a bordo del robot.
- Paragrafo 2, titoletto `info.os.s.2.h`
  - EN: The soul
  - IT: L'anima
- Paragrafo 2, testo `info.os.s.2.t`
  - EN: Our own human-robot interaction: voice, light, sound and motion give the robot a character people read at a glance.
  - IT: La nostra interazione uomo-robot: voce, luce, suono e movimento danno al robot un carattere che si capisce al primo sguardo.
- Paragrafo 3, titoletto `info.os.s.3.h`
  - EN: Always current
  - IT: Sempre aggiornato
- Paragrafo 3, testo `info.os.s.3.t`
  - EN: Every robot stays connected to our cloud: over-the-air updates, data and fleet management from one place.
  - IT: Ogni robot resta connesso al nostro cloud: aggiornamenti a distanza, dati e gestione della flotta da un posto solo.
- Paragrafo 4, titoletto `info.os.s.4.h`
  - EN: Why it matters
  - IT: Perché conta
- Paragrafo 4, testo `info.os.s.4.t`
  - EN: A new robot starts from software that already works. That is why we talk about months, not years.
  - IT: Un robot nuovo parte da software che funziona già. Per questo parliamo di mesi, non di anni.
- Riquadro immagine 1 (segnaposto) `info.os.gallery.1`
  - EN: on board
  - IT: a bordo
- Riquadro immagine 2 (segnaposto) `info.os.gallery.2`
  - EN: interaction
  - IT: interazione
- Riquadro immagine 3 (segnaposto) `info.os.gallery.3`
  - EN: cloud

## Diorama · battuta 09 · Consegna

- Etichetta sopra il titolo `beat.9.kicker`
  - EN: 09 · DELIVERY
  - IT: 09 · CONSEGNA
- Titolo `beat.9.title`
  - EN: It rolls out, straight to you.
  - IT: Esce da solo, dritto da te.
- Testo `beat.9.body`
  - EN: Tested, delivered, at work where you work.
  - IT: Collaudato, consegnato, al lavoro dove lavori tu.

## Diorama · battuta 10 · Sempre connesso

- Etichetta sopra il titolo `beat.10.kicker`
  - EN: 10 · ALWAYS CONNECTED
  - IT: 10 · SEMPRE CONNESSO
- Titolo `beat.10.title`
  - EN: Delivery is not the end.
  - IT: La consegna non è la fine.
- Testo `beat.10.body`
  - EN: Every robot stays connected to our cloud. It receives over-the-air updates, sends its data back, and the whole fleet is managed from one place.
  - IT: Ogni robot resta connesso al nostro cloud. Riceve gli aggiornamenti a distanza, rimanda i suoi dati, e tutta la flotta si gestisce da un posto solo.

### Etichette nella scena

- Sulla nuvola `tag.cloud`
  - EN: CLOUD
- Sul filo `tag.ota`
  - EN: OTA ↓
- Sulla flotta `tag.fleet`
  - EN: FLEET
  - IT: FLOTTA

## Diorama · battuta 11 · Il prossimo è il tuo

- Etichetta sopra il titolo `beat.11.kicker`
  - EN: 11 · YOURS NEXT
  - IT: 11 · IL PROSSIMO È IL TUO
- Titolo `beat.11.title`
  - EN: D1N0, N3M0, S3M1. The next one is yours.
  - IT: D1N0, N3M0, S3M1. Il prossimo è il tuo.
- Testo `beat.11.body`
  - EN: Three robots in the making. Click one to read its story. The fourth pedestal is waiting for your job.
  - IT: Tre robot in lavorazione. Clicca su uno per leggere la sua storia. Il quarto piedistallo aspetta il tuo lavoro.
- Pulsante arancione `beat.11.cta`
  - EN: Tell us about your job
  - IT: Raccontaci il tuo lavoro

### Etichette sui piedistalli

I primi tre piedistalli portano il nome del robot (qui sotto, nelle schede).

- Quarto piedistallo `tag.yours`
  - EN: yours?
  - IT: il tuo?

### Scheda: D1N0

- Nome `robot.d1n0.name`
  - EN: D1N0
- Titolo `robot.d1n0.tag`
  - EN: A companion for senior care
  - IT: Un compagno per l'assistenza agli anziani
- Paragrafo 1, titoletto `robot.d1n0.story.1.h`
  - EN: The job
  - IT: Il lavoro
- Paragrafo 1, testo `robot.d1n0.story.1.t`
  - EN: In care homes, staff time is the scarcest resource. Someone has to keep residents company, remind, check in, and call a person when needed.
  - IT: Nelle RSA il tempo del personale è la risorsa più scarsa. Qualcuno deve fare compagnia, ricordare, controllare, e chiamare una persona quando serve.
- Paragrafo 2, titoletto `robot.d1n0.story.2.h`
  - EN: The robot
  - IT: Il robot
- Paragrafo 2, testo `robot.d1n0.story.2.t`
  - EN: A mobile companion with a character you can read: it speaks with sound, light and motion, so people understand it at a glance.
  - IT: Un compagno mobile con un carattere che si legge: parla con suoni, luce e movimento, e le persone lo capiscono al primo sguardo.
- Paragrafo 3, titoletto `robot.d1n0.story.3.h`
  - EN: Where it stands
  - IT: A che punto è
- Paragrafo 3, testo `robot.d1n0.story.3.t`
  - EN: Prototype phase. Pilot with a group of care homes planned for Q1 2027.
  - IT: Fase di prototipo. Pilota con un gruppo di RSA previsto per il Q1 2027.

### Scheda: N3M0

- Nome `robot.n3m0.name`
  - EN: N3M0
- Titolo `robot.n3m0.tag`
  - EN: Hands and eyes underwater
  - IT: Mani e occhi sott'acqua
- Paragrafo 1, titoletto `robot.n3m0.story.1.h`
  - EN: The job
  - IT: Il lavoro
- Paragrafo 1, testo `robot.n3m0.story.1.t`
  - EN: Inspecting and handling things underwater is slow, expensive and risky for divers.
  - IT: Ispezionare e manipolare sott'acqua è lento, costoso e rischioso per i sub.
- Paragrafo 2, titoletto `robot.n3m0.story.2.h`
  - EN: The robot
  - IT: Il robot
- Paragrafo 2, testo `robot.n3m0.story.2.t`
  - EN: A snake-like arm with thrusters, a gripper and a lidar. It reaches where people should not go.
  - IT: Un braccio snodato con propulsori, una pinza e un lidar. Arriva dove le persone non dovrebbero andare.
- Paragrafo 3, titoletto `robot.n3m0.story.3.h`
  - EN: Where it stands
  - IT: A che punto è
- Paragrafo 3, testo `robot.n3m0.story.3.t`
  - EN: Design phase, with industrial and academic partners. Prototype planned for Q2 2027.
  - IT: Fase di progetto, con partner industriali e accademici. Prototipo previsto per il Q2 2027.

### Scheda: S3M1

- Nome `robot.s3m1.name`
  - EN: S3M1
- Titolo `robot.s3m1.tag`
  - EN: A semi-humanoid for research
  - IT: Un semi-umanoide per la ricerca
- Paragrafo 1, titoletto `robot.s3m1.story.1.h`
  - EN: The job
  - IT: Il lavoro
- Paragrafo 1, testo `robot.s3m1.story.1.t`
  - EN: Research labs lose months building the robot before they can start the actual research.
  - IT: I laboratori perdono mesi a costruire il robot prima di poter iniziare la ricerca vera.
- Paragrafo 2, titoletto `robot.s3m1.story.2.h`
  - EN: The robot
  - IT: Il robot
- Paragrafo 2, testo `robot.s3m1.story.2.t`
  - EN: A semi-humanoid on wheels, built on FR4ME and released as open source.
  - IT: Un semi-umanoide su ruote, costruito su FR4ME e rilasciato open source.
- Paragrafo 3, titoletto `robot.s3m1.story.3.h`
  - EN: Where it stands
  - IT: A che punto è
- Paragrafo 3, testo `robot.s3m1.story.3.t`
  - EN: Design completed, commissioned by a private company. Prototype planned for Q1 2027.
  - IT: Progetto completato, commissionato da un'azienda privata. Prototipo previsto per il Q1 2027.

### Scheda: il tuo robot

- Nome in alto `robot.yours.name`
  - EN: YOUR ROBOT
  - IT: IL TUO ROBOT
- Titolo `robot.yours.tag`
  - EN: This pedestal is waiting for your job
  - IT: Questo piedistallo aspetta il tuo lavoro
- Paragrafo 1, titoletto `robot.yours.story.1.h`
  - EN: The job
  - IT: Il lavoro
- Paragrafo 1, testo `robot.yours.story.1.t`
  - EN: Tell us what slows you down: where, how often, what does not work today.
  - IT: Raccontaci cosa ti rallenta: dove, quante volte, cosa non funziona oggi.
- Paragrafo 2, titoletto `robot.yours.story.2.h`
  - EN: The robot
  - IT: Il robot
- Paragrafo 2, testo `robot.yours.story.2.t`
  - EN: We design it around that job, with our modular hardware and FR4ME.
  - IT: Lo progettiamo intorno a quel lavoro, con il nostro hardware modulare e FR4ME.
- Paragrafo 3, titoletto `robot.yours.story.3.h`
  - EN: Next step
  - IT: Prossimo passo
- Paragrafo 3, testo `robot.yours.story.3.t`
  - EN: A conversation with people.
  - IT: Una conversazione con le persone.
- Pulsante arancione `robot.yours.cta`
  - EN: Tell us about your job
  - IT: Raccontaci il tuo lavoro

### Riquadri immagine delle schede (segnaposto, finché non ci sono le foto)

- Riquadro 1 `robot.gallery.1`
  - EN: sketch
  - IT: schizzo
- Riquadro 2 `robot.gallery.2`
  - EN: design
- Riquadro 3 `robot.gallery.3`
  - EN: photo
  - IT: foto

## Chi siamo

- Etichetta accanto a 01 `about.kicker`
  - EN: About us
  - IT: Chi siamo
- Titolo animato `about.title`
  - EN: [build] Underneath [plain] every [joint] robot, [scale!] there is us.
  - IT: [build] Sotto [plain] ogni [joint] robot [scale!] ci siamo noi.
- Primo paragrafo `about.p1`
  - EN: We design and build custom robots for companies, and we cover the whole development of a robotic solution, end to end: from the first conversation about the job to the machine at work.
  - IT: Progettiamo e costruiamo robot su misura per le imprese, e copriamo tutto lo sviluppo di una soluzione robotica, end to end: dalla prima conversazione sul lavoro da fare alla macchina al lavoro.
- Secondo paragrafo `about.p2`
  - EN: We can do it because we have standardised what every robot needs: modular components, modular electronics and full-stack software. All of it built to comply with European regulations: European technology for European companies.
  - IT: Possiamo farlo perché abbiamo standardizzato quello che serve a ogni robot: componentistica modulare, elettronica modulare e software full stack. Il tutto conforme alle normative europee: tecnologia europea per le aziende europee.

### Timeline

- Tappa 1, data `timeline.1.date`
  - EN: Feb 2025
- Tappa 1, testo `timeline.1.text`
  - EN: Unconventional Minds is founded.
  - IT: Nasce Unconventional Minds.
- Tappa 2, data `timeline.2.date`
  - EN: Summer 2025
  - IT: Estate 2025
- Tappa 2, testo `timeline.2.text`
  - EN: Marco, Francesco and Francesco join.
  - IT: Entrano Marco, Francesco e Francesco.
- Tappa 3, data `timeline.3.date`
  - EN: Dec 2025
  - IT: Dic 2025
- Tappa 3, testo `timeline.3.text`
  - EN: D1N0 concept prototype.
  - IT: Prototipo concept di D1N0.
- Tappa 4, data `timeline.4.date`
  - EN: Feb 2026
- Tappa 4, testo `timeline.4.text`
  - EN: Romina joins. FR4ME prototype.
  - IT: Entra Romina. Prototipo di FR4ME.
- Tappa 5, data `timeline.5.date`
  - EN: Sep 2026
  - IT: Set 2026
- Tappa 5, testo `timeline.5.text`
  - EN: Giovanni and Samuele join. SCR4P is built.
  - IT: Entrano Giovanni e Samuele. Costruiamo SCR4P.
- Tappa 6, data `timeline.6.date`
  - EN: Dec 2026
  - IT: Dic 2026
- Tappa 6, testo `timeline.6.text`
  - EN: D1N0 pre-series prototype in testing.
  - IT: Prototipo di pre-serie di D1N0 in prova.
- Tappa 7, data `timeline.7.date`
  - EN: Q1 2027
- Tappa 7, testo `timeline.7.text`
  - EN: S3M1 prototype build.
  - IT: Costruzione del prototipo di S3M1.
- Tappa 8, data `timeline.8.date`
  - EN: Q2 2027
- Tappa 8, testo `timeline.8.text`
  - EN: N3M0 prototype build.
  - IT: Costruzione del prototipo di N3M0.

## Team

- Etichetta accanto a 02 `team.kicker`
  - EN: The team
  - IT: Il team
- Titolo animato `team.title`
  - EN: [draw] The people [plain] behind [joint!] the robots.
  - IT: [draw] Le persone [plain] dietro [joint!] i robot.

### Paolo Guria

- Nome `team.1.name`
  - EN: Paolo Guria
- Ruolo `team.1.role`
  - EN: Founder & CEO
  - IT: Founder e CEO
- Descrizione `team.1.bio`
  - EN: Mechatronics designer and system engineer. Twenty years in robotics and automation, formerly senior mechatronics engineer at IIT on humanoid and legged robots. Red Dot and iF Design Award winner.
  - IT: Progettista meccatronico e system engineer. Vent'anni di robotica e automazione, già senior mechatronics engineer all'IIT su robot umanoidi e a zampe. Vincitore di Red Dot e iF Design Award.

### Marco Abitabile

- Nome `team.2.name`
  - EN: Marco Abitabile
- Ruolo `team.2.role`
  - EN: Tech advisor
- Descrizione `team.2.bio`
  - EN: Corporate R&D Digital Manager at Gewiss, where he built and runs a 70-person R&D office. Previously CTO and IoT director, and co-founder of early-stage technology companies.
  - IT: Corporate R&D Digital Manager in Gewiss, dove ha costruito e guida un ufficio R&D di 70 persone. Prima CTO e direttore IoT, e co-fondatore di aziende tecnologiche early stage.

### Francesco Boano

- Nome `team.3.name`
  - EN: Francesco Boano
- Ruolo `team.3.role`
  - EN: Business advisor
- Descrizione `team.3.bio`
  - EN: CTO of Next Different, a group he helped scale from 3 to about 400 people. Repeat technical founder and co-founder of Talent Garden Genova.
  - IT: CTO di Next Different, gruppo che ha contribuito a far crescere da 3 a circa 400 persone. Founder tecnico seriale e co-fondatore di Talent Garden Genova.

### Francesco Lato

- Nome `team.4.name`
  - EN: Francesco Lato
- Ruolo `team.4.role`
  - EN: Venture builder
- Descrizione `team.4.bio`
  - EN: Talent investor and venture builder with eleven exits, active across AI, robotics, digital assets and climate tech.
  - IT: Talent investor e venture builder con undici exit, attivo tra AI, robotica, asset digitali e climate tech.

### Romina Contreras

- Nome `team.5.name`
  - EN: Romina Contreras
- Ruolo `team.5.role`
  - EN: Robotics Engineer
- Descrizione `team.5.bio`
  - EN: Double master’s degree in Robotics Engineering from the University of Genoa and École Centrale de Nantes. She develops the navigation and planning software of our robots.
  - IT: Doppia laurea magistrale in Robotics Engineering tra l'Università di Genova e l'École Centrale de Nantes. Sviluppa il software di navigazione e pianificazione dei nostri robot.

### Giovanni Sassone Massari

- Nome `team.6.name`
  - EN: Giovanni Sassone Massari
- Ruolo `team.6.role`
  - EN: Industrial Designer
- Descrizione `team.6.bio`
  - EN: He works where industrial design meets robotics: form, surfaces, CAD and prototypes, from the first concept to a working mock-up.
  - IT: Lavora dove il design industriale incontra la robotica: forma, superfici, CAD e prototipi, dal primo concept al modello funzionante.

### Samuele Pignone

- Nome `team.7.name`
  - EN: Samuele Pignone
- Ruolo `team.7.role`
  - EN: Senior AI Engineer
- Descrizione `team.7.bio`
  - EN: MSc in Artificial Intelligence. He builds the on-device conversational AI of our robots: speech recognition, turn detection and local language models.
  - IT: Laurea magistrale in Intelligenza Artificiale. Costruisce la AI conversazionale a bordo dei nostri robot: riconoscimento vocale, gestione dei turni e modelli linguistici locali.

## Contatti

- Etichetta accanto a 03 `contact.kicker`
  - EN: Contacts
  - IT: Contatti
- Titolo animato `contact.title`
  - EN: [build] Tell us [plain] about [click!] your job.
  - IT: [build] Raccontaci [click!] il tuo lavoro.
- Testo sotto il titolo `contact.lead`
  - EN: [Draft] Tell us what has to be moved, checked or handled, and how you do it today. We answer with the robot we would build for it.
  - IT: [Bozza] Raccontaci che cosa va spostato, controllato o manipolato, e come lo fate oggi. Rispondiamo con il robot che costruiremmo.
- Indirizzo email dei pulsanti arancioni (da confermare) `contact.email`
  - EN: info@unconventionalminds.it

### Modulo

- Campo `form.name`
  - EN: Name
  - IT: Nome
- Campo `form.company`
  - EN: Company
  - IT: Azienda
- Campo `form.email`
  - EN: Work email
  - IT: Email di lavoro
- Campo a scelta `form.who`
  - EN: I am
  - IT: Sono
- Scelta 1 `form.who.company`
  - EN: a company with a job for a robot
  - IT: un'impresa con un lavoro per un robot
- Scelta 2 `form.who.investor`
  - EN: an investor
  - IT: un investitore
- Scelta 3 `form.who.other`
  - EN: something else
  - IT: altro
- Campo del messaggio `form.message`
  - EN: The job you would give a robot
  - IT: Il lavoro che daresti a un robot
- Pulsante `form.send`
  - EN: Send
  - IT: Invia
- Messaggio se manca un campo `form.missing`
  - EN: Name, email or message is missing.
  - IT: Mancano nome, email o messaggio.
- Messaggio dopo "Invia" (il modulo non è ancora collegato) `form.preview`
  - EN: Preview: the form is not connected yet, nothing was sent.
  - IT: Prova: il modulo non è ancora collegato, non è stato inviato nulla.

### Piè di pagina

- A sinistra `foot.copyright`
  - EN: © 2026 Unconventional Minds
- A destra `foot.legal`
  - EN: Privacy and company details go here
  - IT: Qui privacy e dati societari

## Testi per chi usa uno screen reader (non si vedono)

- Etichetta `a11y.nav`
  - EN: Main
  - IT: Principale
- Etichetta `a11y.logo`
  - EN: Unconventional Minds, back to the start
  - IT: Unconventional Minds, torna all'inizio
- Etichetta `a11y.home`
  - EN: Home
  - IT: Inizio
- Etichetta `a11y.scenario`
  - EN: Scenario
- Etichetta `a11y.language`
  - EN: Language
  - IT: Lingua
- Etichetta `a11y.close`
  - EN: Close
  - IT: Chiudi
- Etichetta `a11y.timeline`
  - EN: Timeline
