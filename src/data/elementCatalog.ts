import type { WidgetType } from "../types/textbook";

export type ElementCategoryId =
  | "texte"
  | "encadres"
  | "tableaux"
  | "pedagogique"
  | "formes"
  | "visuels"
  | "references"
  | "sciences"
  | "langues";

export interface ElementCatalogItem {
  type: WidgetType;
  label: string;
  shortDesc: string;
  category: ElementCategoryId;
}

export const ELEMENT_CATEGORIES: { id: ElementCategoryId; label: string }[] = [
  { id: "texte", label: "Texte & Titres" },
  { id: "encadres", label: "Encadrés pédagogiques" },
  { id: "tableaux", label: "Tableaux" },
  { id: "pedagogique", label: "Formes pédagogiques & Quiz" },
  { id: "formes", label: "Formes, SmartArt & Médias" },
  { id: "visuels", label: "Visuels & Schémas" },
  { id: "references", label: "Références" },
  { id: "sciences", label: "Maths & Sciences" },
  { id: "langues", label: "Langues" },
];

export const ELEMENT_CATALOG: ElementCatalogItem[] = [
  // Texte
  { type: "hero_title", label: "Titre H1", shortDesc: "Grand titre de couverture ou chapitre", category: "texte" },
  { type: "section_title", label: "Titre H2", shortDesc: "Titre de partie numéroté", category: "texte" },
  { type: "subsection_title", label: "Titre H3", shortDesc: "Sous-titre de leçon", category: "texte" },
  { type: "paragraph", label: "Paragraphe", shortDesc: "Bloc de cours ou d'explication", category: "texte" },
  { type: "textbox", label: "Zone de texte", shortDesc: "Bloc texte libre positionnable", category: "texte" },
  { type: "bullet_list", label: "Liste à puces", shortDesc: "Points clés à puces personnalisables", category: "texte" },
  { type: "numbered_list", label: "Liste numérotée", shortDesc: "Liste ordonnée simple ou multi-niveaux", category: "texte" },
  { type: "quote", label: "Citation", shortDesc: "Citation d'auteur avec source", category: "texte" },

  // Encadrés
  { type: "objectives", label: "Objectifs", shortDesc: "À la fin de cette leçon...", category: "encadres" },
  { type: "definition", label: "Définition", shortDesc: "Notion clé encadrée", category: "encadres" },
  { type: "theorem", label: "Théorème", shortDesc: "Énoncé mathématique officiel", category: "encadres" },
  { type: "rule", label: "Règle", shortDesc: "Règle de grammaire ou calcul", category: "encadres" },
  { type: "example", label: "Exemple résolu", shortDesc: "Exemple détaillé pas à pas", category: "encadres" },
  { type: "remember", label: "À retenir", shortDesc: "Synthèse essentielle", category: "encadres" },
  { type: "tip", label: "Astuce", shortDesc: "Conseil méthodologique", category: "encadres" },
  { type: "remark", label: "Remarque", shortDesc: "Précision complémentaire", category: "encadres" },
  { type: "warning", label: "Attention", shortDesc: "Piège à éviter", category: "encadres" },
  { type: "activity", label: "Activité", shortDesc: "Découverte & observation", category: "encadres" },
  { type: "exercise", label: "Exercice", shortDesc: "Entraînement avec difficulté", category: "encadres" },
  { type: "answer", label: "Corrigé", shortDesc: "Réponse masquable (enseignant)", category: "encadres" },
  { type: "culture", label: "Culture / Histoire", shortDesc: "Pour aller plus loin & anecdote", category: "encadres" },
  { type: "steps", label: "Méthode 1-2-3", shortDesc: "Étapes numérotées", category: "encadres" },
  { type: "toc_group", label: "Bloc Sommaire", shortDesc: "Partie et chapitres paginés", category: "encadres" },

  // Tableaux
  { type: "table_simple", label: "Tableau simple", shortDesc: "Grille de données libre", category: "tableaux" },
  { type: "table_compare", label: "Tableau comparatif", shortDesc: "Comparer deux ou trois notions", category: "tableaux" },
  { type: "table_fill", label: "Tableau à compléter", shortDesc: "Cases vides pour l'élève", category: "tableaux" },

  // Formes pédagogiques
  { type: "quiz_qcm", label: "QCM (4 choix)", shortDesc: "Questions à choix multiples + solution", category: "pedagogique" },
  { type: "true_false", label: "Vrai / Faux", shortDesc: "Affirmations à cocher", category: "pedagogique" },
  { type: "fill_blanks", label: "Texte à trous", shortDesc: "Phrases à compléter", category: "pedagogique" },
  { type: "matching", label: "Relier", shortDesc: "Associer deux colonnes", category: "pedagogique" },
  { type: "crossword", label: "Mots croisés", shortDesc: "Grille et définitions H/V", category: "pedagogique" },
  { type: "classification", label: "Classement", shortDesc: "Trier par catégories", category: "pedagogique" },
  { type: "chrono_order", label: "Ordre chronologique", shortDesc: "Remettre les étapes dans l'ordre", category: "pedagogique" },

  // Formes, SmartArt & Médias
  { type: "shape", label: "Forme géométrique / Flèche", shortDesc: "Rectangles, bulles, étoiles, flèches", category: "formes" },
  { type: "smartart_org", label: "Organigramme (SmartArt)", shortDesc: "Hiérarchie et relations", category: "formes" },
  { type: "smartart_pyramid", label: "Pyramide (SmartArt)", shortDesc: "Niveaux empilés", category: "formes" },
  { type: "pie_chart", label: "Diagramme circulaire", shortDesc: "Camembert de proportions", category: "formes" },
  { type: "qr_code", label: "QR Code", shortDesc: "Lien scannable vers ressource", category: "formes" },
  { type: "hyperlink", label: "Lien hypertexte", shortDesc: "Lien web cliquable annoté", category: "formes" },

  // Visuels
  { type: "illustration", label: "Image / Photo", shortDesc: "Illustration ou photo importée", category: "visuels" },
  { type: "schema", label: "Schéma", shortDesc: "Schéma légendé avec repères", category: "visuels" },
  { type: "map_visual", label: "Carte", shortDesc: "Carte géographique vectorielle", category: "visuels" },
  { type: "timeline", label: "Frise chronologique", shortDesc: "Repères historiques datés", category: "visuels" },
  { type: "chart", label: "Graphique en barres", shortDesc: "Diagramme en barres chiffré", category: "visuels" },
  { type: "mindmap", label: "Carte mentale", shortDesc: "L'essentiel en branches", category: "visuels" },
  { type: "diagram", label: "Diagramme / Cycle", shortDesc: "Enchaînement logique d'étapes", category: "visuels" },
  { type: "portraits", label: "Portraits", shortDesc: "Galerie d'auteurs ou savants", category: "visuels" },

  // Références
  { type: "footnote", label: "Note de bas de page", shortDesc: "Référence ou précision numérotée", category: "references" },
  { type: "illustration_table", label: "Table des illustrations", shortDesc: "Liste des figures et tableaux", category: "references" },
  { type: "index_block", label: "Index thématique", shortDesc: "Notions clés et numéros de page", category: "references" },
  { type: "bibliography_block", label: "Bibliographie / Sources", shortDesc: "Ouvrages et ressources citées", category: "references" },

  // Maths & Sciences
  { type: "math_formula", label: "Formule / Équation", shortDesc: "Écriture mathématique & fractions", category: "sciences" },
  { type: "fraction_visual", label: "Fraction visuelle", shortDesc: "Barre ou disque partagé en parts", category: "sciences" },
  { type: "measurement_table", label: "Tableau de mesures", shortDesc: "Conversions d'unités", category: "sciences" },
  { type: "science_experiment", label: "Expérience", shortDesc: "Matériel, protocole, observation, conclusion", category: "sciences" },

  // Langues
  { type: "dialogue", label: "Dialogue", shortDesc: "Conversation entre personnages", category: "langues" },
  { type: "reading_text", label: "Texte de lecture", shortDesc: "Texte avec lignes numérotées", category: "langues" },
  { type: "conjugation", label: "Conjugaison", shortDesc: "Tableau des 6 personnes", category: "langues" },
  { type: "vocabulary", label: "Vocabulaire bilingue", shortDesc: "Mots nouveaux & traductions", category: "langues" },
];
