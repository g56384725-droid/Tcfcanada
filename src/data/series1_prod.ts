import type { SpeakingTask, WritingTask } from '../types/tcf';

export const SERIES_1_EE: WritingTask[] = [
  {
    taskNumber: 1,
    title: 'Tâche 1 — Message d’accueil à un collègue francophone',
    context: 'Vous travaillez dans une entreprise à Montréal et un nouveau collègue vient d’arriver de l’étranger pour intégrer votre équipe.',
    prompt:
      'Écrivez un courriel à ce nouveau collègue pour lui souhaiter la bienvenue, lui présenter brièvement l’organisation du bureau (horaires, pause déjeuner, transports) et lui proposer une sortie conviviale en fin de semaine pour lui faire découvrir le quartier.',
    minWords: 60,
    maxWords: 120,
    recommendedMinutes: 15,
    tips: [
      'Adoptez un registre semi-formel chaleureux (vous ou tu cohérent du début à la fin).',
      'Structurez en 3 courts paragraphes : accueil, infos pratiques, invitation.',
      'Respectez impérativement la fourchette de 60 à 120 mots.',
    ],
    sampleResponse:
      'Bonjour Karim,\n\nToute l’équipe se joint à moi pour vous souhaiter la bienvenue à Montréal ! Nous sommes ravis de vous compter parmi nous dès lundi.\n\nPour vos premiers jours, sachez que les bureaux ouvrent à 8 h 30 et que nous déjeunons souvent ensemble vers midi dans la cuisine du troisième étage. La station de métro Place-d’Armes est juste en face de l’immeuble, ce qui facilite beaucoup les déplacements.\n\nSi vous êtes disponible samedi après-midi, je vous propose d’aller prendre un café et de vous faire visiter le Vieux-Port. Dites-moi ce qui vous convient.\n\nAu plaisir de collaborer avec vous,\nCamille',
  },
  {
    taskNumber: 2,
    title: 'Tâche 2 — Récit d’expérience sur un blogue communautaire',
    context: 'Vous participez à un forum destiné aux personnes qui s’installent au Canada.',
    prompt:
      'Racontez un événement marquant de vos premiers mois dans une nouvelle ville (recherche de logement, premier hiver, activité bénévole ou démarche administrative). Expliquez ce qui vous a surpris, les difficultés rencontrées et les conseils que vous donneriez aux futurs arrivants.',
    minWords: 120,
    maxWords: 150,
    recommendedMinutes: 20,
    tips: [
      'Alternez correctement passé composé (actions) et imparfait (description/contexte).',
      'Exprimez clairement vos impressions et donnez au moins deux conseils concrets.',
      'Surveillez le compteur pour rester entre 120 et 150 mots.',
    ],
    sampleResponse:
      'Lorsque je suis arrivée à Québec en novembre dernier, je ne m’attendais pas à ce que la recherche d’un logement soit aussi rapide mais exigeante. Dès la première semaine, j’ai visité quatre appartements alors qu’une première tempête de neige compliquait déjà mes déplacements en autobus.\n\nCe qui m’a le plus surprise, c’est l’entraide immédiate des voisins : une dame rencontrée à l’épicerie m’a indiqué les meilleurs sites d’annonces et m’a expliqué comment vérifier si le chauffage était inclus dans le bail.\n\nAvec le recul, je conseille vivement aux nouveaux arrivants de préparer un dossier complet avant même d’atterrir : lettres de recommandation, preuve de fonds et références d’employeurs. N’hésitez pas non plus à fréquenter les centres communautaires dès vos premiers jours, car le réseau humain reste le meilleur atout pour s’intégrer sereinement.',
  },
  {
    taskNumber: 3,
    title: 'Tâche 3 — Synthèse et prise de position sur le télétravail',
    context: 'Un journal canadien publie un dossier sur l’avenir du travail à distance. Deux lecteurs s’opposent : l’un vante la flexibilité et la baisse du stress lié aux transports, tandis que l’autre déplore l’isolement des jeunes recrues et la difficulté de séparer vie privée et vie professionnelle.',
    prompt:
      'Dans un texte structuré destiné au courrier des lecteurs, résumez brièvement les deux points de vue présentés puis exprimez votre opinion personnelle nuancée en l’appuyant sur des arguments précis.',
    minWords: 120,
    maxWords: 180,
    recommendedMinutes: 25,
    tips: [
      'Consacrez environ 40 à 50 mots à la reformulation neutre des deux opinions sans recopier la consigne.',
      'Développez votre thèse avec des connecteurs (toutefois, par ailleurs, en outre, ainsi).',
      'Terminez par une courte conclusion ouvrant sur une solution équilibrée (modèle hybride).',
    ],
    sampleResponse:
      'Le débat autour du télétravail suscite des réactions contrastées. D’un côté, ses partisans soulignent un meilleur équilibre de vie grâce à la suppression des trajets quotidiens ; de l’autre, ses détracteurs pointent le risque d’isolement professionnel, notamment pour les nouveaux employés, ainsi que la confusion entre sphère familiale et obligations professionnelles.\n\nPour ma part, j’estime que le travail à distance constitue une avancée majeure à condition d’être encadré. Sur le plan écologique et personnel, éviter deux heures d’embouteillages améliore indéniablement la concentration et le bien-être. Néanmoins, l’apprentissage informel naît souvent des échanges spontanés au bureau, irremplaçables par visioconférence.\n\nC’est pourquoi le modèle hybride, associant deux jours à distance et trois jours en présentiel accompagnés d’un droit effectif à la déconnexion, me paraît offrir le compromis le plus durable pour les entreprises comme pour les salariés.',
  },
];

export const SERIES_1_EO: SpeakingTask[] = [
  {
    taskNumber: 1,
    title: 'Tâche 1 — Entretien dirigé',
    subtitle: 'Sans préparation · 2 min de prise de parole continue',
    prepSeconds: 0,
    speakSeconds: 120,
    prompt:
      'Présentez-vous : parlez de votre parcours, de votre ville ou pays d’origine, de votre activité actuelle et des raisons qui vous motivent à passer le TCF Canada (projet d’immigration, études ou travail au Canada).',
    examinerFollowUps: [
      'Qu’est-ce qui vous attire particulièrement dans la province ou la ville où vous souhaitez vous installer ?',
      'Comment pratiquez-vous le français au quotidien ?',
      'Quels sont vos objectifs professionnels pour les deux prochaines années ?',
    ],
    tips: [
      'Parlez naturellement sans réciter un texte appris par cœur.',
      'Utilisez des repères temporels clairs (depuis trois ans, auparavant, à l’avenir).',
      'Enchaînez les informations de manière fluide pendant 1 min 30 à 2 min.',
    ],
    sampleResponse:
      'Bonjour ! Je m’appelle Nadia, j’ai trente et un ans et je suis analyste financière depuis six ans. Originaire de Lyon, j’ai eu l’occasion de travailler sur des projets internationaux qui m’ont donné le goût de la mobilité. Aujourd’hui, je prépare mon dossier d’immigration pour le Canada via Entrée Express, car je souhaite m’installer à Ottawa ou à Montréal pour évoluer dans un environnement bilingue et dynamique. En dehors du travail, j’aime la randonnée et la cuisine. Pour entretenir mon français professionnel, j’écoute régulièrement des balados canadiens et je lis la presse économique.',
  },
  {
    taskNumber: 2,
    title: 'Tâche 2 — Exercice en interaction',
    subtitle: '2 min de préparation · 3 min 30 de dialogue simulé',
    prepSeconds: 120,
    speakSeconds: 210,
    prompt:
      'Vous venez d’emménager dans un nouveau quartier à Montréal et vous souhaitez vous inscrire dans un centre sportif municipal. Vous vous adressez à l’agent(e) d’accueil pour obtenir des renseignements précis.',
    rolePlayContext:
      'L’examinateur joue le rôle de l’agent(e) d’accueil du centre sportif. Posez des questions précises sur les activités (natation, badminton), les horaires du soir, les tarifs pour les résidents, les documents nécessaires et les modalités d’annulation.',
    examinerFollowUps: [
      'Quel sport souhaitez-vous pratiquer et à quelle fréquence ?',
      'Avez-vous déjà une carte de résident ou un justificatif de domicile ?',
      'Préférez-vous un abonnement mensuel sans engagement ou un forfait annuel ?',
    ],
    tips: [
      'Employez le vouvoiement et des formules de politesse adaptées (Pourriez-vous me dire..., Est-il possible de...).',
      'Variez vos questions : horaires, tarifs, équipement requis, conditions de résiliation.',
      'Réagissez aux réponses simulées de l’interlocuteur avant de conclure.',
    ],
    sampleResponse:
      'Bonjour Madame, je viens tout juste de m’installer dans le quartier et j’aimerais me renseigner sur les inscriptions au centre sportif. Je travaille jusqu’à 17 h 30 en semaine, auriez-vous donc des créneaux disponibles le soir pour la natation ou le badminton ? Par ailleurs, pourriez-vous m’indiquer la différence de tarif entre un abonnement mensuel et un forfait annuel, et s’il existe un tarif préférentiel pour les résidents de l’arrondissement ? Enfin, quels documents dois-je apporter pour finaliser mon dossier et est-il possible de suspendre l’abonnement en cas de déplacement professionnel ?',
  },
  {
    taskNumber: 3,
    title: 'Tâche 3 — Expression d’un point de vue',
    subtitle: 'Sans préparation · 4 min 30 d’argumentation structurée',
    prepSeconds: 0,
    speakSeconds: 270,
    prompt:
      '« De plus en plus de municipalités rendent les transports en commun gratuits le week-end ou pour certaines catégories de citoyens afin de réduire la pollution automobile. Pensez-vous que la gratuité totale des transports collectifs soit une solution viable et souhaitable pour les grandes villes ? »',
    examinerFollowUps: [
      'Comment financer un réseau gratuit sans dégrader la qualité du service ?',
      'La gratuité suffit-elle à convaincre les automobilistes d’abandonner leur voiture ?',
    ],
    tips: [
      'Structurez en 4 temps : reformulation du sujet + annonce du plan, arguments favorables, limites/nuances, conclusion ouverte.',
      'Illustrez chaque idée d’un exemple concret (fréquence des lignes, financement fiscal, congestion).',
      'Visez un registre soutenu et précis (il convient de noter, force est de constater, en revanche).',
    ],
    sampleResponse:
      'La question de la gratuité des transports en commun est aujourd’hui au cœur des débats urbains, face à l’urgence climatique et à la hausse du coût de la vie. À mon sens, si cette mesure présente d’indéniables atouts sociaux, elle ne saurait à elle seule résoudre les défis de la mobilité sans investissements massifs dans l’offre de service.\n\nD’une part, supprimer le coût du ticket constitue un geste fort de justice sociale pour les ménages modestes, les étudiants et les travailleurs précaires. Cela facilite l’accès à l’emploi et dynamise les commerces du centre-ville.\n\nD’autre part, plusieurs études montrent que les automobilistes renoncent rarement à leur voiture uniquement pour une question de tarif : ce qui les freine avant tout, c’est le manque de ponctualité ou la faible fréquence des bus en périphérie. Or, priver le réseau des recettes des usagers risque parfois de retarder l’achat de nouvelles rames ou l’extension des lignes de métro.\n\nEn conclusion, plutôt qu’une gratuité universelle indifférenciée, une tarification fortement solidaire couplée à une amélioration constante de la fiabilité du réseau me semble être la voie la plus efficace et la plus durable.',
  },
];
