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
  | "textbox"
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
  // Formes & SmartArt & Médias
  | "shape"
  | "smartart_org"
  | "smartart_pyramid"
  | "pie_chart"
  | "qr_code"
  | "hyperlink"
  // Références
  | "footnote"
  | "bibliography_block"
  | "illustration_table"
  | "index_block"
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
  | "vocabulary"
  // Bibliothèque étendue (240 formes spéciales et éléments graphiques)
  | "graphic_element";

export type WidgetPlacement = "full" | "left" | "right";

export type WidgetTone =
  | "navy"
  | "crimson"
  | "emerald"
  | "cobalt"
  | "amber"
  | "purple"
  | "slate";

export type WidgetFontFamily =
  | "sans"
  | "serif"
  | "mono"
  | "georgia"
  | "arial"
  | "times";

export type BulletStyle =
  | "disc"
  | "square_sm"
  | "arrow"
  | "check"
  | "triangle"
  | "dash"
  | "star"
  | "big_dot"
  | "circle"
  | "square_lg"
  | "diamond"
  | "custom";

export type NumberingStyle =
  | "decimal"
  | "roman_upper"
  | "roman_lower"
  | "alpha_upper"
  | "alpha_lower"
  | "alpha_paren"
  | "step"
  | "dotted"
  | "chapter"
  | "lesson"
  | "exercise"
  | "multi_1_1"
  | "multi_1_1_1"
  | "multi_1_1_1_1"
  | "multi_roman"
  | "multi_roman_alpha"
  | "multi_roman_num"
  | "multi_roman_sub";

export type ShapeKind =
  // Formes de base
  | "rect"
  | "square"
  | "circle"
  | "ellipse"
  | "triangle"
  | "diamond"
  | "pentagon"
  | "hexagon"
  | "star"
  | "heart"
  | "line"
  | "arrow"
  // Formes d'encadrés
  | "rounded_rect"
  | "cut_rect"
  | "shadow_rect"
  | "frame_simple"
  | "frame_double"
  | "speech_bubble"
  | "thought_bubble"
  | "tag_banner"
  | "ribbon"
  // Formes flèches / liens
  | "arrow_right"
  | "arrow_left"
  | "arrow_up_down"
  | "arrow_bidirectional"
  | "arrow_curved"
  | "arrow_u"
  | "chevrons";

export type PageSize = "A4" | "A5" | "B5" | "17x24" | "square" | "custom";
export type PageOrientation = "portrait" | "landscape";
export type PageMarginPreset = "narrow" | "normal" | "wide";
export type PageBorderStyle = "none" | "simple" | "double" | "thick" | "dashed";
export type ProjectStatus = "brouillon" | "en_cours" | "termine" | "publie";
export type ColorMode = "rgb" | "cmyk";

export interface PageComment {
  id: string;
  pageId: string;
  widgetId?: string;
  author: string;
  text: string;
  createdAt: string;
  resolved?: boolean;
}

export interface TrackChangeEntry {
  id: string;
  pageId: string;
  pageTitle: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface MasterPage {
  id: string;
  name: string;
  runningHeaderLeft: string;
  runningHeaderRight: string;
  footerLeft: string;
  footerRight: string;
  pageBorder: PageBorderStyle;
  pageColor: string;
  watermark: string;
  columns: 1 | 2 | 3;
}

export interface BookVersionSnapshot {
  id: string;
  label: string;
  createdAt: string;
  pageCount: number;
  wordCount: number;
  pages: TextbookPage[];
}

export interface AiHistoryEntry {
  id: string;
  mode: string;
  prompt: string;
  summary: string;
  createdAt: string;
  accepted: boolean;
}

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
  rotation?: number;
  opacity?: number;
  locked?: boolean;
  hidden?: boolean;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  boxShadow?: "none" | "sm" | "md" | "lg";
  gradient?: string;
  textScale?: "sm" | "md" | "lg";
  fontFamily?: WidgetFontFamily;
  fontSizePt?: number;
  fontWeight?: "normal" | "bold";
  fontStyle?: "normal" | "italic";
  textUnderline?: boolean;
  textStrikethrough?: boolean;
  textColor?: string;
  highlightColor?: string;
  lineHeight?: number;
  letterSpacing?: "normal" | "wide" | "wider";
  indentPx?: number;
  textAlign?: "left" | "center" | "right" | "justify";
  bulletStyle?: BulletStyle;
  customBulletIcon?: string;
  numberingStyle?: NumberingStyle;
  shapeKind?: ShapeKind;
  shapeFill?: string;
  shapeStroke?: string;
  graphicId?: string;
  customSvg?: string;
  showLabel?: boolean;
  linkUrl?: string;
  qrLabel?: string;
  altText?: string;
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
  partTitle?: string;
  chapterTitle?: string;
  title: string;
  masterPageId?: string;
  sizeOverride?: PageSize;
  runningHeaderLeft: string;
  runningHeaderRight: string;
  footerLeft: string;
  footerRight: string;
  pageColor?: string;
  pageBorder?: PageBorderStyle;
  watermark?: string;
  columns?: 1 | 2 | 3;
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
  targetAudience?: string;
  publicationType?: string;
  targetPageCount?: number;
  author: string;
  authors?: string[];
  publisher: string;
  publisherLogoUrl?: string;
  schoolName?: string;
  academicYear: string;
  isbn?: string;
  copyright?: string;
  publicationDate?: string;
  collectionTheme: CollectionThemeId;
  kidFriendlyFont?: boolean;
  showPageNumbers: boolean;
  showAnswers?: boolean;
  pageSize?: PageSize;
  customWidthMm?: number;
  customHeightMm?: number;
  bleedMm?: number;
  colorMode?: ColorMode;
  orientation?: PageOrientation;
  margins?: PageMarginPreset;
  columns?: 1 | 2 | 3;
  pageBorder?: PageBorderStyle;
  watermark?: string;
  pageColor?: string;
  status?: ProjectStatus;
  folder?: string;
  favorite?: boolean;
  archived?: boolean;
  masterPages?: MasterPage[];
  versions?: BookVersionSnapshot[];
  aiHistory?: AiHistoryEntry[];
  comments?: PageComment[];
  trackChangesEnabled?: boolean;
  changeLog?: TrackChangeEntry[];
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
  targetAudience?: string;
  publicationType?: string;
  targetPageCount?: number;
  author?: string;
  authors?: string[];
  publisher?: string;
  publisherLogoUrl?: string;
  schoolName?: string;
  academicYear?: string;
  isbn?: string;
  copyright?: string;
  publicationDate?: string;
  pageSize?: PageSize;
  customWidthMm?: number;
  customHeightMm?: number;
  orientation?: PageOrientation;
  margins?: PageMarginPreset;
  bleedMm?: number;
  colorMode?: ColorMode;
  collectionTheme?: CollectionThemeId;
  kidFriendlyFont?: boolean;
  starterPack?: "blank" | "minimal" | "complete";
  folder?: string;
}
