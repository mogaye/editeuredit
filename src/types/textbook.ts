export type CollectionThemeId =
  | "maths"
  | "francais"
  | "sciences"
  | "histoire"
  | "anglais"
  | "classique"
  | "reussite"
  | "savoir"
  | "epure";

export type PageSectionCategory =
  | "liminaires"
  | "chapitre"
  | "lecon"
  | "fin"
  | "libre";

export type PageTemplateId =
  | "cover"
  | "title_page"
  | "legal"
  | "preface"
  | "toc"
  | "guide"
  | "competencies"
  | "chapter_opener"
  | "course"
  | "text_study"
  | "method"
  | "exercises"
  | "evaluation"
  | "answers"
  | "summary"
  | "exam"
  | "glossary"
  | "index_page"
  | "bibliography"
  | "annexes"
  | "back_cover"
  | "custom";

export type ActivityPictogram = "decouvre" | "apprends" | "exerce" | "evalue";

export type WidgetType =
  // Texte
  | "hero_title"
  | "section_title"
  | "subsection_title"
  | "paragraph"
  | "bullet_list"
  | "numbered_list"
  | "quote"
  // Encadrés pédagogiques
  | "definition"
  | "theorem"
  | "rule"
  | "example"
  | "remark"
  | "warning"
  | "tip"
  | "remember"
  | "activity"
  | "exercise"
  | "answer"
  | "culture"
  | "steps"
  | "objectives"
  | "toc_group"
  // Tableaux
  | "table_simple"
  | "table_compare"
  | "table_fill"
  // Formes pédagogiques
  | "quiz_qcm"
  | "true_false"
  | "fill_blanks"
  | "matching"
  | "crossword"
  | "classification"
  | "chrono_order"
  // Visuels
  | "illustration"
  | "schema"
  | "map_visual"
  | "timeline"
  | "chart"
  | "mindmap"
  | "diagram"
  | "portraits"
  // Maths / Sciences
  | "math_formula"
  | "measurement_table"
  | "science_experiment"
  | "fraction_visual"
  // Langues
  | "dialogue"
  | "reading_text"
  | "conjugation"
  | "vocabulary";

export type WidgetPlacement = "full" | "left" | "right";

export type WidgetTone =
  | "navy"
  | "crimson"
  | "emerald"
  | "cobalt"
  | "amber"
  | "purple"
  | "slate";

export interface WidgetFrame {
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex?: number;
}

export interface TimelineNode {
  period: string;
  label: string;
}

export interface PortraitCardItem {
  name: string;
  dates: string;
  caption?: string;
}

export interface VocabularyEntry {
  term: string;
  definition: string;
}

export interface TocItem {
  number: string;
  title: string;
  pageNumber: string;
}

export interface QcmChoice {
  label: string;
  correct?: boolean;
}

export interface TrueFalseItem {
  statement: string;
  answer: boolean;
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface ClassificationGroup {
  title: string;
  items: string[];
}

export interface ChartDatum {
  label: string;
  value: number;
}

export interface MindmapBranch {
  topic: string;
  notes: string[];
}

export interface ExperimentData {
  materials: string;
  steps: string[];
  observation: string;
  conclusion: string;
}

export interface FractionData {
  numerator: number;
  denominator: number;
  shape: "bar" | "circle";
  label?: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface ConjugationRow {
  pronoun: string;
  form: string;
}

export interface CrosswordClue {
  direction: "H" | "V";
  number: number;
  clue: string;
  answer: string;
}

export interface PageWidget {
  id: string;
  type: WidgetType;
  placement: WidgetPlacement;
  tone: WidgetTone;
  pictogram?: ActivityPictogram;
  frame?: WidgetFrame;
  textScale?: "sm" | "md" | "lg";
  fontFamily?: "serif" | "sans";
  fontWeight?: "normal" | "bold";
  fontStyle?: "normal" | "italic";
  textAlign?: "left" | "center" | "right" | "justify";
  badge?: string;
  title: string;
  subtitle?: string;
  content: string;
  author?: string;
  items?: string[];
  timelineNodes?: TimelineNode[];
  portraitItems?: PortraitCardItem[];
  vocabEntries?: VocabularyEntry[];
  tocItems?: TocItem[];
  tableRows?: string[][];
  qcmChoices?: QcmChoice[];
  tfItems?: TrueFalseItem[];
  matchingPairs?: MatchingPair[];
  classificationGroups?: ClassificationGroup[];
  chartData?: ChartDatum[];
  mindmapBranches?: MindmapBranch[];
  experiment?: ExperimentData;
  fraction?: FractionData;
  dialogueLines?: DialogueLine[];
  conjugationRows?: ConjugationRow[];
  crosswordClues?: CrosswordClue[];
  imageUrl?: string;
  caption?: string;
  difficulty?: 1 | 2 | 3;
}

export interface CoverConfig {
  layout: "sidebar" | "centered" | "plain";
  badgeTop: string;
  keywords: string[];
  quote: string;
  quoteAuthor: string;
  bottomLabel: string;
  imageUrl?: string;
}

export interface ChapterOpenerConfig {
  partLabel: string;
  chapterNumber: string;
  subtitle: string;
  quote: string;
  quoteAuthor: string;
  imageUrl?: string;
}

export interface TextbookPage {
  id: string;
  templateId: PageTemplateId;
  section?: PageSectionCategory;
  chapterTitle?: string;
  title: string;
  runningHeaderLeft: string;
  runningHeaderRight: string;
  footerLeft: string;
  footerRight: string;
  coverConfig?: CoverConfig;
  openerConfig?: ChapterOpenerConfig;
  widgets: PageWidget[];
}

export interface Textbook {
  id: string;
  title: string;
  subtitle: string;
  subject: string;
  gradeLevel: string;
  country?: string;
  language?: string;
  author: string;
  publisher: string;
  schoolName?: string;
  academicYear: string;
  collectionTheme: CollectionThemeId;
  kidFriendlyFont?: boolean;
  showPageNumbers: boolean;
  showAnswers?: boolean;
  updatedAt: string;
  pages: TextbookPage[];
}

export interface NewTextbookInput {
  title: string;
  subtitle?: string;
  subject: string;
  gradeLevel: string;
  country?: string;
  language?: string;
  author?: string;
  publisher?: string;
  schoolName?: string;
  academicYear?: string;
  collectionTheme?: CollectionThemeId;
  kidFriendlyFont?: boolean;
  starterPack?: "blank" | "minimal" | "complete";
}
