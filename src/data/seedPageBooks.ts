import type { Textbook } from "../types/textbook";
import { createBlankPage, createPageFromTemplate, createWidget, syncBookToc } from "../utils/pageLogic";

export const CURATED_ASSETS = [
  {
    id: "asset_maths_cover",
    label: "Solides géométriques",
    url: "/src/assets/images/cover_maths_geometry_1796135445150.jpg",
  },
  {
    id: "asset_svt_cover",
    label: "Stratigraphie géologique",
    url: "/src/assets/images/cover_svt_tectonics_1796135444981.jpg",
  },
  {
    id: "asset_tectonics",
    label: "Schéma subduction des plaques",
    url: "/src/assets/images/diagram_tectonic_plates_1796135445937.jpg",
  },
  {
    id: "asset_volcano",
    label: "Coupe d'un stratovolcan",
    url: "/src/assets/images/diagram_volcano_structure_1796135447241.jpg",
  },
];

function buildFractionsCm2Book(): Textbook {
  const title = "Les fractions en Mathématiques";
  const subject = "Mathématiques";
  const gradeLevel = "CM2";
  const theme = "maths";

  const cover = createPageFromTemplate("cover", title, subject, gradeLevel, theme);
  cover.coverConfig = {
    layout: "sidebar",
    badgeTop: "Mathématiques · CM2",
    keywords: ["Je découvre", "J'apprends", "Je m'exerce", "Je m'évalue"],
    quote: "« Partager, représenter et calculer les fractions pas à pas. »",
    quoteAuthor: "Collection Réussite Scolaire",
    bottomLabel: "Conforme au programme officiel CM2",
    imageUrl: "/src/assets/images/cover_maths_geometry_1796135445150.jpg",
  };
  cover.widgets = [
    createWidget("hero_title", {
      tone: "cobalt",
      badge: "Mathématiques · CM2",
      title,
      subtitle: "Nombres, partage équitable, fractions décimales & exercices corrigés",
      frame: { x: 40, y: 72, width: 344, height: 228, zIndex: 3 },
    }),
    createWidget("remember", {
      tone: "cobalt",
      badge: "Parcours",
      title: "Dans ce manuel",
      items: ["Je découvre", "J'apprends", "Je m'exerce", "Je m'évalue"],
      frame: { x: 40, y: 432, width: 312, height: 204, zIndex: 3 },
    }),
    createWidget("quote", {
      tone: "crimson",
      badge: "Épigraphe",
      title: "",
      content: "« Les nombres gouvernent l'harmonie du partage et de la mesure. »",
      author: "Programme Cycle 3",
      frame: { x: 40, y: 770, width: 328, height: 140, zIndex: 3 },
    }),
  ];

  const titlePage = createPageFromTemplate("title_page", title, subject, gradeLevel, theme);
  const legalPage = createPageFromTemplate("legal", title, subject, gradeLevel, theme);
  const prefacePage = createPageFromTemplate("preface", title, subject, gradeLevel, theme);
  prefacePage.widgets = [
    createWidget("section_title", {
      tone: "cobalt",
      badge: "✎",
      title: "Avant-propos — Mot de l'auteur",
      frame: { x: 44, y: 80, width: 652, height: 56, zIndex: 2 },
    }),
    createWidget("paragraph", {
      tone: "cobalt",
      badge: "Éditorial",
      title: "Bienvenue en CM2 !",
      content:
        "Ce manuel consacré aux fractions t'accompagne pas à pas pour comprendre comment partager une unité en parts égales, lire et écrire une fraction, placer des fractions sur une droite graduée et résoudre des problèmes concrets.\n\nChaque leçon combine des manipulations visuelles, des exemples résolus, des astuces pour éviter les pièges et des exercices progressifs.",
      frame: { x: 44, y: 156, width: 652, height: 224, zIndex: 2 },
    }),
    createWidget("quote", {
      tone: "amber",
      badge: "Objectif",
      title: "Confiance & Rigueur",
      content: "« Comprendre une fraction avec les yeux avant de calculer avec les chiffres. »",
      author: "Mme Ndiaye & M. Martin",
      frame: { x: 44, y: 404, width: 652, height: 132, zIndex: 2 },
    }),
  ];

  const tocPage = createPageFromTemplate("toc", title, subject, gradeLevel, theme);
  const guidePage = createPageFromTemplate("guide", title, subject, gradeLevel, theme);
  const competenciesPage = createPageFromTemplate("competencies", title, subject, gradeLevel, theme);
  competenciesPage.widgets = [
    createWidget("section_title", {
      tone: "cobalt",
      badge: "✓",
      title: "Tableau des compétences — Programme CM2",
      frame: { x: 44, y: 80, width: 652, height: 56, zIndex: 2 },
    }),
    createWidget("table_compare", {
      tone: "cobalt",
      badge: "Programme",
      title: "Compétences travaillées dans le chapitre",
      tableRows: [
        ["Domaine", "Compétence attendue en fin de CM2", "Leçon / Page"],
        ["Nommer & écrire", "Lire, écrire et représenter des fractions simples (1/2, 1/3, 3/4)", "Leçon 1"],
        ["Comparer", "Comparer une fraction à l'unité (< 1, = 1, > 1)", "Leçon 1"],
        ["Calculer", "Additionner des fractions de même dénominateur", "Leçon 1"],
        ["Résoudre", "Utiliser les fractions dans des situations de partage", "Exercices"],
      ],
      frame: { x: 44, y: 156, width: 652, height: 268, zIndex: 2 },
    }),
  ];

  // B. Ouverture de chapitre
  const chapterOpener = createPageFromTemplate("chapter_opener", title, subject, gradeLevel, theme);
  chapterOpener.title = "Chapitre 1 : Les fractions simples";
  chapterOpener.chapterTitle = "Chapitre 1 — Les fractions simples";
  chapterOpener.openerConfig = {
    partLabel: "Partie 1 · Nombres et calculs",
    chapterNumber: "Chapitre 1",
    subtitle: "Partager l'unité et comparer des fractions",
    quote: "« Un tout partagé en parts égales devient une fraction. »",
    quoteAuthor: "Atelier CM2",
  };
  chapterOpener.widgets = [
    createWidget("hero_title", {
      tone: "cobalt",
      badge: "Chapitre 1 · Nombres & Calculs",
      title: "Les fractions simples et décimales",
      subtitle: "Découvrir le partage équitable, le numérateur et le dénominateur",
      frame: { x: 44, y: 76, width: 652, height: 136, zIndex: 2 },
    }),
    createWidget("objectives", {
      tone: "emerald",
      pictogram: "apprends",
      title: "Objectifs pédagogiques du chapitre",
      items: [
        "Lire et écrire une fraction simple et décimale.",
        "Représenter une fraction par un disque ou une barre.",
        "Comparer une fraction à l'unité 1.",
      ],
      frame: { x: 44, y: 228, width: 316, height: 192, zIndex: 2 },
    }),
    createWidget("remember", {
      tone: "amber",
      badge: "Prérequis",
      title: "Je me rappelle",
      items: [
        "Je sais partager une collection en parts égales.",
        "Je connais les notions de moitié et de quart.",
        "Je maîtrise les tables de multiplication jusqu'à 10.",
      ],
      frame: { x: 380, y: 228, width: 316, height: 192, zIndex: 2 },
    }),
    createWidget("activity", {
      tone: "cobalt",
      pictogram: "decouvre",
      badge: "Situation-problème",
      title: "Le goûter d'anniversaire",
      content:
        "Quatre amis se partagent équitablement 3 tablettes de chocolat identiques. Chaque tablette comporte 4 carrés.",
      items: [
        "1. Combien de carrés reçoit chaque enfant ?",
        "2. Quelle fraction d'une tablette cela représente-t-il ?",
      ],
      frame: { x: 44, y: 440, width: 652, height: 176, zIndex: 2 },
    }),
    createWidget("toc_group", {
      tone: "slate",
      badge: "Plan",
      title: "Plan du chapitre",
      subtitle: "",
      tocItems: [
        { number: "1", title: "Leçon 1 : Partager l'unité, lire et écrire une fraction", pageNumber: "9" },
        { number: "2", title: "Méthode & Culture : Fractions et histoire", pageNumber: "10" },
        { number: "3", title: "Exercices progressifs (★ à ★★★)", pageNumber: "11" },
        { number: "4", title: "Je m'évalue : QCM, Vrai/Faux, Mots croisés", pageNumber: "12" },
      ],
      frame: { x: 44, y: 636, width: 652, height: 220, zIndex: 2 },
    }),
  ];

  // C. Leçon 1 (Cours structuré + fraction visuelle + formule + piège)
  const lessonPage = createPageFromTemplate("course", title, subject, gradeLevel, theme);
  lessonPage.title = "Leçon 1 : Partager une unité";
  lessonPage.runningHeaderLeft = "Chapitre 1 · Les fractions simples";
  lessonPage.runningHeaderRight = "Leçon 1";
  lessonPage.widgets = [
    createWidget("section_title", {
      tone: "cobalt",
      badge: "1",
      title: "Partager une unité et écrire une fraction",
      frame: { x: 44, y: 76, width: 652, height: 54, zIndex: 2 },
    }),
    createWidget("objectives", {
      tone: "emerald",
      pictogram: "apprends",
      title: "À la fin de cette leçon, je serai capable de...",
      items: [
        "Identifier le numérateur et le dénominateur.",
        "Lire une fraction représentée sur une barre ou un disque.",
      ],
      frame: { x: 44, y: 144, width: 376, height: 148, zIndex: 2 },
    }),
    createWidget("vocabulary", {
      tone: "slate",
      title: "Vocabulaire clé",
      vocabEntries: [
        { term: "Numérateur", definition: "nombre du haut (parts prises)." },
        { term: "Dénominateur", definition: "nombre du bas (total de parts égales)." },
      ],
      frame: { x: 436, y: 144, width: 260, height: 148, zIndex: 2 },
    }),
    createWidget("definition", {
      tone: "amber",
      pictogram: "apprends",
      badge: "Définition",
      title: "Qu'est-ce qu'une fraction ?",
      content:
        "Lorsqu'on partage une unité en parts égales et qu'on prend un certain nombre de ces parts, on obtient une fraction : numérateur / dénominateur.",
      frame: { x: 44, y: 308, width: 376, height: 148, zIndex: 2 },
    }),
    createWidget("fraction_visual", {
      tone: "cobalt",
      badge: "Figure",
      title: "Trois quarts (3/4)",
      content: "3 parts coloriées sur 4 parts égales.",
      fraction: { numerator: 3, denominator: 4, shape: "bar", label: "3/4 de l'unité" },
      frame: { x: 436, y: 308, width: 260, height: 148, zIndex: 2 },
    }),
    createWidget("math_formula", {
      tone: "cobalt",
      badge: "Règle & Formule",
      title: "Additionner deux fractions de même dénominateur",
      content: "a/b + c/b = (a + c)/b   →   2/5 + 1/5 = 3/5",
      subtitle: "On additionne uniquement les numérateurs et on garde le même dénominateur.",
      frame: { x: 44, y: 472, width: 652, height: 128, zIndex: 2 },
    }),
    createWidget("example", {
      tone: "emerald",
      badge: "Exemple résolu",
      title: "Calculer une part restante",
      content: "Une pizza est coupée en 8 parts égales. Samir mange 3 parts.",
      items: [
        "Étape 1 : L'unité complète vaut 8/8.",
        "Étape 2 : On retire 3/8 : 8/8 - 3/8 = 5/8.",
        "Étape 3 : Il reste donc cinq huitièmes (5/8) de la pizza.",
      ],
      frame: { x: 44, y: 616, width: 376, height: 184, zIndex: 2 },
    }),
    createWidget("warning", {
      tone: "crimson",
      badge: "Attention",
      title: "Piège à éviter !",
      content:
        "Attention ! Plus le dénominateur est grand, plus les parts sont petites : 1/4 < 1/2 ! Et on n'additionne jamais les dénominateurs entre eux.",
      frame: { x: 436, y: 616, width: 260, height: 184, zIndex: 2 },
    }),
    createWidget("culture", {
      tone: "purple",
      badge: "Culture & Histoire",
      title: "Les fractions en Égypte antique",
      content:
        "Il y a plus de 3 500 ans, les scribes égyptiens notaient déjà les fractions sur papyrus (papyrus Rhind) pour partager les récoltes de blé.",
      frame: { x: 44, y: 816, width: 652, height: 120, zIndex: 2 },
    }),
  ];

  // C2. Méthode, Expérience & Langue/Dialogue
  const methodPage = createPageFromTemplate("method", title, subject, gradeLevel, theme);
  methodPage.title = "Leçon 2 : Expérience & Représentation";
  methodPage.runningHeaderLeft = "Chapitre 1 · Les fractions simples";
  methodPage.runningHeaderRight = "Méthode";
  methodPage.widgets = [
    createWidget("section_title", {
      tone: "cobalt",
      badge: "2",
      title: "Observer et manipuler des fractions",
      frame: { x: 44, y: 76, width: 652, height: 54, zIndex: 2 },
    }),
    createWidget("dialogue", {
      tone: "purple",
      pictogram: "decouvre",
      badge: "Situation orale",
      title: "Dialogue en classe",
      dialogueLines: [
        { speaker: "Amina", text: "J'ai rempli le verre doseur aux trois quarts (3/4)." },
        { speaker: "Léo", text: "Pour arriver à 1 litre entier (4/4), il suffit d'ajouter encore 1/4 !" },
      ],
      frame: { x: 44, y: 146, width: 652, height: 148, zIndex: 2 },
    }),
    createWidget("science_experiment", {
      tone: "emerald",
      pictogram: "decouvre",
      badge: "Manipulation",
      title: "Atelier pratique : les fractions de liquide",
      experiment: {
        materials: "1 verre doseur gradué en quarts, 1 L d'eau colorée.",
        steps: [
          "Verser 1/4 de litre dans le premier gobelet.",
          "Verser 2/4 de litre dans le deuxième gobelet.",
          "Réunir les deux contenus et lire la graduation totale.",
        ],
        observation: "Le niveau atteint exactement 3/4 de litre.",
        conclusion: "1/4 + 2/4 = 3/4 : il manque encore 1/4 pour obtenir 1 litre.",
      },
      frame: { x: 44, y: 310, width: 652, height: 244, zIndex: 2 },
    }),
    createWidget("fraction_visual", {
      tone: "amber",
      badge: "Disque",
      title: "Représentation circulaire",
      content: "Deux tiers (2/3) du disque sont coloriés.",
      fraction: { numerator: 2, denominator: 3, shape: "circle", label: "2/3" },
      frame: { x: 44, y: 572, width: 316, height: 176, zIndex: 2 },
    }),
    createWidget("tip", {
      tone: "cobalt",
      badge: "Astuce",
      title: "Lire rapidement une fraction",
      content:
        "Retiens les 3 noms spéciaux : /2 se lit « demi », /3 se lit « tiers », /4 se lit « quart ». Pour tous les autres, ajoute « -ième » (cinquième, dixième...).",
      frame: { x: 380, y: 572, width: 316, height: 176, zIndex: 2 },
    }),
  ];

  // C3. Exercices progressifs + Tableau à compléter + Graphique
  const exercisesPage = createPageFromTemplate("exercises", title, subject, gradeLevel, theme);
  exercisesPage.title = "Exercices d'entraînement";
  exercisesPage.runningHeaderLeft = "Chapitre 1 · Les fractions simples";
  exercisesPage.runningHeaderRight = "Exercices";
  exercisesPage.widgets = [
    createWidget("section_title", {
      tone: "cobalt",
      badge: "3",
      title: "Activités d'entraînement progressives",
      frame: { x: 44, y: 76, width: 652, height: 54, zIndex: 2 },
    }),
    createWidget("exercise", {
      tone: "cobalt",
      pictogram: "exerce",
      badge: "Exercice",
      title: "Lire et écrire en chiffres",
      content: "Écris chaque fraction en chiffres :",
      items: [
        "a) trois cinquièmes   b) un quart   c) cinq huitièmes   d) sept dixièmes",
      ],
      difficulty: 1,
      frame: { x: 44, y: 146, width: 652, height: 132, zIndex: 2 },
    }),
    createWidget("table_fill", {
      tone: "amber",
      pictogram: "exerce",
      badge: "À compléter",
      title: "Tableau des fractions et compléments à 1",
      content: "Complète les cases vides pour obtenir l'unité (1) :",
      tableRows: [
        ["Fraction donnée", "Complément pour faire 1", "Somme"],
        ["1/4", "3/4", "4/4 = 1"],
        ["2/5", "", "5/5 = 1"],
        ["5/8", "", "8/8 = 1"],
      ],
      frame: { x: 44, y: 294, width: 652, height: 184, zIndex: 2 },
    }),
    createWidget("exercise", {
      tone: "crimson",
      pictogram: "exerce",
      badge: "Exercice",
      title: "Problème de partage (niveau avancé)",
      content:
        "Dans une classe de 24 élèves, 1/4 des élèves vient à vélo, 1/2 vient à pied et les autres prennent le bus.",
      items: [
        "1. Calcule le nombre d'élèves qui viennent à vélo.",
        "2. Calcule le nombre d'élèves qui viennent à pied.",
        "3. Quelle fraction de la classe prend le bus ?",
      ],
      difficulty: 3,
      frame: { x: 44, y: 494, width: 376, height: 212, zIndex: 2 },
    }),
    createWidget("chart", {
      tone: "cobalt",
      badge: "Graphique",
      title: "Parts des modes de transport (%)",
      content: "Répartition sur 100 élèves :",
      chartData: [
        { label: "À pied (1/2)", value: 50 },
        { label: "Vélo (1/4)", value: 25 },
        { label: "Bus (1/4)", value: 25 },
      ],
      frame: { x: 436, y: 494, width: 260, height: 212, zIndex: 2 },
    }),
  ];

  // C4. Évaluation / Quiz (QCM + Vrai/Faux + Texte à trous + Relier + Mots croisés)
  const evaluationPage = createPageFromTemplate("evaluation", title, subject, gradeLevel, theme);
  evaluationPage.title = "Je m'évalue (Quiz)";
  evaluationPage.runningHeaderLeft = "Chapitre 1 · Les fractions simples";
  evaluationPage.runningHeaderRight = "Évaluation";
  evaluationPage.widgets = [
    createWidget("section_title", {
      tone: "purple",
      badge: "✓",
      title: "Je m'évalue — Quiz & Jeux pédagogiques",
      frame: { x: 44, y: 76, width: 652, height: 54, zIndex: 2 },
    }),
    createWidget("quiz_qcm", {
      tone: "purple",
      pictogram: "evalue",
      badge: "QCM",
      title: "Quelle fraction est égale à 1 ?",
      content: "Choisis l'unique bonne réponse :",
      qcmChoices: [
        { label: "3/4", correct: false },
        { label: "5/5", correct: true },
        { label: "6/4", correct: false },
        { label: "1/5", correct: false },
      ],
      frame: { x: 44, y: 146, width: 316, height: 224, zIndex: 2 },
    }),
    createWidget("true_false", {
      tone: "emerald",
      pictogram: "evalue",
      badge: "Vrai / Faux",
      title: "Vrai ou Faux ?",
      content: "Coche la bonne réponse :",
      tfItems: [
        { statement: "2/4 est égal à la moitié (1/2).", answer: true },
        { statement: "1/8 est plus grand que 1/2.", answer: false },
        { statement: "Dans 3/7, 7 est le dénominateur.", answer: true },
      ],
      frame: { x: 380, y: 146, width: 316, height: 224, zIndex: 2 },
    }),
    createWidget("fill_blanks", {
      tone: "cobalt",
      pictogram: "exerce",
      badge: "Texte à trous",
      title: "Complète la définition",
      content:
        "Dans la fraction 3/4, le [numérateur] est 3 et le [dénominateur] est 4. Si l'on ajoute 1/4, on obtient une [unité] complète.",
      items: ["numérateur", "dénominateur", "unité", "moitié"],
      frame: { x: 44, y: 386, width: 316, height: 212, zIndex: 2 },
    }),
    createWidget("matching", {
      tone: "amber",
      pictogram: "exerce",
      badge: "Relier",
      title: "Associe chaque fraction à son nom",
      matchingPairs: [
        { left: "1/2", right: "Un demi" },
        { left: "1/3", right: "Un tiers" },
        { left: "3/4", right: "Trois quarts" },
      ],
      frame: { x: 380, y: 386, width: 316, height: 212, zIndex: 2 },
    }),
    createWidget("classification", {
      tone: "cobalt",
      pictogram: "exerce",
      badge: "Classement",
      title: "Compare ces fractions à 1",
      content: "À classer : 1/3 · 4/4 · 7/5 · 2/9 · 8/8 · 9/4",
      classificationGroups: [
        { title: "Inférieures à 1", items: ["1/3", "2/9"] },
        { title: "Égales à 1", items: ["4/4", "8/8"] },
        { title: "Supérieures à 1", items: ["7/5", "9/4"] },
      ],
      frame: { x: 44, y: 616, width: 652, height: 196, zIndex: 2 },
    }),
  ];

  // C5. Corrigés (Version enseignant masquable)
  const answersPage = createPageFromTemplate("answers", title, subject, gradeLevel, theme);
  answersPage.title = "Corrigés (Enseignant)";
  answersPage.widgets = [
    createWidget("section_title", {
      tone: "emerald",
      badge: "✓",
      title: "Corrigés des exercices & de l'évaluation",
      frame: { x: 44, y: 76, width: 652, height: 54, zIndex: 2 },
    }),
    createWidget("answer", {
      tone: "emerald",
      badge: "Exercice 1 & Tableau",
      title: "Corrigé — Écriture et compléments",
      content: "Écriture en chiffres et compléments à 1 :",
      items: [
        "Ex. 1 : a) 3/5   b) 1/4   c) 5/8   d) 7/10",
        "Tableau : 2/5 + 3/5 = 5/5 = 1  |  5/8 + 3/8 = 8/8 = 1",
      ],
      frame: { x: 44, y: 148, width: 652, height: 176, zIndex: 2 },
    }),
    createWidget("answer", {
      tone: "emerald",
      badge: "Exercice 2",
      title: "Corrigé — Problème des 24 élèves",
      content: "Démarche complète :",
      items: [
        "1. Vélo : 24 ÷ 4 = 6 élèves.",
        "2. À pied : 24 ÷ 2 = 12 élèves.",
        "3. Reste en bus : 24 - (6 + 12) = 6 élèves, soit 1/4 de la classe.",
      ],
      frame: { x: 44, y: 342, width: 652, height: 204, zIndex: 2 },
    }),
  ];

  // D. Pages de fin de manuel
  const summaryPage = createPageFromTemplate("summary", title, subject, gradeLevel, theme);
  summaryPage.widgets = [
    createWidget("section_title", {
      tone: "cobalt",
      badge: "Bilan",
      title: "L'essentiel du chapitre en carte mentale",
      frame: { x: 44, y: 76, width: 652, height: 54, zIndex: 2 },
    }),
    createWidget("mindmap", {
      tone: "emerald",
      badge: "Carte mentale",
      title: "Synthèse visuelle : Les fractions",
      content: "FRACTIONS",
      mindmapBranches: [
        { topic: "Vocabulaire", notes: ["Numérateur (haut)", "Dénominateur (bas)"] },
        { topic: "Comparer à 1", notes: ["n < d → < 1", "n = d → = 1"] },
        { topic: "Addition", notes: ["Même dénominateur", "a/b + c/b = (a+c)/b"] },
        { topic: "Sens courant", notes: ["1/2 = moitié", "1/4 = quart"] },
      ],
      frame: { x: 44, y: 148, width: 652, height: 268, zIndex: 2 },
    }),
    createWidget("crossword", {
      tone: "purple",
      badge: "Mots croisés",
      title: "Mots croisés bilan",
      crosswordClues: [
        { direction: "H", number: 1, clue: "Nombre du haut d'une fraction", answer: "NUMERATEUR" },
        { direction: "V", number: 2, clue: "Fraction égale à 1/2", answer: "MOITIE" },
        { direction: "H", number: 3, clue: "Une part sur quatre", answer: "QUART" },
      ],
      frame: { x: 44, y: 436, width: 652, height: 236, zIndex: 2 },
    }),
  ];

  const examPage = createPageFromTemplate("exam", title, subject, gradeLevel, theme);
  const glossaryPage = createPageFromTemplate("glossary", title, subject, gradeLevel, theme);
  glossaryPage.widgets = [
    createWidget("section_title", {
      tone: "cobalt",
      badge: "A–Z",
      title: "Lexique mathématique CM2",
      frame: { x: 44, y: 76, width: 652, height: 54, zIndex: 2 },
    }),
    createWidget("vocabulary", {
      tone: "slate",
      title: "Définitions essentielles",
      vocabEntries: [
        { term: "Dénominateur", definition: "Nombre situé sous la barre de fraction ; il indique en combien de parts égales l'unité est divisée." },
        { term: "Fraction décimale", definition: "Fraction dont le dénominateur est 10, 100 ou 1 000." },
        { term: "Numérateur", definition: "Nombre situé au-dessus de la barre de fraction ; il indique le nombre de parts considérées." },
        { term: "Unité", definition: "Le tout de référence (1), par exemple 4/4 ou 10/10." },
      ],
      frame: { x: 44, y: 148, width: 652, height: 280, zIndex: 2 },
    }),
  ];

  const biblioPage = createPageFromTemplate("bibliography", title, subject, gradeLevel, theme);
  const annexesPage = createPageFromTemplate("annexes", title, subject, gradeLevel, theme);
  const backCover = createPageFromTemplate("back_cover", title, subject, gradeLevel, theme);

  const book: Textbook = {
    id: "book_fractions_cm2",
    title,
    subtitle: "Cours · Activités visuelles · Exercices progressifs · Corrigés",
    subject,
    gradeLevel,
    country: "Programme officiel (Cycle 3)",
    language: "Français",
    author: "Mme Ndiaye & M. Martin",
    publisher: "Atelier Manuel Éditions",
    schoolName: "École Élémentaire Jean Moulin",
    academicYear: "2026–2027",
    collectionTheme: "maths",
    kidFriendlyFont: true,
    showPageNumbers: true,
    showAnswers: true,
    updatedAt: "2026-12-01T09:00:00.000Z",
    pages: [
      cover,
      titlePage,
      legalPage,
      prefacePage,
      tocPage,
      guidePage,
      competenciesPage,
      chapterOpener,
      lessonPage,
      methodPage,
      exercisesPage,
      evaluationPage,
      answersPage,
      summaryPage,
      examPage,
      glossaryPage,
      biblioPage,
      annexesPage,
      backCover,
    ],
  };

  return syncBookToc(book);
}

export const SEED_PAGE_BOOKS: Textbook[] = [
  buildFractionsCm2Book(),
  {
    id: "book_vierge_initial",
    title: "Mon manuel vierge",
    subtitle: "Feuilles A4 blanches prêtes à composer",
    subject: "Libre",
    gradeLevel: "Tous niveaux",
    country: "",
    language: "Français",
    author: "",
    publisher: "",
    schoolName: "",
    academicYear: "2026–2027",
    collectionTheme: "maths",
    kidFriendlyFont: true,
    showPageNumbers: true,
    showAnswers: true,
    updatedAt: "2026-12-01T08:00:00.000Z",
    pages: [createBlankPage(1), createBlankPage(2)],
  },
];
