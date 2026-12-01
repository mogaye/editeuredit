import { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Bold,
  BookOpen,
  BookText,
  Bookmark,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clipboard,
  Columns2,
  Columns3,
  Copy,
  Crop,
  Download,
  Droplets,
  Eye,
  EyeOff,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Globe,
  Grid3x3,
  Hash,
  Highlighter,
  History,
  Image as ImageIcon,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Languages,
  Layers,
  Link2,
  List,
  ListOrdered,
  ListTree,
  Lock,
  MessageSquare,
  Network,
  Omega,
  PaintBucket,
  Paintbrush,
  Palette,
  PanelLeft,
  PanelRight,
  PanelTop,
  PenLine,
  QrCode,
  Quote,
  RectangleHorizontal,
  Redo2,
  Ruler,
  ScissorsLineDashed,
  Search,
  Shapes,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  SpellCheck,
  Square,
  Stamp,
  Strikethrough,
  Table,
  Trash2,
  Type,
  Underline,
  Undo2,
  Unlock,
  Upload,
  Wand2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type {
  BulletStyle,
  NumberingStyle,
  PageBorderStyle,
  PageMarginPreset,
  PageOrientation,
  PageSize,
  PageTemplateId,
  PageWidget,
  ShapeKind,
  Textbook,
  TextbookPage,
  WidgetFontFamily,
  WidgetType,
} from "../types/textbook";
import {
  BULLET_STYLE_META,
  NUMBERING_STYLE_META,
  PAGE_SIZE_META,
  SHAPE_CATALOG,
  WIDGET_TYPE_LABELS,
} from "../utils/pageLogic";
import {
  SPECIAL_CATEGORIES,
  type SpecialElementCategoryId,
} from "../data/specialElementsCatalog";
import { SpecialGraphicPreview } from "./SpecialGraphicRenderer";
import type { ReviewTab } from "./ReviewDrawer";
import type { ToolsModalTab } from "./QualityAndToolsModal";

export type InspectorTab = "elements" | "format" | "document" | "ai";
export type RibbonTab =
  | "accueil"
  | "insertion"
  | "layout"
  | "references"
  | "review"
  | "view"
  | "shape_format";
export type EditorViewMode = "page" | "reading" | "web";

type PopoverId =
  | "bullets"
  | "numbering"
  | "multilevel"
  | "spacing"
  | "highlight"
  | "table"
  | "image"
  | "shapes"
  | "smartart"
  | "symbols"
  | "margins"
  | "border"
  | "watermark"
  | "pageColor"
  | "caption"
  | "export"
  | "shape_fill"
  | "shape_stroke"
  | "shape_effects";

interface EditorToolbarProps {
  ribbonTab: RibbonTab;
  onChangeRibbonTab: (tab: RibbonTab) => void;
  book: Textbook;
  page: TextbookPage;
  selectedWidget: PageWidget | null;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  spreadMode: "single" | "spread";
  onChangeSpreadMode: (mode: "single" | "spread") => void;
  viewMode: EditorViewMode;
  onChangeViewMode: (mode: EditorViewMode) => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
  showRuler: boolean;
  onToggleRuler: () => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  showAnswers: boolean;
  onToggleShowAnswers: () => void;
  inspectorTab: InspectorTab;
  onChangeInspectorTab: (tab: InspectorTab) => void;
  canUndo: boolean;
  canRedo: boolean;
  canPaste: boolean;
  showBleed: boolean;
  formatPainterActive: boolean;
  commentsCount: number;
  wordCount: number;
  onUndo: () => void;
  onRedo: () => void;
  onToggleBleed: () => void;
  onAutoReflowPage: () => void;
  onOpenToolsModal: (tab: ToolsModalTab) => void;
  onUpdateBook: (patch: Partial<Textbook>) => void;
  onUpdatePage: (patch: Partial<TextbookPage>) => void;
  onUpdateSelectedWidget: (patch: Partial<PageWidget>) => void;
  onCopyWidget: () => void;
  onPasteWidget: () => void;
  onToggleFormatPainter: () => void;
  onApplyTextStylePreset: (preset: "h1" | "h2" | "h3" | "normal") => void;
  onApplyBulletStyle: (style: BulletStyle, customIcon?: string) => void;
  onApplyNumberingStyle: (style: NumberingStyle) => void;
  onQuickAddWidget: (type: WidgetType) => void;
  onInsertShape: (kind: ShapeKind) => void;
  onInsertSpecialGraphic?: (graphicId: string) => void;
  onOpenSpecialLibrary?: (category?: SpecialElementCategoryId) => void;
  onOpenFormatPane?: () => void;
  onBringLayerSelected?: (dir: "front" | "back") => void;
  onDuplicateSelected?: () => void;
  onDeleteSelected?: () => void;
  onInsertImageDataUrl: (dataUrl: string, name?: string) => void;
  onInsertSymbol: (symbol: string) => void;
  onAddPageFromTemplate: (templateId: PageTemplateId) => void;
  onInsertPageBreak: () => void;
  onInsertSectionBreak: () => void;
  onOpenAddPageModal: () => void;
  onSyncAndJumpToc: () => void;
  onAddCaption: (kind: "figure" | "table") => void;
  onInsertIllustrationTable: () => void;
  onInsertIndexBlock: () => void;
  onOpenReview: (tab: ReviewTab) => void;
  onToggleTrackChanges: () => void;
  onOpenPreview: () => void;
  onExportWord: () => void;
  onExportEpub: () => void;
  onExportHtml: () => void;
  onExportJson: () => void;
}

const RIBBON_TABS: { id: RibbonTab; label: string }[] = [
  { id: "accueil", label: "Accueil" },
  { id: "insertion", label: "Insertion" },
  { id: "layout", label: "Mise en page" },
  { id: "references", label: "Références" },
  { id: "review", label: "Révision" },
  { id: "view", label: "Affichage" },
];

const QUICK_SVG_GALLERY: { id: string; label: string }[] = [
  { id: "g_001_carre", label: "Carré" },
  { id: "g_003_rectangle_arrondi", label: "Rect. arrondi" },
  { id: "g_004_cercle", label: "Cercle" },
  { id: "g_006_triangle", label: "Triangle" },
  { id: "g_009_losange", label: "Losange" },
  { id: "g_016_etoile_5", label: "Étoile 5" },
  { id: "g_031_fleche_droite", label: "Flèche droite" },
  { id: "g_035_fleche_double", label: "Double flèche" },
  { id: "g_061_encadre_retenir", label: "À retenir" },
  { id: "g_062_encadre_definition", label: "Définition" },
  { id: "g_163_diagramme_venn", label: "Venn" },
  { id: "g_234_bulle_dialogue", label: "Bulle" },
];

const PEDAGOGICAL_SHAPES: { type: WidgetType; label: string }[] = [
  { type: "definition", label: "Encadré Définition" },
  { type: "rule", label: "Encadré Règle" },
  { type: "example", label: "Encadré Exemple" },
  { type: "warning", label: "Encadré Attention" },
  { type: "tip", label: "Encadré Astuce" },
  { type: "remember", label: "Encadré À retenir" },
  { type: "activity", label: "Encadré Activité" },
  { type: "exercise", label: "Encadré Exercice" },
  { type: "answer", label: "Encadré Corrigé" },
];

const DIAGRAM_SHAPES: { type: WidgetType; label: string }[] = [
  { type: "table_simple", label: "Tableau" },
  { type: "smartart_org", label: "Organigramme" },
  { type: "mindmap", label: "Carte mentale" },
  { type: "timeline", label: "Frise chronologique" },
  { type: "pie_chart", label: "Diagramme circulaire" },
  { type: "chart", label: "Diagramme en barres" },
  { type: "schema", label: "Schéma / Cycle" },
  { type: "smartart_pyramid", label: "Pyramide" },
];

const SYMBOL_GROUPS: { title: string; symbols: string[] }[] = [
  {
    title: "Mathématiques",
    symbols: ["±", "×", "÷", "≠", "≈", "≤", "≥", "√", "∑", "∫", "π", "∞", "Δ", "∠", "°", "⊥", "∥", "∈"],
  },
  {
    title: "Flèches & Puces",
    symbols: ["→", "←", "↑", "↓", "↔", "⇒", "⇔", "➢", "➤", "✓", "★", "❖", "•", "▪", "—"],
  },
  {
    title: "Lettres grecques",
    symbols: ["α", "β", "γ", "δ", "ε", "θ", "λ", "μ", "ρ", "σ", "φ", "ω", "Ω"],
  },
];

const HIGHLIGHT_SWATCHES = [
  { label: "Aucun", value: "" },
  { label: "Jaune", value: "#fef08a" },
  { label: "Vert", value: "#bbf7d0" },
  { label: "Bleu", value: "#bfdbfe" },
  { label: "Rose", value: "#fbcfe8" },
  { label: "Orange", value: "#fed7aa" },
];

const SHAPE_FILL_SWATCHES = [
  { label: "Bleu clair", value: "#DBEAFE" },
  { label: "Vert menthe", value: "#D1FAE5" },
  { label: "Ambre doux", value: "#FEF3C7" },
  { label: "Rose pastel", value: "#FCE7F3" },
  { label: "Lavande", value: "#EDE9FE" },
  { label: "Bleu Word", value: "#2B579A" },
  { label: "Bleu nuit", value: "#0F2744" },
  { label: "Blanc pur", value: "#FFFFFF" },
];

const SHAPE_STROKE_SWATCHES = [
  { label: "Bleu royal", value: "#1D4ED8" },
  { label: "Bleu Word", value: "#2B579A" },
  { label: "Émeraude", value: "#047857" },
  { label: "Ambre", value: "#B45309" },
  { label: "Pourpre", value: "#6D28D9" },
  { label: "Cramoisi", value: "#C2410C" },
  { label: "Ardoise", value: "#334155" },
  { label: "Noir", value: "#0F172A" },
];

const PAGE_COLOR_SWATCHES = [
  { label: "Blanc pur", value: "#ffffff" },
  { label: "Ivoire", value: "#fffdf7" },
  { label: "Bleu pâle", value: "#eff6ff" },
  { label: "Menthe", value: "#ecfdf5" },
  { label: "Sable", value: "#fff7ed" },
  { label: "Lavande", value: "#f5f3ff" },
];

export function EditorToolbar({
  ribbonTab,
  onChangeRibbonTab,
  book,
  page,
  selectedWidget,
  sidebarOpen,
  onToggleSidebar,
  inspectorOpen,
  onToggleInspector,
  spreadMode,
  onChangeSpreadMode,
  viewMode,
  onChangeViewMode,
  zoom,
  onChangeZoom,
  showRuler,
  onToggleRuler,
  snapEnabled,
  onToggleSnap,
  showAnswers,
  onToggleShowAnswers,
  onChangeInspectorTab,
  canUndo,
  canRedo,
  canPaste,
  showBleed,
  formatPainterActive,
  commentsCount,
  wordCount,
  onUndo,
  onRedo,
  onToggleBleed,
  onAutoReflowPage,
  onOpenToolsModal,
  onUpdateBook,
  onUpdatePage,
  onUpdateSelectedWidget,
  onCopyWidget,
  onPasteWidget,
  onToggleFormatPainter,
  onApplyTextStylePreset,
  onApplyBulletStyle,
  onApplyNumberingStyle,
  onQuickAddWidget,
  onInsertShape,
  onInsertSpecialGraphic,
  onOpenSpecialLibrary,
  onOpenFormatPane,
  onBringLayerSelected,
  onDuplicateSelected,
  onDeleteSelected,
  onInsertImageDataUrl,
  onInsertSymbol,
  onAddPageFromTemplate,
  onInsertPageBreak,
  onInsertSectionBreak,
  onOpenAddPageModal,
  onSyncAndJumpToc,
  onAddCaption,
  onInsertIllustrationTable,
  onInsertIndexBlock,
  onOpenReview,
  onToggleTrackChanges,
  onOpenPreview,
  onExportWord,
  onExportEpub,
  onExportHtml,
  onExportJson,
}: EditorToolbarProps) {
  const [openPopover, setOpenPopover] = useState<PopoverId | null>(null);
  const [popoverLeft, setPopoverLeft] = useState<number>(12);
  const [customBulletInput, setCustomBulletInput] = useState(
    selectedWidget?.customBulletIcon || "🔹"
  );
  const [customWatermark, setCustomWatermark] = useState(
    page.watermark ?? book.watermark ?? ""
  );
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCustomWatermark(page.watermark ?? book.watermark ?? "");
  }, [page.id, page.watermark, book.watermark]);

  useEffect(() => {
    if (!openPopover) return;
    const handleOutside = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPopover(null);
    };
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [openPopover]);

  const togglePopover = (id: PopoverId, e: React.MouseEvent<HTMLElement>) => {
    if (openPopover === id) {
      setOpenPopover(null);
      return;
    }
    const toolbarRect = toolbarRef.current?.getBoundingClientRect();
    const btnRect = e.currentTarget.getBoundingClientRect();
    if (toolbarRect) {
      const maxLeft = Math.max(12, toolbarRect.width - 360);
      setPopoverLeft(Math.max(12, Math.min(maxLeft, btnRect.left - toolbarRect.left)));
    }
    setOpenPopover(id);
  };

  const singleLevelNumbering = NUMBERING_STYLE_META.filter((n) => !n.multilevel);
  const multiLevelNumbering = NUMBERING_STYLE_META.filter((n) => n.multilevel);
  const shapesBase = SHAPE_CATALOG.filter((s) => s.group === "base");
  const shapesEncadres = SHAPE_CATALOG.filter((s) => s.group === "encadres");
  const shapesFleches = SHAPE_CATALOG.filter((s) => s.group === "fleches");

  const effectiveSize = book.pageSize ?? "A4";
  const effectiveOrientation = book.orientation ?? "portrait";
  const effectiveMargins = book.margins ?? "normal";
  const effectiveColumns = page.columns ?? book.columns ?? 1;
  const effectiveBorder = page.pageBorder ?? book.pageBorder ?? "none";
  const effectivePageColor = page.pageColor || book.pageColor || "#ffffff";

  return (
    <div
      ref={toolbarRef}
      role="toolbar"
      aria-label="Ruban d'édition"
      className="no-print relative z-30 bg-[#fafafa] border-b border-[#d4d4d8] shrink-0 select-none"
    >
      {/* Hidden local image input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") {
              onInsertImageDataUrl(reader.result, file.name);
            }
          };
          reader.readAsDataURL(file);
          e.target.value = "";
          setOpenPopover(null);
        }}
      />

      {/* Row 1: Word Ribbon Tabs + Single Clean Right Quick Actions */}
      <div className="px-3 pt-1 flex items-center justify-between gap-2 border-b border-[#d4d4d8] bg-[#f3f2f1]">
        <div className="flex items-center gap-0.5 overflow-x-auto">
          {RIBBON_TABS.map((tab) => {
            const active = ribbonTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`ribbon-tab-${tab.id}`}
                onClick={() => {
                  onChangeRibbonTab(tab.id);
                  setOpenPopover(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-t border-t border-x transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-[#fafafa] text-[#2b579a] font-semibold border-[#d4d4d8] -mb-px pb-2"
                    : "bg-transparent text-zinc-700 border-transparent hover:text-zinc-950 hover:bg-black/5"
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          {selectedWidget && (
            <button
              type="button"
              data-testid="ribbon-tab-shape_format"
              onClick={() => {
                onChangeRibbonTab("shape_format");
                setOpenPopover(null);
              }}
              className={`ml-1 px-3 py-1.5 text-xs font-semibold rounded-t border-t border-x transition-colors whitespace-nowrap cursor-pointer ${
                ribbonTab === "shape_format"
                  ? "bg-[#fafafa] text-[#185abd] border-[#9ec5fe] -mb-px pb-2"
                  : "bg-[#e8f1fd] text-[#185abd] border-[#bfdbfe] hover:bg-[#dbeafe]"
              }`}
            >
              Format de forme
            </button>
          )}
        </div>

        {/* Right Persistent Quick Actions (No duplicate 4-tab bar!) */}
        <div className="flex items-center gap-1.5 pb-1 shrink-0">
          <div className="hidden sm:flex items-center gap-0.5">
            <button
              type="button"
              disabled={!canUndo}
              title="Annuler (Ctrl+Z)"
              aria-label="Annuler"
              onClick={onUndo}
              className="p-1.5 rounded text-zinc-700 hover:bg-white border border-transparent hover:border-[#d4d4d8] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              title="Rétablir (Ctrl+Y)"
              aria-label="Rétablir"
              onClick={onRedo}
              className="p-1.5 rounded text-zinc-700 hover:bg-white border border-transparent hover:border-[#d4d4d8] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAddPageModal}
            className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded cursor-pointer whitespace-nowrap"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-[#2b579a]" aria-hidden="true" />
            <span>+ Page</span>
          </button>

          <button
            type="button"
            onClick={onToggleShowAnswers}
            aria-pressed={showAnswers}
            data-testid="toggle-answers-btn"
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border cursor-pointer whitespace-nowrap ${
              showAnswers
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-white text-zinc-600 border-[#d4d4d8]"
            }`}
          >
            {showAnswers ? (
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden md:inline">
              {showAnswers ? "Corrigés" : "Élève"}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSnap}
            aria-pressed={snapEnabled}
            title="Alignement magnétique (8 px)"
            className={`hidden md:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border cursor-pointer whitespace-nowrap ${
              snapEnabled
                ? "bg-white text-[#2b579a] border-blue-200"
                : "bg-white/60 text-zinc-600 border-[#d4d4d8]"
            }`}
          >
            <Grid3x3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Grille</span>
          </button>

          <button
            type="button"
            data-testid="toggle-inspector-btn"
            onClick={onToggleInspector}
            aria-pressed={inspectorOpen}
            title="Afficher ou masquer le volet droit"
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border cursor-pointer whitespace-nowrap ${
              inspectorOpen
                ? "bg-[#e8f1fd] text-[#185abd] border-[#bfdbfe]"
                : "bg-white text-zinc-700 border-[#d4d4d8] hover:bg-zinc-50"
            }`}
          >
            <PanelRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Volet</span>
          </button>

          <button
            type="button"
            data-testid="toolbar-export-btn"
            onClick={(e) => togglePopover("export", e)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-zinc-800 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
            <span>Exporter</span>
            <ChevronDown className="w-3 h-3 text-zinc-500" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Row 2: Active Word Ribbon Strip */}
      <div className="px-3 py-1.5 flex items-stretch gap-1.5 overflow-x-auto min-h-[72px]">
        {/* TAB 1: ACCUEIL */}
        {ribbonTab === "accueil" && (
          <>
            <RibbonGroup label="Presse-papiers">
              <div className="flex items-stretch gap-1">
                <TallRibbonButton
                  icon={Clipboard}
                  label="Coller"
                  disabled={!canPaste}
                  onClick={onPasteWidget}
                />
                <div className="flex flex-col justify-center gap-0.5">
                  <CompactRibbonRowButton
                    icon={Copy}
                    label="Copier"
                    disabled={!selectedWidget}
                    onClick={onCopyWidget}
                  />
                  <CompactRibbonRowButton
                    icon={Paintbrush}
                    label="Reproduire"
                    active={formatPainterActive}
                    disabled={!selectedWidget && !formatPainterActive}
                    title="Reproduire la mise en forme sur un autre bloc"
                    onClick={onToggleFormatPainter}
                  />
                </div>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Police">
              <div className="flex flex-col justify-center gap-1">
                <div className="flex items-center gap-1">
                  <select
                    aria-label="Police"
                    disabled={!selectedWidget}
                    value={selectedWidget?.fontFamily ?? "sans"}
                    onChange={(e) =>
                      onUpdateSelectedWidget({
                        fontFamily: e.target.value as WidgetFontFamily,
                      })
                    }
                    className="h-6 px-1.5 text-[11px] bg-white border border-[#d4d4d8] rounded disabled:opacity-45 cursor-pointer"
                  >
                    <option value="sans">Jakarta Sans</option>
                    <option value="serif">Fraunces Serif</option>
                    <option value="arial">Arial</option>
                    <option value="georgia">Georgia</option>
                    <option value="times">Times Roman</option>
                    <option value="mono">Monospace</option>
                  </select>
                  <select
                    aria-label="Taille de police"
                    disabled={!selectedWidget}
                    value={selectedWidget?.fontSizePt ?? 12}
                    onChange={(e) =>
                      onUpdateSelectedWidget({ fontSizePt: Number(e.target.value) })
                    }
                    className="h-6 w-12 px-1 text-[11px] font-mono bg-white border border-[#d4d4d8] rounded disabled:opacity-45 cursor-pointer"
                  >
                    {[9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36].map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-0.5">
                  <SmallToggle
                    active={selectedWidget?.fontWeight === "bold"}
                    disabled={!selectedWidget}
                    title="Gras"
                    onClick={() =>
                      onUpdateSelectedWidget({
                        fontWeight:
                          selectedWidget?.fontWeight === "bold" ? "normal" : "bold",
                      })
                    }
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <SmallToggle
                    active={selectedWidget?.fontStyle === "italic"}
                    disabled={!selectedWidget}
                    title="Italique"
                    onClick={() =>
                      onUpdateSelectedWidget({
                        fontStyle:
                          selectedWidget?.fontStyle === "italic" ? "normal" : "italic",
                      })
                    }
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <SmallToggle
                    active={Boolean(selectedWidget?.textUnderline)}
                    disabled={!selectedWidget}
                    title="Souligné"
                    onClick={() =>
                      onUpdateSelectedWidget({
                        textUnderline: !selectedWidget?.textUnderline,
                      })
                    }
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <SmallToggle
                    active={Boolean(selectedWidget?.textStrikethrough)}
                    disabled={!selectedWidget}
                    title="Barré"
                    onClick={() =>
                      onUpdateSelectedWidget({
                        textStrikethrough: !selectedWidget?.textStrikethrough,
                      })
                    }
                  >
                    <Strikethrough className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <label
                    title="Couleur du texte"
                    className={`inline-flex items-center justify-center w-6 h-6 rounded border border-[#d4d4d8] bg-white cursor-pointer ${
                      !selectedWidget ? "opacity-45 pointer-events-none" : ""
                    }`}
                  >
                    <span
                      className="text-[11px] font-bold leading-none border-b-2 px-0.5"
                      style={{
                        borderBottomColor: selectedWidget?.textColor || "#0f172a",
                      }}
                    >
                      A
                    </span>
                    <input
                      type="color"
                      disabled={!selectedWidget}
                      value={selectedWidget?.textColor || "#0f172a"}
                      onChange={(e) =>
                        onUpdateSelectedWidget({ textColor: e.target.value })
                      }
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    title="Surlignage"
                    onClick={(e) => togglePopover("highlight", e)}
                    className={`inline-flex items-center justify-center w-6 h-6 rounded border cursor-pointer ${
                      selectedWidget?.highlightColor
                        ? "border-amber-400 bg-amber-100 text-zinc-900"
                        : "border-[#d4d4d8] bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Paragraphe">
              <div className="flex flex-col justify-center gap-1">
                <div className="flex items-center gap-0.5">
                  <SmallToggle
                    active={openPopover === "bullets"}
                    title="Puces"
                    onClick={(e) => togglePopover("bullets", e)}
                  >
                    <List className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <SmallToggle
                    active={openPopover === "numbering"}
                    title="Numérotation"
                    onClick={(e) => togglePopover("numbering", e)}
                  >
                    <ListOrdered className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <SmallToggle
                    active={openPopover === "multilevel"}
                    title="Liste à plusieurs niveaux"
                    onClick={(e) => togglePopover("multilevel", e)}
                  >
                    <ListTree className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <SmallToggle
                    disabled={!selectedWidget}
                    title="Diminuer le retrait"
                    onClick={() =>
                      onUpdateSelectedWidget({
                        indentPx: Math.max(0, (selectedWidget?.indentPx ?? 0) - 12),
                      })
                    }
                  >
                    <IndentDecrease className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <SmallToggle
                    disabled={!selectedWidget}
                    title="Augmenter le retrait"
                    onClick={() =>
                      onUpdateSelectedWidget({
                        indentPx: Math.min(48, (selectedWidget?.indentPx ?? 0) + 12),
                      })
                    }
                  >
                    <IndentIncrease className="w-3.5 h-3.5" />
                  </SmallToggle>
                </div>
                <div className="flex items-center gap-0.5">
                  {(
                    [
                      { id: "left", icon: AlignLeft, title: "Aligner à gauche" },
                      { id: "center", icon: AlignCenter, title: "Centrer" },
                      { id: "right", icon: AlignRight, title: "Aligner à droite" },
                      { id: "justify", icon: AlignJustify, title: "Justifier" },
                    ] as const
                  ).map((a) => {
                    const Icon = a.icon;
                    return (
                      <SmallToggle
                        key={a.id}
                        active={(selectedWidget?.textAlign ?? "left") === a.id}
                        disabled={!selectedWidget}
                        title={a.title}
                        onClick={() => onUpdateSelectedWidget({ textAlign: a.id })}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </SmallToggle>
                    );
                  })}
                  <SmallToggle
                    active={openPopover === "spacing"}
                    title="Interligne et espacement"
                    onClick={(e) => togglePopover("spacing", e)}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </SmallToggle>
                </div>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Styles">
              <div className="flex items-center gap-1">
                {(
                  [
                    {
                      id: "normal",
                      label: "Normal",
                      sampleCls: "text-[11px] font-sans text-zinc-800",
                    },
                    {
                      id: "h1",
                      label: "Titre 1",
                      sampleCls: "text-[13px] font-serif font-bold text-[#2b579a]",
                    },
                    {
                      id: "h2",
                      label: "Titre 2",
                      sampleCls: "text-[12px] font-sans font-semibold text-[#185abd]",
                    },
                    {
                      id: "h3",
                      label: "Titre 3",
                      sampleCls: "text-[11px] font-sans font-semibold text-zinc-700",
                    },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onApplyTextStylePreset(st.id)}
                    className="h-[52px] min-w-[60px] px-2 py-1 bg-white hover:bg-blue-50/70 border border-[#d4d4d8] hover:border-[#2b579a] rounded flex flex-col items-center justify-between cursor-pointer transition-colors"
                  >
                    <span className={`leading-tight mt-0.5 ${st.sampleCls}`}>
                      AaBbCc
                    </span>
                    <span className="text-[10px] text-zinc-600 whitespace-nowrap">
                      {st.label}
                    </span>
                  </button>
                ))}
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Édition">
              <TallRibbonButton
                icon={Search}
                label="Rechercher"
                onClick={() => onOpenToolsModal("search")}
              />
            </RibbonGroup>
          </>
        )}

        {/* TAB 2: INSERTION */}
        {ribbonTab === "insertion" && (
          <>
            <RibbonGroup label="Pages">
              <div className="flex items-stretch gap-1">
                <TallRibbonButton
                  icon={BookText}
                  label="Page garde"
                  onClick={() => onAddPageFromTemplate("title_page")}
                />
                <div className="flex flex-col justify-center gap-0.5">
                  <CompactRibbonRowButton
                    icon={ScissorsLineDashed}
                    label="Saut de page"
                    onClick={onInsertPageBreak}
                  />
                  <CompactRibbonRowButton
                    icon={Bookmark}
                    label="Saut de section"
                    onClick={onInsertSectionBreak}
                  />
                </div>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Tableaux & Illustrations">
              <TallRibbonButton
                icon={Table}
                label="Tableau"
                hasDropdown
                active={openPopover === "table"}
                onClick={(e) => togglePopover("table", e)}
              />
              <TallRibbonButton
                icon={ImageIcon}
                label="Images"
                hasDropdown
                active={openPopover === "image"}
                onClick={(e) => togglePopover("image", e)}
              />
              <TallRibbonButton
                icon={Shapes}
                label="Formes"
                testId="ribbon-shapes-btn"
                hasDropdown
                active={openPopover === "shapes"}
                onClick={(e) => togglePopover("shapes", e)}
              />
              <TallRibbonButton
                icon={Network}
                label="SmartArt"
                hasDropdown
                active={openPopover === "smartart"}
                onClick={(e) => togglePopover("smartart", e)}
              />
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Texte & En-têtes">
              <TallRibbonButton
                icon={RectangleHorizontal}
                label="Zone texte"
                onClick={() => onQuickAddWidget("textbox")}
              />
              <div className="flex flex-col justify-center gap-0.5">
                <CompactRibbonRowButton
                  icon={PanelTop}
                  label="En-tête / Pied"
                  onClick={() => onChangeInspectorTab("document")}
                />
                <CompactRibbonRowButton
                  icon={Hash}
                  label="Numéro de page"
                  active={book.showPageNumbers}
                  onClick={() =>
                    onUpdateBook({ showPageNumbers: !book.showPageNumbers })
                  }
                />
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Commentaires, Liens & Symboles">
              <TallRibbonButton
                icon={MessageSquare}
                label="Commentaire"
                onClick={() => onOpenReview("comments")}
              />
              <div className="flex flex-col justify-center gap-0.5">
                <CompactRibbonRowButton
                  icon={Link2}
                  label="Lien hypertexte"
                  onClick={() => onQuickAddWidget("hyperlink")}
                />
                <CompactRibbonRowButton
                  icon={QrCode}
                  label="QR Code"
                  onClick={() => onQuickAddWidget("qr_code")}
                />
              </div>
              <TallRibbonButton
                icon={Sigma}
                label="Équation"
                onClick={() => onQuickAddWidget("math_formula")}
              />
              <TallRibbonButton
                icon={Omega}
                label="Symbole"
                hasDropdown
                active={openPopover === "symbols"}
                onClick={(e) => togglePopover("symbols", e)}
              />
            </RibbonGroup>
          </>
        )}

        {/* TAB 3: MISE EN PAGE */}
        {ribbonTab === "layout" && (
          <>
            <RibbonGroup label="Format de feuille">
              <TallRibbonButton
                icon={SlidersHorizontal}
                label="Marges"
                hasDropdown
                active={openPopover === "margins"}
                onClick={(e) => togglePopover("margins", e)}
              />
              <div className="flex flex-col justify-center gap-1">
                <div className="flex items-center gap-0.5 bg-[#e1dfdd] p-0.5 rounded">
                  {(["portrait", "landscape"] as PageOrientation[]).map((ori) => (
                    <button
                      key={ori}
                      type="button"
                      onClick={() => onUpdateBook({ orientation: ori })}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
                        effectiveOrientation === ori
                          ? "bg-white text-zinc-900 shadow-xs"
                          : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      {ori === "portrait" ? "Portrait" : "Paysage"}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-0.5 bg-[#e1dfdd] p-0.5 rounded">
                  {(["A4", "A5", "B5", "17x24", "square", "custom"] as PageSize[]).map(
                    (sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => onUpdateBook({ pageSize: sz })}
                        title={PAGE_SIZE_META[sz].label}
                        className={`px-1.5 py-0.5 text-[10.5px] font-mono font-semibold rounded cursor-pointer whitespace-nowrap ${
                          effectiveSize === sz
                            ? "bg-white text-zinc-900 shadow-xs"
                            : "text-zinc-600 hover:text-zinc-900"
                        }`}
                      >
                        {sz === "square"
                          ? "Carré"
                          : sz === "custom"
                          ? "Perso"
                          : sz === "17x24"
                          ? "17×24"
                          : sz}
                      </button>
                    )
                  )}
                </div>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Colonnes">
              <div className="flex items-center gap-1 self-center">
                {([1, 2, 3] as const).map((cols) => (
                  <button
                    key={cols}
                    type="button"
                    onClick={() => onUpdatePage({ columns: cols })}
                    className={`inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium rounded border cursor-pointer ${
                      effectiveColumns === cols
                        ? "bg-blue-50 border-blue-400 text-blue-800"
                        : "bg-white border-[#d4d4d8] text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    {cols === 1 ? (
                      <Square className="w-3 h-3" />
                    ) : cols === 2 ? (
                      <Columns2 className="w-3 h-3" />
                    ) : (
                      <Columns3 className="w-3 h-3" />
                    )}
                    <span>{cols} col.</span>
                  </button>
                ))}
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Arrière-plan & Gabarits">
              <TallRibbonButton
                icon={Square}
                label="Bordure"
                hasDropdown
                active={effectiveBorder !== "none" || openPopover === "border"}
                onClick={(e) => togglePopover("border", e)}
              />
              <TallRibbonButton
                icon={Stamp}
                label="Filigrane"
                hasDropdown
                active={Boolean(page.watermark ?? book.watermark) || openPopover === "watermark"}
                onClick={(e) => togglePopover("watermark", e)}
              />
              <TallRibbonButton
                icon={Palette}
                label="Couleur"
                hasDropdown
                active={openPopover === "pageColor"}
                onClick={(e) => togglePopover("pageColor", e)}
              />
              <div className="flex flex-col justify-center gap-0.5">
                <CompactRibbonRowButton
                  icon={Crop}
                  label="Fonds perdus"
                  active={showBleed}
                  onClick={onToggleBleed}
                />
                <CompactRibbonRowButton
                  icon={Wand2}
                  label="Réorganiser"
                  title="Réorganiser automatiquement les blocs de la page sans chevauchement"
                  onClick={onAutoReflowPage}
                />
              </div>
              <div className="flex flex-col justify-center gap-0.5">
                <CompactRibbonRowButton
                  icon={Layers}
                  label="Pages maîtres"
                  onClick={() => onOpenToolsModal("masters")}
                />
                <CompactRibbonRowButton
                  icon={FileText}
                  label="Paginer auto"
                  onClick={() => onOpenToolsModal("paginate")}
                />
              </div>
            </RibbonGroup>
          </>
        )}

        {/* TAB 4: RÉFÉRENCES */}
        {ribbonTab === "references" && (
          <>
            <RibbonGroup label="Table des matières">
              <TallRibbonButton
                icon={ListOrdered}
                label="Sommaire"
                onClick={onSyncAndJumpToc}
              />
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Notes & Légendes">
              <TallRibbonButton
                icon={Quote}
                label="Note bas"
                onClick={() => onQuickAddWidget("footnote")}
              />
              <TallRibbonButton
                icon={Sparkles}
                label="Légende"
                hasDropdown
                active={openPopover === "caption"}
                onClick={(e) => togglePopover("caption", e)}
              />
              <TallRibbonButton
                icon={ImageIcon}
                label="Table figures"
                onClick={onInsertIllustrationTable}
              />
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Index & Sources">
              <TallRibbonButton
                icon={BookOpen}
                label="Index A–Z"
                onClick={onInsertIndexBlock}
              />
              <TallRibbonButton
                icon={FileSpreadsheet}
                label="Bibliographie"
                onClick={() => onQuickAddWidget("bibliography_block")}
              />
            </RibbonGroup>
          </>
        )}

        {/* TAB 5: RÉVISION */}
        {ribbonTab === "review" && (
          <>
            <RibbonGroup label="Vérification & Qualité">
              <TallRibbonButton
                icon={SpellCheck}
                label="Orthographe"
                onClick={() => onOpenReview("spell")}
              />
              <TallRibbonButton
                icon={CheckCircle2}
                label="Qualité"
                onClick={() => onOpenToolsModal("quality")}
              />
              <div className="flex flex-col justify-center gap-0.5">
                <CompactRibbonRowButton
                  icon={Search}
                  label="Rechercher"
                  onClick={() => onOpenToolsModal("search")}
                />
                <CompactRibbonRowButton
                  icon={Languages}
                  label="Traduire"
                  onClick={() => onOpenReview("translate")}
                />
              </div>
              <TallRibbonButton
                icon={BarChart3}
                label={`${wordCount} mots`}
                onClick={() => onOpenReview("stats")}
              />
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Commentaires & Suivi">
              <TallRibbonButton
                icon={MessageSquare}
                label={commentsCount > 0 ? `Notes (${commentsCount})` : "Comment."}
                onClick={() => onOpenReview("comments")}
              />
              <TallRibbonButton
                icon={CheckSquare}
                label={book.trackChangesEnabled ? "Suivi actif" : "Suivi"}
                active={Boolean(book.trackChangesEnabled)}
                onClick={onToggleTrackChanges}
              />
              <div className="flex flex-col justify-center gap-0.5">
                <CompactRibbonRowButton
                  icon={History}
                  label="Historique"
                  onClick={() => onOpenReview("changes")}
                />
                <CompactRibbonRowButton
                  icon={Bookmark}
                  label="Versions"
                  onClick={() => onOpenToolsModal("versions")}
                />
              </div>
            </RibbonGroup>
          </>
        )}

        {/* TAB 6: AFFICHAGE */}
        {ribbonTab === "view" && (
          <>
            <RibbonGroup label="Modes d'affichage">
              <TallRibbonButton
                icon={FileText}
                label="Mode Page"
                active={viewMode === "page"}
                onClick={() => onChangeViewMode("page")}
              />
              <TallRibbonButton
                icon={BookOpen}
                label="Lecture"
                active={viewMode === "reading"}
                onClick={() => onChangeViewMode("reading")}
              />
              <TallRibbonButton
                icon={Globe}
                label="Mode Web"
                active={viewMode === "web"}
                onClick={() => onChangeViewMode("web")}
              />
              <TallRibbonButton
                icon={Eye}
                label="Aperçu PDF"
                onClick={onOpenPreview}
              />
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Pages & Zoom">
              <div className="flex flex-col justify-center gap-1">
                <div className="flex items-center bg-[#e1dfdd] p-0.5 rounded">
                  <button
                    type="button"
                    onClick={() => onChangeSpreadMode("single")}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
                      spreadMode === "single"
                        ? "bg-white text-zinc-900 shadow-xs"
                        : "text-zinc-600"
                    }`}
                  >
                    <Square className="w-3 h-3" />
                    <span>1 page</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSpreadMode("spread")}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
                      spreadMode === "spread"
                        ? "bg-white text-zinc-900 shadow-xs"
                        : "text-zinc-600"
                    }`}
                  >
                    <Columns2 className="w-3 h-3" />
                    <span>2 pages</span>
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <SmallToggle
                    title="Zoom arrière"
                    onClick={() => onChangeZoom(Math.max(40, zoom - 10))}
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <select
                    aria-label="Zoom"
                    value={zoom}
                    onChange={(e) => onChangeZoom(Number(e.target.value))}
                    className="h-6 px-1.5 text-[11px] font-mono bg-white border border-[#d4d4d8] rounded cursor-pointer"
                  >
                    {[45, 56, 65, 80, 100, 120].map((z) => (
                      <option key={z} value={z}>
                        {z}%
                      </option>
                    ))}
                  </select>
                  <SmallToggle
                    title="Zoom avant"
                    onClick={() => onChangeZoom(Math.min(130, zoom + 10))}
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </SmallToggle>
                </div>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Afficher">
              <TallRibbonButton
                icon={Ruler}
                label="Règle"
                active={showRuler}
                onClick={onToggleRuler}
              />
              <TallRibbonButton
                icon={PanelLeft}
                label="Navigation"
                active={sidebarOpen}
                onClick={onToggleSidebar}
              />
              <TallRibbonButton
                icon={PanelRight}
                label="Volet droit"
                active={inspectorOpen}
                onClick={onToggleInspector}
              />
            </RibbonGroup>
          </>
        )}

        {/* TAB 7 (CONTEXTUAL): FORMAT DE FORME */}
        {ribbonTab === "shape_format" && selectedWidget && (
          <>
            <RibbonGroup label="Insérer des formes">
              <TallRibbonButton
                icon={Shapes}
                label="Formes"
                hasDropdown
                active={openPopover === "shapes"}
                onClick={(e) => togglePopover("shapes", e)}
              />
              {onOpenSpecialLibrary && (
                <TallRibbonButton
                  icon={Sparkles}
                  label="240 modèles"
                  onClick={() => onOpenSpecialLibrary()}
                />
              )}
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Styles de forme">
              <TallRibbonButton
                icon={PaintBucket}
                label="Remplissage"
                testId="ribbon-fill-btn"
                hasDropdown
                active={openPopover === "shape_fill"}
                onClick={(e) => togglePopover("shape_fill", e)}
              />
              <TallRibbonButton
                icon={PenLine}
                label="Contour"
                testId="ribbon-stroke-btn"
                hasDropdown
                active={openPopover === "shape_stroke"}
                onClick={(e) => togglePopover("shape_stroke", e)}
              />
              <TallRibbonButton
                icon={Droplets}
                label="Effets"
                testId="ribbon-effects-btn"
                hasDropdown
                active={openPopover === "shape_effects"}
                onClick={(e) => togglePopover("shape_effects", e)}
              />
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Texte du bloc">
              <div className="flex flex-col justify-center gap-1">
                <div className="flex items-center gap-1">
                  <select
                    aria-label="Police du bloc"
                    value={selectedWidget.fontFamily ?? "sans"}
                    onChange={(e) =>
                      onUpdateSelectedWidget({
                        fontFamily: e.target.value as WidgetFontFamily,
                      })
                    }
                    className="h-6 px-1.5 text-[11px] bg-white border border-[#d4d4d8] rounded cursor-pointer"
                  >
                    <option value="sans">Jakarta Sans</option>
                    <option value="serif">Fraunces Serif</option>
                    <option value="arial">Arial</option>
                    <option value="georgia">Georgia</option>
                    <option value="mono">Monospace</option>
                  </select>
                </div>
                <div className="flex items-center gap-0.5">
                  <SmallToggle
                    active={selectedWidget.fontWeight === "bold"}
                    title="Gras"
                    onClick={() =>
                      onUpdateSelectedWidget({
                        fontWeight:
                          selectedWidget.fontWeight === "bold" ? "normal" : "bold",
                      })
                    }
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <SmallToggle
                    active={selectedWidget.fontStyle === "italic"}
                    title="Italique"
                    onClick={() =>
                      onUpdateSelectedWidget({
                        fontStyle:
                          selectedWidget.fontStyle === "italic" ? "normal" : "italic",
                      })
                    }
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </SmallToggle>
                  <label
                    title="Couleur texte"
                    className="inline-flex items-center justify-center w-6 h-6 rounded border border-[#d4d4d8] bg-white cursor-pointer"
                  >
                    <span
                      className="text-[11px] font-bold leading-none border-b-2 px-0.5"
                      style={{
                        borderBottomColor: selectedWidget.textColor || "#0f172a",
                      }}
                    >
                      A
                    </span>
                    <input
                      type="color"
                      value={selectedWidget.textColor || "#0f172a"}
                      onChange={(e) =>
                        onUpdateSelectedWidget({ textColor: e.target.value })
                      }
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Organiser">
              <div className="flex flex-col justify-center gap-0.5">
                <CompactRibbonRowButton
                  icon={ArrowUp}
                  label="Avancer"
                  onClick={() => onBringLayerSelected?.("front")}
                />
                <CompactRibbonRowButton
                  icon={ArrowDown}
                  label="Reculer"
                  onClick={() => onBringLayerSelected?.("back")}
                />
              </div>
              <div className="flex flex-col justify-center gap-0.5">
                <CompactRibbonRowButton
                  icon={selectedWidget.locked ? Lock : Unlock}
                  label={selectedWidget.locked ? "Déverrouiller" : "Verrouiller"}
                  active={Boolean(selectedWidget.locked)}
                  onClick={() =>
                    onUpdateSelectedWidget({ locked: !selectedWidget.locked })
                  }
                />
                <CompactRibbonRowButton
                  icon={Copy}
                  label="Dupliquer"
                  onClick={() => onDuplicateSelected?.()}
                />
              </div>
              <TallRibbonButton
                icon={Trash2}
                label="Supprimer"
                onClick={() => onDeleteSelected?.()}
              />
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Taille">
              <div className="flex flex-col justify-center gap-1 text-[11px]">
                <label className="flex items-center gap-1.5">
                  <span className="text-zinc-500 w-7">L :</span>
                  <input
                    type="number"
                    min={40}
                    max={900}
                    value={selectedWidget.frame?.width ?? 180}
                    onChange={(e) => {
                      const val = Math.max(40, Number(e.target.value) || 40);
                      if (selectedWidget.frame) {
                        onUpdateSelectedWidget({
                          frame: { ...selectedWidget.frame, width: val },
                        });
                      }
                    }}
                    className="w-14 h-5.5 px-1 text-[11px] font-mono tabular-nums bg-white border border-[#d4d4d8] rounded"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  <span className="text-zinc-500 w-7">H :</span>
                  <input
                    type="number"
                    min={24}
                    max={1100}
                    value={selectedWidget.frame?.height ?? 120}
                    onChange={(e) => {
                      const val = Math.max(24, Number(e.target.value) || 24);
                      if (selectedWidget.frame) {
                        onUpdateSelectedWidget({
                          frame: { ...selectedWidget.frame, height: val },
                        });
                      }
                    }}
                    className="w-14 h-5.5 px-1 text-[11px] font-mono tabular-nums bg-white border border-[#d4d4d8] rounded"
                  />
                </label>
              </div>
              <div className="flex flex-col justify-center gap-1 text-[11px]">
                <label className="flex items-center gap-1">
                  <span className="text-zinc-500">Rot.</span>
                  <input
                    type="number"
                    min={-45}
                    max={45}
                    value={selectedWidget.rotation ?? 0}
                    onChange={(e) =>
                      onUpdateSelectedWidget({
                        rotation: Math.max(-45, Math.min(45, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-12 h-5.5 px-1 text-[11px] font-mono tabular-nums bg-white border border-[#d4d4d8] rounded"
                  />
                </label>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Volet">
              <TallRibbonButton
                icon={SlidersHorizontal}
                label="Volet Format"
                testId="open-format-pane-btn"
                active={inspectorOpen}
                onClick={() => onOpenFormatPane?.()}
              />
            </RibbonGroup>
          </>
        )}
      </div>

      {/* Floating Ribbon Popovers (rendered outside overflow-x-auto strip) */}
      {openPopover && (
        <div
          style={
            openPopover === "export"
              ? { right: "12px" }
              : { left: `${popoverLeft}px` }
          }
          className="absolute top-full mt-1 z-50 bg-white border border-[#d4d4d8] rounded-xl shadow-xl p-3 text-xs text-zinc-800 max-w-[calc(100vw-1.5rem)]"
        >
          {/* Surlignage */}
          {openPopover === "highlight" && (
            <div className="w-48 space-y-2">
              <p className="font-semibold text-zinc-900">Couleur de surlignage</p>
              <div className="grid grid-cols-3 gap-1.5">
                {HIGHLIGHT_SWATCHES.map((sw) => (
                  <button
                    key={sw.label}
                    type="button"
                    onClick={() => {
                      onUpdateSelectedWidget({ highlightColor: sw.value });
                      setOpenPopover(null);
                    }}
                    className="px-2 py-1.5 rounded border border-zinc-200 hover:border-blue-500 text-[11px] flex items-center gap-1.5 cursor-pointer"
                  >
                    <span
                      className="w-3 h-3 rounded-xs border border-zinc-300 shrink-0"
                      style={{ backgroundColor: sw.value || "transparent" }}
                    />
                    <span className="truncate">{sw.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Remplissage de forme */}
          {openPopover === "shape_fill" && selectedWidget && (
            <div className="w-60 space-y-2.5">
              <p className="font-semibold text-zinc-900">Remplissage de la forme</p>
              <button
                type="button"
                onClick={() => {
                  onUpdateSelectedWidget({ shapeFill: "transparent" });
                  setOpenPopover(null);
                }}
                className={`w-full px-2.5 py-1.5 rounded border text-left text-[11px] font-medium cursor-pointer ${
                  selectedWidget.shapeFill === "transparent"
                    ? "border-blue-600 bg-blue-50 text-blue-900"
                    : "border-zinc-200 hover:bg-zinc-50"
                }`}
              >
                Aucun remplissage (transparent)
              </button>
              <div className="grid grid-cols-4 gap-1.5">
                {SHAPE_FILL_SWATCHES.map((sw) => (
                  <button
                    key={sw.value}
                    type="button"
                    title={sw.label}
                    onClick={() => {
                      onUpdateSelectedWidget({ shapeFill: sw.value });
                      setOpenPopover(null);
                    }}
                    className={`h-7 rounded border cursor-pointer ${
                      selectedWidget.shapeFill === sw.value
                        ? "ring-2 ring-blue-600 border-white"
                        : "border-zinc-300 hover:scale-105"
                    }`}
                    style={{ backgroundColor: sw.value }}
                  />
                ))}
              </div>
              <label className="flex items-center justify-between pt-1.5 border-t border-zinc-200 text-[11px] cursor-pointer">
                <span>Autre couleur :</span>
                <input
                  type="color"
                  value={
                    selectedWidget.shapeFill && selectedWidget.shapeFill !== "transparent"
                      ? selectedWidget.shapeFill
                      : "#DBEAFE"
                  }
                  onChange={(e) => onUpdateSelectedWidget({ shapeFill: e.target.value })}
                />
              </label>
              <div className="pt-1.5 border-t border-zinc-200">
                <div className="flex items-center justify-between text-[11px] text-zinc-600 mb-1">
                  <span>Transparence</span>
                  <span className="font-mono tabular-nums">
                    {100 - (selectedWidget.opacity ?? 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={100 - (selectedWidget.opacity ?? 100)}
                  onChange={(e) =>
                    onUpdateSelectedWidget({
                      opacity: Math.max(20, 100 - Number(e.target.value)),
                    })
                  }
                  className="w-full cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Contour de forme */}
          {openPopover === "shape_stroke" && selectedWidget && (
            <div className="w-60 space-y-2.5">
              <p className="font-semibold text-zinc-900">Contour de la forme</p>
              <button
                type="button"
                onClick={() => {
                  onUpdateSelectedWidget({ shapeStroke: "transparent", borderWidth: 0 });
                  setOpenPopover(null);
                }}
                className={`w-full px-2.5 py-1.5 rounded border text-left text-[11px] font-medium cursor-pointer ${
                  selectedWidget.shapeStroke === "transparent"
                    ? "border-blue-600 bg-blue-50 text-blue-900"
                    : "border-zinc-200 hover:bg-zinc-50"
                }`}
              >
                Aucun contour
              </button>
              <div className="grid grid-cols-4 gap-1.5">
                {SHAPE_STROKE_SWATCHES.map((sw) => (
                  <button
                    key={sw.value}
                    type="button"
                    title={sw.label}
                    onClick={() => {
                      onUpdateSelectedWidget({ shapeStroke: sw.value });
                      setOpenPopover(null);
                    }}
                    className={`h-7 rounded border cursor-pointer ${
                      selectedWidget.shapeStroke === sw.value
                        ? "ring-2 ring-blue-600 border-white"
                        : "border-zinc-300 hover:scale-105"
                    }`}
                    style={{ backgroundColor: sw.value }}
                  />
                ))}
              </div>
              <div className="pt-1.5 border-t border-zinc-200">
                <p className="text-[11px] text-zinc-600 mb-1">Épaisseur bordure cadre</p>
                <div className="grid grid-cols-4 gap-1">
                  {[0, 1, 2, 4].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        onUpdateSelectedWidget({ borderWidth: w });
                        setOpenPopover(null);
                      }}
                      className={`py-1 rounded border text-[11px] font-mono cursor-pointer ${
                        (selectedWidget.borderWidth ?? 0) === w
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-zinc-200 hover:bg-zinc-50"
                      }`}
                    >
                      {w} px
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Effets de forme */}
          {openPopover === "shape_effects" && selectedWidget && (
            <div className="w-56 space-y-2.5">
              <div>
                <p className="font-semibold text-zinc-900 mb-1">Ombre portée</p>
                <div className="grid grid-cols-2 gap-1">
                  {(
                    [
                      { id: "none", label: "Aucune" },
                      { id: "sm", label: "Légère" },
                      { id: "md", label: "Moyenne" },
                      { id: "lg", label: "Forte" },
                    ] as const
                  ).map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => {
                        onUpdateSelectedWidget({ boxShadow: sh.id });
                        setOpenPopover(null);
                      }}
                      className={`px-2 py-1 rounded border text-[11px] text-left cursor-pointer ${
                        (selectedWidget.boxShadow ?? "none") === sh.id
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-zinc-200 hover:bg-zinc-50"
                      }`}
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-1.5 border-t border-zinc-200">
                <p className="font-semibold text-zinc-900 mb-1">Dégradé de fond</p>
                <div className="space-y-1">
                  {[
                    { label: "Aucun dégradé", value: "" },
                    {
                      label: "Bleu doux",
                      value: "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)",
                    },
                    {
                      label: "Menthe doux",
                      value: "linear-gradient(135deg,#ecfdf5 0%,#ffffff 100%)",
                    },
                    {
                      label: "Ambre doux",
                      value: "linear-gradient(135deg,#fffbeb 0%,#ffffff 100%)",
                    },
                  ].map((gr) => (
                    <button
                      key={gr.label}
                      type="button"
                      onClick={() => {
                        onUpdateSelectedWidget({ gradient: gr.value || undefined });
                        setOpenPopover(null);
                      }}
                      className={`w-full px-2 py-1 rounded border text-[11px] text-left cursor-pointer ${
                        (selectedWidget.gradient ?? "") === gr.value
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-zinc-200 hover:bg-zinc-50"
                      }`}
                    >
                      {gr.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Puces */}
          {openPopover === "bullets" && (
            <div className="w-[330px] space-y-2.5">
              <p className="font-semibold text-zinc-900">Bibliothèque de puces</p>
              <div className="grid grid-cols-3 gap-1.5">
                {BULLET_STYLE_META.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onApplyBulletStyle(
                        b.id,
                        b.id === "custom" ? customBulletInput : undefined
                      );
                      setOpenPopover(null);
                    }}
                    className={`px-2 py-1.5 rounded border text-left flex items-center gap-1.5 cursor-pointer ${
                      selectedWidget?.bulletStyle === b.id
                        ? "border-blue-600 bg-blue-50 text-blue-900"
                        : "border-zinc-200 hover:bg-zinc-50"
                    }`}
                  >
                    <span className="w-4 text-center font-semibold">{b.symbol}</span>
                    <span className="text-[11px] truncate">{b.label}</span>
                  </button>
                ))}
              </div>
              <div className="pt-2 border-t border-zinc-200 flex items-center gap-2">
                <span className="text-[11px] text-zinc-600 shrink-0">Icône perso :</span>
                <input
                  type="text"
                  maxLength={4}
                  value={customBulletInput}
                  onChange={(e) => setCustomBulletInput(e.target.value)}
                  className="w-16 px-2 py-1 border border-zinc-300 rounded text-center text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    onApplyBulletStyle("custom", customBulletInput || "🔹");
                    setOpenPopover(null);
                  }}
                  className="px-2.5 py-1 rounded bg-zinc-900 text-white text-[11px] font-medium cursor-pointer"
                >
                  Appliquer
                </button>
              </div>
            </div>
          )}

          {/* Numérotation simple */}
          {openPopover === "numbering" && (
            <div className="w-[360px] max-h-[70vh] overflow-y-auto space-y-3">
              <div>
                <p className="font-semibold text-zinc-900 mb-1.5">Bibliothèque de numérotation</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {singleLevelNumbering.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onApplyNumberingStyle(n.id);
                        setOpenPopover(null);
                      }}
                      className={`px-2.5 py-1.5 rounded border text-left cursor-pointer ${
                        selectedWidget?.numberingStyle === n.id
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-zinc-200 hover:bg-zinc-50"
                      }`}
                    >
                      <span className="font-semibold block text-[11px]">{n.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Liste à plusieurs niveaux */}
          {openPopover === "multilevel" && (
            <div className="w-[360px] max-h-[70vh] overflow-y-auto space-y-2.5">
              <div>
                <p className="font-semibold text-zinc-900 mb-1">
                  Liste à plusieurs niveaux
                </p>
                <p className="text-[10.5px] text-zinc-500 mb-2">
                  Astuce : préfixez une ligne par « &gt; » pour indenter un sous-niveau.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {multiLevelNumbering.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onApplyNumberingStyle(n.id);
                        setOpenPopover(null);
                      }}
                      className={`px-2.5 py-1.5 rounded border text-left cursor-pointer ${
                        selectedWidget?.numberingStyle === n.id
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-zinc-200 hover:bg-zinc-50"
                      }`}
                    >
                      <span className="font-mono font-semibold text-[11px]">{n.example}</span>
                      <span className="text-[10px] text-zinc-500 block">{n.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Interligne & Espacement */}
          {openPopover === "spacing" && (
            <div className="w-56 space-y-2.5">
              <div>
                <p className="font-semibold text-zinc-900 mb-1">Interligne</p>
                <div className="grid grid-cols-5 gap-1">
                  {[1.15, 1.35, 1.5, 1.75, 2].map((lh) => (
                    <button
                      key={lh}
                      type="button"
                      disabled={!selectedWidget}
                      onClick={() => {
                        onUpdateSelectedWidget({ lineHeight: lh });
                        setOpenPopover(null);
                      }}
                      className={`py-1 rounded border text-[11px] font-mono cursor-pointer disabled:opacity-45 ${
                        (selectedWidget?.lineHeight ?? 1.5) === lh
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-zinc-200 hover:bg-zinc-50"
                      }`}
                    >
                      {lh}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-zinc-900 mb-1">Espacement lettres</p>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: "normal", label: "Normal" },
                      { id: "wide", label: "Large" },
                      { id: "wider", label: "Étendu" },
                    ] as const
                  ).map((ls) => (
                    <button
                      key={ls.id}
                      type="button"
                      disabled={!selectedWidget}
                      onClick={() => {
                        onUpdateSelectedWidget({ letterSpacing: ls.id });
                        setOpenPopover(null);
                      }}
                      className={`py-1 rounded border text-[11px] cursor-pointer disabled:opacity-45 ${
                        (selectedWidget?.letterSpacing ?? "normal") === ls.id
                          ? "border-blue-600 bg-blue-50 text-blue-900"
                          : "border-zinc-200 hover:bg-zinc-50"
                      }`}
                    >
                      {ls.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tableau */}
          {openPopover === "table" && (
            <div className="w-56 space-y-1">
              <p className="font-semibold text-zinc-900 mb-1">Insérer un tableau</p>
              {(
                [
                  "table_simple",
                  "table_compare",
                  "table_fill",
                  "measurement_table",
                ] as WidgetType[]
              ).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    onQuickAddWidget(t);
                    setOpenPopover(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded hover:bg-blue-50 hover:text-blue-700 text-left flex items-center gap-2 cursor-pointer"
                >
                  <Table className="w-3.5 h-3.5 shrink-0" />
                  <span>{WIDGET_TYPE_LABELS[t]}</span>
                </button>
              ))}
            </div>
          )}

          {/* Image */}
          {openPopover === "image" && (
            <div className="w-60 space-y-1.5">
              <p className="font-semibold text-zinc-900">Insérer une image / photo</p>
              <button
                type="button"
                onClick={() => {
                  onQuickAddWidget("illustration");
                  setOpenPopover(null);
                }}
                className="w-full px-2.5 py-2 rounded border border-zinc-200 hover:bg-blue-50 text-left flex items-center gap-2 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-blue-700" />
                <span>Bloc Image de la bibliothèque</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full px-2.5 py-2 rounded bg-zinc-900 text-white hover:bg-zinc-800 text-left flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Importer depuis cet appareil...</span>
              </button>
            </div>
          )}

          {/* Formes / Icônes (Visual SVG Gallery + 5 groups + 240 library) */}
          {openPopover === "shapes" && (
            <div className="w-[540px] max-w-[calc(100vw-2.5rem)] max-h-[74vh] overflow-y-auto space-y-3">
              {/* Visual SVG Icon Gallery (Word-style Formes) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-[11px] font-semibold text-zinc-700">
                    Formes rapides (aperçu visuel)
                  </p>
                  {onOpenSpecialLibrary && (
                    <button
                      type="button"
                      data-testid="open-240-library-btn"
                      onClick={() => {
                        onOpenSpecialLibrary();
                        setOpenPopover(null);
                      }}
                      className="px-2.5 py-1 rounded bg-[#2b579a] hover:bg-[#1e3f73] text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                    >
                      Tout ouvrir (240) →
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {QUICK_SVG_GALLERY.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      data-testid={`quick-shape-${item.id}`}
                      onClick={() => {
                        if (onInsertSpecialGraphic) {
                          onInsertSpecialGraphic(item.id);
                        }
                        setOpenPopover(null);
                      }}
                      className="p-1.5 rounded border border-zinc-200 hover:border-[#2b579a] hover:bg-blue-50/70 flex flex-col items-center gap-1 cursor-pointer group"
                    >
                      <div className="w-full h-8 flex items-center justify-center overflow-hidden">
                        <SpecialGraphicPreview graphicId={item.id} />
                      </div>
                      <span className="text-[9.5px] text-zinc-700 truncate w-full text-center group-hover:text-[#185abd]">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {onOpenSpecialLibrary && (
                <div className="p-2 rounded-lg bg-[#f3f2f1] border border-zinc-200 space-y-1.5">
                  <p className="text-[11px] font-semibold text-zinc-700">
                    Parcourir les 13 catégories (240 éléments graphiques)
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {SPECIAL_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          onOpenSpecialLibrary(cat.id);
                          setOpenPopover(null);
                        }}
                        className="px-1.5 py-0.5 rounded bg-white hover:bg-blue-50 border border-zinc-200 text-[10px] font-medium text-zinc-800 cursor-pointer"
                      >
                        {cat.order}. {cat.shortLabel} ({cat.count})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-[11px] font-semibold text-zinc-700 mb-1.5">
                  Formes géométriques et flèches simples
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1">
                  {[...shapesBase, ...shapesFleches].map((s) => (
                    <button
                      key={s.kind}
                      type="button"
                      onClick={() => {
                        onInsertShape(s.kind);
                        setOpenPopover(null);
                      }}
                      className="px-2 py-1.5 rounded border border-zinc-200 hover:border-blue-500 hover:bg-blue-50 text-left text-[11px] truncate cursor-pointer"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-zinc-700 mb-1.5">
                  Formes d'encadrés & bulles
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {shapesEncadres.map((s) => (
                    <button
                      key={s.kind}
                      type="button"
                      onClick={() => {
                        onInsertShape(s.kind);
                        setOpenPopover(null);
                      }}
                      className="px-2 py-1.5 rounded border border-zinc-200 hover:border-blue-500 hover:bg-blue-50 text-left text-[11px] truncate cursor-pointer"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-zinc-700 mb-1.5">
                  Encadrés pédagogiques & schémas
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {[...PEDAGOGICAL_SHAPES, ...DIAGRAM_SHAPES.slice(0, 6)].map((p) => (
                    <button
                      key={p.type}
                      type="button"
                      onClick={() => {
                        onQuickAddWidget(p.type);
                        setOpenPopover(null);
                      }}
                      className="px-2 py-1.5 rounded border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 text-emerald-950 text-left text-[11px] truncate cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SmartArt / Graphique */}
          {openPopover === "smartart" && (
            <div className="w-60 space-y-1">
              <p className="font-semibold text-zinc-900 mb-1">SmartArt & Graphiques</p>
              {(
                [
                  "smartart_org",
                  "smartart_pyramid",
                  "mindmap",
                  "timeline",
                  "diagram",
                  "chart",
                  "pie_chart",
                ] as WidgetType[]
              ).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    onQuickAddWidget(t);
                    setOpenPopover(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded hover:bg-blue-50 hover:text-blue-700 text-left cursor-pointer"
                >
                  {WIDGET_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
          )}

          {/* Symboles */}
          {openPopover === "symbols" && (
            <div className="w-80 space-y-2.5">
              <p className="font-semibold text-zinc-900">
                Insérer un symbole {selectedWidget ? "(dans le bloc actif)" : "(nouveau bloc)"}
              </p>
              {SYMBOL_GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="text-[10.5px] font-semibold text-zinc-500 mb-1">{g.title}</p>
                  <div className="flex flex-wrap gap-1">
                    {g.symbols.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => {
                          onInsertSymbol(sym);
                          setOpenPopover(null);
                        }}
                        className="w-7 h-7 rounded border border-zinc-200 hover:border-blue-500 hover:bg-blue-50 font-serif text-sm flex items-center justify-center cursor-pointer"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Marges */}
          {openPopover === "margins" && (
            <div className="w-56 space-y-1">
              <p className="font-semibold text-zinc-900 mb-1">Marges de page</p>
              {(
                [
                  { id: "narrow", label: "Étroites", desc: "24 px sur chaque bord" },
                  { id: "normal", label: "Normales", desc: "44 px standard" },
                  { id: "wide", label: "Larges", desc: "64 px éditorial" },
                ] as { id: PageMarginPreset; label: string; desc: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onUpdateBook({ margins: m.id });
                    setOpenPopover(null);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded border text-left cursor-pointer ${
                    effectiveMargins === m.id
                      ? "border-blue-600 bg-blue-50 text-blue-900"
                      : "border-zinc-200 hover:bg-zinc-50"
                  }`}
                >
                  <span className="font-semibold block">{m.label}</span>
                  <span className="text-[10.5px] text-zinc-500">{m.desc}</span>
                </button>
              ))}
            </div>
          )}

          {/* Bordure */}
          {openPopover === "border" && (
            <div className="w-52 space-y-1">
              <p className="font-semibold text-zinc-900 mb-1">Bordure de page</p>
              {(
                [
                  { id: "none", label: "Aucune bordure" },
                  { id: "simple", label: "Trait fin simple" },
                  { id: "double", label: "Double encadrement" },
                  { id: "thick", label: "Cadre épais" },
                  { id: "dashed", label: "Pointillés" },
                ] as { id: PageBorderStyle; label: string }[]
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    onUpdatePage({ pageBorder: b.id });
                    setOpenPopover(null);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded border text-left cursor-pointer ${
                    effectiveBorder === b.id
                      ? "border-blue-600 bg-blue-50 text-blue-900"
                      : "border-zinc-200 hover:bg-zinc-50"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          )}

          {/* Filigrane */}
          {openPopover === "watermark" && (
            <div className="w-60 space-y-2">
              <p className="font-semibold text-zinc-900">Filigrane sur la page</p>
              <div className="grid grid-cols-2 gap-1">
                {["", "BROUILLON", "SPÉCIMEN", "CONFIDENTIEL", "CORRIGÉ"].map((wm) => (
                  <button
                    key={wm || "none"}
                    type="button"
                    onClick={() => {
                      setCustomWatermark(wm);
                      onUpdatePage({ watermark: wm });
                      setOpenPopover(null);
                    }}
                    className="px-2 py-1 rounded border border-zinc-200 hover:bg-blue-50 text-[11px] cursor-pointer"
                  >
                    {wm || "Aucun"}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5 pt-1 border-t border-zinc-200">
                <input
                  type="text"
                  value={customWatermark}
                  onChange={(e) => setCustomWatermark(e.target.value)}
                  placeholder="Texte personnalisé..."
                  className="flex-1 px-2 py-1 border border-zinc-300 rounded text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdatePage({ watermark: customWatermark });
                    setOpenPopover(null);
                  }}
                  className="px-2.5 py-1 rounded bg-zinc-900 text-white text-[11px] cursor-pointer"
                >
                  OK
                </button>
              </div>
            </div>
          )}

          {/* Couleur de page */}
          {openPopover === "pageColor" && (
            <div className="w-56 space-y-2">
              <p className="font-semibold text-zinc-900">Couleur de fond de page</p>
              <div className="grid grid-cols-2 gap-1.5">
                {PAGE_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.value}
                    type="button"
                    onClick={() => {
                      onUpdatePage({ pageColor: sw.value });
                      setOpenPopover(null);
                    }}
                    className={`px-2 py-1.5 rounded border text-[11px] flex items-center gap-1.5 cursor-pointer ${
                      effectivePageColor.toLowerCase() === sw.value
                        ? "border-blue-600 bg-blue-50"
                        : "border-zinc-200 hover:bg-zinc-50"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-xs border border-zinc-300 shrink-0"
                      style={{ backgroundColor: sw.value }}
                    />
                    <span className="truncate">{sw.label}</span>
                  </button>
                ))}
              </div>
              <label className="flex items-center justify-between pt-1.5 border-t border-zinc-200 text-[11px] cursor-pointer">
                <span>Couleur personnalisée :</span>
                <input
                  type="color"
                  value={effectivePageColor}
                  onChange={(e) => onUpdatePage({ pageColor: e.target.value })}
                />
              </label>
            </div>
          )}

          {/* Légende Figure / Tableau */}
          {openPopover === "caption" && (
            <div className="w-56 space-y-1">
              <p className="font-semibold text-zinc-900 mb-1">Insérer / appliquer une légende</p>
              <button
                type="button"
                onClick={() => {
                  onAddCaption("figure");
                  setOpenPopover(null);
                }}
                className="w-full px-2.5 py-1.5 rounded hover:bg-blue-50 text-left cursor-pointer"
              >
                Légende Figure (Fig. N)
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddCaption("table");
                  setOpenPopover(null);
                }}
                className="w-full px-2.5 py-1.5 rounded hover:bg-blue-50 text-left cursor-pointer"
              >
                Légende Tableau (Tab. N)
              </button>
            </div>
          )}

          {/* Exporter */}
          {openPopover === "export" && (
            <div className="w-44 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  onOpenPreview();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-800 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Aperçu & PDF ({effectiveSize})
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  onExportWord();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-800 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Exporter Word (.doc)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  onExportEpub();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-800 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Exporter ePub (.epub)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  onExportHtml();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-800 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Exporter HTML (.html)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  onExportJson();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-600 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Sauvegarde JSON
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RibbonGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between items-center shrink-0 min-h-[64px]">
      <div className="flex items-stretch gap-1 flex-1">{children}</div>
      <span className="text-[9.5px] text-zinc-500 leading-none mt-1 whitespace-nowrap">
        {label}
      </span>
    </div>
  );
}

function RibbonDivider() {
  return <div className="self-stretch w-px bg-[#d4d4d8] mx-1 my-1 shrink-0" />;
}

function TallRibbonButton({
  icon: Icon,
  label,
  active,
  disabled,
  hasDropdown,
  title,
  testId,
  onClick,
}: {
  icon: typeof Type;
  label: string;
  active?: boolean;
  disabled?: boolean;
  hasDropdown?: boolean;
  title?: string;
  testId?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      disabled={disabled}
      title={title || label}
      onClick={onClick}
      className={`h-[52px] min-w-[48px] px-2 py-1 rounded flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? "bg-[#e8f1fd] text-[#185abd] ring-1 ring-[#9ec5fe]"
          : "text-zinc-700 hover:bg-black/5 hover:text-zinc-950"
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="inline-flex items-center gap-0.5 leading-tight">
        <span>{label}</span>
        {hasDropdown && <ChevronDown className="w-2.5 h-2.5 opacity-60 shrink-0" aria-hidden="true" />}
      </span>
    </button>
  );
}

function CompactRibbonRowButton({
  icon: Icon,
  label,
  active,
  disabled,
  title,
  onClick,
}: {
  icon: typeof Type;
  label: string;
  active?: boolean;
  disabled?: boolean;
  title?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      title={title || label}
      onClick={onClick}
      className={`h-6 px-1.5 rounded inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? "bg-[#e8f1fd] text-[#185abd]"
          : "text-zinc-700 hover:bg-black/5 hover:text-zinc-950"
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function SmallToggle({
  active,
  disabled,
  title,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  title: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`w-6 h-6 inline-flex items-center justify-center rounded border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? "bg-[#e8f1fd] border-[#9ec5fe] text-[#185abd]"
          : "bg-white border-[#d4d4d8] text-zinc-700 hover:bg-zinc-50"
      }`}
    >
      {children}
    </button>
  );
}
