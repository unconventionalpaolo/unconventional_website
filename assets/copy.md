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
  - EN: Unconventional Minds — Scalable custom robotics
  - IT: Unconventional Minds — Robotica custom scalabile
- Descrizione (motori di ricerca, anteprime) `meta.description`
  - EN: We design, build and deliver purpose-built robots. Scroll to see how.
  - IT: Progettiamo, costruiamo e installiamo robot su misura. Scorri per capire come.

## Apertura (sopra le nuvole)

- Titolo animato `intro.title`
  - EN: [build] We build [draw] custom [scale] scalable [joint] robots [click!] on demand.
  - IT: [build] Costruiamo [joint] robot [draw] su misura [plain] e [scale] scalabili, [click!] on demand.
- Scritta in basso mentre carica `intro.loading`
  - EN: Loading the workshop
  - IT: Aspetta che il laboratorio sia pronto
- Scritta in basso quando è pronto `intro.scroll`
  - EN: Scroll
  - IT: Scorri

## Barra di navigazione

- Voce che riporta alla prima schermata `nav.home`
  - EN: Home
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

- Invito accanto alla freccia che indica il menu (battute 00 e 01, finché non si sceglie) `market.hint`
  - EN: Pick your market, meet its robot
  - IT: Scegli il tuo mercato, scopri il suo robot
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
  - EN: We design, build and deliver purpose-built robots, for any industry. You know your industry, we know robots. Pick your scenario in the bar above, then scroll to see how we build it.
  - IT: Progettiamo, costruiamo e consegniamo robot su misura, per qualsiasi settore. Tu conosci il tuo settore, noi i robot. Scegli il tuo scenario nella barra in alto, poi scorri per vedere come lo costruiamo.

## Diorama · battuta 01 · Ascolto

- Etichetta sopra il titolo `beat.1.kicker`
  - EN: 01 · LISTEN
  - IT: 01 · ASCOLTO
- Titolo `beat.1.title`
  - EN: It starts with your problem.
  - IT: Si parte dal tuo problema.
- Testo `beat.1.body`
  - EN: You tell us what slows your scaling up: where, how often, how much you spend to cope with it. Together we define the problem, and how a robot could solve it.
  - IT: Ci racconti cosa vi impedisce di scalare: dove, quante volte, quanto spendi per risolverlo. Insieme definiamo il problema, e come un robot potrebbe risolverlo.

- Collegamento sotto il testo, porta al modulo di contatto `beat.1.link`
  - EN: Want us to take a look?
  - IT: Vuoi che ci diamo un'occhiata?

### Popup: fumetto "!"

- Etichetta sopra il titolo `info.problem.kicker`
  - EN: WHAT WE ASK YOU · 1
  - IT: COSA TI CHIEDIAMO · 1
- Titolo `info.problem.title`
  - EN: Your pain points
  - IT: Quello che ti rallenta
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
  - EN: A robot built around a real task works. One built around a generic idea does not. And nobody knows that task better than you.
  - IT: Un robot costruito intorno a un compito reale funziona. Uno costruito intorno a un'idea generica no. E quel compito nessuno lo conosce meglio di te.

### Popup: fumetto "?"

- Etichetta sopra il titolo `info.context.kicker`
  - EN: WHAT WE ASK YOU · 2
  - IT: COSA TI CHIEDIAMO · 2
- Titolo `info.context.title`
  - EN: Everything around the task
  - IT: Tutto ciò che sta intorno al task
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
  - EN: They decide the shape of the robot: mobile or static, manipulative or just data collector; how big, how strong, how careful.
  - IT: Decidono il corpo: mobile o statico, manipolatore o solo aggregatore di dati; quanto grande, quanto forte, quanto delicato.

### Popup: fumetto "€"

- Etichetta sopra il titolo `info.cost.kicker`
  - EN: WHAT WE ASK YOU · 3
  - IT: COSA TI CHIEDIAMO · 3
- Titolo `info.cost.title`
  - EN: How much the problem costs you today
  - IT: Quanto ti costa oggi risolvere questo problema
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
  - IT: Cosa ottieni
- Paragrafo 3, testo `info.cost.s.3.t`
  - EN: A proposal that states what it costs and the exact ROI.
  - IT: Una proposta che dice quanto costa e quando si rientra dell'investimento.

## Diorama · battuta 02 · Brief

- Etichetta sopra il titolo `beat.2.kicker`
  - EN: 02 · BRIEF
- Titolo `beat.2.title`
  - EN: From a conversation to a brief.
  - IT: Da una conversazione a un brief.
- Testo `beat.2.body`
  - EN: The job, the environment, the task: that is your expertise, and all the design needs to start. The robotics is on us.
  - IT: Il lavoro, l'ambiente, il task: è la tua competenza, e al progetto basta questo per partire. Alla robotica pensiamo noi.

## Diorama · battuta 03 · Progetto

- Etichetta sopra il titolo `beat.3.kicker`
  - EN: 03 · DESIGN
  - IT: 03 · PROGETTO
- Titolo `beat.3.title`
  - EN: The correct shape, in no time.
  - IT: La forma corretta, in poco tempo.
- Testo `beat.3.body`
  - EN: From a digital twin of your problem, our models study the task and generate the robot's topology, shortening the time from months to minutes.
  - IT: Dal digital twin del tuo problema, i nostri modelli studiano il compito e generano la topologia del robot, accorciando i tempi di sviluppo in minuti anziché mesi.

## Diorama · battuta 04 · Hardware

- Etichetta sopra il titolo `beat.4.kicker`
  - EN: 04 · HARDWARE
- Titolo `beat.4.title`
  - EN: Ready to use modular actuation.
  - IT: Attuazione modulare pronta all'uso.
- Testo `beat.4.body`
  - EN: The AI model assigns the proper actuator from our modular ecosystem to every joint. 
  - IT: Il modello AI assegna un attuatore del nostro ecosistema a ogni giunto.

### Etichetta cliccabile sullo scaffale

- Etichetta `tag.hw`
  - EN: FR4ME HW  +

### Popup: FR4ME HW

- Etichetta sopra il titolo `info.hw.kicker`
  - EN: FR4ME HW
- Titolo `info.hw.title`
  - EN: Body agnostic modular hardware
  - IT: Hardware modulare body agnostic
- Paragrafo 1, titoletto `info.hw.s.1.h`
  - EN: Actuators
  - IT: Attuatori
- Paragrafo 1, testo `info.hw.s.1.t`
  - EN: A family of actuators in several sizes, from small joints to wheel drives, ready to be deployed. 
  - IT: Una famiglia di attuatori in più taglie, dai giunti piccoli alle ruote motrici, pronti per essere integrati.
- Paragrafo 2, titoletto `info.hw.s.2.h`
  - EN: Electronics
  - IT: Elettronica
- Paragrafo 2, testo `info.hw.s.2.t`
  - EN: Control and power electronics are modular as well, carefully designed to be EU compliant.
  - IT: Anche l'elettronica di controllo e di potenza è modulare, opportunamente progettata per essere a norma.
- Paragrafo 3, titoletto `info.hw.s.3.h`
  - EN: Perception sensors
  - IT: Sensori di percezione
- Paragrafo 3, testo `info.hw.s.3.t`
  - EN: LiDAR, cameras, IMU, sonar, microphones: the perception sensors are common to all our robots. The hardware layer (HAL) runs the driver of each one, so the software above does not change when the sensor or the shape of the robot does.
  - IT: LiDAR, telecamere, IMU, sonar, microfoni: i sensori di percezione sono comuni a tutti i nostri robot. Lo strato hardware (HAL) gestisce il driver di ognuno, così il software sopra non cambia quando cambia il sensore o la forma del robot.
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
  - EN: motor driver
  - IT: driver motore
- Riquadro immagine 3 (segnaposto) `info.hw.gallery.3`
  - EN: sensors
  - IT: sensori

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

- Prezzo sotto il testo, riga grande `beat.5.price.big`
  - EN: Less than an SUV
  - IT: Meno di un SUV
- Prezzo, riga piccola `beat.5.price.small`
  - EN: What a new robot costs, designed around your job.
  - IT: Quanto costa un robot nuovo, progettato intorno al tuo lavoro.
- Collegamento sotto il testo, porta al modulo di contatto `beat.5.link`
  - EN: Ask for a quote
  - IT: Chiedi un preventivo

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
  - EN: We install FR4ME OS, our operating system: everything that turns a robot into a product. And our own human-robot interaction system, which gives it a character people can read.
  - IT: Installiamo FR4ME OS, il nostro sistema operativo: tutto ciò che fa di un robot un prodotto. E il nostro sistema di interazione uomo-robot, che gli dà un carattere che le persone sanno leggere.

- Prezzo sotto il testo, riga grande `beat.8.price.big`
  - EN: From €99 a month
  - IT: Da 99 € al mese
- Prezzo, riga piccola `beat.8.price.small`
  - EN: FR4ME OS, per robot.
  - IT: FR4ME OS, per robot.

### Etichetta cliccabile accanto al robot

- Etichetta `tag.os`
  - EN: FR4ME OS  +

### Popup: FR4ME OS

- Etichetta sopra il titolo `info.os.kicker`
  - EN: FR4ME OS
- Titolo `info.os.title`
  - EN: General purpose operating system for robots
  - IT: Sistema operativo general purpose per robot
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
  - EN: Always up to date
  - IT: Sempre aggiornato
- Paragrafo 3, testo `info.os.s.3.t`
  - EN: Every robot stays connected to our cloud through a single secure gateway: over-the-air updates, diagnostics and fleet management from one place. A new feature is developed once and released to the whole fleet.
  - IT: Ogni robot resta connesso al nostro cloud attraverso una sola porta sicura: aggiornamenti a distanza, diagnostica e gestione della flotta da un posto solo. Una funzione nuova si sviluppa una volta e si rilascia a tutta la flotta.
- Paragrafo 4, titoletto `info.os.s.4.h`
  - EN: Why it matters
  - IT: Perché conta
- Paragrafo 4, testo `info.os.s.4.t`
  - EN: A new robot starts from software that already works. That is why we talk about months, not years.
  - IT: Un robot nuovo parte da software che funziona già. Per questo parliamo di mesi, non di anni.
- Paragrafo 5, titoletto `info.os.s.5.h`
  - EN: What it costs
  - IT: Quanto costa
- Paragrafo 5, testo `info.os.s.5.t`
  - EN: From €99 a month per robot. No software team to hire: the operating system and its updates come as a subscription.
  - IT: Da 99 € al mese per robot. Non serve assumere un team software: il sistema operativo e i suoi aggiornamenti arrivano in abbonamento.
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
  - EN: The next one is yours.
  - IT: Il prossimo è il tuo.
- Testo `beat.11.body`
  - EN: Three robots in the making. Click one to read its story. The fourth pedestal is waiting for your job.
  - IT: Tre robot in lavorazione. Clicca su uno per leggere la sua storia. Il quarto piedistallo aspetta il tuo lavoro.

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
  - IT: Il task
- Paragrafo 1, testo `robot.d1n0.story.1.t`
  - EN: In care homes, staff time is the scarcest resource. Someone has to keep residents company, remind, check in, and call a person when needed.
  - IT: Nelle RSA il tempo del personale è la risorsa più scarsa. Qualcuno deve fare compagnia, ricordare, controllare, e chiamare una persona quando serve.
- Paragrafo 2, titoletto `robot.d1n0.story.2.h`
  - EN: The robot
  - IT: Il robot
- Paragrafo 2, testo `robot.d1n0.story.2.t`
  - EN: A mobile companion with a character you can read: it speaks with sound, light and motion, so people understand it at a glance.
  - IT: Un robot da compagnia mobile con un carattere riconoscibile: parla con suoni, luce e movimento, e le persone lo capiscono al primo sguardo.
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
  - EN: A snake-like arm with thrusters, a gripper and a sonar. It reaches where people should not go.
  - IT: Un braccio snodato con propulsori, una pinza e un sonar. Arriva dove le persone non dovrebbero andare.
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
  - EN: We design it around that job, with our modular hardware and FR4ME. You bring what you know about your work; the robotics is our part.
  - IT: Lo progettiamo intorno a quel lavoro, con il nostro hardware modulare e FR4ME. Tu porti quello che sai del tuo lavoro; la robotica è la nostra parte.
- Paragrafo 3, titoletto `robot.yours.story.3.h`
  - EN: What it costs
  - IT: Quanto costa
- Paragrafo 3, testo `robot.yours.story.3.t`
  - EN: A new robot costs less than an SUV. Then FR4ME, from €99 a month per robot.
  - IT: Un robot nuovo costa meno di un SUV. Poi FR4ME, da 99 € al mese per robot.
- Paragrafo 4, titoletto `robot.yours.story.4.h`
  - EN: Next step
  - IT: Prossimo passo
- Paragrafo 4, testo `robot.yours.story.4.t`
  - EN: A conversation with people.
  - IT: Una conversazione con le persone.
- Pulsante arancione (porta al modulo di contatto) `robot.yours.cta`
  - EN: Ask for a quote
  - IT: Chiedi un preventivo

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
  - EN: We design and build custom robots for companies, and we cover the whole development of a robotic solution, end to end: from the first conversation about the job to the machine at work. Our customers bring the expertise of their market, we bring the robotics, and they never have to worry about it: two kinds of expertise, one robot.
  - IT: Progettiamo e costruiamo robot su misura per le imprese, e copriamo tutto lo sviluppo di una soluzione robotica, end to end: dalla prima conversazione sul lavoro da fare alla macchina al lavoro. Il cliente porta la competenza del suo mercato, noi quella robotica, senza che debba preoccuparsene: l'unione fa la forza.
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
  - EN: Corporate R&D Digital Manager at Gewiss. Previously CTO and IoT director, and co-founder of early-stage technology companies.
  - IT: Corporate R&D Digital Manager in Gewiss. Prima CTO e direttore IoT, e co-fondatore di aziende tecnologiche early stage.

### Francesco Boano

- Nome `team.3.name`
  - EN: Francesco Boano
- Ruolo `team.3.role`
  - EN: Business advisor
- Descrizione `team.3.bio`
  - EN: Fractional CTO, he helped scale his previous company from 3 to about 400 people. Repeat technical founder and co-founder of Talent Garden Genova.
  - IT: Fractional CTO, ha contribuito a far crescere da 3 a circa 400 persone la sua azienda precedente. Founder tecnico seriale e co-fondatore di Talent Garden Genova.

### Francesco Lato

- Nome `team.4.name`
  - EN: Francesco Lato
- Ruolo `team.4.role`
  - EN: Talent Investor
- Descrizione `team.4.bio`
  - EN: Talent investor and venture builder with eleven exits, active across AI, robotics, and digital assets.
  - IT: Talent investor e venture builder con undici exit, attivo tra AI, robotica e asset digitali.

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
  - EN: He works where industrial design meets robotics: form, surfaces, CAD and prototypes, with the unique Italian touch.
  - IT: Lavora dove il design industriale incontra la robotica: forma, superfici, CAD e prototipi, con il tocco unico italiano.

### Samuele Pignone

- Nome `team.7.name`
  - EN: Samuele Pignone
- Ruolo `team.7.role`
  - EN: Senior AI Engineer
- Descrizione `team.7.bio`
  - EN: MSc in Artificial Intelligence. He is the mind behind our AI models. He designed the HRI model and all the models necessary to automate the robot design process.
  - IT: Laurea magistrale in Intelligenza Artificiale. È la mente dietro i nostri modelli AI. Ha progettato il modello conversazionale e i modelli che automatizzano la progettazione di robot.
## Contatti

- Etichetta accanto a 03 `contact.kicker`
  - EN: Contacts
  - IT: Contatti
- Titolo animato `contact.title`
  - EN: [build] Tell us [plain] about [click!] your job.
  - IT: [build] Raccontaci [click!] il tuo lavoro.
- Testo sotto il titolo `contact.lead`
  - EN: Tell us what has to be moved, checked or handled, and how you do it today. We answer with the robot we would build for it.
  - IT: Raccontaci che cosa va spostato, controllato o manipolato, e come lo fate oggi. Rispondiamo con il robot che costruiremmo.
- Indirizzo email: pulsanti arancioni, modulo e nota privacy `contact.email`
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
  - EN: a company
  - IT: un'impresa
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
- Messaggio mentre il modulo invia `form.sending`
  - EN: Sending…
  - IT: Invio in corso…
- Messaggio quando il modulo è stato inviato `form.sent`
  - EN: Sent. We will get back to you soon.
  - IT: Inviato. Ti rispondiamo presto.
- Messaggio se l'invio diretto non riesce: il modulo apre il programma di posta del visitatore con l'email già scritta `form.opening`
  - EN: We could not send it from here. Your email app is opening with the message ready: just press send.
  - IT: Non siamo riusciti a inviarlo da qui. Si sta aprendo il tuo programma di posta con il messaggio pronto: ti basta premere invia.
- Oggetto dell'email preparata dal modulo (dopo viene aggiunto il nome dell'azienda) `form.subject`
  - EN: A job for a robot
  - IT: Un lavoro per un robot

### Piè di pagina

- Prima riga, a sinistra `foot.copyright`
  - EN: © 2026 Unconventional Minds S.r.l. All rights reserved.
  - IT: © 2026 Unconventional Minds S.r.l. Tutti i diritti riservati.
- Prima riga, a destra: apre la nota privacy `foot.privacy`
  - EN: Privacy
- Dati societari (dalla visura di aprile 2026: aggiorna se cambiano sede o capitale) `foot.company`
  - EN: Unconventional Minds S.r.l. · Registered office: Piazza Brignole 2/3, 16122 Genova, Italy · VAT no., tax code and Genoa Companies Register no. 02999270990 · REA GE-525815 · Share capital € 20,000.00 fully paid up
  - IT: Unconventional Minds S.r.l. · Sede legale: Piazza Brignole 2/3, 16122 Genova · P.IVA, C.F. e n. iscrizione al Registro Imprese di Genova 02999270990 · REA GE-525815 · Capitale sociale € 20.000,00 i.v.
- Marchio registrato `foot.trademark`
  - EN: Unconventional® and the Unconventional logo are registered trademarks of Unconventional Minds S.r.l.
  - IT: Unconventional® e il logo Unconventional sono marchi registrati di Unconventional Minds S.r.l.

### Nota privacy (popup che si apre da "Privacy" nel piè di pagina)

Bozza da far rileggere a un legale. `{email}` viene sostituito con l'indirizzo scritto in `contact.email`.

- Scritta piccola `info.privacy.kicker`
  - EN: Privacy
- Titolo `info.privacy.title`
  - EN: Privacy notice
  - IT: Informativa privacy
- Paragrafo 1, titolo `info.privacy.s.1.h`
  - EN: Who is responsible
  - IT: Chi tratta i dati
- Paragrafo 1, testo `info.privacy.s.1.t`
  - EN: The data controller is Unconventional Minds S.r.l., Piazza Brignole 2/3, 16122 Genova, Italy. For anything about your data, write to {email}.
  - IT: Il titolare del trattamento è Unconventional Minds S.r.l., Piazza Brignole 2/3, 16122 Genova. Per qualsiasi richiesta sui tuoi dati scrivi a {email}.
- Paragrafo 2, titolo `info.privacy.s.2.h`
  - EN: What this site collects
  - IT: Cosa raccoglie questo sito
- Paragrafo 2, testo `info.privacy.s.2.t`
  - EN: Nothing on its own: no analytics, no advertising, no profiling cookies. The language and the scenario you pick are not stored.
  - IT: Da solo, niente: nessuna statistica, nessuna pubblicità, nessun cookie di profilazione. La lingua e lo scenario che scegli non vengono salvati.
- Paragrafo 3, titolo `info.privacy.s.3.h`
  - EN: When you write to us
  - IT: Quando ci scrivi
- Paragrafo 3, testo `info.privacy.s.3.t`
  - EN: If you contact us by email or through the contact form, we use your name, company, email address and message only to reply and to follow up on your request (art. 6(1)(b) and (f) GDPR). We keep them for as long as that takes, and we never sell them or pass them on for marketing.
  - IT: Se ci contatti via email o con il modulo, usiamo nome, azienda, indirizzo email e messaggio solo per risponderti e dare seguito alla tua richiesta (art. 6, par. 1, lett. b e f del GDPR). Li conserviamo per il tempo necessario a farlo, e non li vendiamo né li cediamo a terzi per marketing.
- Paragrafo 4, titolo `info.privacy.s.4.h`
  - EN: Technical services
  - IT: Servizi tecnici
- Paragrafo 4, testo `info.privacy.s.4.t`
  - EN: The site is hosted on GitHub Pages and loads its fonts from Google Fonts. To deliver the pages, these providers receive your IP address and basic browser data. The contact form is delivered to our mailbox by FormSubmit, which receives what you write in it only to forward it to us. These providers may process data outside the European Union.
  - IT: Il sito è ospitato su GitHub Pages e carica i caratteri da Google Fonts. Per consegnarti le pagine, questi fornitori ricevono il tuo indirizzo IP e i dati di base del browser. Il modulo di contatto ci viene recapitato da FormSubmit, che riceve ciò che scrivi nel modulo solo per inoltrarlo alla nostra casella. Questi fornitori possono trattare i dati fuori dall'Unione Europea.
- Paragrafo 5, titolo `info.privacy.s.5.h`
  - EN: Your rights
  - IT: I tuoi diritti
- Paragrafo 5, testo `info.privacy.s.5.t`
  - EN: You can ask us to access, correct, delete or restrict your data, or object to their use, by writing to {email}. You can also lodge a complaint with the Italian data protection authority (Garante per la protezione dei dati personali).
  - IT: Puoi chiederci di accedere ai tuoi dati, correggerli, cancellarli o limitarne l'uso, oppure opporti al trattamento, scrivendo a {email}. Puoi anche presentare un reclamo al Garante per la protezione dei dati personali.

## Testi per chi usa uno screen reader (non si vedono)

- Etichetta `a11y.nav`
  - EN: Main
  - IT: Principale
- Etichetta `a11y.logo`
  - EN: Unconventional Minds, back to the start
  - IT: Unconventional Minds, torna all'inizio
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
