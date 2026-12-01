import type { PageWidget, WidgetFrame, WidgetTone } from "../types/textbook";

export type SpecialElementCategoryId =
  | "geometrie"
  | "fleches"
  | "lignes"
  | "encadres"
  | "bandeaux"
  | "decoratifs"
  | "navigation"
  | "exercices"
  | "infographie"
  | "images"
  | "icones"
  | "mise_en_page"
  | "speciaux";

export interface SpecialCategoryMeta {
  id: SpecialElementCategoryId;
  order: number;
  label: string;
  shortLabel: string;
  count: number;
}

export interface SpecialElementDef {
  num: number;
  id: string;
  label: string;
  category: SpecialElementCategoryId;
  defaultWidth: number;
  defaultHeight: number;
  defaultTone: WidgetTone;
  defaultFill?: string;
  defaultStroke?: string;
  defaultBadge?: string;
  defaultTitle?: string;
  defaultSubtitle?: string;
  defaultContent?: string;
  defaultItems?: string[];
  usesItems?: boolean;
  usesImage?: boolean;
  usesSvg?: boolean;
}

export const SPECIAL_CATEGORIES: SpecialCategoryMeta[] = [
  { id: "geometrie", order: 1, label: "1. Formes géométriques", shortLabel: "Géométrie", count: 30 },
  { id: "fleches", order: 2, label: "2. Flèches", shortLabel: "Flèches", count: 15 },
  { id: "lignes", order: 3, label: "3. Lignes et séparateurs", shortLabel: "Lignes", count: 15 },
  { id: "encadres", order: 4, label: "4. Encadrés pédagogiques", shortLabel: "Encadrés", count: 20 },
  { id: "bandeaux", order: 5, label: "5. Bandeaux et titres", shortLabel: "Bandeaux", count: 18 },
  { id: "decoratifs", order: 6, label: "6. Éléments décoratifs", shortLabel: "Décoratifs", count: 22 },
  { id: "navigation", order: 7, label: "7. Éléments de navigation", shortLabel: "Navigation", count: 14 },
  { id: "exercices", order: 8, label: "8. Éléments d'exercices", shortLabel: "Exercices", count: 21 },
  { id: "infographie", order: 9, label: "9. Éléments d'infographie", shortLabel: "Infographie", count: 20 },
  { id: "images", order: 10, label: "10. Présentation des images", shortLabel: "Images", count: 17 },
  { id: "icones", order: 11, label: "11. Icônes et pictogrammes", shortLabel: "Icônes", count: 18 },
  { id: "mise_en_page", order: 12, label: "12. Mise en page avancée", shortLabel: "Mise en page", count: 15 },
  { id: "speciaux", order: 13, label: "13. Éléments spéciaux", shortLabel: "Spéciaux", count: 15 },
];

const DEFAULT_SVG_SAMPLE = `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="144" height="104" rx="14" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="3"/>
  <circle cx="52" cy="54" r="22" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="2.5"/>
  <polygon points="82,92 114,32 142,92" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`;

export const SPECIAL_ELEMENTS: SpecialElementDef[] = [
  // ================= 1. Formes géométriques (1–30) =================
  { num: 1, id: "g_001_carre", label: "Carré", category: "geometrie", defaultWidth: 136, defaultHeight: 136, defaultTone: "cobalt", defaultTitle: "" },
  { num: 2, id: "g_002_rectangle", label: "Rectangle", category: "geometrie", defaultWidth: 216, defaultHeight: 120, defaultTone: "cobalt", defaultTitle: "" },
  { num: 3, id: "g_003_rectangle_arrondi", label: "Rectangle arrondi", category: "geometrie", defaultWidth: 216, defaultHeight: 120, defaultTone: "cobalt", defaultTitle: "" },
  { num: 4, id: "g_004_cercle", label: "Cercle", category: "geometrie", defaultWidth: 136, defaultHeight: 136, defaultTone: "cobalt", defaultTitle: "" },
  { num: 5, id: "g_005_ellipse", label: "Ellipse", category: "geometrie", defaultWidth: 208, defaultHeight: 120, defaultTone: "cobalt", defaultTitle: "" },
  { num: 6, id: "g_006_triangle", label: "Triangle", category: "geometrie", defaultWidth: 152, defaultHeight: 136, defaultTone: "emerald", defaultTitle: "" },
  { num: 7, id: "g_007_triangle_inverse", label: "Triangle inversé", category: "geometrie", defaultWidth: 152, defaultHeight: 136, defaultTone: "emerald", defaultTitle: "" },
  { num: 8, id: "g_008_triangle_rectangle", label: "Triangle rectangle", category: "geometrie", defaultWidth: 152, defaultHeight: 136, defaultTone: "emerald", defaultTitle: "" },
  { num: 9, id: "g_009_losange", label: "Losange", category: "geometrie", defaultWidth: 152, defaultHeight: 136, defaultTone: "amber", defaultTitle: "" },
  { num: 10, id: "g_010_trapeze", label: "Trapèze", category: "geometrie", defaultWidth: 200, defaultHeight: 120, defaultTone: "amber", defaultTitle: "" },
  { num: 11, id: "g_011_parallelogramme", label: "Parallélogramme", category: "geometrie", defaultWidth: 208, defaultHeight: 120, defaultTone: "cobalt", defaultTitle: "" },
  { num: 12, id: "g_012_pentagone", label: "Pentagone", category: "geometrie", defaultWidth: 144, defaultHeight: 144, defaultTone: "purple", defaultTitle: "" },
  { num: 13, id: "g_013_hexagone", label: "Hexagone", category: "geometrie", defaultWidth: 152, defaultHeight: 136, defaultTone: "purple", defaultTitle: "" },
  { num: 14, id: "g_014_octogone", label: "Octogone", category: "geometrie", defaultWidth: 144, defaultHeight: 144, defaultTone: "navy", defaultTitle: "" },
  { num: 15, id: "g_015_polygone_personnalise", label: "Polygone personnalisé", category: "geometrie", defaultWidth: 152, defaultHeight: 144, defaultTone: "navy", defaultTitle: "" },
  { num: 16, id: "g_016_etoile_5", label: "Étoile à 5 branches", category: "geometrie", defaultWidth: 144, defaultHeight: 144, defaultTone: "amber", defaultTitle: "" },
  { num: 17, id: "g_017_etoile_6", label: "Étoile à 6 branches", category: "geometrie", defaultWidth: 144, defaultHeight: 144, defaultTone: "amber", defaultTitle: "" },
  { num: 18, id: "g_018_etoile_8", label: "Étoile à 8 branches", category: "geometrie", defaultWidth: 144, defaultHeight: 144, defaultTone: "amber", defaultTitle: "" },
  { num: 19, id: "g_019_demi_cercle", label: "Demi-cercle", category: "geometrie", defaultWidth: 184, defaultHeight: 104, defaultTone: "cobalt", defaultTitle: "" },
  { num: 20, id: "g_020_quart_cercle", label: "Quart de cercle", category: "geometrie", defaultWidth: 136, defaultHeight: 136, defaultTone: "cobalt", defaultTitle: "" },
  { num: 21, id: "g_021_anneau", label: "Anneau", category: "geometrie", defaultWidth: 136, defaultHeight: 136, defaultTone: "cobalt", defaultTitle: "" },
  { num: 22, id: "g_022_croissant", label: "Croissant", category: "geometrie", defaultWidth: 136, defaultHeight: 136, defaultTone: "amber", defaultTitle: "" },
  { num: 23, id: "g_023_coeur", label: "Cœur", category: "geometrie", defaultWidth: 144, defaultHeight: 136, defaultTone: "crimson", defaultTitle: "" },
  { num: 24, id: "g_024_nuage", label: "Nuage", category: "geometrie", defaultWidth: 200, defaultHeight: 128, defaultTone: "cobalt", defaultTitle: "" },
  { num: 25, id: "g_025_goutte", label: "Goutte", category: "geometrie", defaultWidth: 120, defaultHeight: 144, defaultTone: "cobalt", defaultTitle: "" },
  { num: 26, id: "g_026_capsule", label: "Capsule", category: "geometrie", defaultWidth: 208, defaultHeight: 88, defaultTone: "emerald", defaultTitle: "" },
  { num: 27, id: "g_027_croix", label: "Croix", category: "geometrie", defaultWidth: 128, defaultHeight: 128, defaultTone: "crimson", defaultTitle: "" },
  { num: 28, id: "g_028_plus", label: "Plus", category: "geometrie", defaultWidth: 120, defaultHeight: 120, defaultTone: "emerald", defaultTitle: "" },
  { num: 29, id: "g_029_moins", label: "Moins", category: "geometrie", defaultWidth: 144, defaultHeight: 72, defaultTone: "slate", defaultTitle: "" },
  { num: 30, id: "g_030_forme_libre", label: "Forme libre", category: "geometrie", defaultWidth: 184, defaultHeight: 136, defaultTone: "purple", defaultTitle: "" },

  // ================= 2. Flèches (31–45) =================
  { num: 31, id: "g_031_fleche_droite", label: "Flèche droite", category: "fleches", defaultWidth: 200, defaultHeight: 64, defaultTone: "cobalt", defaultTitle: "" },
  { num: 32, id: "g_032_fleche_gauche", label: "Flèche gauche", category: "fleches", defaultWidth: 200, defaultHeight: 64, defaultTone: "cobalt", defaultTitle: "" },
  { num: 33, id: "g_033_fleche_haut", label: "Flèche haut", category: "fleches", defaultWidth: 88, defaultHeight: 144, defaultTone: "cobalt", defaultTitle: "" },
  { num: 34, id: "g_034_fleche_bas", label: "Flèche bas", category: "fleches", defaultWidth: 88, defaultHeight: 144, defaultTone: "cobalt", defaultTitle: "" },
  { num: 35, id: "g_035_fleche_double", label: "Flèche double", category: "fleches", defaultWidth: 224, defaultHeight: 64, defaultTone: "cobalt", defaultTitle: "" },
  { num: 36, id: "g_036_fleche_courbee", label: "Flèche courbée", category: "fleches", defaultWidth: 192, defaultHeight: 104, defaultTone: "crimson", defaultTitle: "" },
  { num: 37, id: "g_037_fleche_circulaire", label: "Flèche circulaire", category: "fleches", defaultWidth: 136, defaultHeight: 136, defaultTone: "emerald", defaultTitle: "" },
  { num: 38, id: "g_038_fleche_angle", label: "Flèche en angle", category: "fleches", defaultWidth: 168, defaultHeight: 120, defaultTone: "navy", defaultTitle: "" },
  { num: 39, id: "g_039_fleche_epaisse", label: "Flèche épaisse", category: "fleches", defaultWidth: 216, defaultHeight: 80, defaultTone: "navy", defaultTitle: "" },
  { num: 40, id: "g_040_fleche_fine", label: "Flèche fine", category: "fleches", defaultWidth: 216, defaultHeight: 48, defaultTone: "slate", defaultTitle: "" },
  { num: 41, id: "g_041_fleche_ruban", label: "Flèche en ruban", category: "fleches", defaultWidth: 240, defaultHeight: 72, defaultTone: "amber", defaultTitle: "Étape clé" },
  { num: 42, id: "g_042_fleche_processus", label: "Flèche de processus", category: "fleches", defaultWidth: 360, defaultHeight: 80, defaultTone: "cobalt", defaultItems: ["Analyser", "Calculer", "Conclure"], usesItems: true },
  { num: 43, id: "g_043_fleche_liaison", label: "Flèche de liaison", category: "fleches", defaultWidth: 200, defaultHeight: 104, defaultTone: "slate", defaultTitle: "" },
  { num: 44, id: "g_044_fleche_multidirectionnelle", label: "Flèche multidirectionnelle", category: "fleches", defaultWidth: 144, defaultHeight: 144, defaultTone: "purple", defaultTitle: "" },
  { num: 45, id: "g_045_fleche_arc", label: "Flèche en arc", category: "fleches", defaultWidth: 200, defaultHeight: 104, defaultTone: "emerald", defaultTitle: "" },

  // ================= 3. Lignes et séparateurs (46–60) =================
  { num: 46, id: "g_046_ligne_horizontale", label: "Ligne horizontale", category: "lignes", defaultWidth: 360, defaultHeight: 40, defaultTone: "slate", defaultTitle: "" },
  { num: 47, id: "g_047_ligne_verticale", label: "Ligne verticale", category: "lignes", defaultWidth: 80, defaultHeight: 200, defaultTone: "slate", defaultTitle: "" },
  { num: 48, id: "g_048_ligne_diagonale", label: "Ligne diagonale", category: "lignes", defaultWidth: 200, defaultHeight: 120, defaultTone: "slate", defaultTitle: "" },
  { num: 49, id: "g_049_ligne_pointillee", label: "Ligne pointillée", category: "lignes", defaultWidth: 360, defaultHeight: 40, defaultTone: "cobalt", defaultTitle: "" },
  { num: 50, id: "g_050_ligne_discontinue", label: "Ligne discontinue", category: "lignes", defaultWidth: 360, defaultHeight: 40, defaultTone: "cobalt", defaultTitle: "" },
  { num: 51, id: "g_051_ligne_ondulee", label: "Ligne ondulée", category: "lignes", defaultWidth: 360, defaultHeight: 44, defaultTone: "emerald", defaultTitle: "" },
  { num: 52, id: "g_052_ligne_courbee", label: "Ligne courbée", category: "lignes", defaultWidth: 320, defaultHeight: 72, defaultTone: "purple", defaultTitle: "" },
  { num: 53, id: "g_053_ligne_double", label: "Ligne double", category: "lignes", defaultWidth: 360, defaultHeight: 40, defaultTone: "navy", defaultTitle: "" },
  { num: 54, id: "g_054_ligne_fleche", label: "Ligne avec flèche", category: "lignes", defaultWidth: 320, defaultHeight: 44, defaultTone: "cobalt", defaultTitle: "" },
  { num: 55, id: "g_055_ligne_deux_fleches", label: "Ligne avec deux flèches", category: "lignes", defaultWidth: 320, defaultHeight: 44, defaultTone: "cobalt", defaultTitle: "" },
  { num: 56, id: "g_056_separateur_decoratif", label: "Séparateur décoratif", category: "lignes", defaultWidth: 420, defaultHeight: 48, defaultTone: "navy", defaultTitle: "" },
  { num: 57, id: "g_057_separateur_floral", label: "Séparateur floral", category: "lignes", defaultWidth: 420, defaultHeight: 52, defaultTone: "emerald", defaultTitle: "" },
  { num: 58, id: "g_058_separateur_geometrique", label: "Séparateur géométrique", category: "lignes", defaultWidth: 420, defaultHeight: 48, defaultTone: "amber", defaultTitle: "" },
  { num: 59, id: "g_059_separateur_ornements", label: "Séparateur avec ornements", category: "lignes", defaultWidth: 420, defaultHeight: 52, defaultTone: "crimson", defaultTitle: "" },
  { num: 60, id: "g_060_separateur_zigzag", label: "Séparateur en zigzag", category: "lignes", defaultWidth: 400, defaultHeight: 44, defaultTone: "cobalt", defaultTitle: "" },

  // ================= 4. Encadrés pédagogiques (61–80) =================
  { num: 61, id: "g_061_encadre_retenir", label: "Encadré À retenir", category: "encadres", defaultWidth: 360, defaultHeight: 136, defaultTone: "amber", defaultBadge: "À retenir", defaultTitle: "L'essentiel de la leçon", defaultContent: "Synthèse claire des notions fondamentales à mémoriser." },
  { num: 62, id: "g_062_encadre_definition", label: "Encadré Définition", category: "encadres", defaultWidth: 360, defaultHeight: 136, defaultTone: "cobalt", defaultBadge: "Définition", defaultTitle: "Notion clé", defaultContent: "Formulation rigoureuse et accessible du concept étudié." },
  { num: 63, id: "g_063_encadre_astuce", label: "Encadré Astuce", category: "encadres", defaultWidth: 320, defaultHeight: 128, defaultTone: "emerald", defaultBadge: "Astuce", defaultTitle: "Coup de pouce", defaultContent: "Vérifiez toujours votre résultat par un ordre de grandeur." },
  { num: 64, id: "g_064_encadre_attention", label: "Encadré Attention", category: "encadres", defaultWidth: 320, defaultHeight: 128, defaultTone: "crimson", defaultBadge: "Attention", defaultTitle: "Point de vigilance", defaultContent: "Ne confondez pas les unités de mesure lors du calcul." },
  { num: 65, id: "g_065_encadre_important", label: "Encadré Important", category: "encadres", defaultWidth: 360, defaultHeight: 128, defaultTone: "navy", defaultBadge: "Important", defaultTitle: "Règle prioritaire", defaultContent: "Cette propriété s'applique dans tous les cas du programme." },
  { num: 66, id: "g_066_encadre_exemple", label: "Encadré Exemple", category: "encadres", defaultWidth: 360, defaultHeight: 136, defaultTone: "emerald", defaultBadge: "Exemple", defaultTitle: "Cas concret", defaultContent: "Application guidée étape par étape pour bien comprendre." },
  { num: 67, id: "g_067_encadre_citation", label: "Encadré Citation", category: "encadres", defaultWidth: 340, defaultHeight: 128, defaultTone: "crimson", defaultBadge: "Citation", defaultTitle: "Parole d'auteur", defaultContent: "« La culture, c'est ce qui reste quand on a tout oublié. »", defaultSubtitle: "Édouard Herriot" },
  { num: 68, id: "g_068_encadre_conseil", label: "Encadré Conseil", category: "encadres", defaultWidth: 320, defaultHeight: 128, defaultTone: "cobalt", defaultBadge: "Conseil", defaultTitle: "Pour réussir", defaultContent: "Surlignez les mots-clés de la consigne avant de commencer." },
  { num: 69, id: "g_069_encadre_methode", label: "Encadré Méthode", category: "encadres", defaultWidth: 360, defaultHeight: 148, defaultTone: "navy", defaultBadge: "Méthode", defaultTitle: "Démarche en 3 temps", defaultItems: ["1. Lire et repérer les données", "2. Appliquer la règle adaptée", "3. Rédiger et vérifier"], usesItems: true },
  { num: 70, id: "g_070_encadre_vocabulaire", label: "Encadré Vocabulaire", category: "encadres", defaultWidth: 320, defaultHeight: 144, defaultTone: "purple", defaultBadge: "Vocabulaire", defaultTitle: "Mots-clés", defaultItems: ["Hypothèse : proposition à vérifier", "Preuve : argument validé"], usesItems: true },
  { num: 71, id: "g_071_encadre_savais_tu", label: "Encadré Le savais-tu ?", category: "encadres", defaultWidth: 320, defaultHeight: 128, defaultTone: "amber", defaultBadge: "Le savais-tu ?", defaultTitle: "Anecdote curieuse", defaultContent: "Le saviez-vous ? Les premières tables numériques datent de l'Antiquité." },
  { num: 72, id: "g_072_encadre_culture", label: "Encadré Culture générale", category: "encadres", defaultWidth: 360, defaultHeight: 136, defaultTone: "purple", defaultBadge: "Culture générale", defaultTitle: "Ouverture culturelle", defaultContent: "Lien entre la notion étudiée, l'histoire et la vie quotidienne." },
  { num: 73, id: "g_073_encadre_resume", label: "Encadré Résumé", category: "encadres", defaultWidth: 360, defaultHeight: 136, defaultTone: "slate", defaultBadge: "Résumé", defaultTitle: "En bref", defaultContent: "L'idée directrice du chapitre résumée en trois lignes claires." },
  { num: 74, id: "g_074_encadre_bilan", label: "Encadré Bilan", category: "encadres", defaultWidth: 360, defaultHeight: 144, defaultTone: "navy", defaultBadge: "Bilan", defaultTitle: "Ce que je maîtrise", defaultItems: ["Je sais identifier la notion", "Je sais l'appliquer en exercice"], usesItems: true },
  { num: 75, id: "g_075_encadre_objectifs", label: "Encadré Objectifs", category: "encadres", defaultWidth: 360, defaultHeight: 144, defaultTone: "emerald", defaultBadge: "Objectifs", defaultTitle: "Cap sur la leçon", defaultItems: ["Comprendre le principe", "S'entraîner sur des cas variés"], usesItems: true },
  { num: 76, id: "g_076_encadre_competences", label: "Encadré Compétences", category: "encadres", defaultWidth: 360, defaultHeight: 144, defaultTone: "cobalt", defaultBadge: "Compétences", defaultTitle: "Savoir-faire travaillés", defaultItems: ["Chercher et modéliser", "Raisonner et communiquer"], usesItems: true },
  { num: 77, id: "g_077_encadre_question", label: "Encadré Question", category: "encadres", defaultWidth: 320, defaultHeight: 120, defaultTone: "cobalt", defaultBadge: "Question", defaultTitle: "À toi de réfléchir", defaultContent: "Comment expliquer ce phénomène à partir de tes observations ?" },
  { num: 78, id: "g_078_encadre_reponse", label: "Encadré Réponse", category: "encadres", defaultWidth: 320, defaultHeight: 120, defaultTone: "emerald", defaultBadge: "Réponse", defaultTitle: "Élément de correction", defaultContent: "Réponse attendue rédigée avec précision et justification." },
  { num: 79, id: "g_079_encadre_erreur", label: "Encadré Erreur fréquente", category: "encadres", defaultWidth: 340, defaultHeight: 128, defaultTone: "crimson", defaultBadge: "Erreur fréquente", defaultTitle: "Piège classique", defaultContent: "Attention à ne pas oublier les parenthèses ou le signe négatif." },
  { num: 80, id: "g_080_encadre_aller_loin", label: "Encadré Pour aller plus loin", category: "encadres", defaultWidth: 360, defaultHeight: 136, defaultTone: "purple", defaultBadge: "Pour aller plus loin", defaultTitle: "Approfondissement", defaultContent: "Piste d'exploration complémentaire pour les élèves avancés." },

  // ================= 5. Bandeaux et titres (81–98) =================
  { num: 81, id: "g_081_bandeau_chapitre", label: "Bandeau de chapitre", category: "bandeaux", defaultWidth: 652, defaultHeight: 84, defaultTone: "navy", defaultBadge: "CHAPITRE 01", defaultTitle: "Intitulé du chapitre", defaultSubtitle: "Présentation thématique" },
  { num: 82, id: "g_082_bandeau_partie", label: "Bandeau de partie", category: "bandeaux", defaultWidth: 652, defaultHeight: 76, defaultTone: "cobalt", defaultBadge: "PARTIE I", defaultTitle: "Grand thème du programme" },
  { num: 83, id: "g_083_bandeau_section", label: "Bandeau de section", category: "bandeaux", defaultWidth: 520, defaultHeight: 56, defaultTone: "emerald", defaultBadge: "Section A", defaultTitle: "Titre de la section" },
  { num: 84, id: "g_084_bandeau_sous_section", label: "Bandeau de sous-section", category: "bandeaux", defaultWidth: 440, defaultHeight: 48, defaultTone: "slate", defaultBadge: "1.2", defaultTitle: "Sous-section de leçon" },
  { num: 85, id: "g_085_ruban_titre", label: "Ruban de titre", category: "bandeaux", defaultWidth: 360, defaultHeight: 68, defaultTone: "crimson", defaultTitle: "Titre en ruban" },
  { num: 86, id: "g_086_etiquette_titre", label: "Étiquette de titre", category: "bandeaux", defaultWidth: 280, defaultHeight: 56, defaultTone: "amber", defaultTitle: "Étiquette de rubrique" },
  { num: 87, id: "g_087_titre_numerote", label: "Titre numéroté", category: "bandeaux", defaultWidth: 460, defaultHeight: 56, defaultTone: "cobalt", defaultBadge: "01", defaultTitle: "Découvrir la notion" },
  { num: 88, id: "g_088_titre_icone", label: "Titre avec icône", category: "bandeaux", defaultWidth: 420, defaultHeight: 56, defaultTone: "emerald", defaultTitle: "Titre illustré d'une icône" },
  { num: 89, id: "g_089_titre_numero_cercle", label: "Titre avec numéro dans un cercle", category: "bandeaux", defaultWidth: 460, defaultHeight: 56, defaultTone: "cobalt", defaultBadge: "1", defaultTitle: "Première étape de la leçon" },
  { num: 90, id: "g_090_titre_numero_carre", label: "Titre avec numéro dans un carré", category: "bandeaux", defaultWidth: 460, defaultHeight: 56, defaultTone: "navy", defaultBadge: "2", defaultTitle: "Deuxième étape du cours" },
  { num: 91, id: "g_091_titre_fond_colore", label: "Titre avec fond coloré", category: "bandeaux", defaultWidth: 460, defaultHeight: 56, defaultTone: "cobalt", defaultTitle: "Titre sur fond coloré" },
  { num: 92, id: "g_092_titre_bordure", label: "Titre avec bordure", category: "bandeaux", defaultWidth: 460, defaultHeight: 56, defaultTone: "navy", defaultTitle: "Titre encadré" },
  { num: 93, id: "g_093_titre_degrade", label: "Titre avec dégradé", category: "bandeaux", defaultWidth: 520, defaultHeight: 64, defaultTone: "purple", defaultTitle: "Titre en dégradé éditorial" },
  { num: 94, id: "g_094_titre_ligne_decor", label: "Titre avec ligne décorative", category: "bandeaux", defaultWidth: 520, defaultHeight: 56, defaultTone: "crimson", defaultTitle: "Titre souligné avec filet" },
  { num: 95, id: "g_095_onglet_lateral", label: "Onglet latéral", category: "bandeaux", defaultWidth: 180, defaultHeight: 56, defaultTone: "cobalt", defaultBadge: "UNITÉ 1", defaultTitle: "Onglet" },
  { num: 96, id: "g_096_badge_chapitre", label: "Badge de chapitre", category: "bandeaux", defaultWidth: 168, defaultHeight: 48, defaultTone: "navy", defaultTitle: "CHAPITRE 1" },
  { num: 97, id: "g_097_badge_section", label: "Badge de section", category: "bandeaux", defaultWidth: 160, defaultHeight: 44, defaultTone: "emerald", defaultTitle: "SECTION A" },
  { num: 98, id: "g_098_badge_niveau", label: "Badge de niveau", category: "bandeaux", defaultWidth: 144, defaultHeight: 44, defaultTone: "amber", defaultTitle: "NIVEAU CM2" },

  // ================= 6. Éléments décoratifs (99–120) =================
  { num: 99, id: "g_099_cadre_simple", label: "Cadre simple", category: "decoratifs", defaultWidth: 280, defaultHeight: 152, defaultTone: "slate", defaultTitle: "" },
  { num: 100, id: "g_100_cadre_double", label: "Cadre double", category: "decoratifs", defaultWidth: 280, defaultHeight: 152, defaultTone: "navy", defaultTitle: "" },
  { num: 101, id: "g_101_cadre_arrondi", label: "Cadre arrondi", category: "decoratifs", defaultWidth: 280, defaultHeight: 152, defaultTone: "cobalt", defaultTitle: "" },
  { num: 102, id: "g_102_cadre_vintage", label: "Cadre vintage", category: "decoratifs", defaultWidth: 300, defaultHeight: 168, defaultTone: "amber", defaultTitle: "" },
  { num: 103, id: "g_103_cadre_classique", label: "Cadre classique", category: "decoratifs", defaultWidth: 300, defaultHeight: 168, defaultTone: "navy", defaultTitle: "" },
  { num: 104, id: "g_104_cadre_floral", label: "Cadre floral", category: "decoratifs", defaultWidth: 300, defaultHeight: 168, defaultTone: "emerald", defaultTitle: "" },
  { num: 105, id: "g_105_cadre_geometrique", label: "Cadre géométrique", category: "decoratifs", defaultWidth: 300, defaultHeight: 168, defaultTone: "cobalt", defaultTitle: "" },
  { num: 106, id: "g_106_cadre_dore", label: "Cadre doré", category: "decoratifs", defaultWidth: 300, defaultHeight: 168, defaultTone: "amber", defaultFill: "#FFFBEB", defaultStroke: "#B45309", defaultTitle: "" },
  { num: 107, id: "g_107_cadre_artistique", label: "Cadre artistique", category: "decoratifs", defaultWidth: 300, defaultHeight: 168, defaultTone: "purple", defaultTitle: "" },
  { num: 108, id: "g_108_coins_decoratifs", label: "Coins décoratifs", category: "decoratifs", defaultWidth: 280, defaultHeight: 160, defaultTone: "navy", defaultTitle: "" },
  { num: 109, id: "g_109_arabesques", label: "Arabesques", category: "decoratifs", defaultWidth: 240, defaultHeight: 96, defaultTone: "amber", defaultTitle: "" },
  { num: 110, id: "g_110_motifs_vegetaux", label: "Motifs végétaux", category: "decoratifs", defaultWidth: 240, defaultHeight: 96, defaultTone: "emerald", defaultTitle: "" },
  { num: 111, id: "g_111_motifs_floraux", label: "Motifs floraux", category: "decoratifs", defaultWidth: 220, defaultHeight: 112, defaultTone: "crimson", defaultTitle: "" },
  { num: 112, id: "g_112_motifs_geometriques", label: "Motifs géométriques", category: "decoratifs", defaultWidth: 260, defaultHeight: 104, defaultTone: "cobalt", defaultTitle: "" },
  { num: 113, id: "g_113_motifs_repetitifs", label: "Motifs répétitifs", category: "decoratifs", defaultWidth: 300, defaultHeight: 72, defaultTone: "slate", defaultTitle: "" },
  { num: 114, id: "g_114_ornements_classiques", label: "Ornements classiques", category: "decoratifs", defaultWidth: 240, defaultHeight: 80, defaultTone: "navy", defaultTitle: "" },
  { num: 115, id: "g_115_ornements_modernes", label: "Ornements modernes", category: "decoratifs", defaultWidth: 240, defaultHeight: 80, defaultTone: "cobalt", defaultTitle: "" },
  { num: 116, id: "g_116_rosaces", label: "Rosaces", category: "decoratifs", defaultWidth: 136, defaultHeight: 136, defaultTone: "amber", defaultTitle: "" },
  { num: 117, id: "g_117_etoiles_decoratives", label: "Étoiles décoratives", category: "decoratifs", defaultWidth: 200, defaultHeight: 96, defaultTone: "amber", defaultTitle: "" },
  { num: 118, id: "g_118_feuilles_decoratives", label: "Feuilles décoratives", category: "decoratifs", defaultWidth: 184, defaultHeight: 104, defaultTone: "emerald", defaultTitle: "" },
  { num: 119, id: "g_119_plumes_decoratives", label: "Plumes décoratives", category: "decoratifs", defaultWidth: 184, defaultHeight: 104, defaultTone: "purple", defaultTitle: "" },
  { num: 120, id: "g_120_filets_decoratifs", label: "Filets décoratifs", category: "decoratifs", defaultWidth: 340, defaultHeight: 48, defaultTone: "navy", defaultTitle: "" },

  // ================= 7. Éléments de navigation (121–134) =================
  { num: 121, id: "g_121_numero_page", label: "Numéro de page", category: "navigation", defaultWidth: 96, defaultHeight: 56, defaultTone: "navy", defaultTitle: "12" },
  { num: 122, id: "g_122_numero_chapitre", label: "Numéro de chapitre", category: "navigation", defaultWidth: 160, defaultHeight: 72, defaultTone: "cobalt", defaultBadge: "CHAPITRE", defaultTitle: "03" },
  { num: 123, id: "g_123_numero_partie", label: "Numéro de partie", category: "navigation", defaultWidth: 184, defaultHeight: 64, defaultTone: "emerald", defaultBadge: "PARTIE", defaultTitle: "II" },
  { num: 124, id: "g_124_onglet_navigation", label: "Onglet de navigation", category: "navigation", defaultWidth: 200, defaultHeight: 48, defaultTone: "cobalt", defaultTitle: "Leçon suivante →" },
  { num: 125, id: "g_125_signet", label: "Signet", category: "navigation", defaultWidth: 96, defaultHeight: 136, defaultTone: "crimson", defaultTitle: "Repère" },
  { num: 126, id: "g_126_indicateur_progression", label: "Indicateur de progression", category: "navigation", defaultWidth: 280, defaultHeight: 56, defaultTone: "emerald", defaultBadge: "3 / 5", defaultTitle: "Étape 3 sur 5" },
  { num: 127, id: "g_127_barre_progression", label: "Barre de progression", category: "navigation", defaultWidth: 320, defaultHeight: 56, defaultTone: "cobalt", defaultBadge: "75%", defaultTitle: "Avancement du module" },
  { num: 128, id: "g_128_entete_page", label: "En-tête de page", category: "navigation", defaultWidth: 652, defaultHeight: 44, defaultTone: "slate", defaultBadge: "Thème 1", defaultTitle: "Titre courant de la leçon" },
  { num: 129, id: "g_129_pied_page", label: "Pied de page", category: "navigation", defaultWidth: 652, defaultHeight: 44, defaultTone: "slate", defaultBadge: "p. 14", defaultTitle: "Manuel scolaire · Programme officiel" },
  { num: 130, id: "g_130_repere_section", label: "Repère de section", category: "navigation", defaultWidth: 220, defaultHeight: 48, defaultTone: "amber", defaultBadge: "§2", defaultTitle: "Activités guidées" },
  { num: 131, id: "g_131_marqueur_chapitre", label: "Marqueur de chapitre", category: "navigation", defaultWidth: 136, defaultHeight: 64, defaultTone: "navy", defaultBadge: "CH.", defaultTitle: "04" },
  { num: 132, id: "g_132_pastille_numerotee", label: "Pastille numérotée", category: "navigation", defaultWidth: 88, defaultHeight: 88, defaultTone: "cobalt", defaultTitle: "1" },
  { num: 133, id: "g_133_etiquette_page", label: "Étiquette de page", category: "navigation", defaultWidth: 168, defaultHeight: 48, defaultTone: "purple", defaultTitle: "Page 24" },
  { num: 134, id: "g_134_ruban_lateral", label: "Ruban latéral", category: "navigation", defaultWidth: 88, defaultHeight: 184, defaultTone: "crimson", defaultTitle: "BILAN" },

  // ================= 8. Éléments d'exercices (135–155) =================
  { num: 135, id: "g_135_case_cocher", label: "Case à cocher", category: "exercices", defaultWidth: 240, defaultHeight: 52, defaultTone: "cobalt", defaultTitle: "Réponse validée" },
  { num: 136, id: "g_136_case_reponse", label: "Case de réponse", category: "exercices", defaultWidth: 240, defaultHeight: 68, defaultTone: "slate", defaultTitle: "Ta réponse :" },
  { num: 137, id: "g_137_zone_redaction", label: "Zone de rédaction", category: "exercices", defaultWidth: 460, defaultHeight: 152, defaultTone: "cobalt", defaultTitle: "Rédige ta réponse ci-dessous :" },
  { num: 138, id: "g_138_ligne_ecriture", label: "Ligne d'écriture", category: "exercices", defaultWidth: 460, defaultHeight: 96, defaultTone: "cobalt", defaultTitle: "" },
  { num: 139, id: "g_139_zone_calcul", label: "Zone de calcul", category: "exercices", defaultWidth: 320, defaultHeight: 152, defaultTone: "slate", defaultTitle: "Pose ton calcul ici :" },
  { num: 140, id: "g_140_tableau_notation", label: "Tableau de notation", category: "exercices", defaultWidth: 340, defaultHeight: 136, defaultTone: "navy", defaultTitle: "Notation de l'exercice", defaultItems: ["Compréhension | / 4 pts", "Calcul / Raisonnement | / 4 pts", "Soin & rédaction | / 2 pts"], usesItems: true },
  { num: 141, id: "g_141_bareme", label: "Barème", category: "exercices", defaultWidth: 200, defaultHeight: 64, defaultTone: "amber", defaultBadge: "BARÈME", defaultTitle: "/ 20 points" },
  { num: 142, id: "g_142_grille_evaluation", label: "Grille d'évaluation", category: "exercices", defaultWidth: 420, defaultHeight: 152, defaultTone: "emerald", defaultTitle: "Auto-évaluation de l'élève", defaultItems: ["Je comprends la consigne", "J'applique la méthode", "Je justifie ma réponse"], usesItems: true },
  { num: 143, id: "g_143_badge_difficulte", label: "Badge de difficulté", category: "exercices", defaultWidth: 168, defaultHeight: 44, defaultTone: "amber", defaultTitle: "Niveau ★★☆" },
  { num: 144, id: "g_144_badge_facile", label: "Badge Facile", category: "exercices", defaultWidth: 136, defaultHeight: 44, defaultTone: "emerald", defaultTitle: "Facile ★" },
  { num: 145, id: "g_145_badge_moyen", label: "Badge Moyen", category: "exercices", defaultWidth: 144, defaultHeight: 44, defaultTone: "amber", defaultTitle: "Moyen ★★" },
  { num: 146, id: "g_146_badge_difficile", label: "Badge Difficile", category: "exercices", defaultWidth: 152, defaultHeight: 44, defaultTone: "crimson", defaultTitle: "Difficile ★★★" },
  { num: 147, id: "g_147_badge_bonne_reponse", label: "Badge Bonne réponse", category: "exercices", defaultWidth: 176, defaultHeight: 44, defaultTone: "emerald", defaultTitle: "Bonne réponse" },
  { num: 148, id: "g_148_badge_mauvaise_reponse", label: "Badge Mauvaise réponse", category: "exercices", defaultWidth: 192, defaultHeight: 44, defaultTone: "crimson", defaultTitle: "À corriger" },
  { num: 149, id: "g_149_zone_correction", label: "Zone de correction", category: "exercices", defaultWidth: 360, defaultHeight: 120, defaultTone: "emerald", defaultBadge: "Correction", defaultTitle: "Remarques du professeur", defaultContent: "Espace réservé aux annotations et conseils de correction." },
  { num: 150, id: "g_150_zone_reponse_attendue", label: "Zone de réponse attendue", category: "exercices", defaultWidth: 360, defaultHeight: 112, defaultTone: "cobalt", defaultBadge: "Attendu", defaultTitle: "Réponse type", defaultContent: "Phrase réponse complète attendue en fin d'exercice." },
  { num: 151, id: "g_151_numero_exercice", label: "Numéro d'exercice", category: "exercices", defaultWidth: 152, defaultHeight: 52, defaultTone: "cobalt", defaultBadge: "EX.", defaultTitle: "14" },
  { num: 152, id: "g_152_etiquette_sujet", label: "Étiquette Sujet", category: "exercices", defaultWidth: 136, defaultHeight: 44, defaultTone: "navy", defaultTitle: "Sujet A" },
  { num: 153, id: "g_153_etiquette_consigne", label: "Étiquette Consigne", category: "exercices", defaultWidth: 144, defaultHeight: 44, defaultTone: "amber", defaultTitle: "Consigne" },
  { num: 154, id: "g_154_etiquette_corrige", label: "Étiquette Corrigé", category: "exercices", defaultWidth: 136, defaultHeight: 44, defaultTone: "emerald", defaultTitle: "Corrigé" },
  { num: 155, id: "g_155_etiquette_application", label: "Étiquette Application", category: "exercices", defaultWidth: 160, defaultHeight: 44, defaultTone: "purple", defaultTitle: "Application" },

  // ================= 9. Éléments d'infographie (156–175) =================
  { num: 156, id: "g_156_frise_chronologique", label: "Frise chronologique", category: "infographie", defaultWidth: 520, defaultHeight: 136, defaultTone: "amber", defaultTitle: "Frise chronologique", defaultItems: ["1789 | Révolution", "1848 | République", "1958 | Ve République"], usesItems: true },
  { num: 157, id: "g_157_diagramme_circulaire", label: "Diagramme circulaire", category: "infographie", defaultWidth: 320, defaultHeight: 176, defaultTone: "cobalt", defaultTitle: "Répartition en %", defaultItems: ["Catégorie A | 45", "Catégorie B | 35", "Catégorie C | 20"], usesItems: true },
  { num: 158, id: "g_158_diagramme_barres", label: "Diagramme en barres", category: "infographie", defaultWidth: 340, defaultHeight: 184, defaultTone: "cobalt", defaultTitle: "Comparaison quantitative", defaultItems: ["Trim. 1 | 35", "Trim. 2 | 60", "Trim. 3 | 85", "Trim. 4 | 55"], usesItems: true },
  { num: 159, id: "g_159_graphique_lineaire", label: "Graphique linéaire", category: "infographie", defaultWidth: 340, defaultHeight: 184, defaultTone: "emerald", defaultTitle: "Évolution temporelle", defaultItems: ["Jan | 20", "Fév | 42", "Mar | 38", "Avr | 74", "Mai | 88"], usesItems: true },
  { num: 160, id: "g_160_graphique_secteurs", label: "Graphique à secteurs", category: "infographie", defaultWidth: 320, defaultHeight: 176, defaultTone: "purple", defaultTitle: "Diagramme en anneau", defaultItems: ["Sciences | 40", "Lettres | 35", "Langues | 25"], usesItems: true },
  { num: 161, id: "g_161_organigramme", label: "Organigramme", category: "infographie", defaultWidth: 420, defaultHeight: 184, defaultTone: "navy", defaultTitle: "Direction générale", defaultItems: ["Pôle Pédagogie", "Pôle Édition", "Pôle Diffusion"], usesItems: true },
  { num: 162, id: "g_162_carte_mentale", label: "Carte mentale", category: "infographie", defaultWidth: 420, defaultHeight: 200, defaultTone: "emerald", defaultTitle: "Thème central", defaultItems: ["Définition", "Exemples", "Méthode", "À retenir"], usesItems: true },
  { num: 163, id: "g_163_diagramme_venn", label: "Diagramme de Venn", category: "infographie", defaultWidth: 340, defaultHeight: 184, defaultTone: "cobalt", defaultTitle: "Comparaison d'ensembles", defaultItems: ["Ensemble A", "Commun", "Ensemble B"], usesItems: true },
  { num: 164, id: "g_164_pyramide", label: "Pyramide", category: "infographie", defaultWidth: 320, defaultHeight: 184, defaultTone: "amber", defaultTitle: "Hiérarchie en niveaux", defaultItems: ["Sommet", "Intermédiaire", "Fondation"], usesItems: true },
  { num: 165, id: "g_165_cycle_circulaire", label: "Cycle circulaire", category: "infographie", defaultWidth: 300, defaultHeight: 200, defaultTone: "emerald", defaultTitle: "Cycle continu", defaultItems: ["Observer", "Tester", "Analyser", "Conclure"], usesItems: true },
  { num: 166, id: "g_166_schema_processus", label: "Schéma de processus", category: "infographie", defaultWidth: 480, defaultHeight: 128, defaultTone: "cobalt", defaultTitle: "Chaîne de traitement", defaultItems: ["Entrée", "Transformation", "Sortie"], usesItems: true },
  { num: 167, id: "g_167_schema_comparatif", label: "Schéma comparatif", category: "infographie", defaultWidth: 420, defaultHeight: 168, defaultTone: "purple", defaultTitle: "Analyse comparative", defaultItems: ["Option A | Points forts, rapidité", "Option B | Précision, détail"], usesItems: true },
  { num: 168, id: "g_168_arbre_hierarchique", label: "Arbre hiérarchique", category: "infographie", defaultWidth: 400, defaultHeight: 192, defaultTone: "navy", defaultTitle: "Classification", defaultItems: ["Branche 1", "Branche 2", "Branche 3"], usesItems: true },
  { num: 169, id: "g_169_arbre_genealogique", label: "Arbre généalogique", category: "infographie", defaultWidth: 380, defaultHeight: 192, defaultTone: "amber", defaultTitle: "Filiation / Lignées", defaultItems: ["Aïeul A", "Aïeul B", "Parent 1", "Parent 2", "Descendant"], usesItems: true },
  { num: 170, id: "g_170_chronologie_verticale", label: "Chronologie verticale", category: "infographie", defaultWidth: 320, defaultHeight: 216, defaultTone: "crimson", defaultTitle: "Étapes chronologiques", defaultItems: ["2010 | Lancement du projet", "2018 | Extension nationale", "2026 | Édition enrichie"], usesItems: true },
  { num: 171, id: "g_171_chronologie_horizontale", label: "Chronologie horizontale", category: "infographie", defaultWidth: 520, defaultHeight: 128, defaultTone: "cobalt", defaultTitle: "Ligne du temps", defaultItems: ["Début", "Développement", "Bilan"], usesItems: true },
  { num: 172, id: "g_172_diagramme_relations", label: "Diagramme de relations", category: "infographie", defaultWidth: 320, defaultHeight: 192, defaultTone: "purple", defaultTitle: "Notion pivot", defaultItems: ["Facteur 1", "Facteur 2", "Facteur 3", "Facteur 4"], usesItems: true },
  { num: 173, id: "g_173_schema_explicatif", label: "Schéma explicatif", category: "infographie", defaultWidth: 360, defaultHeight: 168, defaultTone: "emerald", defaultTitle: "Schéma légendé", defaultItems: ["1. Source", "2. Mécanisme", "3. Effet"], usesItems: true },
  { num: 174, id: "g_174_jauge_progression", label: "Jauge de progression", category: "infographie", defaultWidth: 240, defaultHeight: 152, defaultTone: "emerald", defaultBadge: "72", defaultTitle: "Taux de réussite" },
  { num: 175, id: "g_175_histogramme", label: "Histogramme", category: "infographie", defaultWidth: 340, defaultHeight: 184, defaultTone: "navy", defaultTitle: "Distribution par tranches", defaultItems: ["0-5 | 12", "5-10 | 28", "10-15 | 44", "15-20 | 31"], usesItems: true },

  // ================= 10. Éléments de présentation des images (176–192) =================
  { num: 176, id: "g_176_cadre_photo_rect", label: "Cadre photo rectangulaire", category: "images", defaultWidth: 260, defaultHeight: 184, defaultTone: "slate", defaultTitle: "Document visuel", usesImage: true },
  { num: 177, id: "g_177_cadre_photo_circulaire", label: "Cadre photo circulaire", category: "images", defaultWidth: 184, defaultHeight: 184, defaultTone: "cobalt", defaultTitle: "Médaillon", usesImage: true },
  { num: 178, id: "g_178_cadre_photo_ovale", label: "Cadre photo ovale", category: "images", defaultWidth: 240, defaultHeight: 176, defaultTone: "amber", defaultTitle: "Portrait ovale", usesImage: true },
  { num: 179, id: "g_179_cadre_polaroid", label: "Cadre polaroid", category: "images", defaultWidth: 224, defaultHeight: 240, defaultTone: "slate", defaultTitle: "Observation de terrain", usesImage: true },
  { num: 180, id: "g_180_cadre_incline", label: "Cadre incliné", category: "images", defaultWidth: 240, defaultHeight: 184, defaultTone: "crimson", defaultTitle: "Instantané", usesImage: true },
  { num: 181, id: "g_181_cadre_ombre", label: "Cadre avec ombre", category: "images", defaultWidth: 260, defaultHeight: 184, defaultTone: "navy", defaultTitle: "Illustration encadrée", usesImage: true },
  { num: 182, id: "g_182_cadre_bordure", label: "Cadre avec bordure", category: "images", defaultWidth: 260, defaultHeight: 184, defaultTone: "cobalt", defaultTitle: "Photo bordée", usesImage: true },
  { num: 183, id: "g_183_cadre_coins_arrondis", label: "Cadre avec coins arrondis", category: "images", defaultWidth: 260, defaultHeight: 184, defaultTone: "emerald", defaultTitle: "Image douce", usesImage: true },
  { num: 184, id: "g_184_cadre_etoile", label: "Cadre en étoile", category: "images", defaultWidth: 200, defaultHeight: 200, defaultTone: "amber", defaultTitle: "Mise en avant", usesImage: true },
  { num: 185, id: "g_185_cadre_losange", label: "Cadre en losange", category: "images", defaultWidth: 200, defaultHeight: 200, defaultTone: "purple", defaultTitle: "Focus géométrique", usesImage: true },
  { num: 186, id: "g_186_image_legende", label: "Image avec légende", category: "images", defaultWidth: 280, defaultHeight: 216, defaultTone: "slate", defaultTitle: "Figure documentaire", defaultContent: "Légende détaillée décrivant l'élément photographié.", usesImage: true },
  { num: 187, id: "g_187_image_numero", label: "Image avec numéro", category: "images", defaultWidth: 260, defaultHeight: 200, defaultTone: "cobalt", defaultBadge: "Fig. 1", defaultTitle: "Document numéroté", usesImage: true },
  { num: 188, id: "g_188_image_annotation", label: "Image avec annotation", category: "images", defaultWidth: 280, defaultHeight: 216, defaultTone: "crimson", defaultBadge: "Zone clé", defaultTitle: "Point d'observation", usesImage: true },
  { num: 189, id: "g_189_image_zoom", label: "Image avec zoom", category: "images", defaultWidth: 280, defaultHeight: 208, defaultTone: "cobalt", defaultTitle: "Détail agrandi ×4", usesImage: true },
  { num: 190, id: "g_190_image_reperes", label: "Image avec repères", category: "images", defaultWidth: 280, defaultHeight: 216, defaultTone: "emerald", defaultTitle: "Schéma repéré", defaultItems: ["1. Sommet", "2. Couche centrale", "3. Base"], usesItems: true, usesImage: true },
  { num: 191, id: "g_191_image_etiquette", label: "Image avec étiquette", category: "images", defaultWidth: 260, defaultHeight: 200, defaultTone: "amber", defaultBadge: "DOCUMENT", defaultTitle: "Archive historique", usesImage: true },
  { num: 192, id: "g_192_image_fleche_explicative", label: "Image avec flèche explicative", category: "images", defaultWidth: 280, defaultHeight: 216, defaultTone: "navy", defaultTitle: "Élément pointé ici", usesImage: true },

  // ================= 11. Icônes et pictogrammes (193–210) =================
  { num: 193, id: "g_193_icones_scolaires", label: "Icônes scolaires", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "cobalt", defaultTitle: "Scolaire" },
  { num: 194, id: "g_194_icones_lecture", label: "Icônes de lecture", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "crimson", defaultTitle: "Lecture" },
  { num: 195, id: "g_195_icones_livres", label: "Icônes de livres", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "navy", defaultTitle: "Livres" },
  { num: 196, id: "g_196_icones_ecriture", label: "Icônes d'écriture", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "amber", defaultTitle: "Écriture" },
  { num: 197, id: "g_197_icones_scientifiques", label: "Icônes scientifiques", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "emerald", defaultTitle: "Sciences" },
  { num: 198, id: "g_198_icones_mathematiques", label: "Icônes mathématiques", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "cobalt", defaultTitle: "Maths" },
  { num: 199, id: "g_199_icones_historiques", label: "Icônes historiques", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "amber", defaultTitle: "Histoire" },
  { num: 200, id: "g_200_icones_geographiques", label: "Icônes géographiques", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "emerald", defaultTitle: "Géographie" },
  { num: 201, id: "g_201_icones_informatiques", label: "Icônes informatiques", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "navy", defaultTitle: "Numérique" },
  { num: 202, id: "g_202_icones_communication", label: "Icônes de communication", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "purple", defaultTitle: "Échange" },
  { num: 203, id: "g_203_icones_sante", label: "Icônes de santé", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "crimson", defaultTitle: "Santé" },
  { num: 204, id: "g_204_icones_nature", label: "Icônes de nature", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "emerald", defaultTitle: "Nature" },
  { num: 205, id: "g_205_icones_correction", label: "Icônes de correction", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "emerald", defaultTitle: "Correction" },
  { num: 206, id: "g_206_icones_validation", label: "Icônes de validation", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "emerald", defaultTitle: "Validé" },
  { num: 207, id: "g_207_icones_avertissement", label: "Icônes d'avertissement", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "crimson", defaultTitle: "Vigilance" },
  { num: 208, id: "g_208_icones_information", label: "Icônes d'information", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "cobalt", defaultTitle: "Information" },
  { num: 209, id: "g_209_icones_question", label: "Icônes de question", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "purple", defaultTitle: "Question" },
  { num: 210, id: "g_210_icones_succes", label: "Icônes de succès", category: "icones", defaultWidth: 136, defaultHeight: 112, defaultTone: "amber", defaultTitle: "Réussite" },

  // ================= 12. Éléments de mise en page avancés (211–225) =================
  { num: 211, id: "g_211_colonne_texte", label: "Colonne de texte", category: "mise_en_page", defaultWidth: 260, defaultHeight: 200, defaultTone: "slate", defaultTitle: "Colonne éditoriale", defaultContent: "Texte structuré en colonne unique avec marge confortable pour faciliter la lecture continue." },
  { num: 212, id: "g_212_double_colonne", label: "Double colonne", category: "mise_en_page", defaultWidth: 520, defaultHeight: 184, defaultTone: "cobalt", defaultTitle: "Présentation sur deux colonnes", defaultContent: "La mise en page en double colonne permet d'équilibrer la densité du cours sur la page tout en réduisant la longueur des lignes pour un meilleur confort de lecture." },
  { num: 213, id: "g_213_bloc_texte_colore", label: "Bloc de texte coloré", category: "mise_en_page", defaultWidth: 360, defaultHeight: 136, defaultTone: "cobalt", defaultTitle: "Bloc mis en valeur", defaultContent: "Paragraphe sur fond coloré doux destiné à attirer l'attention du lecteur." },
  { num: 214, id: "g_214_bloc_texte_bordure", label: "Bloc de texte avec bordure", category: "mise_en_page", defaultWidth: 360, defaultHeight: 136, defaultTone: "navy", defaultTitle: "Bloc encadré", defaultContent: "Contenu délimité par une bordure nette et structurante." },
  { num: 215, id: "g_215_bloc_texte_ombre", label: "Bloc de texte avec ombre", category: "mise_en_page", defaultWidth: 360, defaultHeight: 136, defaultTone: "slate", defaultTitle: "Bloc en relief", defaultContent: "Encart détaché du fond grâce à une ombre portée subtile." },
  { num: 216, id: "g_216_bloc_texte_icone", label: "Bloc de texte avec icône", category: "mise_en_page", defaultWidth: 360, defaultHeight: 136, defaultTone: "emerald", defaultTitle: "Focus thématique", defaultContent: "Texte accompagné d'un repère visuel pour identifier la rubrique en un coup d'œil." },
  { num: 217, id: "g_217_bloc_texte_image", label: "Bloc de texte avec image", category: "mise_en_page", defaultWidth: 480, defaultHeight: 168, defaultTone: "cobalt", defaultTitle: "Texte & Illustration", defaultContent: "Description pédagogique associée à un document visuel placé en regard.", usesImage: true },
  { num: 218, id: "g_218_bloc_citation", label: "Bloc de citation", category: "mise_en_page", defaultWidth: 380, defaultHeight: 128, defaultTone: "crimson", defaultTitle: "« L'éducation est l'arme la plus puissante pour changer le monde. »", defaultSubtitle: "Nelson Mandela" },
  { num: 219, id: "g_219_bloc_reference", label: "Bloc de référence", category: "mise_en_page", defaultWidth: 360, defaultHeight: 112, defaultTone: "navy", defaultBadge: "Réf.", defaultTitle: "Renvoi au programme", defaultContent: "Voir également le chapitre 4, page 52, pour les exercices d'approfondissement." },
  { num: 220, id: "g_220_bloc_bibliographique", label: "Bloc bibliographique", category: "mise_en_page", defaultWidth: 420, defaultHeight: 144, defaultTone: "slate", defaultBadge: "Sources", defaultTitle: "Bibliographie sélective", defaultItems: ["BO Éducation nationale — Programmes officiels, 2025.", "Atlas pédagogique illustré, Éditions du Savoir, 2024."], usesItems: true },
  { num: 221, id: "g_221_bloc_note_bas_page", label: "Bloc de note de bas de page", category: "mise_en_page", defaultWidth: 460, defaultHeight: 72, defaultTone: "slate", defaultBadge: "1", defaultTitle: "Note explicative", defaultContent: "Précision lexicographique ou source citée au bas de la feuille." },
  { num: 222, id: "g_222_bloc_glossaire", label: "Bloc de glossaire", category: "mise_en_page", defaultWidth: 380, defaultHeight: 152, defaultTone: "purple", defaultBadge: "Glossaire", defaultTitle: "Lexique de la page", defaultItems: ["Numérateur : nombre situé au-dessus de la barre.", "Dénominateur : nombre total de parts égales."], usesItems: true },
  { num: 223, id: "g_223_bloc_resume", label: "Bloc de résumé", category: "mise_en_page", defaultWidth: 400, defaultHeight: 136, defaultTone: "emerald", defaultBadge: "Résumé", defaultTitle: "Synthèse du paragraphe", defaultContent: "Trois idées essentielles résument ce passage pour faciliter les révisions." },
  { num: 224, id: "g_224_bloc_comparaison", label: "Bloc de comparaison", category: "mise_en_page", defaultWidth: 460, defaultHeight: 152, defaultTone: "cobalt", defaultTitle: "Comparer deux notions", defaultItems: ["Notion A : Propriété directe, usage courant", "Notion B : Propriété réciproque, vérification"], usesItems: true },
  { num: 225, id: "g_225_bloc_conclusion", label: "Bloc de conclusion", category: "mise_en_page", defaultWidth: 400, defaultHeight: 128, defaultTone: "navy", defaultBadge: "Conclusion", defaultTitle: "À retenir en fin d'étude", defaultContent: "La règle générale est désormais établie et vérifiée par les exemples précédents." },

  // ================= 13. Éléments spéciaux personnalisables (226–240) =================
  { num: 226, id: "g_226_forme_main", label: "Forme dessinée à la main", category: "speciaux", defaultWidth: 220, defaultHeight: 120, defaultTone: "crimson", defaultTitle: "Note manuscrite" },
  { num: 227, id: "g_227_forme_vectorielle_perso", label: "Forme vectorielle personnalisée", category: "speciaux", defaultWidth: 200, defaultHeight: 144, defaultTone: "cobalt", defaultTitle: "Vecteur", usesSvg: true },
  { num: 228, id: "g_228_illustration_svg_importee", label: "Illustration SVG importée", category: "speciaux", defaultWidth: 220, defaultHeight: 160, defaultTone: "cobalt", defaultTitle: "SVG importé", usesSvg: true },
  { num: 229, id: "g_229_tampon_graphique", label: "Tampon graphique", category: "speciaux", defaultWidth: 168, defaultHeight: 96, defaultTone: "crimson", defaultTitle: "VALIDÉ" },
  { num: 230, id: "g_230_sceau_decoratif", label: "Sceau décoratif", category: "speciaux", defaultWidth: 144, defaultHeight: 144, defaultTone: "amber", defaultBadge: "2026", defaultTitle: "EXCELLENCE" },
  { num: 231, id: "g_231_ruban_plie", label: "Ruban plié", category: "speciaux", defaultWidth: 280, defaultHeight: 76, defaultTone: "cobalt", defaultTitle: "Rubrique spéciale" },
  { num: 232, id: "g_232_etiquette_suspendue", label: "Étiquette suspendue", category: "speciaux", defaultWidth: 160, defaultHeight: 152, defaultTone: "amber", defaultBadge: "N° 1", defaultTitle: "Repère" },
  { num: 233, id: "g_233_banniere_incurvee", label: "Bannière incurvée", category: "speciaux", defaultWidth: 320, defaultHeight: 96, defaultTone: "navy", defaultTitle: "Atelier Manuel" },
  { num: 234, id: "g_234_bulle_dialogue", label: "Bulle de dialogue", category: "speciaux", defaultWidth: 240, defaultHeight: 128, defaultTone: "cobalt", defaultTitle: "As-tu pensé à vérifier l'unité ?" },
  { num: 235, id: "g_235_bulle_pensee", label: "Bulle de pensée", category: "speciaux", defaultWidth: 240, defaultHeight: 136, defaultTone: "purple", defaultTitle: "Et si j'essayais un schéma ?" },
  { num: 236, id: "g_236_bulle_explicative", label: "Bulle explicative", category: "speciaux", defaultWidth: 260, defaultHeight: 120, defaultTone: "emerald", defaultBadge: "Info", defaultTitle: "Observe bien cette étape !" },
  { num: 237, id: "g_237_pastille_decor", label: "Pastille décorative", category: "speciaux", defaultWidth: 112, defaultHeight: 112, defaultTone: "crimson", defaultTitle: "NEW" },
  { num: 238, id: "g_238_etiquette_adhesive", label: "Étiquette adhésive", category: "speciaux", defaultWidth: 200, defaultHeight: 136, defaultTone: "amber", defaultTitle: "Pense-bête", defaultContent: "Relire la définition avant l'exercice 3." },
  { num: 239, id: "g_239_effet_surligneur", label: "Effet surligneur", category: "speciaux", defaultWidth: 280, defaultHeight: 64, defaultTone: "amber", defaultFill: "#FEF08A", defaultStroke: "#CA8A04", defaultTitle: "Passage essentiel à surligner" },
  { num: 240, id: "g_240_zone_surbrillance", label: "Zone de surbrillance", category: "speciaux", defaultWidth: 300, defaultHeight: 128, defaultTone: "cobalt", defaultFill: "#DBEAFE", defaultStroke: "#2563EB", defaultTitle: "Zone mise en lumière", defaultContent: "Cadre lumineux pour attirer l'œil sur un point précis." },
];

export const SPECIAL_ELEMENT_MAP: Record<string, SpecialElementDef> = Object.fromEntries(
  SPECIAL_ELEMENTS.map((item) => [item.id, item])
);

const TONE_DEFAULT_COLORS: Record<WidgetTone, { fill: string; stroke: string }> = {
  navy: { fill: "#E2E8F0", stroke: "#0F2744" },
  crimson: { fill: "#FFEDD5", stroke: "#C2410C" },
  emerald: { fill: "#D1FAE5", stroke: "#047857" },
  cobalt: { fill: "#DBEAFE", stroke: "#1D4ED8" },
  amber: { fill: "#FEF3C7", stroke: "#B45309" },
  purple: { fill: "#EDE9FE", stroke: "#6D28D9" },
  slate: { fill: "#F1F5F9", stroke: "#334155" },
};

export function createSpecialGraphicWidget(
  graphicId: string,
  overrides: Partial<PageWidget> = {}
): PageWidget {
  const def = SPECIAL_ELEMENT_MAP[graphicId] ?? SPECIAL_ELEMENTS[0];
  const palette = TONE_DEFAULT_COLORS[def.defaultTone] ?? TONE_DEFAULT_COLORS.cobalt;
  const id = `wgt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const frame: WidgetFrame = {
    x: 64,
    y: 160,
    width: def.defaultWidth,
    height: def.defaultHeight,
    zIndex: 3,
    ...overrides.frame,
  };

  return {
    id,
    type: "graphic_element",
    placement: "full",
    tone: def.defaultTone,
    graphicId: def.id,
    badge: def.defaultBadge,
    title: def.defaultTitle ?? "",
    subtitle: def.defaultSubtitle,
    content: def.defaultContent ?? "",
    items: def.defaultItems ? [...def.defaultItems] : undefined,
    shapeFill: def.defaultFill ?? palette.fill,
    shapeStroke: def.defaultStroke ?? palette.stroke,
    imageUrl: def.usesImage
      ? "/src/assets/images/diagram_volcano_structure_1796135447241.jpg"
      : undefined,
    customSvg: def.usesSvg ? DEFAULT_SVG_SAMPLE : undefined,
    ...overrides,
    frame,
  };
}
