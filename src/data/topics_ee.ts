import type { TopicChallenge } from '../types/tcf';
import { SERIES_1_EE } from './series1_prod';
import { SERIES_2_AND_3 } from './series2_3';

export const EE_TOPICS: TopicChallenge[] = [
  {
    id: 'ee-topic-1',
    section: 'EE',
    topicNumber: 1,
    title: 'Vie au travail & accueil au Canada',
    theme: 'Intégration professionnelle',
    levelRange: 'A2 – C1',
    estimatedMinutes: 60,
    description: 'Courriel d’accueil à un collègue, récit d’arrivée au Canada et débat sur le télétravail.',
    eeTasks: SERIES_1_EE,
  },
  {
    id: 'ee-topic-2',
    section: 'EE',
    topicNumber: 2,
    title: 'Démarches publiques & recrutement',
    theme: 'Administration & Carrière',
    levelRange: 'B1 – C1',
    estimatedMinutes: 60,
    description: 'Courriel formel sur le permis de conduire, bilan d’équipe et algorithmes de recrutement.',
    eeTasks: SERIES_2_AND_3[0].eeTasks,
  },
  {
    id: 'ee-topic-3',
    section: 'EE',
    topicNumber: 3,
    title: 'Culture, cinéma & mécénat public',
    theme: 'Arts & Culture',
    levelRange: 'B1 – C2',
    estimatedMinutes: 60,
    description: 'Invitation associative, critique d’exposition et débat sur les subventions culturelles.',
    eeTasks: SERIES_2_AND_3[1].eeTasks,
  },
  {
    id: 'ee-topic-4',
    section: 'EE',
    topicNumber: 4,
    title: 'Logement, colocation & vie de quartier',
    theme: 'Habitat & Voisinage',
    levelRange: 'A2 – C1',
    estimatedMinutes: 60,
    description: 'Annonce ou courriel au propriétaire, récit de déménagement et débat sur la densité urbaine.',
    eeTasks: [
      {
        taskNumber: 1,
        title: 'Tâche 1 — Courriel au propriétaire pour une réparation',
        context: 'Vous louez un appartement depuis six mois et le robinet de la cuisine fuit.',
        prompt:
          'Écrivez à votre propriétaire pour lui signaler la fuite, lui préciser l’urgence de la situation, lui proposer des créneaux de passage pour un plombier et lui demander confirmation.',
        minWords: 60,
        maxWords: 120,
        recommendedMinutes: 15,
        tips: ['Restez courtois mais précis sur la date d’apparition du problème et vos disponibilités.'],
        sampleResponse:
          'Bonjour Monsieur Gagnon,\n\nJe me permets de vous contacter au sujet du logement 3B. Depuis hier soir, le robinet de la cuisine présente une fuite continue sous l’évier, malgré le resserrage du joint.\n\nAfin d’éviter tout dégât d’eau sur le meuble en bois, serait-il possible de faire intervenir un plombier rapidement ? Je suis disponible à domicile mardi et jeudi matin entre 8 h 30 et 12 h 30.\n\nMerci de me confirmer le créneau retenu.\n\nCordialement,\nCamille Tremblay',
      },
      {
        taskNumber: 2,
        title: 'Tâche 2 — Récit d’un déménagement mémorable',
        context: 'Vous publiez un témoignage sur un forum dédié à l’entraide entre locataires.',
        prompt:
          'Racontez un déménagement qui ne s’est pas déroulé comme prévu (retard, météo, solidarité de voisins). Expliquez comment vous avez géré la situation et ce que vous feriez différemment aujourd’hui.',
        minWords: 120,
        maxWords: 150,
        recommendedMinutes: 20,
        tips: ['Articulez bien les événements au passé composé et les circonstances à l’imparfait.'],
        sampleResponse:
          'Le 1er juillet dernier, jour traditionnel des déménagements au Québec, rien ne s’est passé comme prévu. Le camion que j’avais réservé trois mois plus tôt est tombé en panne à neuf heures du matin, alors que toutes mes boîtes attendaient déjà sur le trottoir sous un ciel menaçant.\n\nHeureusement, deux nouveaux voisins ont immédiatement proposé leur aide avec leur voiture familiale et une remorque prêtée par un ami. En trois allers-retours, nous avons réussi à mettre les meubles à l’abri juste avant l’averse.\n\nCette mésaventure m’a appris deux leçons précieuses : toujours prévoir un plan de secours pour le transport et protéger les cartons fragiles dans des housses imperméables. J’ai depuis noué une belle amitié avec ces voisins généreux.',
      },
      {
        taskNumber: 3,
        title: 'Tâche 3 — Densification urbaine ou étalement en banlieue ?',
        context: 'Deux habitants débattent dans le journal local : l’un défend la construction d’immeubles de hauteur près des métros pour limiter l’étalement urbain, l’autre craint la perte de calme et d’espaces verts.',
        prompt:
          'Résumez brièvement les deux points de vue puis exposez votre position argumentée sur la meilleure façon de loger la population croissante des villes.',
        minWords: 120,
        maxWords: 180,
        recommendedMinutes: 25,
        tips: ['Montrez comment concilier densité et qualité de vie (parcs, insonorisation, mixité).'],
        sampleResponse:
          'La croissance démographique des métropoles relance le débat sur l’aménagement du territoire. D’un côté, certains prônent la densification autour des axes de transport collectif afin de préserver les terres agricoles ; de l’autre, des riverains redoutent une perte de tranquillité et la disparition des îlots de verdure.\n\nÀ mon avis, densifier intelligemment reste préférable à l’étalement automobile. Multiplier les banlieues éloignées allonge les trajets quotidiens, sature les autoroutes et renchérit le coût des réseaux publics. Toutefois, la densité ne devient acceptable que si elle s’accompagne d’exigences strictes : rez-de-chaussée commerçants, parcs de proximité, toits végétalisés et isolation phonique exemplaire.\n\nC’est en misant sur des immeubles à taille humaine de quatre à six étages, bien desservis par le tramway ou le métro, que nos villes resteront à la fois accueillantes et respirables.',
      },
    ],
  },
  {
    id: 'ee-topic-5',
    section: 'EE',
    topicNumber: 5,
    title: 'Écologie, transports & sobriété énergétique',
    theme: 'Environnement',
    levelRange: 'B1 – C2',
    estimatedMinutes: 60,
    description: 'Initiative de covoiturage, récit d’action écologique et débat sur la gratuité des bus.',
    eeTasks: [
      {
        taskNumber: 1,
        title: 'Tâche 1 — Proposer un covoiturage entre collègues',
        context: 'Vous habitez en banlieue et travaillez dans un parc d’affaires mal desservi par le bus.',
        prompt:
          'Rédigez une annonce pour l’intranet de l’entreprise afin de proposer un covoiturage quotidien : indiquez votre itinéraire, vos horaires, le partage des frais et comment vous contacter.',
        minWords: 60,
        maxWords: 120,
        recommendedMinutes: 15,
        tips: ['Soyez clair sur les points de prise en charge et la ponctualité attendue.'],
        sampleResponse:
          'Bonjour à toutes et à tous,\n\nPour réduire nos frais d’essence et nos émissions quotidiennes, je propose deux places en covoiturage du lundi au vendredi entre Brossard (terminus Panama) et notre bureau du centre-ville.\n\nJe pars à 7 h 45 précises pour une arrivée vers 8 h 25, et le retour s’effectue à 17 h 15. Je demande simplement une participation symbolique de 4 $ par trajet pour couvrir le stationnement et le carburant.\n\nSi cet horaire vous convient, écrivez-moi par messagerie interne avant vendredi.\n\nÀ bientôt sur la route,\nMarc',
      },
      {
        taskNumber: 2,
        title: 'Tâche 2 — Adopter un mode de vie zéro déchet',
        context: 'Un blogue sur la consommation responsable recueille des témoignages.',
        prompt:
          'Racontez comment vous avez modifié l’une de vos habitudes quotidiennes pour réduire vos déchets ou votre consommation d’énergie. Décrivez les obstacles initiaux et les bénéfices observés.',
        minWords: 120,
        maxWords: 150,
        recommendedMinutes: 20,
        tips: ['Donnez des exemples concrets (vrac, gourde, compost, vélo) et un bilan chiffré ou ressenti.'],
        sampleResponse:
          'Il y a un an, j’ai décidé de bannir les emballages jetables de mes déjeuners au bureau. Au début, je dois avouer que cela demandait une vraie discipline : j’oubliais parfois mes bocaux en verre à la maison et je cédais par facilité aux plats préparés en barquette.\n\nPour contourner cet obstacle, j’ai instauré une routine simple le dimanche soir : préparer trois portions à l’avance dans des contenants hermétiques et laisser un sac en tissu en permanence dans mon sac à dos.\n\nEn quelques mois, ma poubelle hebdomadaire a diminué de moitié et j’ai économisé près de cent cinquante dollars par mois. Ce changement, qui me semblait contraignant au départ, est devenu un réflexe naturel et bien plus sain.',
      },
      {
        taskNumber: 3,
        title: 'Tâche 3 — Interdire les voitures thermiques en centre-ville ?',
        context: 'Deux citoyens débattent de la piétonnisation intégrale des centres-villes : l’un met en avant la qualité de l’air et la sécurité des piétons, l’autre s’inquiète pour les commerçants et les personnes à mobilité réduite.',
        prompt:
          'Résumez ces deux points de vue puis exprimez votre opinion personnelle nuancée.',
        minWords: 120,
        maxWords: 180,
        recommendedMinutes: 25,
        tips: ['Proposez des aménagements ciblés (livraisons matinales, navettes électriques, macarons PMR).'],
        sampleResponse:
          'La réduction du trafic automobile dans les cœurs de ville suscite des débats passionnés. Les partisans des zones piétonnes invoquent la baisse de la pollution sonore et atmosphérique, tandis que leurs opposants craignent une baisse de fréquentation des commerces et une exclusion des personnes âgées ou handicapées.\n\nSelon moi, restreindre la circulation privée est souhaitable à condition d’éviter une fermeture rigide et brutale. En effet, les quartiers apaisés attirent généralement davantage de promeneurs, ce qui profite aux boutiques locales. Néanmoins, il est impératif de maintenir des accès dédiés pour les véhicules de livraison tôt le matin, les artisans en intervention et les personnes à mobilité réduite.\n\nAccompagnée de navettes électriques gratuites et de stationnements relais en périphérie, la piétonnisation progressive transforme durablement la qualité de vie urbaine sans pénaliser les plus vulnérables.',
      },
    ],
  },
  {
    id: 'ee-topic-6',
    section: 'EE',
    topicNumber: 6,
    title: 'Numérique, IA & réseaux sociaux',
    theme: 'Technologie & Société',
    levelRange: 'B1 – C2',
    estimatedMinutes: 60,
    description: 'Signalement informatique, semaine sans écran et place de l’IA à l’école.',
    eeTasks: [
      {
        taskNumber: 1,
        title: 'Tâche 1 — Signaler un problème technique au service informatique',
        context: 'Votre poste de travail ne vous permet plus d’accéder aux dossiers partagés depuis une mise à jour.',
        prompt:
          'Écrivez un courriel au support informatique pour décrire précisément l’anomalie, indiquer les manipulations déjà testées et expliquer pourquoi vous avez besoin d’une intervention rapide.',
        minWords: 60,
        maxWords: 120,
        recommendedMinutes: 15,
        tips: ['Soyez factuel, citez le message d’erreur et votre échéance professionnelle.'],
        sampleResponse:
          'Bonjour l’équipe informatique,\n\nDepuis la mise à jour d’hier soir, je ne parviens plus à ouvrir les dossiers partagés du service comptabilité. Un message « Accès réseau refusé » s’affiche systématiquement.\n\nJ’ai déjà redémarré mon ordinateur et vérifié ma connexion VPN sans succès. Comme je dois finaliser le bilan mensuel avant 16 h aujourd’hui, pourriez-vous vérifier mes droits d’accès ou intervenir à distance dès que possible ?\n\nMerci beaucoup pour votre aide,\nNadia',
      },
      {
        taskNumber: 2,
        title: 'Tâche 2 — Une semaine de déconnexion numérique',
        context: 'Un magazine en ligne invite ses lecteurs à partager leurs expériences numériques.',
        prompt:
          'Racontez une période (vacances, défi personnel) durant laquelle vous avez volontairement réduit ou arrêté l’usage de votre téléphone intelligent. Décrivez vos ressentis et ce que cela a changé.',
        minWords: 120,
        maxWords: 150,
        recommendedMinutes: 20,
        tips: ['Décrivez la sensation de manque initiale puis les gains en concentration et sommeil.'],
        sampleResponse:
          'L’été dernier, j’ai tenté l’expérience de désactiver toutes les notifications de mon téléphone pendant dix jours de congé. Les deux premières journées ont été étranges : je portais machinalement la main à ma poche toutes les vingt minutes pour vérifier des messages qui n’arrivaient pas.\n\nPassé ce cap, j’ai retrouvé une sensation de calme que j’avais oubliée. Sans sollicitations constantes, j’ai terminé deux romans complets et profité pleinement de mes randonnées sans chercher systématiquement le meilleur angle photo.\n\nDe retour au travail, j’ai conservé une règle simple : mon téléphone reste hors de la chambre à coucher le soir. Cette courte pause m’a prouvé que l’outil doit rester à notre service, et non dicter notre rythme d’attention.',
      },
      {
        taskNumber: 3,
        title: 'Tâche 3 — L’intelligence artificielle à l’université : aide ou menace ?',
        context: 'Deux professeurs s’opposent : l’un souhaite intégrer les assistants d’écriture dans les cours pour préparer les étudiants au marché du travail, l’autre craint l’atrophie de la réflexion personnelle.',
        prompt:
          'Synthétisez les deux positions puis défendez votre point de vue argumenté.',
        minWords: 120,
        maxWords: 180,
        recommendedMinutes: 25,
        tips: ['Distinguez apprentissage des bases (sans IA) et usage critique encadré (avec IA).'],
        sampleResponse:
          'L’irruption de l’intelligence artificielle générative divise le monde académique. Pour certains enseignants, familiariser les étudiants avec ces outils est indispensable à leur future employabilité ; pour d’autres, déléguer la rédaction compromet l’acquisition de l’esprit critique et de la rigueur argumentative.\n\nÀ mon sens, l’interdiction totale est vouée à l’échec, mais un encadrement pédagogique strict s’impose. Durant les premières années d’apprentissage, il demeure essentiel de rédiger sans assistance afin de structurer sa propre pensée. En revanche, dans les cours avancés, apprendre à vérifier les sources produites par un logiciel et à en repérer les biais devient une compétence intellectuelle majeure.\n\nEn associant examens surveillés sur table et ateliers critiques encadrés, l’université peut tirer parti de l’innovation sans sacrifier l’exigence intellectuelle.',
      },
    ],
  },
  {
    id: 'ee-topic-7',
    section: 'EE',
    topicNumber: 7,
    title: 'Santé, sport & équilibre de vie',
    theme: 'Santé & Bien-être',
    levelRange: 'A2 – C1',
    estimatedMinutes: 60,
    description: 'Inscription club sportif, reprise d’une activité physique et sport en entreprise.',
    eeTasks: [
      {
        taskNumber: 1,
        title: 'Tâche 1 — Demander le remboursement d’un abonnement sportif',
        context: 'Vous êtes inscrit(e) dans une salle de sport, mais vous devez déménager dans une autre ville.',
        prompt:
          'Écrivez au service clientèle pour demander la résiliation anticipée de votre contrat annuel, joindre la référence de votre justificatif de déménagement et demander confirmation écrite.',
        minWords: 60,
        maxWords: 120,
        recommendedMinutes: 15,
        tips: ['Citez votre numéro de membre et la date d’effet souhaitée.'],
        sampleResponse:
          'Madame, Monsieur,\n\nMembre de votre établissement sous le numéro 48291, je vous informe que je déménage à Ottawa le 1er février pour raisons professionnelles.\n\nConformément à l’article 7 de votre règlement prévoyant la résiliation sans frais en cas de changement de région à plus de 50 kilomètres, je souhaite mettre fin à mon abonnement annuel à compter du 31 janvier. Vous trouverez ci-joint mon nouveau bail comme justificatif.\n\nMerci de me confirmer par courriel la clôture des prélèvements.\n\nCordialement,\nSophie Lavoie',
      },
      {
        taskNumber: 2,
        title: 'Tâche 2 — Reprendre le sport après une longue pause',
        context: 'Vous témoignez sur un site dédié au bien-être.',
        prompt:
          'Racontez comment vous avez repris une activité physique régulière après plusieurs mois ou années d’arrêt. Décrivez vos motivations, les difficultés du début et vos progrès.',
        minWords: 120,
        maxWords: 150,
        recommendedMinutes: 20,
        tips: ['Mettez l’accent sur la progressivité et le plaisir plutôt que la performance immédiate.'],
        sampleResponse:
          'Après trois années absorbé par mon travail de bureau, j’ai décidé en janvier dernier de reprendre la natation. La première séance a été humiliante : au bout de quatre longueurs seulement, j’étais à bout de souffle et je me demandais pourquoi je m’infligeais cet effort.\n\nPlutôt que d’abandonner, j’ai revu mes objectifs à la baisse en m’inscrivant à un cours collectif hebdomadaire pour adultes. La régularité du rendez-vous et les encouragements de l’entraîneur ont transformé cette corvée en moment attendu de la semaine.\n\nSix mois plus tard, je nage quarante-cinq minutes sans fatigue excessive et mes douleurs dorsales ont disparu. J’ai compris que la constance compte infiniment plus que l’intensité des premiers jours.',
      },
      {
        taskNumber: 3,
        title: 'Tâche 3 — Les employeurs doivent-ils financer le sport des salariés ?',
        context: 'Un débat oppose deux visions : l’une encourage les entreprises à offrir des abonnements sportifs et des pauses actives pour prévenir l’épuisement, l’autre estime que la santé relève de la vie privée.',
        prompt:
          'Résumez les deux avis puis exprimez votre point de vue argumenté.',
        minWords: 120,
        maxWords: 180,
        recommendedMinutes: 25,
        tips: ['Abordez le volontariat (jamais obligatoire) et l’impact sur l’absentéisme.'],
        sampleResponse:
          'La place de l’activité physique en milieu professionnel suscite des avis partagés. D’une part, ses promoteurs soulignent qu’elle réduit les troubles musculosquelettiques et renforce la cohésion ; d’autre part, certains craignent une intrusion de l’employeur dans l’intimité et les choix de vie des travailleurs.\n\nPour ma part, je suis favorable au soutien financier du sport par l’entreprise, à la condition stricte qu’il repose sur le volontariat. Offrir une subvention annuelle pour un abonnement de quartier, des douches sur place ou des cours de yoga sur l’heure du midi améliore le climat social sans imposer une norme hygiéniste.\n\nEn laissant à chacun la liberté de participer selon ses envies et sa condition physique, l’employeur agit positivement sur la prévention tout en respectant pleinement l’autonomie de ses équipes.',
      },
    ],
  },
  {
    id: 'ee-topic-8',
    section: 'EE',
    topicNumber: 8,
    title: 'Éducation, langues & francisation',
    theme: 'Apprentissage & Langues',
    levelRange: 'B1 – C2',
    estimatedMinutes: 60,
    description: 'Inscription cours de langue, souvenir d’apprentissage et apprentissage précoce des langues.',
    eeTasks: [
      {
        taskNumber: 1,
        title: 'Tâche 1 — S’informer sur un atelier de conversation',
        context: 'Vous souhaitez améliorer votre français oral avant de passer un entretien d’embauche.',
        prompt:
          'Écrivez à la responsable d’un centre communautaire pour connaître les horaires des ateliers du soir, le niveau requis, la taille des groupes et les modalités d’inscription.',
        minWords: 60,
        maxWords: 120,
        recommendedMinutes: 15,
        tips: ['Précisez votre niveau actuel et votre objectif concret.'],
        sampleResponse:
          'Bonjour Madame,\n\nActuellement à la recherche d’un emploi dans le secteur administratif, je souhaite perfectionner mon aisance à l’oral en français. J’ai appris que votre centre propose des ateliers de conversation en soirée.\n\nPourriez-vous m’indiquer quels jours ont lieu les séances pour un niveau B2, combien de participants composent chaque groupe et s’il reste des places pour la session du mois prochain ? Je souhaiterais également savoir s’il faut passer un test de placement au préalable.\n\nJe vous remercie d’avance,\nAmine',
      },
      {
        taskNumber: 2,
        title: 'Tâche 2 — Un souvenir marquant d’apprentissage',
        context: 'Une revue pédagogique publie des récits sur l’apprentissage des langues étrangères.',
        prompt:
          'Racontez un moment précis où vous avez eu le sentiment de franchir un palier dans l’apprentissage d’une langue (conversation réussie, lecture d’un livre, malentendu amusant).',
        minWords: 120,
        maxWords: 150,
        recommendedMinutes: 20,
        tips: ['Rendez la scène vivante avec des détails concrets et votre émotion à ce moment-là.'],
        sampleResponse:
          'Pendant deux ans, j’avais l’impression de maîtriser la grammaire française sur papier tout en restant paralysée dès qu’il s’agissait de parler vite. Le déclic s’est produit lors d’un trajet en train entre Montréal et Québec, lorsque ma voisine, une dame très bavarde, a engagé la conversation sur la météo et la cuisine.\n\nAu lieu de chercher la phrase parfaite dans ma tête, j’ai accepté de commettre quelques erreurs et de lui demander de reformuler un mot que je ne connaissais pas. Nous avons discuté pendant près d’une heure sans que le fil ne se rompe.\n\nEn descendant sur le quai, j’ai ressenti une immense fierté : pour la première fois, la langue n’était plus une matière scolaire, mais un véritable pont humain.',
      },
      {
        taskNumber: 3,
        title: 'Tâche 3 — Apprendre une seconde langue dès l’école primaire ?',
        context: 'Deux opinions s’opposent : certains estiment que l’initiation précoce dès 6 ans favorise la prononciation naturelle, d’autres craignent de surcharger des élèves qui consolident encore leur langue maternelle.',
        prompt:
          'Résumez ces deux arguments puis défendez votre point de vue.',
        minWords: 120,
        maxWords: 180,
        recommendedMinutes: 25,
        tips: ['Distinguez apprentissage ludique oral vs grammaire formelle prématurée.'],
        sampleResponse:
          'L’âge idéal pour débuter une deuxième langue à l’école fait l’objet de vives discussions. Ses défenseurs mettent en avant la plasticité cérébrale des jeunes enfants, propice à l’acquisition d’un accent naturel, tandis que les sceptiques redoutent une confusion linguistique avant la maîtrise solide de la lecture en langue maternelle.\n\nÀ mon avis, l’apprentissage précoce est une richesse indiscutable à condition de respecter le rythme de l’enfant. Entre six et huit ans, il ne s’agit pas d’imposer des tableaux de conjugaison complexes, mais de proposer des chansons, des jeux et des histoires courtes à l’oral. Loin de nuire à la langue maternelle, cette ouverture développe la curiosité auditive et la souplesse d’esprit.\n\nEn réservant l’étude grammaticale systématique à la fin du primaire, l’école concilie éveil précoce et solidité des apprentissages fondamentaux.',
      },
    ],
  },
  {
    id: 'ee-topic-9',
    section: 'EE',
    topicNumber: 9,
    title: 'Voyages, tourisme durable & patrimoine',
    theme: 'Tourisme & Découverte',
    levelRange: 'A2 – C1',
    estimatedMinutes: 60,
    description: 'Réclamation d’hébergement, récit de voyage en train et tourisme de masse.',
    eeTasks: [
      {
        taskNumber: 1,
        title: 'Tâche 1 — Modifier une réservation d’hôtel ou de gîte',
        context: 'Votre vol a été décalé d’une journée et vous devez ajuster votre séjour à Québec.',
        prompt:
          'Écrivez à la réception du gîte pour demander le décalage de vos dates d’une nuit, vérifier le maintien du tarif réservé et confirmer l’heure tardive de votre arrivée.',
        minWords: 60,
        maxWords: 120,
        recommendedMinutes: 15,
        tips: ['Indiquez le numéro de réservation et demandez une confirmation écrite.'],
        sampleResponse:
          'Bonjour,\n\nMa compagnie aérienne vient de modifier mon vol d’arrivée. Je souhaite donc décaler ma réservation n° 7842, initialement prévue du 14 au 17 octobre, afin qu’elle couvre les nuits du 15 au 18 octobre.\n\nPourriez-vous m’indiquer si cette modification est possible au même tarif et si je pourrai récupérer les clés vers 22 h 30 à mon arrivée ?\n\nMerci beaucoup par avance pour votre flexibilité,\nLucas Martin',
      },
      {
        taskNumber: 2,
        title: 'Tâche 2 — Un voyage qui a changé votre regard',
        context: 'Un carnet de voyage collaboratif recueille des récits d’expériences authentiques.',
        prompt:
          'Racontez un voyage ou une excursion qui vous a marqué par une rencontre ou une découverte culturelle inattendue. Expliquez ce que cela vous a apporté.',
        minWords: 120,
        maxWords: 150,
        recommendedMinutes: 20,
        tips: ['Privilégiez un moment précis plutôt que de résumer dix jours d’itinéraire.'],
        sampleResponse:
          'Lors d’un séjour en Gaspésie il y a deux ans, une crevaison nous a immobilisés dans un petit village côtier loin de notre itinéraire touristique. Alors que nous attendions la réparation, le garagiste nous a invités à partager un dîner improvisé sur la terrasse d’un café communautaire.\n\nPendant deux heures, des pêcheurs et des artisans locaux nous ont raconté l’histoire du village, les hivers face au fleuve et les projets culturels qui retiennent les jeunes dans la région. Aucun guide papier n’aurait pu nous offrir une telle authenticité.\n\nDepuis cet imprévu, j’ai complètement changé ma façon de voyager : je préfère désormais rester plus longtemps dans une seule région et laisser de la place aux rencontres imprévues plutôt que d’enchaîner les visites rapides.',
      },
      {
        taskNumber: 3,
        title: 'Tâche 3 — Faut-il limiter par des quotas l’accès aux sites naturels célèbres ?',
        context: 'Deux avis s’affrontent : certains parcs nationaux instaurent des permis payants et des quotas quotidiens pour protéger les écosystèmes, ce que d’autres critiquent comme une barrière sociale.',
        prompt:
          'Présentez les deux points de vue puis exprimez votre position argumentée.',
        minWords: 120,
        maxWords: 180,
        recommendedMinutes: 25,
        tips: ['Équilibrez protection écologique et justice d’accès (gratuité pour les résidents ou jours libres).'],
        sampleResponse:
          'La fréquentation record de certains parcs naturels pose un dilemme croissant. Les écologues défendent l’instauration de quotas journaliers pour éviter l’érosion des sentiers et le dérangement de la faune, tandis que d’autres observateurs dénoncent une restriction qui risque de réserver la nature aux visiteurs les plus aisés ou les mieux organisés.\n\nÀ mon sens, réguler l’accès devient indispensable dans les zones fragiles, à condition de dissocier le quota de l’argent. En instaurant des réservations gratuites attribuées par tirage au sort ou par créneaux horaires, tout en préservant des journées sans réservation pour les habitants voisins, on protège efficacement les milieux sans créer de sélection financière.\n\nPréserver un paysage implique parfois de limiter notre présence immédiate afin que les générations futures puissent encore en admirer la beauté intacte.',
      },
    ],
  },
  {
    id: 'ee-topic-10',
    section: 'EE',
    topicNumber: 10,
    title: 'Consommation, médias & société moderne',
    theme: 'Enjeux contemporains C1–C2',
    levelRange: 'B2 – C2',
    estimatedMinutes: 60,
    description: 'Réclamation commerciale, expérience de consommation locale et semaine de 4 jours.',
    eeTasks: [
      {
        taskNumber: 1,
        title: 'Tâche 1 — Réclamation suite à une commande endommagée',
        context: 'Vous avez commandé un appareil électroménager en ligne, livré avec un défaut.',
        prompt:
          'Écrivez au service après-vente pour décrire le problème constaté dès l’ouverture du colis, rappeler la garantie légale et demander un échange rapide ou un remboursement intégral.',
        minWords: 60,
        maxWords: 120,
        recommendedMinutes: 15,
        tips: ['Soyez ferme, poli et factuel (numéro de commande, date de livraison).'],
        sampleResponse:
          'Madame, Monsieur,\n\nJ’ai reçu ce matin ma commande n° 90341 passée le 3 novembre. À l’ouverture du carton, pourtant intact, j’ai constaté que la verseuse en verre de la cafetière était fêlée et que le bouton de mise en marche restait bloqué.\n\nL’appareil étant neuf et couvert par la garantie légale de conformité, je vous demande de bien vouloir organiser le retour sans frais et de procéder au remplacement par un modèle neuf ou au remboursement intégral.\n\nVous trouverez les photographies en pièce jointe.\n\nCordialement,\nHugo Deschamps',
      },
      {
        taskNumber: 2,
        title: 'Tâche 2 — Privilégier le commerce de proximité',
        context: 'Un journal de quartier publie des récits sur l’économie locale.',
        prompt:
          'Racontez comment vous avez découvert un commerce, un marché ou un artisan local et pourquoi cette expérience a transformé vos habitudes d’achat.',
        minWords: 120,
        maxWords: 150,
        recommendedMinutes: 20,
        tips: ['Comparez l’expérience humaine et la qualité des conseils avec les grandes plateformes anonymes.'],
        sampleResponse:
          'Longtemps, par manque de temps, j’achetais presque tout sur de grandes plateformes en ligne. Puis, un samedi d’hiver, la fermeture éclair de mon manteau a cédé et j’ai poussé la porte d’un petit atelier de couture au coin de ma rue.\n\nNon seulement le tailleur a réparé la pièce en vingt minutes pour une somme modique, mais il m’a aussi montré comment entretenir le tissu pour prolonger sa durée de vie de plusieurs années. Cette rencontre m’a fait réaliser tout ce que nous perdons dans les achats impersonnels.\n\nDepuis, j’achète mes livres dans la librairie indépendante voisine et mes légumes au marché public. Même si les prix sont parfois légèrement supérieurs, la qualité des échanges et le maintien de la vie de quartier n’ont pas de prix.',
      },
      {
        taskNumber: 3,
        title: 'Tâche 3 — La semaine de travail de quatre jours pour tous ?',
        context: 'Deux économistes débattent : l’un affirme que passer à 32 heures sur quatre jours sans perte de salaire réduit l’épuisement professionnel sans nuire à la productivité, l’autre juge la mesure inapplicable dans la santé, le commerce ou les services publics.',
        prompt:
          'Résumez les deux thèses puis exprimez votre point de vue argumenté.',
        minWords: 120,
        maxWords: 180,
        recommendedMinutes: 25,
        tips: ['Distinguez secteurs de bureaux et métiers de service continu nécessitant des embauches compensatoires.'],
        sampleResponse:
          'La semaine de quatre jours sans réduction salariale suscite un vif intérêt économique et social. Ses partisans s’appuient sur des expériences pilotes montrant une baisse de l’absentéisme et un maintien de la production grâce à une meilleure concentration, tandis que ses détracteurs soulignent les difficultés d’application dans les hôpitaux, les écoles ou les commerces à horaires étendus.\n\nÀ mon avis, ce modèle représente une évolution souhaitable, mais il ne peut être décrété uniformément sans nuances sectorielles. Dans les activités de services continus, réduire le temps individuel exige des recrutements supplémentaires ou des aménagements d’horaires collectifs afin de ne pas dégrader l’accueil du public.\n\nEn privilégiant des accords de branche adaptés et une réorganisation préalable des réunions inutiles, la semaine de quatre jours peut devenir un véritable levier de santé publique et d’attractivité professionnelle.',
      },
    ],
  },
];
