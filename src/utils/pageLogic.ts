import type {
  BulletStyle,
  CollectionThemeId,
  NewTextbookInput,
  NumberingStyle,
  PageSectionCategory,
  PageTemplateId,
  PageWidget,
  ShapeKind,
  Textbook,
  TextbookPage,
  WidgetFrame,
  WidgetPlacement,
  WidgetTone,
  WidgetType,
} from "../types/textbook";

export const PAGE_WIDTH = 740;
export const PAGE_HEIGHT = 1046;
export const PAGE_MARGIN = 44;
export const GRID_SNAP = 8;
export const MIN_WIDGET_WIDTH = 80;
export const MIN_WIDGET_HEIGHT = 36;

export const PAGE_SIZE_META: Record<
  import("../types/textbook").PageSize,
  { label: string; widthMm: number; heightMm: number }
> = {
  A4: { label: "A4 (210 × 297 mm)", widthMm: 210, heightMm: 297 },
  A5: { label: "A5 (148 × 210 mm)", widthMm: 148, heightMm: 210 },
  B5: { label: "B5 (176 × 250 mm)", widthMm: 176, heightMm: 250 },
  "17x24": { label: "Manuel 17 × 24 cm", widthMm: 170, heightMm: 240 },
  square: { label: "Carré (210 × 210 mm)", widthMm: 210, heightMm: 210 },
  custom: { label: "Personnalisé", widthMm: 210, heightMm: 297 },
};

const PX_PER_MM = PAGE_WIDTH / 210;

export function getPageDimensions(
  book?: Partial<Textbook> | null,
  page?: Partial<TextbookPage> | null
): { width: number; height: number; margin: number; widthMm: number; heightMm: number } {
  const size = page?.sizeOverride ?? book?.pageSize ?? "A4";
  const orientation = book?.orientation ?? "portrait";
  const margins = book?.margins ?? "normal";

  let widthMm = PAGE_SIZE_META[size]?.widthMm ?? 210;
  let heightMm = PAGE_SIZE_META[size]?.heightMm ?? 297;
  if (size === "custom") {
    widthMm = Math.max(100, Math.min(420, Number(book?.customWidthMm) || 210));
    heightMm = Math.max(100, Math.min(420, Number(book?.customHeightMm) || 297));
  }

  const rawW =
    size === "A4"
      ? PAGE_WIDTH
      : size === "A5"
      ? 524
      : Math.round(widthMm * PX_PER_MM);
  const rawH =
    size === "A4"
      ? PAGE_HEIGHT
      : size === "A5"
      ? 740
      : Math.round(heightMm * PX_PER_MM);

  const width = orientation === "landscape" ? rawH : rawW;
  const height = orientation === "landscape" ? rawW : rawH;
  const finalWidthMm = orientation === "landscape" ? heightMm : widthMm;
  const finalHeightMm = orientation === "landscape" ? widthMm : heightMm;
  const margin = margins === "narrow" ? 24 : margins === "wide" ? 64 : PAGE_MARGIN;
  return { width, height, margin, widthMm: finalWidthMm, heightMm: finalHeightMm };
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function snapToGrid(value: number, grid = GRID_SNAP): number {
  if (grid <= 1) return Math.round(value);
  return Math.round(value / grid) * grid;
}

export function clampFrame(
  frame: WidgetFrame,
  pageW = PAGE_WIDTH,
  pageH = PAGE_HEIGHT
): WidgetFrame {
  const width = Math.max(MIN_WIDGET_WIDTH, Math.min(pageW - 16, Math.round(frame.width)));
  const height = Math.max(MIN_WIDGET_HEIGHT, Math.min(pageH - 16, Math.round(frame.height)));
  const x = Math.max(0, Math.min(pageW - width, Math.round(frame.x)));
  const y = Math.max(0, Math.min(pageH - height, Math.round(frame.y)));
  return {
    x,
    y,
    width,
    height,
    zIndex: frame.zIndex ?? 1,
  };
}

export function findFreeSpot(
  widgets: PageWidget[],
  width: number,
  height: number,
  preferredX = PAGE_MARGIN,
  preferredY = 92,
  pageW = PAGE_WIDTH,
  pageH = PAGE_HEIGHT,
  margin = PAGE_MARGIN
): WidgetFrame {
  const safeW = Math.min(width, Math.max(MIN_WIDGET_WIDTH, pageW - margin * 2));
  const safeH = Math.min(height, Math.max(MIN_WIDGET_HEIGHT, pageH - 140));
  const maxZ = widgets.reduce((m, w) => Math.max(m, w.frame?.zIndex ?? 1), 0);
  const clampX = (val: number) =>
    Math.max(margin, Math.min(pageW - safeW - margin, val));
  const startX = clampX(preferredX);

  if (widgets.length === 0) {
    return clampFrame(
      {
        x: snapToGrid(startX),
        y: snapToGrid(preferredY),
        width: safeW,
        height: safeH,
        zIndex: maxZ + 1,
      },
      pageW,
      pageH
    );
  }

  const maxY = Math.max(88, pageH - 56 - safeH);
  const candidateXs = Array.from(
    new Set([startX, margin, clampX(pageW - safeW - margin)])
  );

  const overlapArea = (cx: number, cy: number): number => {
    let area = 0;
    for (const w of widgets) {
      const f = w.frame;
      if (!f) continue;
      const ox = Math.max(0, Math.min(cx + safeW, f.x + f.width + 8) - Math.max(cx, f.x - 8));
      const oy = Math.max(0, Math.min(cy + safeH, f.y + f.height + 10) - Math.max(cy, f.y - 10));
      area += ox * oy;
    }
    return area;
  };

  let bestX = startX;
  let bestY = Math.min(maxY, Math.max(88, preferredY));
  let bestArea = Infinity;

  for (const cx of candidateXs) {
    for (let cy = 88; cy <= maxY; cy += 24) {
      const area = overlapArea(cx, cy);
      if (area === 0) {
        return clampFrame(
          {
            x: snapToGrid(cx),
            y: snapToGrid(cy),
            width: safeW,
            height: safeH,
            zIndex: maxZ + 1,
          },
          pageW,
          pageH
        );
      }
      // Prefer lower/cleaner pockets when page is dense
      if (area < bestArea || (area === bestArea && cy > bestY)) {
        bestArea = area;
        bestX = cx;
        bestY = cy;
      }
    }
  }

  return clampFrame(
    {
      x: snapToGrid(bestX),
      y: snapToGrid(bestY),
      width: safeW,
      height: safeH,
      zIndex: maxZ + 1,
    },
    pageW,
    pageH
  );
}

export function ensureWidgetFrames(widgets: PageWidget[]): PageWidget[] {
  let cursorY = 92;
  let leftBottom = cursorY;
  let rightBottom = cursorY;

  return widgets.map((w, idx) => {
    if (w.frame && Number.isFinite(w.frame.x) && Number.isFinite(w.frame.y)) {
      return {
        ...w,
        frame: clampFrame({ ...w.frame, zIndex: w.frame.zIndex ?? idx + 1 }),
      };
    }

    const estH = estimateWidgetHeight(w);
    if (w.placement === "left") {
      const y = Math.max(cursorY, leftBottom);
      leftBottom = y + estH + 16;
      return {
        ...w,
        frame: clampFrame({
          x: PAGE_MARGIN,
          y,
          width: 376,
          height: estH,
          zIndex: idx + 1,
        }),
      };
    }
    if (w.placement === "right") {
      const y = Math.max(cursorY, rightBottom);
      rightBottom = y + estH + 16;
      return {
        ...w,
        frame: clampFrame({
          x: 436,
          y,
          width: 260,
          height: estH,
          zIndex: idx + 1,
        }),
      };
    }

    cursorY = Math.max(cursorY, leftBottom, rightBottom);
    const y = cursorY;
    cursorY = y + estH + 16;
    leftBottom = cursorY;
    rightBottom = cursorY;
    return {
      ...w,
      frame: clampFrame({
        x: PAGE_MARGIN,
        y,
        width: PAGE_WIDTH - PAGE_MARGIN * 2,
        height: estH,
        zIndex: idx + 1,
      }),
    };
  });
}

function estimateWidgetHeight(w: PageWidget): number {
  switch (w.type) {
    case "hero_title":
      return 156;
    case "section_title":
      return 56;
    case "subsection_title":
      return 44;
    case "timeline":
    case "diagram":
      return 156;
    case "mindmap":
    case "chart":
    case "map_visual":
    case "schema":
    case "science_experiment":
    case "crossword":
      return 240;
    case "portraits":
    case "illustration":
      return 216;
    case "table_simple":
    case "table_compare":
    case "table_fill":
    case "measurement_table":
    case "conjugation":
      return 190;
    case "quiz_qcm":
    case "true_false":
    case "matching":
    case "classification":
      return 196;
    case "fraction_visual":
    case "math_formula":
      return 140;
    case "toc_group":
      return 74 + (w.tocItems?.length ?? 2) * 32;
    case "remember":
    case "steps":
    case "objectives":
    case "bullet_list":
    case "numbered_list":
      return 70 + (w.items?.length ?? 3) * 30;
    case "vocabulary":
      return 64 + (w.vocabEntries?.length ?? 3) * 34;
    case "exercise":
    case "answer":
    case "activity":
      return 92 + (w.items?.length ?? 2) * 26;
    case "quote":
      return 124;
    default:
      return 160;
  }
}

export interface ThemePalette {
  name: string;
  subjectLabel: string;
  description: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  softHex: string;
  defaultTone: WidgetTone;
}

export const COLLECTION_THEMES: Record<CollectionThemeId, ThemePalette> = {
  maths: {
    name: "Maths — Bleu",
    subjectLabel: "Mathématiques",
    description: "Bleu cobalt structuré, cyan clair et contrastes nets.",
    primaryHex: "#1D4ED8",
    secondaryHex: "#0284C7",
    accentHex: "#0F766E",
    softHex: "#EFF6FF",
    defaultTone: "cobalt",
  },
  francais: {
    name: "Français — Rouge / Orange",
    subjectLabel: "Français",
    description: "Terracotta chaleureux, rouge carmin et typographie littéraire.",
    primaryHex: "#C2410C",
    secondaryHex: "#B91C1C",
    accentHex: "#D97706",
    softHex: "#FFF7ED",
    defaultTone: "crimson",
  },
  sciences: {
    name: "Sciences — Vert",
    subjectLabel: "Sciences & SVT",
    description: "Vert émeraude naturel, turquoise et clarté scientifique.",
    primaryHex: "#047857",
    secondaryHex: "#0D9488",
    accentHex: "#0284C7",
    softHex: "#ECFDF5",
    defaultTone: "emerald",
  },
  histoire: {
    name: "Histoire-Géo — Marron / Jaune",
    subjectLabel: "Histoire-Géo",
    description: "Terre de Sienne, ambre doré et repères chronologiques.",
    primaryHex: "#78350F",
    secondaryHex: "#B45309",
    accentHex: "#1D4ED8",
    softHex: "#FFFBEB",
    defaultTone: "amber",
  },
  anglais: {
    name: "Anglais / Langues — Violet",
    subjectLabel: "Anglais & Langues",
    description: "Violet académique, prune et encadrés de dialogue.",
    primaryHex: "#6D28D9",
    secondaryHex: "#9333EA",
    accentHex: "#0284C7",
    softHex: "#F5F3FF",
    defaultTone: "purple",
  },
  classique: {
    name: "Éditions Classiques",
    subjectLabel: "Général",
    description: "Bleu nuit profond, rouge carmin et touches dorées.",
    primaryHex: "#0F2744",
    secondaryHex: "#8B1E2B",
    accentHex: "#B8860B",
    softHex: "#F8FAFC",
    defaultTone: "navy",
  },
  reussite: {
    name: "Collection Réussite",
    subjectLabel: "Général",
    description: "Bleu roi structuré et rubriques contrastées.",
    primaryHex: "#1D4ED8",
    secondaryHex: "#BE123C",
    accentHex: "#047857",
    softHex: "#EFF6FF",
    defaultTone: "cobalt",
  },
  savoir: {
    name: "Savoir Moderne",
    subjectLabel: "Sciences",
    description: "Bleu académique et vert minéral.",
    primaryHex: "#1E3A8A",
    secondaryHex: "#0F766E",
    accentHex: "#B45309",
    softHex: "#F0FDF4",
    defaultTone: "emerald",
  },
  epure: {
    name: "Atelier Épuré",
    subjectLabel: "Libre",
    description: "Style sobre en ardoise et encre noire.",
    primaryHex: "#0F172A",
    secondaryHex: "#334155",
    accentHex: "#1D4ED8",
    softHex: "#F8FAFC",
    defaultTone: "slate",
  },
};

export const PRIMARY_SUBJECT_THEMES: CollectionThemeId[] = [
  "maths",
  "francais",
  "sciences",
  "histoire",
  "anglais",
];

export const PAGE_TEMPLATE_META: Record<
  PageTemplateId,
  {
    label: string;
    description: string;
    defaultTitle: string;
    section: PageSectionCategory;
  }
> = {
  custom: {
    label: "Page vierge",
    description: "Feuille A4 blanche libre pour placer n'importe quel élément.",
    defaultTitle: "Page libre",
    section: "libre",
  },
  cover: {
    label: "Page de couverture",
    description: "1re de couverture : titre, matière, niveau, auteur, programme.",
    defaultTitle: "Couverture",
    section: "liminaires",
  },
  title_page: {
    label: "Page de garde",
    description: "Page de titre intérieure avec établissement, langue et année.",
    defaultTitle: "Page de garde",
    section: "liminaires",
  },
  legal: {
    label: "Mentions légales / ISBN",
    description: "Copyright, ISBN, dépôt légal et crédits éditoriaux.",
    defaultTitle: "Mentions légales",
    section: "liminaires",
  },
  preface: {
    label: "Avant-propos",
    description: "Mot de l'auteur à l'attention des élèves et enseignants.",
    defaultTitle: "Avant-propos",
    section: "liminaires",
  },
  toc: {
    label: "Sommaire automatique",
    description: "Table des matières interactive synchronisable avec les pages.",
    defaultTitle: "Sommaire",
    section: "liminaires",
  },
  guide: {
    label: "Mode d'emploi",
    description: "Explication des pictogrammes (Je découvre, J'apprends, Je m'exerce...).",
    defaultTitle: "Mode d'emploi du manuel",
    section: "liminaires",
  },
  competencies: {
    label: "Tableau des compétences",
    description: "Compétences du programme officiel par chapitre.",
    defaultTitle: "Programme et compétences",
    section: "liminaires",
  },
  chapter_opener: {
    label: "Ouverture de chapitre",
    description: "Grand titre, objectifs, prérequis, situation-problème et plan.",
    defaultTitle: "Ouverture de chapitre",
    section: "chapitre",
  },
  course: {
    label: "Leçon complète",
    description: "Objectifs, vocabulaire, découverte, cours, exemples et à retenir.",
    defaultTitle: "Leçon",
    section: "lecon",
  },
  text_study: {
    label: "Étude de texte / Document",
    description: "Texte de lecture ou document central avec lexique et questions.",
    defaultTitle: "Étude de document",
    section: "lecon",
  },
  method: {
    label: "Méthode & Carte mentale",
    description: "Étapes méthodologiques, exemples résolus et carte mentale.",
    defaultTitle: "Méthode et synthèse",
    section: "lecon",
  },
  exercises: {
    label: "Activités & Exercices",
    description: "Exercices progressifs (facile → moyen → difficile) et devoirs.",
    defaultTitle: "Exercices d'entraînement",
    section: "lecon",
  },
  evaluation: {
    label: "Évaluation / Quiz",
    description: "QCM, Vrai ou Faux, Texte à trous et Relier (Je m'évalue).",
    defaultTitle: "Je m'évalue",
    section: "lecon",
  },
  answers: {
    label: "Corrigés (Enseignant)",
    description: "Corrigés détaillés masquables en mode élève.",
    defaultTitle: "Corrigés",
    section: "lecon",
  },
  summary: {
    label: "Bilan & Synthèse",
    description: "Synthèse générale de fin de chapitre en carte mentale.",
    defaultTitle: "Bilan du chapitre",
    section: "fin",
  },
  exam: {
    label: "Examen blanc",
    description: "Évaluation sommative de synthèse notée.",
    defaultTitle: "Évaluation sommative / Examen blanc",
    section: "fin",
  },
  glossary: {
    label: "Lexique / Glossaire",
    description: "Définitions des mots-clés du manuel.",
    defaultTitle: "Lexique",
    section: "fin",
  },
  index_page: {
    label: "Index détaillé",
    description: "Index thématique des notions et renvois de pages.",
    defaultTitle: "Index",
    section: "fin",
  },
  bibliography: {
    label: "Bibliographie / Sources",
    description: "Ouvrages de référence, ressources officielles et sitographie.",
    defaultTitle: "Bibliographie et sources",
    section: "fin",
  },
  annexes: {
    label: "Annexes",
    description: "Tableaux de mesures, conjugaison, formules, cartes ou frises.",
    defaultTitle: "Annexes",
    section: "fin",
  },
  back_cover: {
    label: "4e de couverture",
    description: "Résumé du manuel, points forts et code ISBN.",
    defaultTitle: "4e de couverture",
    section: "fin",
  },
};

export const WIDGET_TYPE_LABELS: Record<WidgetType, string> = {
  hero_title: "Titre H1",
  section_title: "Titre H2",
  subsection_title: "Titre H3",
  paragraph: "Paragraphe",
  textbox: "Zone de texte",
  bullet_list: "Liste à puces",
  numbered_list: "Liste numérotée",
  quote: "Citation",
  objectives: "Objectifs",
  definition: "Définition",
  theorem: "Théorème",
  rule: "Règle",
  example: "Exemple résolu",
  remark: "Remarque",
  warning: "Attention",
  tip: "Astuce",
  remember: "À retenir",
  activity: "Activité",
  exercise: "Exercice",
  answer: "Corrigé",
  culture: "Culture / Histoire",
  steps: "Méthode 1-2-3",
  toc_group: "Sommaire",
  table_simple: "Tableau simple",
  table_compare: "Tableau comparatif",
  table_fill: "Tableau à compléter",
  quiz_qcm: "QCM",
  true_false: "Vrai / Faux",
  fill_blanks: "Texte à trous",
  matching: "Relier",
  crossword: "Mots croisés",
  classification: "Classement",
  chrono_order: "Ordre chronologique",
  shape: "Forme / Icône",
  smartart_org: "Organigramme",
  smartart_pyramid: "Pyramide",
  pie_chart: "Diagramme circulaire",
  qr_code: "QR Code",
  hyperlink: "Lien hypertexte",
  footnote: "Note de bas de page",
  bibliography_block: "Bibliographie / Sources",
  illustration_table: "Table des illustrations",
  index_block: "Index des notions",
  illustration: "Image / Photo",
  schema: "Schéma",
  map_visual: "Carte",
  timeline: "Frise chrono",
  chart: "Graphique en barres",
  mindmap: "Carte mentale",
  diagram: "Diagramme / Cycle",
  portraits: "Portraits",
  math_formula: "Formule / Équation",
  fraction_visual: "Fraction visuelle",
  measurement_table: "Tableau de mesures",
  science_experiment: "Expérience",
  dialogue: "Dialogue",
  reading_text: "Texte de lecture",
  conjugation: "Conjugaison",
  vocabulary: "Vocabulaire",
  graphic_element: "Forme / Élément graphique",
};

export function validateNewTextbookInput(input: NewTextbookInput): string | null {
  if (!input.title.trim()) return "Le titre du manuel est obligatoire.";
  if (!input.subject.trim()) return "La matière est obligatoire.";
  if (!input.gradeLevel.trim()) return "Le niveau scolaire est obligatoire.";
  return null;
}

export function createWidget(
  type: WidgetType,
  overrides: Partial<PageWidget> = {}
): PageWidget {
  const defaults: Record<WidgetType, Omit<PageWidget, "id" | "type">> = {
    hero_title: {
      placement: "full",
      tone: "cobalt",
      badge: "Chapitre 1",
      title: "Titre principal",
      subtitle: "Sous-titre ou accroche pédagogique",
      content: "",
      frame: { x: 44, y: 84, width: 652, height: 152, zIndex: 2 },
    },
    section_title: {
      placement: "full",
      tone: "cobalt",
      badge: "1",
      title: "Titre de la section",
      content: "",
      frame: { x: 44, y: 84, width: 652, height: 56, zIndex: 2 },
    },
    subsection_title: {
      placement: "full",
      tone: "cobalt",
      badge: "1.1",
      title: "Sous-titre de la leçon",
      content: "",
      frame: { x: 44, y: 148, width: 652, height: 44, zIndex: 2 },
    },
    paragraph: {
      placement: "left",
      tone: "cobalt",
      badge: "Cours",
      title: "Notions essentielles",
      content:
        "Rédigez ici le cours de façon claire, progressive et adaptée au niveau de la classe.",
      frame: { x: 44, y: 156, width: 376, height: 168, zIndex: 2 },
    },
    bullet_list: {
      placement: "full",
      tone: "slate",
      badge: "Points",
      title: "Points essentiels",
      content: "",
      items: [
        "Premier point important à retenir.",
        "Deuxième observation à connaître.",
        "Troisième élément clé.",
      ],
      frame: { x: 44, y: 160, width: 340, height: 156, zIndex: 2 },
    },
    numbered_list: {
      placement: "full",
      tone: "cobalt",
      badge: "Liste",
      title: "Ordre des étapes",
      content: "",
      items: [
        "Observer attentivement l'énoncé.",
        "Identifier les données utiles.",
        "Rédiger la réponse complète.",
      ],
      frame: { x: 44, y: 160, width: 340, height: 156, zIndex: 2 },
    },
    quote: {
      placement: "right",
      tone: "crimson",
      badge: "Citation",
      title: "Citation",
      content: "« Les mathématiques sont la poésie des sciences. »",
      author: "Léopold Sédar Senghor",
      frame: { x: 436, y: 548, width: 260, height: 144, zIndex: 2 },
    },
    objectives: {
      placement: "full",
      tone: "emerald",
      pictogram: "apprends",
      badge: "Objectifs",
      title: "À la fin de cette leçon, je serai capable de...",
      content: "",
      items: [
        "Comprendre et définir la notion principale.",
        "Appliquer la méthode sur des exercices simples.",
        "Vérifier mes résultats de manière autonome.",
      ],
      frame: { x: 44, y: 152, width: 652, height: 144, zIndex: 2 },
    },
    definition: {
      placement: "full",
      tone: "amber",
      pictogram: "apprends",
      badge: "Définition",
      title: "Notion clé",
      content: "Formulez une définition rigoureuse et accessible pour les élèves.",
      frame: { x: 44, y: 312, width: 360, height: 128, zIndex: 2 },
    },
    theorem: {
      placement: "full",
      tone: "navy",
      pictogram: "apprends",
      badge: "Théorème",
      title: "Propriété fondamentale",
      content: "Énoncé précis du théorème ou de la propriété démontrée en cours.",
      frame: { x: 44, y: 312, width: 652, height: 120, zIndex: 2 },
    },
    rule: {
      placement: "full",
      tone: "cobalt",
      pictogram: "apprends",
      badge: "Règle",
      title: "Règle à appliquer",
      content: "Pour réussir cette opération, suivez systématiquement la règle ci-contre.",
      frame: { x: 44, y: 312, width: 652, height: 120, zIndex: 2 },
    },
    example: {
      placement: "full",
      tone: "emerald",
      pictogram: "apprends",
      badge: "Exemple résolu",
      title: "Application pas à pas",
      content: "Énoncé de l'exemple commenté étape par étape.",
      items: [
        "Étape 1 : Repérer les données.",
        "Étape 2 : Appliquer la règle du cours.",
        "Étape 3 : Conclure par une phrase claire.",
      ],
      frame: { x: 44, y: 200, width: 652, height: 176, zIndex: 2 },
    },
    remark: {
      placement: "right",
      tone: "slate",
      badge: "Remarque",
      title: "À noter",
      content: "Précision utile pour éviter toute ambiguïté lors des exercices.",
      frame: { x: 436, y: 200, width: 260, height: 124, zIndex: 2 },
    },
    warning: {
      placement: "right",
      tone: "crimson",
      badge: "Attention",
      title: "Piège à éviter",
      content: "Ne confondez pas ces deux notions ! Vérifiez toujours les unités et le sens.",
      frame: { x: 436, y: 340, width: 260, height: 128, zIndex: 2 },
    },
    tip: {
      placement: "right",
      tone: "cobalt",
      badge: "Astuce",
      title: "Astuce",
      content: "Utilisez un brouillon ou un schéma rapide avant de rédiger votre réponse.",
      frame: { x: 44, y: 740, width: 652, height: 112, zIndex: 2 },
    },
    remember: {
      placement: "right",
      tone: "amber",
      pictogram: "apprends",
      badge: "À retenir",
      title: "À retenir",
      content: "",
      items: [
        "Première idée fondamentale à mémoriser.",
        "Deuxième notion essentielle du cours.",
      ],
      frame: { x: 436, y: 156, width: 260, height: 164, zIndex: 2 },
    },
    activity: {
      placement: "full",
      tone: "emerald",
      pictogram: "decouvre",
      badge: "Activité",
      title: "J'observe et je découvre",
      content: "Observez attentivement le document puis répondez aux questions suivantes :",
      items: [
        "1. Que remarquez-vous en premier ?",
        "2. Formulez une hypothèse avec votre voisin(e).",
      ],
      frame: { x: 44, y: 164, width: 652, height: 176, zIndex: 2 },
    },
    exercise: {
      placement: "full",
      tone: "cobalt",
      pictogram: "exerce",
      badge: "Exercice",
      title: "Exercice d'application",
      content: "Répondez de façon claire et soignée sur votre cahier :",
      items: [
        "1. Analysez les données présentées.",
        "2. Justifiez votre réponse en utilisant la règle.",
      ],
      difficulty: 1,
      frame: { x: 44, y: 164, width: 652, height: 176, zIndex: 2 },
    },
    answer: {
      placement: "full",
      tone: "emerald",
      badge: "Corrigé",
      title: "Correction enseignant",
      content: "Démarche attendue et résultats commentés :",
      items: [
        "1. Réponse exacte accompagnée de la justification.",
        "2. Vérification finale cohérente.",
      ],
      frame: { x: 44, y: 164, width: 652, height: 176, zIndex: 2 },
    },
    culture: {
      placement: "full",
      tone: "purple",
      badge: "Culture & Histoire",
      title: "Pour aller plus loin",
      content:
        "Anecdote historique ou ouverture culturelle permettant de relier la leçon au monde réel.",
      frame: { x: 44, y: 680, width: 652, height: 120, zIndex: 2 },
    },
    steps: {
      placement: "full",
      tone: "emerald",
      pictogram: "apprends",
      badge: "Méthode",
      title: "Étapes essentielles",
      content: "",
      items: [
        "Lire attentivement la consigne et repérer les mots-clés.",
        "Organiser son raisonnement étape par étape.",
        "Rédiger la conclusion et vérifier le résultat.",
      ],
      frame: { x: 44, y: 164, width: 652, height: 204, zIndex: 2 },
    },
    toc_group: {
      placement: "full",
      tone: "cobalt",
      badge: "Partie 1",
      title: "Intitulé de la partie",
      subtitle: "Présentation de la thématique.",
      content: "",
      tocItems: [
        { number: "01", title: "Premier chapitre", pageNumber: "8" },
        { number: "02", title: "Deuxième chapitre", pageNumber: "14" },
      ],
      frame: { x: 44, y: 200, width: 652, height: 184, zIndex: 2 },
    },

    // Tableaux
    table_simple: {
      placement: "full",
      tone: "slate",
      badge: "Tableau",
      title: "Tableau de synthèse",
      content: "",
      tableRows: [
        ["Élément", "Propriété", "Exemple"],
        ["Notion A", "Description courte", "Cas 1"],
        ["Notion B", "Description courte", "Cas 2"],
      ],
      frame: { x: 44, y: 200, width: 652, height: 180, zIndex: 2 },
    },
    table_compare: {
      placement: "full",
      tone: "cobalt",
      badge: "Comparaison",
      title: "Tableau comparatif",
      content: "",
      tableRows: [
        ["Critère", "Option A", "Option B"],
        ["Définition", "Caractéristique 1", "Caractéristique 2"],
        ["Usage", "Cas courant", "Cas particulier"],
      ],
      frame: { x: 44, y: 200, width: 652, height: 180, zIndex: 2 },
    },
    table_fill: {
      placement: "full",
      tone: "amber",
      pictogram: "exerce",
      badge: "À compléter",
      title: "Tableau à compléter par l'élève",
      content: "Complétez les cases manquantes :",
      tableRows: [
        ["Donnée", "Calcul / Règle", "Résultat"],
        ["Exemple : 1/2", "Moitié de l'unité", "0,5"],
        ["1/4", "", ""],
        ["3/4", "", ""],
      ],
      frame: { x: 44, y: 200, width: 652, height: 200, zIndex: 2 },
    },

    // Formes pédagogiques
    quiz_qcm: {
      placement: "full",
      tone: "purple",
      pictogram: "evalue",
      badge: "QCM",
      title: "Question à choix multiples",
      content: "Cochez la bonne réponse :",
      qcmChoices: [
        { label: "Première proposition", correct: false },
        { label: "Deuxième proposition (correcte)", correct: true },
        { label: "Troisième proposition", correct: false },
        { label: "Quatrième proposition", correct: false },
      ],
      frame: { x: 44, y: 200, width: 652, height: 192, zIndex: 2 },
    },
    true_false: {
      placement: "full",
      tone: "emerald",
      pictogram: "evalue",
      badge: "Vrai / Faux",
      title: "Je m'évalue : Vrai ou Faux ?",
      content: "Cochez la bonne case pour chaque affirmation :",
      tfItems: [
        { statement: "Le dénominateur indique en combien de parts égales on partage l'unité.", answer: true },
        { statement: "1/4 est plus grand que 1/2.", answer: false },
        { statement: "2/4 est égal à 1/2.", answer: true },
      ],
      frame: { x: 44, y: 200, width: 652, height: 196, zIndex: 2 },
    },
    fill_blanks: {
      placement: "full",
      tone: "cobalt",
      pictogram: "exerce",
      badge: "Texte à trous",
      title: "Complète avec les mots proposés",
      content:
        "Dans une fraction, le nombre du haut s'appelle le [numérateur] et le nombre du bas s'appelle le [dénominateur]. Lorsque les deux sont égaux, la fraction vaut [1].",
      items: ["numérateur", "dénominateur", "1", "zéro"],
      frame: { x: 44, y: 200, width: 652, height: 168, zIndex: 2 },
    },
    matching: {
      placement: "full",
      tone: "amber",
      pictogram: "exerce",
      badge: "Relier",
      title: "Relie chaque élément à sa correspondance",
      content: "",
      matchingPairs: [
        { left: "1/2", right: "La moitié" },
        { left: "1/4", right: "Le quart" },
        { left: "1/3", right: "Le tiers" },
      ],
      frame: { x: 44, y: 200, width: 652, height: 184, zIndex: 2 },
    },
    crossword: {
      placement: "full",
      tone: "purple",
      pictogram: "exerce",
      badge: "Mots croisés",
      title: "Mots croisés de révision",
      content: "",
      crosswordClues: [
        { direction: "H", number: 1, clue: "Nombre du haut d'une fraction", answer: "NUMERATEUR" },
        { direction: "V", number: 2, clue: "Une part sur deux parts égales", answer: "MOITIE" },
        { direction: "H", number: 3, clue: "Une part sur quatre parts égales", answer: "QUART" },
      ],
      frame: { x: 44, y: 200, width: 652, height: 224, zIndex: 2 },
    },
    classification: {
      placement: "full",
      tone: "cobalt",
      pictogram: "exerce",
      badge: "Classement",
      title: "Classe les éléments dans le bon groupe",
      content: "Éléments à classer : 1/2 · 5/4 · 3/3 · 2/5 · 7/3 · 4/4",
      classificationGroups: [
        { title: "Inférieures à 1", items: ["1/2", "2/5"] },
        { title: "Égales à 1", items: ["3/3", "4/4"] },
        { title: "Supérieures à 1", items: ["5/4", "7/3"] },
      ],
      frame: { x: 44, y: 200, width: 652, height: 200, zIndex: 2 },
    },
    chrono_order: {
      placement: "full",
      tone: "amber",
      pictogram: "exerce",
      badge: "Ordre chronologique",
      title: "Remets les étapes dans le bon ordre",
      content: "Numérote de 1 à 4 l'ordre correct :",
      items: [
        "Comparer les numérateurs",
        "Vérifier que les dénominateurs sont identiques",
        "Additionner les numérateurs",
        "Simplifier si possible",
      ],
      frame: { x: 44, y: 200, width: 652, height: 188, zIndex: 2 },
    },

    // Visuels
    illustration: {
      placement: "right",
      tone: "slate",
      badge: "Document",
      title: "Illustration pédagogique",
      content: "",
      imageUrl: "/src/assets/images/diagram_tectonic_plates_1796135445937.jpg",
      caption: "Légende explicative du document.",
      frame: { x: 404, y: 164, width: 292, height: 224, zIndex: 2 },
    },
    schema: {
      placement: "full",
      tone: "cobalt",
      badge: "Schéma",
      title: "Schéma explicatif annoté",
      content: "Vue d'ensemble des relations entre les composants.",
      items: [
        "1. Donnée initiale",
        "2. Transformation",
        "3. Résultat observé",
      ],
      frame: { x: 44, y: 200, width: 652, height: 216, zIndex: 2 },
    },
    map_visual: {
      placement: "full",
      tone: "amber",
      badge: "Carte",
      title: "Carte géographique repérée",
      content: "Légende des zones et repères géographiques clés.",
      items: ["Zone Nord", "Bassin central", "Littoral"],
      frame: { x: 44, y: 200, width: 652, height: 224, zIndex: 2 },
    },
    timeline: {
      placement: "full",
      tone: "emerald",
      badge: "Frise",
      title: "Frise chronologique",
      content: "",
      timelineNodes: [
        { period: "Étape 1", label: "Origines" },
        { period: "Étape 2", label: "Évolution" },
        { period: "Étape 3", label: "Apogée" },
        { period: "Étape 4", label: "Aujourd'hui" },
      ],
      frame: { x: 44, y: 364, width: 652, height: 156, zIndex: 2 },
    },
    chart: {
      placement: "full",
      tone: "cobalt",
      badge: "Graphique",
      title: "Répartition en barres",
      content: "Valeurs comparées par catégorie :",
      chartData: [
        { label: "Groupe A", value: 25 },
        { label: "Groupe B", value: 50 },
        { label: "Groupe C", value: 75 },
        { label: "Groupe D", value: 40 },
      ],
      frame: { x: 44, y: 200, width: 652, height: 224, zIndex: 2 },
    },
    mindmap: {
      placement: "full",
      tone: "emerald",
      badge: "Carte mentale",
      title: "L'essentiel en carte mentale",
      content: "Thème central",
      mindmapBranches: [
        { topic: "Définition", notes: ["Sens général", "Mots-clés"] },
        { topic: "Méthode", notes: ["Étape 1", "Étape 2"] },
        { topic: "Exemples", notes: ["Cas simple", "Cas avancé"] },
        { topic: "Pièges", notes: ["Vérifier l'unité", "Relire"] },
      ],
      frame: { x: 44, y: 200, width: 652, height: 244, zIndex: 2 },
    },
    diagram: {
      placement: "full",
      tone: "navy",
      badge: "Diagramme",
      title: "Chaîne logique",
      content: "",
      items: ["Situation de départ", "Raisonnement", "Application", "Validation"],
      frame: { x: 44, y: 200, width: 652, height: 156, zIndex: 2 },
    },
    portraits: {
      placement: "left",
      tone: "navy",
      badge: "Figures",
      title: "Figures clés",
      content: "",
      portraitItems: [
        { name: "Al-Khwarizmi", dates: "(780–850)", caption: "Algèbre et calcul" },
        { name: "Sophie Germain", dates: "(1776–1831)", caption: "Théorie des nombres" },
        { name: "Émilie du Châtelet", dates: "(1706–1749)", caption: "Physique & Maths" },
      ],
      frame: { x: 44, y: 548, width: 376, height: 204, zIndex: 2 },
    },

    // Maths / Sciences
    math_formula: {
      placement: "full",
      tone: "cobalt",
      badge: "Formule",
      title: "Formule mathématique",
      content: "a/b + c/b = (a + c)/b   avec b ≠ 0",
      subtitle: "Pour additionner deux fractions de même dénominateur, on additionne les numérateurs.",
      frame: { x: 44, y: 200, width: 652, height: 136, zIndex: 2 },
    },
    fraction_visual: {
      placement: "left",
      tone: "cobalt",
      badge: "Fraction",
      title: "Représentation de la fraction",
      content: "Chaque part représente un quart de l'unité.",
      fraction: {
        numerator: 3,
        denominator: 4,
        shape: "bar",
        label: "Trois quarts (3/4)",
      },
      frame: { x: 44, y: 200, width: 320, height: 152, zIndex: 2 },
    },
    measurement_table: {
      placement: "full",
      tone: "emerald",
      badge: "Mesures",
      title: "Tableau de conversion des longueurs",
      content: "",
      tableRows: [
        ["km", "hm", "dam", "m", "dm", "cm", "mm"],
        ["", "", "", "1", "0", "0", "0"],
        ["", "", "2", "5", "0", "", ""],
      ],
      frame: { x: 44, y: 200, width: 652, height: 164, zIndex: 2 },
    },
    science_experiment: {
      placement: "full",
      tone: "emerald",
      pictogram: "decouvre",
      badge: "Expérience",
      title: "Protocole expérimental",
      content: "",
      experiment: {
        materials: "1 bécher gradué, 200 mL d'eau, colorant alimentaire, règle.",
        steps: [
          "Remplir le récipient jusqu'à la graduation 4/4.",
          "Partager le volume en 2 récipients identiques (1/2 chacun).",
          "Comparer les hauteurs de liquide obtenues.",
        ],
        observation: "Chaque récipient contient exactement la moitié du volume initial.",
        conclusion: "Deux moitiés forment une unité complète : 1/2 + 1/2 = 2/2 = 1.",
      },
      frame: { x: 44, y: 200, width: 652, height: 248, zIndex: 2 },
    },

    // Langues
    dialogue: {
      placement: "full",
      tone: "purple",
      pictogram: "decouvre",
      badge: "Dialogue",
      title: "Mise en situation orale",
      content: "",
      dialogueLines: [
        { speaker: "Amina", text: "Combien de parts de gâteau reste-t-il sur le plateau ?" },
        { speaker: "Léo", text: "On a coupé le gâteau en 8 parts égales et on en a mangé 3 : il reste 5/8 !" },
      ],
      frame: { x: 44, y: 200, width: 652, height: 168, zIndex: 2 },
    },
    reading_text: {
      placement: "full",
      tone: "crimson",
      pictogram: "decouvre",
      badge: "Lecture",
      title: "Texte de lecture",
      content:
        "Au marché du village, la marchande découpe une pastèque bien mûre en quatre parts égales.\n« Chaque quart coûte le même prix ! » annonce-t-elle avec le sourire.\nLes enfants comptent les parts restantes avant de faire leur choix.",
      author: "Texte d'étude",
      frame: { x: 44, y: 200, width: 652, height: 184, zIndex: 2 },
    },
    conjugation: {
      placement: "left",
      tone: "purple",
      badge: "Conjugaison",
      title: "Verbe « Partager » — Présent",
      content: "",
      conjugationRows: [
        { pronoun: "Je", form: "partage" },
        { pronoun: "Tu", form: "partages" },
        { pronoun: "Il / Elle", form: "partage" },
        { pronoun: "Nous", form: "partageons" },
        { pronoun: "Vous", form: "partagez" },
        { pronoun: "Ils / Elles", form: "partagent" },
      ],
      frame: { x: 44, y: 200, width: 320, height: 224, zIndex: 2 },
    },
    vocabulary: {
      placement: "right",
      tone: "slate",
      badge: "Vocabulaire",
      title: "Mots nouveaux",
      content: "",
      vocabEntries: [
        { term: "Numérateur", definition: "nombre placé au-dessus de la barre, indiquant les parts prises." },
        { term: "Dénominateur", definition: "nombre placé au-dessous, indiquant le nombre total de parts égales." },
      ],
      frame: { x: 436, y: 156, width: 260, height: 204, zIndex: 2 },
    },

    // Nouveaux blocs Word & Formes
    textbox: {
      placement: "left",
      tone: "slate",
      badge: "",
      title: "",
      content: "Zone de texte libre — double-cliquez pour saisir votre contenu.",
      frame: { x: 44, y: 160, width: 300, height: 120, zIndex: 3 },
    },
    shape: {
      placement: "left",
      tone: "cobalt",
      shapeKind: "rounded_rect",
      shapeFill: "#EFF6FF",
      shapeStroke: "#1D4ED8",
      badge: "",
      title: "Texte dans la forme",
      content: "",
      frame: { x: 80, y: 180, width: 200, height: 120, zIndex: 3 },
    },
    smartart_org: {
      placement: "full",
      tone: "cobalt",
      badge: "Organigramme",
      title: "Structure hiérarchique",
      content: "Direction générale",
      items: ["Pôle Pédagogie | Programmes, Leçons", "Pôle Sciences | Maths, SVT", "Pôle Lettres | Français, Langues"],
      frame: { x: 44, y: 200, width: 652, height: 210, zIndex: 2 },
    },
    smartart_pyramid: {
      placement: "full",
      tone: "amber",
      badge: "Pyramide",
      title: "Pyramide des niveaux",
      content: "",
      items: ["Sommet — Maîtrise & Synthèse", "Intermédiaire — Application guidée", "Base — Connaissances fondamentales"],
      frame: { x: 100, y: 200, width: 540, height: 216, zIndex: 2 },
    },
    pie_chart: {
      placement: "left",
      tone: "cobalt",
      badge: "Diagramme circulaire",
      title: "Répartition en pourcentages",
      content: "",
      chartData: [
        { label: "Cours", value: 40 },
        { label: "Exercices", value: 35 },
        { label: "Évaluation", value: 25 },
      ],
      frame: { x: 44, y: 200, width: 340, height: 208, zIndex: 2 },
    },
    qr_code: {
      placement: "right",
      tone: "navy",
      badge: "QR Code",
      title: "Ressource interactive",
      content: "Scannez pour accéder au cours en ligne",
      linkUrl: "https://eduscol.education.fr",
      qrLabel: "Ressource numérique",
      frame: { x: 448, y: 180, width: 248, height: 132, zIndex: 3 },
    },
    hyperlink: {
      placement: "full",
      tone: "cobalt",
      badge: "Lien",
      title: "Ressource numérique associée",
      content: "Accéder à la fiche d'entraînement en ligne",
      linkUrl: "https://eduscol.education.fr",
      frame: { x: 44, y: 200, width: 420, height: 76, zIndex: 2 },
    },
    footnote: {
      placement: "full",
      tone: "slate",
      badge: "1",
      title: "Note de bas de page",
      content: "1. Précision bibliographique ou définition complémentaire en bas de page.",
      frame: { x: 44, y: 890, width: 652, height: 68, zIndex: 3 },
    },
    bibliography_block: {
      placement: "full",
      tone: "slate",
      badge: "Sources",
      title: "Bibliographie & Sitographie",
      content: "",
      items: [
        "Ministère de l'Éducation nationale — Programmes officiels en vigueur.",
        "Collection Atelier Manuel — Guide méthodologique de l'enseignant.",
        "Ressources pédagogiques libres (Eduscol, Canopé).",
      ],
      frame: { x: 44, y: 200, width: 652, height: 172, zIndex: 2 },
    },
    illustration_table: {
      placement: "full",
      tone: "cobalt",
      badge: "Table",
      title: "Table des illustrations et figures",
      content: "",
      tocItems: [
        { number: "Fig. 1", title: "Illustration principale", pageNumber: "9" },
      ],
      frame: { x: 44, y: 200, width: 652, height: 184, zIndex: 2 },
    },
    index_block: {
      placement: "full",
      tone: "navy",
      badge: "A–Z",
      title: "Index des notions clés",
      content: "",
      vocabEntries: [
        { term: "Dénominateur", definition: "p. 8, p. 9" },
        { term: "Fraction décimale", definition: "p. 10, p. 11" },
        { term: "Numérateur", definition: "p. 8, p. 9" },
      ],
      frame: { x: 44, y: 200, width: 652, height: 184, zIndex: 2 },
    },
    graphic_element: {
      placement: "left",
      tone: "cobalt",
      graphicId: "g_001_carre",
      shapeFill: "#DBEAFE",
      shapeStroke: "#1D4ED8",
      badge: "",
      title: "",
      content: "",
      frame: { x: 64, y: 160, width: 160, height: 140, zIndex: 3 },
    },
  };

  const base = defaults[type];
  return {
    id: generateId("wgt"),
    type,
    ...base,
    ...overrides,
    frame: clampFrame(overrides.frame ?? base.frame!),
  };
}

export function createBlankPage(
  pageNumber = 1,
  section: PageSectionCategory = "libre"
): TextbookPage {
  return {
    id: generateId("page"),
    templateId: "custom",
    section,
    title: `Page ${pageNumber}`,
    runningHeaderLeft: "",
    runningHeaderRight: "",
    footerLeft: "",
    footerRight: "",
    widgets: [],
  };
}

export function createPageFromTemplate(
  templateId: PageTemplateId,
  bookTitle = "Manuel Scolaire",
  subject = "Matière",
  gradeLevel = "Niveau",
  themeId: CollectionThemeId = "maths"
): TextbookPage {
  const theme = COLLECTION_THEMES[themeId] ?? COLLECTION_THEMES.maths;
  const tone = theme.defaultTone;
  const meta = PAGE_TEMPLATE_META[templateId] ?? PAGE_TEMPLATE_META.custom;

  switch (templateId) {
    case "cover":
      return {
        id: generateId("page"),
        templateId: "cover",
        section: "liminaires",
        title: "Couverture",
        runningHeaderLeft: "",
        runningHeaderRight: "",
        footerLeft: "",
        footerRight: "",
        coverConfig: {
          layout: "sidebar",
          badgeTop: `${subject} · ${gradeLevel}`,
          keywords: ["Je découvre", "J'apprends", "Je m'exerce", "Je m'évalue"],
          quote: "« Apprendre avec méthode, comprendre avec plaisir. »",
          quoteAuthor: "Équipe pédagogique",
          bottomLabel: "Conforme au programme officiel",
          imageUrl:
            themeId === "sciences" || themeId === "histoire"
              ? "/src/assets/images/cover_svt_tectonics_1796135444981.jpg"
              : "/src/assets/images/cover_maths_geometry_1796135445150.jpg",
        },
        widgets: [
          createWidget("hero_title", {
            tone,
            badge: `${subject} · ${gradeLevel}`,
            title: bookTitle,
            subtitle: `${gradeLevel} — Cours · Activités · Exercices · Corrigés`,
            frame: { x: 40, y: 72, width: 344, height: 220, zIndex: 3 },
          }),
          createWidget("remember", {
            tone,
            badge: "Parcours",
            title: "Démarche du manuel",
            items: ["Je découvre", "J'apprends", "Je m'exerce", "Je m'évalue"],
            frame: { x: 40, y: 440, width: 312, height: 204, zIndex: 3 },
          }),
          createWidget("quote", {
            tone: "crimson",
            badge: "Épigraphe",
            title: "",
            content: "« Comprendre aujourd'hui pour réussir demain. »",
            author: bookTitle,
            frame: { x: 40, y: 780, width: 328, height: 144, zIndex: 3 },
          }),
        ],
      };

    case "title_page":
      return {
        id: generateId("page"),
        templateId: "title_page",
        section: "liminaires",
        title: "Page de garde",
        runningHeaderLeft: "",
        runningHeaderRight: "",
        footerLeft: bookTitle,
        footerRight: gradeLevel,
        widgets: [
          createWidget("hero_title", {
            tone,
            badge: "Page de titre intérieure",
            title: bookTitle,
            subtitle: `${subject} — Classe de ${gradeLevel}`,
            textAlign: "center",
            frame: { x: 60, y: 220, width: 620, height: 180, zIndex: 2 },
          }),
          createWidget("paragraph", {
            tone: "slate",
            badge: "Édition",
            title: "Équipe éditoriale",
            content:
              "Conception pédagogique, rédaction des leçons, activités progressives et corrigés détachables conformes au programme scolaire.",
            textAlign: "center",
            frame: { x: 110, y: 480, width: 520, height: 148, zIndex: 2 },
          }),
        ],
      };

    case "legal":
      return {
        id: generateId("page"),
        templateId: "legal",
        section: "liminaires",
        title: "Mentions légales",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Mentions légales",
        footerLeft: bookTitle,
        footerRight: "Copyright",
        widgets: [
          createWidget("section_title", {
            tone,
            badge: "©",
            title: "Mentions légales, Copyright & ISBN",
            frame: { x: 44, y: 80, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("paragraph", {
            tone: "slate",
            badge: "Édition",
            title: "Droits de reproduction",
            content: `© ${new Date().getFullYear()} — Tous droits réservés pour tous pays.\nISBN : 978-2-0000-0000-0\nDépôt légal : Décembre 2026\n\nToute reproduction ou représentation intégrale ou partielle, faite sans le consentement de l'auteur ou de l'établissement éditeur, est illicite.`,
            frame: { x: 44, y: 164, width: 652, height: 220, zIndex: 2 },
          }),
          createWidget("table_simple", {
            tone: "slate",
            badge: "Fiche technique",
            title: "Informations bibliographiques",
            tableRows: [
              ["Champ", "Détail"],
              ["Discipline", subject],
              ["Niveau", gradeLevel],
              ["Format", "A4 — Impression & Numérique"],
            ],
            frame: { x: 44, y: 410, width: 652, height: 196, zIndex: 2 },
          }),
        ],
      };

    case "preface":
      return {
        id: generateId("page"),
        templateId: "preface",
        section: "liminaires",
        title: "Avant-propos",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Avant-propos",
        footerLeft: bookTitle,
        footerRight: "Mot de l'auteur",
        widgets: [
          createWidget("section_title", {
            tone,
            badge: "✎",
            title: "Avant-propos — Mot de l'auteur",
            frame: { x: 44, y: 80, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("paragraph", {
            tone,
            badge: "Éditorial",
            title: "Chers élèves, chers enseignants,",
            content:
              "Ce manuel a été conçu pour accompagner pas à pas chaque élève dans la compréhension des notions fondamentales.\n\nChaque chapitre s'ouvre sur une situation concrète issue de la vie quotidienne avant de structurer les connaissances, proposer des exemples résolus et entraîner l'autonomie par des exercices progressifs.",
            frame: { x: 44, y: 160, width: 652, height: 240, zIndex: 2 },
          }),
          createWidget("quote", {
            tone: "amber",
            badge: "Devise",
            title: "Notre ambition",
            content: "« Donner à chaque élève le goût de chercher, comprendre et réussir. »",
            author: "Les auteurs",
            frame: { x: 44, y: 424, width: 652, height: 132, zIndex: 2 },
          }),
        ],
      };

    case "toc":
      return {
        id: generateId("page"),
        templateId: "toc",
        section: "liminaires",
        title: "Sommaire",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Sommaire",
        footerLeft: bookTitle,
        footerRight: gradeLevel,
        widgets: [
          createWidget("hero_title", {
            tone,
            badge: `${bookTitle} · ${gradeLevel}`,
            title: "Sommaire",
            subtitle: "Organisation générale du manuel",
            frame: { x: 44, y: 76, width: 652, height: 112, zIndex: 2 },
          }),
          createWidget("toc_group", {
            tone,
            badge: "Table des matières",
            title: "Pages et chapitres",
            subtitle: "Cliquez sur « Synchroniser le sommaire » pour mettre à jour les pages.",
            tocItems: [
              { number: "01", title: "Chapitre 1 : Découverte et notions clés", pageNumber: "8" },
              { number: "02", title: "Leçon 1 : Cours et exemples", pageNumber: "9" },
              { number: "03", title: "Exercices et évaluation", pageNumber: "11" },
            ],
            frame: { x: 44, y: 208, width: 652, height: 260, zIndex: 2 },
          }),
        ],
      };

    case "guide":
      return {
        id: generateId("page"),
        templateId: "guide",
        section: "liminaires",
        title: "Mode d'emploi",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Mode d'emploi",
        footerLeft: bookTitle,
        footerRight: "Guide d'utilisation",
        widgets: [
          createWidget("section_title", {
            tone,
            badge: "?",
            title: "Mode d'emploi : les rubriques du manuel",
            frame: { x: 44, y: 80, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("activity", {
            tone: "emerald",
            pictogram: "decouvre",
            badge: "Je découvre",
            title: "1. Je découvre par l'observation",
            content: "Une situation concrète ou un document pour formuler ses premières hypothèses.",
            items: [],
            frame: { x: 44, y: 156, width: 316, height: 160, zIndex: 2 },
          }),
          createWidget("definition", {
            tone,
            pictogram: "apprends",
            badge: "J'apprends",
            title: "2. J'apprends la règle et le cours",
            content: "Les définitions, théorèmes, formules et encadrés À retenir pour maîtriser l'essentiel.",
            frame: { x: 380, y: 156, width: 316, height: 160, zIndex: 2 },
          }),
          createWidget("exercise", {
            tone: "amber",
            pictogram: "exerce",
            badge: "Je m'exerce",
            title: "3. Je m'exerce progressivement",
            content: "Des exercices classés de 1 ★ (facile) à 3 ★★★ (approfondissement).",
            items: [],
            frame: { x: 44, y: 340, width: 316, height: 160, zIndex: 2 },
          }),
          createWidget("quiz_qcm", {
            tone: "purple",
            pictogram: "evalue",
            badge: "Je m'évalue",
            title: "4. Je vérifie mes acquis",
            content: "QCM, Vrai/Faux et bilans pour tester sa compréhension.",
            qcmChoices: [
              { label: "Tester mes connaissances", correct: true },
              { label: "Consulter les corrigés enseignant", correct: false },
            ],
            frame: { x: 380, y: 340, width: 316, height: 160, zIndex: 2 },
          }),
        ],
      };

    case "competencies":
      return {
        id: generateId("page"),
        templateId: "competencies",
        section: "liminaires",
        title: "Tableau des compétences",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Programme officiel",
        footerLeft: bookTitle,
        footerRight: gradeLevel,
        widgets: [
          createWidget("section_title", {
            tone,
            badge: "✓",
            title: "Tableau des compétences & Programme officiel",
            frame: { x: 44, y: 80, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("table_compare", {
            tone,
            badge: "Compétences",
            title: `Référentiel ${subject} — ${gradeLevel}`,
            tableRows: [
              ["Domaine", "Compétence visée", "Chapitre"],
              ["Comprendre", "Identifier et nommer les notions clés", "Chapitre 1"],
              ["Modéliser", "Représenter par un schéma ou tableau", "Chapitre 1"],
              ["Raisonner", "Résoudre un problème en justifiant", "Chapitre 1"],
            ],
            frame: { x: 44, y: 160, width: 652, height: 240, zIndex: 2 },
          }),
        ],
      };

    case "chapter_opener":
      return {
        id: generateId("page"),
        templateId: "chapter_opener",
        section: "chapitre",
        title: "Ouverture de chapitre",
        runningHeaderLeft: `${subject} · ${gradeLevel}`,
        runningHeaderRight: "Chapitre 1",
        footerLeft: bookTitle,
        footerRight: "Ouverture",
        widgets: [
          createWidget("hero_title", {
            tone,
            badge: "Chapitre 1",
            title: "Titre du chapitre",
            subtitle: "« Une accroche inspirante pour lancer la réflexion. »",
            frame: { x: 44, y: 76, width: 652, height: 140, zIndex: 2 },
          }),
          createWidget("objectives", {
            tone: "emerald",
            pictogram: "apprends",
            title: "Objectifs pédagogiques du chapitre",
            frame: { x: 44, y: 232, width: 316, height: 196, zIndex: 2 },
          }),
          createWidget("remember", {
            tone: "amber",
            badge: "Prérequis",
            title: "Je me rappelle (Prérequis)",
            items: [
              "Notions déjà vues l'année précédente.",
              "Outils de base nécessaires pour démarrer.",
            ],
            frame: { x: 380, y: 232, width: 316, height: 196, zIndex: 2 },
          }),
          createWidget("activity", {
            tone,
            pictogram: "decouvre",
            badge: "Situation-problème",
            title: "Situation de départ",
            content:
              "Un défi concret que les élèves chercheront à résoudre tout au long du chapitre.",
            items: ["1. Quelle piste proposes-tu pour résoudre ce problème ?"],
            frame: { x: 44, y: 448, width: 652, height: 164, zIndex: 2 },
          }),
          createWidget("toc_group", {
            tone: "slate",
            badge: "Plan",
            title: "Plan du chapitre",
            subtitle: "",
            tocItems: [
              { number: "1", title: "Leçon 1 : Découverte et notions clés", pageNumber: "9" },
              { number: "2", title: "Leçon 2 : Méthode et application", pageNumber: "10" },
              { number: "3", title: "Exercices, évaluation et bilan", pageNumber: "11" },
            ],
            frame: { x: 44, y: 632, width: 652, height: 192, zIndex: 2 },
          }),
        ],
      };

    case "course":
      return {
        id: generateId("page"),
        templateId: "course",
        section: "lecon",
        title: "Leçon",
        runningHeaderLeft: "Chapitre 1",
        runningHeaderRight: bookTitle,
        footerLeft: bookTitle,
        footerRight: subject,
        widgets: [
          createWidget("section_title", {
            badge: "1",
            title: "Leçon 1 : Notions et cours",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("objectives", {
            tone: "emerald",
            pictogram: "apprends",
            frame: { x: 44, y: 148, width: 376, height: 148, zIndex: 2 },
          }),
          createWidget("vocabulary", {
            tone: "slate",
            frame: { x: 436, y: 148, width: 260, height: 148, zIndex: 2 },
          }),
          createWidget("definition", {
            tone,
            frame: { x: 44, y: 316, width: 376, height: 144, zIndex: 2 },
          }),
          createWidget("remember", {
            tone: "amber",
            frame: { x: 436, y: 316, width: 260, height: 144, zIndex: 2 },
          }),
          createWidget("example", {
            tone: "emerald",
            frame: { x: 44, y: 480, width: 652, height: 180, zIndex: 2 },
          }),
        ],
      };

    case "text_study":
      return {
        id: generateId("page"),
        templateId: "text_study",
        section: "lecon",
        title: "Étude de document",
        runningHeaderLeft: "Chapitre 1",
        runningHeaderRight: bookTitle,
        footerLeft: bookTitle,
        footerRight: subject,
        widgets: [
          createWidget("section_title", {
            badge: "2",
            title: "Activité de découverte & document",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("reading_text", {
            tone,
            frame: { x: 44, y: 152, width: 376, height: 240, zIndex: 2 },
          }),
          createWidget("vocabulary", {
            tone: "slate",
            frame: { x: 436, y: 152, width: 260, height: 240, zIndex: 2 },
          }),
          createWidget("activity", {
            tone: "emerald",
            pictogram: "decouvre",
            frame: { x: 44, y: 416, width: 652, height: 180, zIndex: 2 },
          }),
        ],
      };

    case "method":
      return {
        id: generateId("page"),
        templateId: "method",
        section: "lecon",
        title: "Méthode & Carte mentale",
        runningHeaderLeft: "Chapitre 1",
        runningHeaderRight: "Méthode",
        footerLeft: bookTitle,
        footerRight: "Méthode",
        widgets: [
          createWidget("section_title", {
            badge: "3",
            title: "Méthode & L'essentiel en carte mentale",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("steps", {
            tone,
            frame: { x: 44, y: 152, width: 652, height: 196, zIndex: 2 },
          }),
          createWidget("mindmap", {
            tone: "emerald",
            frame: { x: 44, y: 368, width: 652, height: 240, zIndex: 2 },
          }),
        ],
      };

    case "exercises":
      return {
        id: generateId("page"),
        templateId: "exercises",
        section: "lecon",
        title: "Exercices d'entraînement",
        runningHeaderLeft: "Chapitre 1",
        runningHeaderRight: "Exercices",
        footerLeft: bookTitle,
        footerRight: "Entraînement",
        widgets: [
          createWidget("section_title", {
            badge: "4",
            title: "Activités & Exercices progressifs",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("exercise", {
            badge: "Exercice 1",
            title: "Application directe (Niveau facile)",
            tone,
            difficulty: 1,
            frame: { x: 44, y: 152, width: 652, height: 172, zIndex: 2 },
          }),
          createWidget("exercise", {
            badge: "Exercice 2",
            title: "Consolidation (Niveau moyen)",
            tone: "amber",
            difficulty: 2,
            frame: { x: 44, y: 344, width: 652, height: 172, zIndex: 2 },
          }),
          createWidget("exercise", {
            badge: "Exercice 3",
            title: "Problème de synthèse (Niveau avancé)",
            tone: "crimson",
            difficulty: 3,
            frame: { x: 44, y: 536, width: 652, height: 172, zIndex: 2 },
          }),
        ],
      };

    case "evaluation":
      return {
        id: generateId("page"),
        templateId: "evaluation",
        section: "lecon",
        title: "Je m'évalue",
        runningHeaderLeft: "Chapitre 1",
        runningHeaderRight: "Évaluation",
        footerLeft: bookTitle,
        footerRight: "Quiz",
        widgets: [
          createWidget("section_title", {
            badge: "✓",
            title: "Je m'évalue — Quiz & Contrôle rapide",
            tone: "purple",
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("quiz_qcm", {
            tone: "purple",
            frame: { x: 44, y: 152, width: 652, height: 192, zIndex: 2 },
          }),
          createWidget("true_false", {
            tone: "emerald",
            frame: { x: 44, y: 364, width: 652, height: 192, zIndex: 2 },
          }),
          createWidget("fill_blanks", {
            tone,
            frame: { x: 44, y: 576, width: 652, height: 168, zIndex: 2 },
          }),
        ],
      };

    case "answers":
      return {
        id: generateId("page"),
        templateId: "answers",
        section: "lecon",
        title: "Corrigés",
        runningHeaderLeft: "Corrigés",
        runningHeaderRight: bookTitle,
        footerLeft: bookTitle,
        footerRight: "Version enseignant",
        widgets: [
          createWidget("section_title", {
            badge: "✓",
            title: "Corrigés des exercices",
            tone: "emerald",
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("answer", {
            badge: "Exercice 1",
            title: "Corrigé détaillé",
            tone: "emerald",
            frame: { x: 44, y: 152, width: 652, height: 196, zIndex: 2 },
          }),
          createWidget("answer", {
            badge: "Évaluation",
            title: "Barème et réponses attendues",
            tone: "emerald",
            frame: { x: 44, y: 368, width: 652, height: 196, zIndex: 2 },
          }),
        ],
      };

    case "summary":
      return {
        id: generateId("page"),
        templateId: "summary",
        section: "fin",
        title: "Bilan & Synthèse",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Bilan",
        footerLeft: bookTitle,
        footerRight: "Synthèse",
        widgets: [
          createWidget("section_title", {
            badge: "Bilan",
            title: "Bilan de fin de chapitre & Synthèse générale",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("mindmap", {
            tone,
            frame: { x: 44, y: 152, width: 652, height: 260, zIndex: 2 },
          }),
          createWidget("remember", {
            tone: "amber",
            title: "Checklist avant l'évaluation",
            items: [
              "Je connais le vocabulaire du chapitre.",
              "Je sais appliquer la méthode sans erreur.",
              "J'ai refait les exercices signalés par mon professeur.",
            ],
            frame: { x: 44, y: 436, width: 652, height: 168, zIndex: 2 },
          }),
        ],
      };

    case "exam":
      return {
        id: generateId("page"),
        templateId: "exam",
        section: "fin",
        title: "Examen blanc",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Évaluation sommative",
        footerLeft: bookTitle,
        footerRight: "Sujet d'examen",
        widgets: [
          createWidget("section_title", {
            badge: "20 pts",
            title: "Évaluation sommative / Examen blanc",
            tone: "crimson",
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("exercise", {
            badge: "Partie A · 6 pts",
            title: "Questions de cours et connaissances",
            tone,
            difficulty: 1,
            frame: { x: 44, y: 152, width: 652, height: 180, zIndex: 2 },
          }),
          createWidget("exercise", {
            badge: "Partie B · 14 pts",
            title: "Problème de synthèse",
            tone: "crimson",
            difficulty: 3,
            frame: { x: 44, y: 352, width: 652, height: 220, zIndex: 2 },
          }),
        ],
      };

    case "glossary":
      return {
        id: generateId("page"),
        templateId: "glossary",
        section: "fin",
        title: "Lexique / Glossaire",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Lexique",
        footerLeft: bookTitle,
        footerRight: "Glossaire",
        widgets: [
          createWidget("section_title", {
            badge: "A–Z",
            title: "Lexique général du manuel",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("vocabulary", {
            tone: "slate",
            title: "Mots clés et définitions",
            frame: { x: 44, y: 152, width: 652, height: 340, zIndex: 2 },
          }),
        ],
      };

    case "index_page":
      return {
        id: generateId("page"),
        templateId: "index_page",
        section: "fin",
        title: "Index",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Index",
        footerLeft: bookTitle,
        footerRight: "Index",
        widgets: [
          createWidget("section_title", {
            badge: "Index",
            title: "Index alphabétique des notions",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("table_simple", {
            tone: "slate",
            badge: "Repères",
            title: "Renvois aux pages",
            tableRows: [
              ["Notion", "Chapitre", "Pages"],
              ["Définition principale", "Chapitre 1", "p. 9"],
              ["Exercices d'application", "Chapitre 1", "p. 11"],
              ["Évaluation finale", "Fin de manuel", "p. 15"],
            ],
            frame: { x: 44, y: 152, width: 652, height: 240, zIndex: 2 },
          }),
        ],
      };

    case "bibliography":
      return {
        id: generateId("page"),
        templateId: "bibliography",
        section: "fin",
        title: "Bibliographie / Sources",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Sources",
        footerLeft: bookTitle,
        footerRight: "Bibliographie",
        widgets: [
          createWidget("section_title", {
            badge: "Sources",
            title: "Bibliographie & Ressources officielles",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("bullet_list", {
            tone: "slate",
            badge: "Ouvrages",
            title: "Références bibliographiques",
            items: [
              "Programmes officiels de l'Éducation nationale.",
              "Guides pédagogiques de référence de la discipline.",
              "Ressources numériques éducatives libres de droits.",
            ],
            frame: { x: 44, y: 152, width: 652, height: 220, zIndex: 2 },
          }),
        ],
      };

    case "annexes":
      return {
        id: generateId("page"),
        templateId: "annexes",
        section: "fin",
        title: "Annexes",
        runningHeaderLeft: bookTitle,
        runningHeaderRight: "Annexes",
        footerLeft: bookTitle,
        footerRight: "Outils",
        widgets: [
          createWidget("section_title", {
            badge: "Annexe",
            title: "Annexes — Formules, mesures & repères",
            tone,
            frame: { x: 44, y: 76, width: 652, height: 56, zIndex: 2 },
          }),
          createWidget("measurement_table", {
            tone,
            frame: { x: 44, y: 152, width: 652, height: 180, zIndex: 2 },
          }),
          createWidget("timeline", {
            tone: "amber",
            frame: { x: 44, y: 356, width: 652, height: 164, zIndex: 2 },
          }),
        ],
      };

    case "back_cover":
      return {
        id: generateId("page"),
        templateId: "back_cover",
        section: "fin",
        title: "4e de couverture",
        runningHeaderLeft: "",
        runningHeaderRight: "",
        footerLeft: "",
        footerRight: "",
        widgets: [
          createWidget("hero_title", {
            tone,
            badge: `${subject} · ${gradeLevel}`,
            title: bookTitle,
            subtitle: "Un manuel complet pour comprendre, s'entraîner et réussir",
            frame: { x: 44, y: 96, width: 652, height: 156, zIndex: 2 },
          }),
          createWidget("remember", {
            tone,
            badge: "Points forts",
            title: "Les atouts de ce manuel",
            items: [
              "Des leçons claires et progressives conformes au programme.",
              "De nombreux schémas, exemples résolus et cartes mentales.",
              "Des exercices gradués et des évaluations corrigées.",
            ],
            frame: { x: 44, y: 284, width: 652, height: 204, zIndex: 2 },
          }),
          createWidget("paragraph", {
            tone: "slate",
            badge: "ISBN",
            title: "Édition scolaire",
            content: "ISBN 978-2-0000-0000-0 · Édition imprimable A4 et numérique.",
            frame: { x: 44, y: 780, width: 652, height: 112, zIndex: 2 },
          }),
        ],
      };

    case "custom":
    default:
      return createBlankPage(1, meta.section);
  }
}

export function createTextbook(input: NewTextbookInput): Textbook {
  const title = input.title.trim();
  const subject = input.subject.trim();
  const gradeLevel = input.gradeLevel.trim();
  const themeId = input.collectionTheme ?? "maths";
  const primaryAuthor =
    (input.author ?? "").trim() || input.authors?.[0] || "Équipe pédagogique";
  const authorsList =
    input.authors && input.authors.length > 0
      ? input.authors
      : primaryAuthor
      ? [primaryAuthor]
      : [];

  const sharedMeta: Partial<Textbook> = {
    targetAudience: input.targetAudience?.trim() || "",
    publicationType: input.publicationType?.trim() || "Manuel scolaire",
    targetPageCount: input.targetPageCount || 120,
    authors: authorsList,
    publisherLogoUrl: input.publisherLogoUrl,
    isbn: input.isbn?.trim() || "",
    copyright:
      input.copyright?.trim() ||
      `© ${new Date().getFullYear()} ${input.publisher?.trim() || "Éditions Scolaires"}`,
    publicationDate:
      input.publicationDate?.trim() || new Date().toISOString().slice(0, 10),
    pageSize: input.pageSize ?? "A4",
    customWidthMm: input.customWidthMm,
    customHeightMm: input.customHeightMm,
    orientation: input.orientation ?? "portrait",
    margins: input.margins ?? "normal",
    bleedMm: input.bleedMm ?? 3,
    colorMode: input.colorMode ?? "cmyk",
    status: "brouillon",
    folder: input.folder?.trim() || "",
  };

  if (input.starterPack === "blank") {
    return {
      id: generateId("book"),
      title,
      subtitle: (input.subtitle ?? "").trim(),
      subject,
      gradeLevel,
      country: (input.country ?? "").trim(),
      language: (input.language ?? "Français").trim(),
      author: (input.author ?? "").trim(),
      publisher: (input.publisher ?? "").trim(),
      schoolName: (input.schoolName ?? "").trim(),
      academicYear: (input.academicYear ?? "").trim(),
      collectionTheme: themeId,
      kidFriendlyFont: input.kidFriendlyFont ?? true,
      showPageNumbers: true,
      showAnswers: true,
      ...sharedMeta,
      updatedAt: new Date().toISOString(),
      pages: [createBlankPage(1), createBlankPage(2)],
    };
  }

  // Full mandatory structure (Liminaires + Chapitre 1 + Leçon + Exercices + Évaluation + Corrigés + Fin)
  const fullTemplates: PageTemplateId[] =
    input.starterPack === "minimal"
      ? ["cover", "toc", "chapter_opener", "course", "exercises", "answers"]
      : [
          "cover",
          "title_page",
          "legal",
          "preface",
          "toc",
          "guide",
          "competencies",
          "chapter_opener",
          "course",
          "exercises",
          "evaluation",
          "answers",
          "summary",
          "exam",
          "glossary",
          "bibliography",
          "annexes",
          "back_cover",
        ];

  const book: Textbook = {
    id: generateId("book"),
    title,
    subtitle: (input.subtitle ?? "").trim() || "Cours · Activités · Exercices · Corrigés",
    subject,
    gradeLevel,
    country: (input.country ?? "Programme officiel").trim(),
    language: (input.language ?? "Français").trim(),
    author: primaryAuthor,
    publisher: (input.publisher ?? "").trim() || "Éditions Scolaires",
    schoolName: (input.schoolName ?? "").trim(),
    academicYear: (input.academicYear ?? "2026–2027").trim(),
    collectionTheme: themeId,
    kidFriendlyFont: input.kidFriendlyFont ?? true,
    showPageNumbers: true,
    showAnswers: true,
    ...sharedMeta,
    updatedAt: new Date().toISOString(),
    pages: fullTemplates.map((tpl) =>
      createPageFromTemplate(tpl, title, subject, gradeLevel, themeId)
    ),
  };

  return syncBookToc(book);
}

export function syncBookToc(book: Textbook): Textbook {
  const entries = book.pages
    .map((p, idx) => ({
      number: String(idx + 1).padStart(2, "0"),
      title: p.title,
      pageNumber: String(idx + 1),
      section: p.section ?? PAGE_TEMPLATE_META[p.templateId]?.section ?? "libre",
    }))
    .filter((e) => e.title.toLowerCase() !== "couverture");

  const lim = entries.filter((e) => e.section === "liminaires");
  const core = entries.filter(
    (e) => e.section === "chapitre" || e.section === "lecon" || e.section === "libre"
  );
  const fin = entries.filter((e) => e.section === "fin");

  return {
    ...book,
    pages: book.pages.map((page) => {
      if (page.templateId !== "toc") return page;
      const tocWidgets = page.widgets.filter((w) => w.type === "toc_group");
      if (tocWidgets.length === 0) return page;
      const nonToc = page.widgets.filter((w) => w.type !== "toc_group");
      const firstTone = tocWidgets[0]?.tone ?? "cobalt";
      const rebuiltGroups: PageWidget[] = [];

      if (lim.length > 0) {
        rebuiltGroups.push(
          createWidget("toc_group", {
            tone: firstTone,
            badge: "Pages liminaires",
            title: "Présentation et repères",
            subtitle: "",
            tocItems: lim.map(({ number, title, pageNumber }) => ({ number, title, pageNumber })),
            frame: { x: 44, y: 204, width: 652, height: 84 + lim.length * 28, zIndex: 2 },
          })
        );
      }
      if (core.length > 0) {
        const prevBottom =
          rebuiltGroups.length > 0
            ? (rebuiltGroups[rebuiltGroups.length - 1].frame?.y ?? 204) +
              (rebuiltGroups[rebuiltGroups.length - 1].frame?.height ?? 160) +
              16
            : 204;
        rebuiltGroups.push(
          createWidget("toc_group", {
            tone: "emerald",
            badge: "Chapitres & Leçons",
            title: "Cours, activités et évaluations",
            subtitle: "",
            tocItems: core.map(({ number, title, pageNumber }) => ({ number, title, pageNumber })),
            frame: { x: 44, y: prevBottom, width: 652, height: 84 + core.length * 28, zIndex: 2 },
          })
        );
      }
      if (fin.length > 0) {
        const prevBottom =
          rebuiltGroups.length > 0
            ? (rebuiltGroups[rebuiltGroups.length - 1].frame?.y ?? 204) +
              (rebuiltGroups[rebuiltGroups.length - 1].frame?.height ?? 160) +
              16
            : 204;
        rebuiltGroups.push(
          createWidget("toc_group", {
            tone: "purple",
            badge: "Fin de manuel",
            title: "Bilans, lexique et annexes",
            subtitle: "",
            tocItems: fin.map(({ number, title, pageNumber }) => ({ number, title, pageNumber })),
            frame: { x: 44, y: prevBottom, width: 652, height: 84 + fin.length * 28, zIndex: 2 },
          })
        );
      }

      return {
        ...page,
        widgets: [...nonToc, ...rebuiltGroups],
      };
    }),
  };
}

export function computeAutoNumbering(book: Textbook): {
  chapterByPageId: Record<string, string>;
  exerciseNumberByWidgetId: Record<string, number>;
  figureNumberByWidgetId: Record<string, number>;
} {
  const chapterByPageId: Record<string, string> = {};
  const exerciseNumberByWidgetId: Record<string, number> = {};
  const figureNumberByWidgetId: Record<string, number> = {};

  let chapterCount = 0;
  let currentChapterLabel = book.subject || book.title;
  let exerciseCount = 0;
  let figureCount = 0;

  for (const page of book.pages) {
    if (page.templateId === "chapter_opener") {
      chapterCount += 1;
      currentChapterLabel = `Chapitre ${chapterCount} — ${page.title}`;
    } else if (page.chapterTitle) {
      currentChapterLabel = page.chapterTitle;
    }
    chapterByPageId[page.id] = currentChapterLabel;

    for (const w of page.widgets) {
      if (w.type === "exercise") {
        exerciseCount += 1;
        exerciseNumberByWidgetId[w.id] = exerciseCount;
      }
      if (
        w.type === "illustration" ||
        w.type === "schema" ||
        w.type === "chart" ||
        w.type === "map_visual" ||
        w.type === "fraction_visual"
      ) {
        figureCount += 1;
        figureNumberByWidgetId[w.id] = figureCount;
      }
    }
  }

  return { chapterByPageId, exerciseNumberByWidgetId, figureNumberByWidgetId };
}

export function duplicateTextbook(book: Textbook): Textbook {
  const clone: Textbook = JSON.parse(JSON.stringify(book));
  clone.id = generateId("book");
  clone.title = `${book.title} (Copie)`;
  clone.updatedAt = new Date().toISOString();
  clone.pages = clone.pages.map((p) => ({
    ...p,
    id: generateId("page"),
    widgets: p.widgets.map((w) => ({ ...w, id: generateId("wgt") })),
  }));
  return clone;
}

export function duplicatePage(page: TextbookPage): TextbookPage {
  const clone: TextbookPage = JSON.parse(JSON.stringify(page));
  clone.id = generateId("page");
  clone.title = `${page.title} (Copie)`;
  clone.widgets = clone.widgets.map((w) => ({ ...w, id: generateId("wgt") }));
  return clone;
}

export function duplicateWidget(widget: PageWidget): PageWidget {
  const clone: PageWidget = JSON.parse(JSON.stringify(widget));
  clone.id = generateId("wgt");
  if (clone.frame) {
    clone.frame = clampFrame({
      ...clone.frame,
      x: clone.frame.x + 16,
      y: clone.frame.y + 16,
      zIndex: (clone.frame.zIndex ?? 1) + 1,
    });
  }
  return clone;
}

export function moveItem<T>(items: T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) {
    return items;
  }
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(target, 0, moved);
  return copy;
}

export function reorderItems<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    fromIndex >= items.length ||
    toIndex < 0 ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items;
  }
  const copy = [...items];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function updatePageWidget(
  page: TextbookPage,
  widgetId: string,
  patch: Partial<PageWidget>
): TextbookPage {
  return {
    ...page,
    widgets: page.widgets.map((w) => (w.id === widgetId ? { ...w, ...patch } : w)),
  };
}

export function migrateTextbookFrames(book: Textbook): Textbook {
  return {
    ...book,
    pages: book.pages.map((page) => ({
      ...page,
      widgets: ensureWidgetFrames(page.widgets),
    })),
  };
}

export function serializeTextbook(book: Textbook): string {
  return JSON.stringify(book, null, 2);
}

export function parseImportedTextbook(jsonText: string): Textbook {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("Le fichier JSON est invalide.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Structure de manuel invalide.");
  }
  const c = parsed as Partial<Textbook>;
  if (!c.title || typeof c.title !== "string" || !Array.isArray(c.pages)) {
    throw new Error("Ce fichier ne correspond pas à un manuel page-par-page valide.");
  }

  return migrateTextbookFrames({
    id: generateId("book"),
    title: c.title,
    subtitle: typeof c.subtitle === "string" ? c.subtitle : "",
    subject: typeof c.subject === "string" ? c.subject : "",
    gradeLevel: typeof c.gradeLevel === "string" ? c.gradeLevel : "",
    country: typeof c.country === "string" ? c.country : "",
    language: typeof c.language === "string" ? c.language : "Français",
    targetAudience: typeof c.targetAudience === "string" ? c.targetAudience : undefined,
    publicationType: typeof c.publicationType === "string" ? c.publicationType : undefined,
    targetPageCount: typeof c.targetPageCount === "number" ? c.targetPageCount : undefined,
    author: typeof c.author === "string" ? c.author : "",
    authors: Array.isArray(c.authors) ? c.authors : undefined,
    publisher: typeof c.publisher === "string" ? c.publisher : "",
    schoolName: typeof c.schoolName === "string" ? c.schoolName : "",
    academicYear: typeof c.academicYear === "string" ? c.academicYear : "",
    isbn: typeof c.isbn === "string" ? c.isbn : undefined,
    copyright: typeof c.copyright === "string" ? c.copyright : undefined,
    publicationDate: typeof c.publicationDate === "string" ? c.publicationDate : undefined,
    collectionTheme: c.collectionTheme ?? "maths",
    kidFriendlyFont: c.kidFriendlyFont ?? true,
    showPageNumbers: c.showPageNumbers ?? true,
    showAnswers: c.showAnswers ?? true,
    pageSize: c.pageSize ?? "A4",
    customWidthMm: typeof c.customWidthMm === "number" ? c.customWidthMm : undefined,
    customHeightMm: typeof c.customHeightMm === "number" ? c.customHeightMm : undefined,
    bleedMm: typeof c.bleedMm === "number" ? c.bleedMm : 0,
    colorMode: c.colorMode ?? "rgb",
    orientation: c.orientation ?? "portrait",
    margins: c.margins ?? "normal",
    status: c.status ?? "brouillon",
    folder: typeof c.folder === "string" ? c.folder : undefined,
    favorite: Boolean(c.favorite),
    archived: Boolean(c.archived),
    masterPages: Array.isArray(c.masterPages) ? c.masterPages : undefined,
    versions: Array.isArray(c.versions) ? c.versions : undefined,
    aiHistory: Array.isArray(c.aiHistory) ? c.aiHistory : undefined,
    updatedAt: new Date().toISOString(),
    pages: c.pages.map((p) => ({
      ...p,
      id: generateId("page"),
      widgets: Array.isArray(p.widgets)
        ? p.widgets.map((w) => ({
            ...w,
            id: generateId("wgt"),
            placement: (w.placement as WidgetPlacement) ?? "full",
            tone: (w.tone as WidgetTone) ?? "cobalt",
          }))
        : [],
    })),
  });
}

function countWordsInString(text?: string): number {
  if (!text) return 0;
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countPageWords(page: TextbookPage): number {
  let total = 0;
  for (const w of page.widgets) {
    total += countWordsInString(w.badge);
    total += countWordsInString(w.title);
    total += countWordsInString(w.subtitle);
    total += countWordsInString(w.content);
    total += countWordsInString(w.author);
    total += countWordsInString(w.caption);
    for (const item of w.items ?? []) total += countWordsInString(item);
    for (const v of w.vocabEntries ?? []) {
      total += countWordsInString(v.term) + countWordsInString(v.definition);
    }
    for (const n of w.timelineNodes ?? []) {
      total += countWordsInString(n.period) + countWordsInString(n.label);
    }
    for (const p of w.portraitItems ?? []) {
      total +=
        countWordsInString(p.name) +
        countWordsInString(p.dates) +
        countWordsInString(p.caption);
    }
    for (const t of w.tocItems ?? []) {
      total += countWordsInString(t.title);
    }
    for (const row of w.tableRows ?? []) {
      for (const cell of row) total += countWordsInString(cell);
    }
    for (const c of w.qcmChoices ?? []) total += countWordsInString(c.label);
    for (const tf of w.tfItems ?? []) total += countWordsInString(tf.statement);
    for (const m of w.matchingPairs ?? []) {
      total += countWordsInString(m.left) + countWordsInString(m.right);
    }
    for (const g of w.classificationGroups ?? []) {
      total += countWordsInString(g.title);
      for (const it of g.items) total += countWordsInString(it);
    }
    for (const ch of w.chartData ?? []) total += countWordsInString(ch.label);
    for (const b of w.mindmapBranches ?? []) {
      total += countWordsInString(b.topic);
      for (const n of b.notes) total += countWordsInString(n);
    }
    if (w.experiment) {
      total += countWordsInString(w.experiment.materials);
      total += countWordsInString(w.experiment.observation);
      total += countWordsInString(w.experiment.conclusion);
      for (const s of w.experiment.steps) total += countWordsInString(s);
    }
    for (const dl of w.dialogueLines ?? []) {
      total += countWordsInString(dl.speaker) + countWordsInString(dl.text);
    }
    for (const cr of w.conjugationRows ?? []) {
      total += countWordsInString(cr.pronoun) + countWordsInString(cr.form);
    }
    for (const cw of w.crosswordClues ?? []) {
      total += countWordsInString(cw.clue) + countWordsInString(cw.answer);
    }
  }
  return total;
}

export function countBookWords(book: Textbook): number {
  return book.pages.reduce((sum, p) => sum + countPageWords(p), 0);
}

export function getSpreadPageIndices(
  activeIndex: number,
  totalPages: number
): number[] {
  if (totalPages <= 0) return [];
  const safeIndex = Math.max(0, Math.min(totalPages - 1, activeIndex));
  const left = safeIndex % 2 === 0 ? safeIndex : safeIndex - 1;
  return left + 1 < totalPages ? [left, left + 1] : [left];
}

// ---------- Puces & Numérotation (simple + multi-niveaux) ----------

export const BULLET_STYLE_META: {
  id: BulletStyle;
  symbol: string;
  label: string;
}[] = [
  { id: "disc", symbol: "•", label: "Rond" },
  { id: "square_sm", symbol: "▪", label: "Carré" },
  { id: "arrow", symbol: "➢", label: "Flèche" },
  { id: "check", symbol: "✓", label: "Coche / Validée" },
  { id: "triangle", symbol: "➤", label: "Triangle" },
  { id: "dash", symbol: "—", label: "Tiret" },
  { id: "star", symbol: "★", label: "Étoile" },
  { id: "big_dot", symbol: "●", label: "Gros point" },
  { id: "circle", symbol: "○", label: "Petit rond vide" },
  { id: "square_lg", symbol: "■", label: "Carré plein" },
  { id: "diamond", symbol: "❖", label: "Losange" },
  { id: "custom", symbol: "🔹", label: "Icône personnalisée" },
];

export function formatBulletMarker(style?: BulletStyle, customIcon?: string): string {
  if (!style) return "•";
  if (style === "custom") return customIcon?.trim() || "🔹";
  return BULLET_STYLE_META.find((b) => b.id === style)?.symbol ?? "•";
}

export const NUMBERING_STYLE_META: {
  id: NumberingStyle;
  label: string;
  example: string;
  multilevel?: boolean;
}[] = [
  { id: "decimal", label: "1. 2. 3.", example: "1. 2. 3." },
  { id: "roman_upper", label: "I. II. III.", example: "I. II. III." },
  { id: "roman_lower", label: "i. ii. iii.", example: "i. ii. iii." },
  { id: "alpha_upper", label: "A. B. C.", example: "A. B. C." },
  { id: "alpha_lower", label: "a. b. c.", example: "a. b. c." },
  { id: "alpha_paren", label: "a) b) c)", example: "a) b) c)" },
  { id: "step", label: "Étape 1, Étape 2...", example: "Étape 1" },
  { id: "dotted", label: "1.1 / 1.2 / 1.3", example: "1.1" },
  { id: "chapter", label: "Chapitre 1, Chapitre 2", example: "Chapitre 1" },
  { id: "lesson", label: "Leçon 1, Leçon 2", example: "Leçon 1" },
  { id: "exercise", label: "Exercice 1, Exercice 2", example: "Exercice 1" },
  // Multi-niveaux
  { id: "multi_1_1", label: "1.1 (Multi-niveau)", example: "1.1", multilevel: true },
  { id: "multi_1_1_1", label: "1.1.1 (Multi-niveau)", example: "1.1.1", multilevel: true },
  { id: "multi_1_1_1_1", label: "1.1.1.1 (Multi-niveau)", example: "1.1.1.1", multilevel: true },
  { id: "multi_roman", label: "I. (Multi-niveau)", example: "I.", multilevel: true },
  { id: "multi_roman_alpha", label: "I.A (Multi-niveau)", example: "I.A", multilevel: true },
  { id: "multi_roman_num", label: "I.A.1 (Multi-niveau)", example: "I.A.1", multilevel: true },
  { id: "multi_roman_sub", label: "I.A.1.a (Multi-niveau)", example: "I.A.1.a", multilevel: true },
];

function toRoman(num: number): string {
  const map: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let n = Math.max(1, num);
  let res = "";
  for (const [val, sym] of map) {
    while (n >= val) {
      res += sym;
      n -= val;
    }
  }
  return res;
}

export interface FormattedListItem {
  marker: string;
  text: string;
  indentLevel: number;
}

export function formatNumberedLines(
  lines: string[],
  style: NumberingStyle = "decimal"
): FormattedListItem[] {
  const counters = [0, 0, 0, 0];

  return lines.map((rawLine, idx) => {
    const leadingSpaces = rawLine.match(/^(\s+)/)?.[1].length ?? 0;
    const explicitArrows = rawLine.match(/^(>+)\s*/)?.[1].length ?? 0;
    const indentLevel = Math.min(
      3,
      explicitArrows > 0 ? explicitArrows : Math.floor(leadingSpaces / 2)
    );
    const text = rawLine.replace(/^(\s+|>\s*)/, "").trim();

    if (indentLevel === 0) {
      counters[0] += 1;
      counters[1] = 0;
      counters[2] = 0;
      counters[3] = 0;
    } else if (indentLevel === 1) {
      if (counters[0] === 0) counters[0] = 1;
      counters[1] += 1;
      counters[2] = 0;
      counters[3] = 0;
    } else if (indentLevel === 2) {
      if (counters[0] === 0) counters[0] = 1;
      if (counters[1] === 0) counters[1] = 1;
      counters[2] += 1;
      counters[3] = 0;
    } else {
      if (counters[0] === 0) counters[0] = 1;
      if (counters[1] === 0) counters[1] = 1;
      if (counters[2] === 0) counters[2] = 1;
      counters[3] += 1;
    }

    const n = idx + 1;
    const alphaU = String.fromCharCode(64 + ((n - 1) % 26) + 1);
    const alphaL = String.fromCharCode(96 + ((n - 1) % 26) + 1);

    let marker = `${n}.`;
    switch (style) {
      case "decimal":
        marker = `${n}.`;
        break;
      case "roman_upper":
        marker = `${toRoman(n)}.`;
        break;
      case "roman_lower":
        marker = `${toRoman(n).toLowerCase()}.`;
        break;
      case "alpha_upper":
        marker = `${alphaU}.`;
        break;
      case "alpha_lower":
        marker = `${alphaL}.`;
        break;
      case "alpha_paren":
        marker = `${alphaL})`;
        break;
      case "step":
        marker = `Étape ${n}`;
        break;
      case "dotted":
        marker = `1.${n}`;
        break;
      case "chapter":
        marker = `Chapitre ${n}`;
        break;
      case "lesson":
        marker = `Leçon ${n}`;
        break;
      case "exercise":
        marker = `Exercice ${n}`;
        break;
      case "multi_1_1":
        marker = indentLevel === 0 ? `1.${counters[0]}` : `1.${counters[0]}.${counters[1]}`;
        break;
      case "multi_1_1_1":
        marker =
          indentLevel === 0
            ? `1.1.${counters[0]}`
            : `1.${counters[0]}.${counters[1]}`;
        break;
      case "multi_1_1_1_1":
        marker =
          indentLevel === 0
            ? `1.1.1.${counters[0]}`
            : `1.1.${counters[0]}.${counters[1]}`;
        break;
      case "multi_roman":
        marker = `${toRoman(counters[0])}.`;
        break;
      case "multi_roman_alpha": {
        const subA = String.fromCharCode(64 + Math.max(1, counters[1] || counters[0]));
        marker = indentLevel === 0 ? `${toRoman(1)}.${String.fromCharCode(64 + counters[0])}` : `${toRoman(counters[0])}.${subA}`;
        break;
      }
      case "multi_roman_num": {
        const l1 = String.fromCharCode(64 + Math.max(1, counters[1] || 1));
        marker = `I.${l1}.${counters[indentLevel] || counters[0]}`;
        break;
      }
      case "multi_roman_sub": {
        const l1 = String.fromCharCode(64 + Math.max(1, counters[1] || 1));
        const l3 = String.fromCharCode(96 + Math.max(1, counters[indentLevel] || counters[0]));
        marker = `I.${l1}.1.${l3}`;
        break;
      }
    }

    return { marker, text, indentLevel };
  });
}

// ---------- Formes (Base, Encadrés, Flèches / Liens) ----------

export interface ShapeCatalogEntry {
  kind: ShapeKind;
  label: string;
  group: "base" | "encadres" | "fleches";
  defaultWidth?: number;
  defaultHeight?: number;
}

export const SHAPE_CATALOG: ShapeCatalogEntry[] = [
  // FORMES DE BASE
  { kind: "rect", label: "Rectangle", group: "base", defaultWidth: 200, defaultHeight: 110 },
  { kind: "square", label: "Carré", group: "base", defaultWidth: 140, defaultHeight: 140 },
  { kind: "circle", label: "Rond / Cercle", group: "base", defaultWidth: 140, defaultHeight: 140 },
  { kind: "ellipse", label: "Ovale / Ellipse", group: "base", defaultWidth: 210, defaultHeight: 120 },
  { kind: "triangle", label: "Triangle", group: "base", defaultWidth: 160, defaultHeight: 140 },
  { kind: "diamond", label: "Losange", group: "base", defaultWidth: 160, defaultHeight: 140 },
  { kind: "pentagon", label: "Pentagone", group: "base", defaultWidth: 150, defaultHeight: 140 },
  { kind: "hexagon", label: "Hexagone", group: "base", defaultWidth: 160, defaultHeight: 140 },
  { kind: "star", label: "Étoile", group: "base", defaultWidth: 150, defaultHeight: 150 },
  { kind: "heart", label: "Cœur", group: "base", defaultWidth: 150, defaultHeight: 140 },
  { kind: "line", label: "Ligne", group: "base", defaultWidth: 240, defaultHeight: 44 },
  { kind: "arrow", label: "Flèche", group: "base", defaultWidth: 220, defaultHeight: 64 },

  // FORMES D'ENCADRÉS
  { kind: "rounded_rect", label: "Rectangle arrondi", group: "encadres", defaultWidth: 240, defaultHeight: 120 },
  { kind: "cut_rect", label: "Rectangle à coins coupés", group: "encadres", defaultWidth: 240, defaultHeight: 120 },
  { kind: "shadow_rect", label: "Rectangle avec ombre", group: "encadres", defaultWidth: 240, defaultHeight: 120 },
  { kind: "frame_simple", label: "Cadre simple", group: "encadres", defaultWidth: 260, defaultHeight: 130 },
  { kind: "frame_double", label: "Cadre double", group: "encadres", defaultWidth: 260, defaultHeight: 130 },
  { kind: "speech_bubble", label: "Bulle de dialogue", group: "encadres", defaultWidth: 240, defaultHeight: 130 },
  { kind: "thought_bubble", label: "Bulle de pensée", group: "encadres", defaultWidth: 240, defaultHeight: 140 },
  { kind: "tag_banner", label: "Étiquette / Bandeau", group: "encadres", defaultWidth: 260, defaultHeight: 76 },
  { kind: "ribbon", label: "Ruban / Bannière", group: "encadres", defaultWidth: 280, defaultHeight: 84 },

  // FORMES FLÈCHES / LIENS
  { kind: "arrow_right", label: "Flèche droite", group: "fleches", defaultWidth: 200, defaultHeight: 64 },
  { kind: "arrow_left", label: "Flèche gauche", group: "fleches", defaultWidth: 200, defaultHeight: 64 },
  { kind: "arrow_up_down", label: "Flèche haut / bas", group: "fleches", defaultWidth: 96, defaultHeight: 160 },
  { kind: "arrow_bidirectional", label: "Flèche double sens", group: "fleches", defaultWidth: 220, defaultHeight: 64 },
  { kind: "arrow_curved", label: "Flèche courbe", group: "fleches", defaultWidth: 200, defaultHeight: 110 },
  { kind: "arrow_u", label: "Flèche en U", group: "fleches", defaultWidth: 160, defaultHeight: 130 },
  { kind: "chevrons", label: "Chevrons", group: "fleches", defaultWidth: 240, defaultHeight: 72 },
];

export function createShapeWidget(
  kind: ShapeKind,
  overrides: Partial<PageWidget> = {}
): PageWidget {
  const entry = SHAPE_CATALOG.find((s) => s.kind === kind);
  const w = entry?.defaultWidth ?? 200;
  const h = entry?.defaultHeight ?? 120;
  return createWidget("shape", {
    shapeKind: kind,
    title: entry?.group === "fleches" || kind === "line" || kind === "arrow" ? "" : entry?.label ?? "Forme",
    frame: { x: 80, y: 180, width: w, height: h, zIndex: 3 },
    ...overrides,
  });
}

// ---------- Références & Révision helpers ----------

export interface SpellIssue {
  widgetId: string;
  widgetTitle: string;
  message: string;
  suggestion?: string;
}

export function runFrenchTypographySpellCheck(page: TextbookPage): SpellIssue[] {
  const issues: SpellIssue[] = [];
  for (const w of page.widgets) {
    const texts = [
      w.title,
      w.subtitle,
      w.content,
      ...(w.items ?? []),
    ].filter((t): t is string => Boolean(t && t.trim()));

    const joined = texts.join("\n");
    if (!joined) continue;

    if (/\s{2,}/.test(joined)) {
      issues.push({
        widgetId: w.id,
        widgetTitle: w.title || WIDGET_TYPE_LABELS[w.type],
        message: "Espaces doubles détectés.",
        suggestion: "Supprimer les espaces multiples.",
      });
    }
    if (/[a-zà-ÿ][;:?!]/i.test(joined)) {
      issues.push({
        widgetId: w.id,
        widgetTitle: w.title || WIDGET_TYPE_LABELS[w.type],
        message: "Espace typographique manquante avant « ; : ? ! » (règle française).",
        suggestion: "Ajouter une espace fine avant la ponctuation haute.",
      });
    }
    const repeatMatch = joined.match(/\b([a-zà-ÿ]{2,})\s+\1\b/i);
    if (repeatMatch) {
      issues.push({
        widgetId: w.id,
        widgetTitle: w.title || WIDGET_TYPE_LABELS[w.type],
        message: `Mot répété : « ${repeatMatch[1]} ${repeatMatch[1]} ».`,
        suggestion: `Conserver un seul « ${repeatMatch[1]} ».`,
      });
    }
    if (/\bce ci\b|\bpar ce que\b|\bmalgrés\b|\bquelques soit\b/i.test(joined)) {
      issues.push({
        widgetId: w.id,
        widgetTitle: w.title || WIDGET_TYPE_LABELS[w.type],
        message: "Graphie incorrecte possible (« malgrés » → « malgré », « par ce que » → « parce que »).",
      });
    }
  }
  return issues;
}

export function generateIllustrationTableItems(book: Textbook): {
  number: string;
  title: string;
  pageNumber: string;
}[] {
  const list: { number: string; title: string; pageNumber: string }[] = [];
  let figCount = 0;
  let tblCount = 0;
  book.pages.forEach((page, pIdx) => {
    for (const w of page.widgets) {
      if (
        w.type === "illustration" ||
        w.type === "schema" ||
        w.type === "chart" ||
        w.type === "pie_chart" ||
        w.type === "map_visual" ||
        w.type === "fraction_visual"
      ) {
        figCount += 1;
        list.push({
          number: `Fig. ${figCount}`,
          title: w.caption || w.title || WIDGET_TYPE_LABELS[w.type],
          pageNumber: String(pIdx + 1),
        });
      } else if (
        w.type === "table_simple" ||
        w.type === "table_compare" ||
        w.type === "table_fill" ||
        w.type === "measurement_table"
      ) {
        tblCount += 1;
        list.push({
          number: `Tab. ${tblCount}`,
          title: w.title || "Tableau",
          pageNumber: String(pIdx + 1),
        });
      }
    }
  });
  return list;
}

export function generateIndexEntries(book: Textbook): {
  term: string;
  definition: string;
}[] {
  const map = new Map<string, Set<number>>();
  book.pages.forEach((page, pIdx) => {
    for (const w of page.widgets) {
      if (w.vocabEntries) {
        for (const v of w.vocabEntries) {
          if (v.term.trim()) {
            const set = map.get(v.term.trim()) ?? new Set<number>();
            set.add(pIdx + 1);
            map.set(v.term.trim(), set);
          }
        }
      }
      if ((w.type === "definition" || w.type === "theorem" || w.type === "rule") && w.title.trim()) {
        const set = map.get(w.title.trim()) ?? new Set<number>();
        set.add(pIdx + 1);
        map.set(w.title.trim(), set);
      }
    }
  });
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0], "fr"))
    .map(([term, pages]) => ({
      term,
      definition: Array.from(pages)
        .sort((a, b) => a - b)
        .map((n) => `p. ${n}`)
        .join(", "),
    }));
}

export function computeBookStats(book: Textbook, activePage?: TextbookPage | null) {
  const totalPages = book.pages.length;
  const totalWords = countBookWords(book);
  const pageWords = activePage ? countPageWords(activePage) : 0;
  let totalWidgets = 0;
  let exercises = 0;
  let figures = 0;
  let totalChars = 0;

  for (const p of book.pages) {
    totalWidgets += p.widgets.length;
    for (const w of p.widgets) {
      if (w.type === "exercise" || w.type === "quiz_qcm" || w.type === "true_false") {
        exercises += 1;
      }
      if (
        w.type === "illustration" ||
        w.type === "schema" ||
        w.type === "chart" ||
        w.type === "pie_chart" ||
        w.type === "shape" ||
        w.type === "graphic_element"
      ) {
        figures += 1;
      }
      totalChars +=
        (w.title?.length ?? 0) +
        (w.content?.length ?? 0) +
        (w.items?.join(" ").length ?? 0);
    }
  }

  return {
    totalPages,
    totalWords,
    pageWords,
    totalWidgets,
    exercises,
    figures,
    totalChars,
    estimatedReadingMinutes: Math.max(1, Math.round(totalWords / 180)),
  };
}

// ---------- Moteur de mise en page, Couverture/Dos, Pagination, Maîtres & Contrôle Qualité ----------

export function calculateSpineWidthMm(pageCount: number, paperGsm = 90): number {
  const sheets = Math.max(1, Math.ceil(pageCount / 2));
  const thicknessPerSheetMm = paperGsm <= 80 ? 0.095 : paperGsm <= 100 ? 0.115 : 0.145;
  const coverAllowance = 0.6;
  return Number((sheets * thicknessPerSheetMm + coverAllowance).toFixed(1));
}

export function getBookCompletionProgress(book: Textbook): number {
  const nonEmptyPages = book.pages.filter((p) => p.widgets.length > 0).length;
  const target = Math.max(book.pages.length, book.targetPageCount || book.pages.length, 1);
  const ratio = Math.min(1, nonEmptyPages / Math.max(1, Math.min(target, book.pages.length)));
  const metadataBonus =
    (book.title ? 0.1 : 0) +
    (book.author ? 0.05 : 0) +
    (book.isbn ? 0.05 : 0);
  return Math.min(100, Math.round(ratio * 80 + metadataBonus * 100));
}

export function autoReflowPage(
  page: TextbookPage,
  dims: { width: number; height: number; margin: number }
): TextbookPage {
  const framed = ensureWidgetFrames(page.widgets);
  const sorted = [...framed].sort((a, b) => {
    const dy = (a.frame?.y ?? 0) - (b.frame?.y ?? 0);
    if (Math.abs(dy) > 12) return dy;
    return (a.frame?.x ?? 0) - (b.frame?.x ?? 0);
  });

  const placed: PageWidget[] = [];
  for (const w of sorted) {
    const fw = Math.min(w.frame?.width ?? 320, dims.width - dims.margin * 2);
    const fh = Math.min(w.frame?.height ?? 140, dims.height - 130);
    const spot = findFreeSpot(
      placed,
      fw,
      fh,
      w.frame?.x ?? dims.margin,
      Math.max(84, w.frame?.y ?? 88),
      dims.width,
      dims.height,
      dims.margin
    );
    placed.push({
      ...w,
      frame: { ...spot, zIndex: w.frame?.zIndex ?? placed.length + 1 },
    });
  }

  return { ...page, widgets: placed };
}

export function paginateLongTextToPages(
  chapterTitle: string,
  rawText: string,
  book: Pick<Textbook, "title" | "subject" | "gradeLevel" | "collectionTheme" | "pageSize" | "orientation" | "margins">
): TextbookPage[] {
  const dims = getPageDimensions(book);
  const paragraphs = rawText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return [];

  const maxBodyBottom = dims.height - 76;
  const contentWidth = dims.width - dims.margin * 2;
  const pages: TextbookPage[] = [];
  let currentWidgets: PageWidget[] = [];
  let cursorY = 84;
  let partNum = 1;

  const pushCurrentPage = () => {
    const base = createPageFromTemplate(
      "course",
      book.title,
      book.subject,
      book.gradeLevel,
      book.collectionTheme
    );
    pages.push({
      ...base,
      title: partNum === 1 ? chapterTitle : `${chapterTitle} (suite ${partNum})`,
      chapterTitle,
      widgets: currentWidgets,
    });
    partNum += 1;
    currentWidgets = [];
    cursorY = 84;
  };

  for (const para of paragraphs) {
    const isHeading = para.length < 90 && !para.endsWith(".") && !para.includes("\n");
    const linesEst = Math.max(2, Math.ceil(para.length / Math.max(45, Math.floor(contentWidth / 8.5))));
    const blockH = isHeading ? 54 : Math.min(dims.height - 180, Math.max(96, 46 + linesEst * 20));

    // Widow/orphan guard: don't leave a heading orphaned at the bottom of a page
    const extraNeed = isHeading ? blockH + 110 : blockH;
    if (cursorY + extraNeed > maxBodyBottom && currentWidgets.length > 0) {
      pushCurrentPage();
    }

    const widget = createWidget(isHeading ? "section_title" : "paragraph", {
      title: isHeading ? para : pages.length === 0 && currentWidgets.length === 0 ? chapterTitle : "",
      badge: isHeading ? "Section" : undefined,
      content: isHeading ? "" : para,
      tone: "cobalt",
      frame: clampFrame(
        {
          x: dims.margin,
          y: cursorY,
          width: contentWidth,
          height: blockH,
          zIndex: currentWidgets.length + 2,
        },
        dims.width,
        dims.height
      ),
    });

    currentWidgets.push(widget);
    cursorY += blockH + 16;
  }

  if (currentWidgets.length > 0) {
    pushCurrentPage();
  }

  return pages;
}

export function searchAndReplaceInBook(
  book: Textbook,
  findQuery: string,
  replaceText: string,
  caseSensitive = false
): { updatedBook: Textbook; matchCount: number } {
  const q = findQuery.trim();
  if (!q) return { updatedBook: book, matchCount: 0 };

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, caseSensitive ? "g" : "gi");
  let matchCount = 0;

  const replaceStr = (str?: string): string | undefined => {
    if (!str) return str;
    const matches = str.match(regex);
    if (matches) matchCount += matches.length;
    return str.replace(regex, replaceText);
  };

  const updatedPages = book.pages.map((page) => ({
    ...page,
    title: replaceStr(page.title) ?? page.title,
    widgets: page.widgets.map((w) => ({
      ...w,
      title: replaceStr(w.title) ?? w.title,
      subtitle: replaceStr(w.subtitle),
      content: replaceStr(w.content) ?? w.content,
      caption: replaceStr(w.caption),
      items: w.items?.map((it) => replaceStr(it) ?? it),
      vocabEntries: w.vocabEntries?.map((v) => ({
        term: replaceStr(v.term) ?? v.term,
        definition: replaceStr(v.definition) ?? v.definition,
      })),
    })),
  }));

  return {
    updatedBook: { ...book, pages: updatedPages },
    matchCount,
  };
}

export function applyMasterPageToPages(
  book: Textbook,
  master: import("../types/textbook").MasterPage,
  pageIds: string[]
): Textbook {
  const idSet = new Set(pageIds);
  return {
    ...book,
    pages: book.pages.map((p) => {
      if (!idSet.has(p.id)) return p;
      return {
        ...p,
        masterPageId: master.id,
        runningHeaderLeft: master.runningHeaderLeft,
        runningHeaderRight: master.runningHeaderRight,
        footerLeft: master.footerLeft,
        footerRight: master.footerRight,
        pageBorder: master.pageBorder,
        pageColor: master.pageColor,
        watermark: master.watermark,
        columns: master.columns,
      };
    }),
  };
}

export function createVersionSnapshot(
  book: Textbook,
  label?: string
): import("../types/textbook").BookVersionSnapshot {
  const words = countBookWords(book);
  return {
    id: generateId("ver"),
    label: label?.trim() || `Version ${(book.versions?.length ?? 0) + 1}`,
    createdAt: new Date().toISOString(),
    pageCount: book.pages.length,
    wordCount: words,
    pages: JSON.parse(JSON.stringify(book.pages)),
  };
}

export type QualityIssueSeverity = "error" | "warning" | "info";
export type QualityIssueCategory =
  | "typography"
  | "overlap"
  | "out_of_bounds"
  | "empty_page"
  | "missing_alt"
  | "toc_unsynced"
  | "metadata";

export interface QualityControlIssue {
  id: string;
  severity: QualityIssueSeverity;
  category: QualityIssueCategory;
  pageId?: string;
  pageTitle?: string;
  widgetId?: string;
  message: string;
  fixable: boolean;
  fixLabel?: string;
}

export function runQualityControlAudit(book: Textbook): QualityControlIssue[] {
  const issues: QualityControlIssue[] = [];
  const dims = getPageDimensions(book);

  if (!book.isbn || !book.isbn.trim()) {
    issues.push({
      id: "qc_missing_isbn",
      severity: "info",
      category: "metadata",
      message: "ISBN non renseigné dans les métadonnées du manuel.",
      fixable: true,
      fixLabel: "Générer un ISBN provisoire",
    });
  }

  book.pages.forEach((page, idx) => {
    const pDims = getPageDimensions(book, page);
    if (
      page.widgets.length === 0 &&
      page.templateId !== "cover" &&
      page.templateId !== "back_cover"
    ) {
      issues.push({
        id: `qc_empty_${page.id}`,
        severity: "warning",
        category: "empty_page",
        pageId: page.id,
        pageTitle: `p. ${idx + 1} · ${page.title}`,
        message: `La page « ${page.title} » (p. ${idx + 1}) est vide.`,
        fixable: book.pages.length > 1,
        fixLabel: "Supprimer la page vide",
      });
    }

    const spell = runFrenchTypographySpellCheck(page);
    spell.forEach((s, sIdx) => {
      issues.push({
        id: `qc_spell_${page.id}_${s.widgetId}_${sIdx}`,
        severity: "warning",
        category: "typography",
        pageId: page.id,
        pageTitle: `p. ${idx + 1} · ${page.title}`,
        widgetId: s.widgetId,
        message: `${s.widgetTitle} : ${s.message}`,
        fixable: true,
        fixLabel: "Corriger la typo",
      });
    });

    const framed = ensureWidgetFrames(page.widgets);
    for (let i = 0; i < framed.length; i++) {
      const a = framed[i];
      if (!a.frame || a.hidden) continue;

      if (
        a.frame.x < 0 ||
        a.frame.y < 0 ||
        a.frame.x + a.frame.width > pDims.width ||
        a.frame.y + a.frame.height > pDims.height
      ) {
        issues.push({
          id: `qc_oob_${a.id}`,
          severity: "error",
          category: "out_of_bounds",
          pageId: page.id,
          pageTitle: `p. ${idx + 1} · ${page.title}`,
          widgetId: a.id,
          message: `Bloc « ${a.title || WIDGET_TYPE_LABELS[a.type]} » dépasse du cadre de page.`,
          fixable: true,
          fixLabel: "Recadrer",
        });
      }

      if (a.type === "illustration" && !a.altText && !a.caption) {
        issues.push({
          id: `qc_alt_${a.id}`,
          severity: "info",
          category: "missing_alt",
          pageId: page.id,
          pageTitle: `p. ${idx + 1} · ${page.title}`,
          widgetId: a.id,
          message: `Illustration « ${a.title || "Image"} » sans texte alternatif d'accessibilité.`,
          fixable: true,
          fixLabel: "Ajouter alt auto",
        });
      }

      for (let j = i + 1; j < framed.length; j++) {
        const b = framed[j];
        if (!b.frame || b.hidden) continue;
        const ox = Math.max(
          0,
          Math.min(a.frame.x + a.frame.width, b.frame.x + b.frame.width) -
            Math.max(a.frame.x, b.frame.x)
        );
        const oy = Math.max(
          0,
          Math.min(a.frame.y + a.frame.height, b.frame.y + b.frame.height) -
            Math.max(a.frame.y, b.frame.y)
        );
        if (ox * oy > 320 && page.templateId !== "cover") {
          issues.push({
            id: `qc_ov_${a.id}_${b.id}`,
            severity: "error",
            category: "overlap",
            pageId: page.id,
            pageTitle: `p. ${idx + 1} · ${page.title}`,
            widgetId: b.id,
            message: `Chevauchement détecté entre « ${a.title || WIDGET_TYPE_LABELS[a.type]} » et « ${b.title || WIDGET_TYPE_LABELS[b.type]} » (p. ${idx + 1}).`,
            fixable: true,
            fixLabel: "Réorganiser la page",
          });
          break;
        }
      }
    }
  });

  // Check TOC sync
  const tocPage = book.pages.find((p) => p.templateId === "toc");
  if (tocPage) {
    const synced = syncBookToc(book);
    const syncedToc = synced.pages.find((p) => p.id === tocPage.id);
    const currentCount = tocPage.widgets
      .filter((w) => w.type === "toc_group")
      .reduce((sum, w) => sum + (w.tocItems?.length ?? 0), 0);
    const expectedCount = (syncedToc?.widgets ?? [])
      .filter((w) => w.type === "toc_group")
      .reduce((sum, w) => sum + (w.tocItems?.length ?? 0), 0);
    if (currentCount !== expectedCount) {
      issues.push({
        id: "qc_toc_sync",
        severity: "warning",
        category: "toc_unsynced",
        pageId: tocPage.id,
        pageTitle: tocPage.title,
        message: "Le sommaire n'est pas à jour avec les pages actuelles.",
        fixable: true,
        fixLabel: "Synchroniser",
      });
    }
  }

  void dims;
  return issues;
}

export function fixQualityIssue(book: Textbook, issue: QualityControlIssue): Textbook {
  if (issue.category === "metadata" && issue.id === "qc_missing_isbn") {
    return { ...book, isbn: "978-2-9000-0001-0" };
  }
  if (issue.category === "toc_unsynced") {
    return syncBookToc(book);
  }
  if (issue.category === "empty_page" && issue.pageId && book.pages.length > 1) {
    return { ...book, pages: book.pages.filter((p) => p.id !== issue.pageId) };
  }
  if (issue.category === "overlap" && issue.pageId) {
    return {
      ...book,
      pages: book.pages.map((p) =>
        p.id === issue.pageId ? autoReflowPage(p, getPageDimensions(book, p)) : p
      ),
    };
  }
  if (issue.category === "out_of_bounds" && issue.pageId && issue.widgetId) {
    return {
      ...book,
      pages: book.pages.map((p) => {
        if (p.id !== issue.pageId) return p;
        const pDims = getPageDimensions(book, p);
        return {
          ...p,
          widgets: p.widgets.map((w) =>
            w.id === issue.widgetId && w.frame
              ? { ...w, frame: clampFrame(w.frame, pDims.width, pDims.height) }
              : w
          ),
        };
      }),
    };
  }
  if (issue.category === "missing_alt" && issue.pageId && issue.widgetId) {
    return {
      ...book,
      pages: book.pages.map((p) =>
        p.id === issue.pageId
          ? {
              ...p,
              widgets: p.widgets.map((w) =>
                w.id === issue.widgetId
                  ? { ...w, altText: w.title || "Illustration pédagogique" }
                  : w
              ),
            }
          : p
      ),
    };
  }
  if (issue.category === "typography" && issue.pageId && issue.widgetId) {
    const fixText = (t: string) =>
      t
        .replace(/[ \t]{2,}/g, " ")
        .replace(/([a-zà-ÿ0-9])([;:?!])/gi, "$1\u00A0$2")
        .replace(/\b([a-zà-ÿ]{2,})\s+\1\b/gi, "$1")
        .replace(/\bmalgrés\b/gi, "malgré")
        .replace(/\bpar ce que\b/gi, "parce que")
        .replace(/\bce ci\b/gi, "ceci");
    return {
      ...book,
      pages: book.pages.map((p) =>
        p.id === issue.pageId
          ? {
              ...p,
              widgets: p.widgets.map((w) =>
                w.id === issue.widgetId
                  ? {
                      ...w,
                      title: fixText(w.title),
                      subtitle: w.subtitle ? fixText(w.subtitle) : w.subtitle,
                      content: fixText(w.content),
                      items: w.items?.map(fixText),
                    }
                  : w
              ),
            }
          : p
      ),
    };
  }
  return book;
}


