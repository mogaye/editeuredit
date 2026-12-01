import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Bookmark,
  ChevronDown,
  Columns2,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Grid3x3,
  Heading1,
  Image as ImageIcon,
  LayoutGrid,
  PanelLeft,
  PenLine,
  SlidersHorizontal,
  Square,
  Type,
  Wand2,
} from "lucide-react";
import type { WidgetType } from "../types/textbook";
import { WIDGET_TYPE_LABELS } from "../utils/pageLogic";

export type InspectorTab = "elements" | "format" | "document" | "ai";

interface EditorToolbarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  spreadMode: "single" | "spread";
  onChangeSpreadMode: (mode: "single" | "spread") => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  showAnswers: boolean;
  onToggleShowAnswers: () => void;
  inspectorTab: InspectorTab;
  onChangeInspectorTab: (tab: InspectorTab) => void;
  onQuickAddWidget: (type: WidgetType) => void;
  onOpenAddPageModal: () => void;
  onOpenPreview: () => void;
  onExportWord: () => void;
  onExportEpub: () => void;
  onExportJson: () => void;
}

const PRIMARY_INSERT_TOOLS: {
  type: WidgetType;
  label: string;
  icon: typeof Type;
}[] = [
  { type: "paragraph", label: "Texte", icon: Type },
  { type: "section_title", label: "Titre", icon: Heading1 },
  { type: "remember", label: "À retenir", icon: Bookmark },
  { type: "definition", label: "Définition", icon: BookOpen },
  { type: "exercise", label: "Exercice", icon: PenLine },
  { type: "illustration", label: "Image", icon: ImageIcon },
];

export function EditorToolbar({
  sidebarOpen,
  onToggleSidebar,
  spreadMode,
  onChangeSpreadMode,
  zoom,
  onChangeZoom,
  snapEnabled,
  onToggleSnap,
  showAnswers,
  onToggleShowAnswers,
  inspectorTab,
  onChangeInspectorTab,
  onQuickAddWidget,
  onOpenAddPageModal,
  onOpenPreview,
  onExportWord,
  onExportEpub,
  onExportJson,
}: EditorToolbarProps) {
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!exportOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, [exportOpen]);

  return (
    <div
      role="toolbar"
      aria-label="Barre d'outils d'édition"
      className="no-print bg-[#ececee] border-b border-[#d4d4d8] px-3 py-1 flex items-center justify-between gap-2 overflow-x-auto shrink-0 select-none"
    >
      {/* Left Cluster */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-pressed={sidebarOpen}
          title="Afficher ou masquer la structure"
          className={`flex flex-col items-center justify-center px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            sidebarOpen
              ? "bg-white/80 text-zinc-900 shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
              : "text-zinc-600 hover:bg-black/5"
          }`}
        >
          <PanelLeft className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-medium mt-0.5">Pages</span>
        </button>

        <div className="h-7 w-px bg-[#d4d4d8] mx-0.5 hidden sm:block" />

        <div className="flex items-center bg-[#dcdce0] p-0.5 rounded-md shrink-0">
          <button
            type="button"
            onClick={() => onChangeSpreadMode("single")}
            title="Afficher 1 page"
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded whitespace-nowrap cursor-pointer ${
              spreadMode === "single"
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <Square className="w-3 h-3" aria-hidden="true" />
            <span className="hidden xl:inline">1 p.</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSpreadMode("spread")}
            title="Afficher 2 pages en vis-à-vis"
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded whitespace-nowrap cursor-pointer ${
              spreadMode === "spread"
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <Columns2 className="w-3 h-3" aria-hidden="true" />
            <span className="hidden xl:inline">2 p.</span>
          </button>
        </div>

        <select
          aria-label="Zoom d'affichage"
          value={zoom}
          onChange={(e) => onChangeZoom(Number(e.target.value))}
          className="px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#d4d4d8] rounded-md text-zinc-800 cursor-pointer shrink-0"
        >
          <option value={56}>56%</option>
          <option value={65}>65%</option>
          <option value={80}>80%</option>
          <option value={100}>100%</option>
        </select>

        <button
          type="button"
          onClick={onOpenAddPageModal}
          title="Ajouter une page ou une rubrique"
          className="hidden md:flex flex-col items-center justify-center px-2 py-1 rounded-md text-zinc-700 hover:bg-black/5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-medium mt-0.5">+ Page</span>
        </button>
      </div>

      {/* Center Cluster: Quick Insert + All Elements Drawer shortcut */}
      <div className="flex items-center gap-0.5 shrink-0">
        {PRIMARY_INSERT_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.type}
              type="button"
              draggable
              title={`Cliquer ou glisser : ${WIDGET_TYPE_LABELS[tool.type]}`}
              onDragStart={(e) => {
                e.dataTransfer.setData("application/x-widget-type", tool.type);
                e.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => onQuickAddWidget(tool.type)}
              className="flex flex-col items-center justify-center px-2 py-1 rounded-md text-zinc-700 hover:bg-white/75 hover:text-zinc-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="text-[10px] font-medium mt-0.5">{tool.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onChangeInspectorTab("elements")}
          title="Voir tous les 48 éléments (Quiz, Fractions, Cartes, Langues...)"
          className={`flex flex-col items-center justify-center px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            inspectorTab === "elements"
              ? "bg-white text-blue-700 shadow-xs"
              : "text-zinc-700 hover:bg-white/75 hover:text-zinc-950"
          }`}
        >
          <LayoutGrid className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-medium mt-0.5">48 blocs</span>
        </button>
      </div>

      {/* Right Cluster: Corrigés toggle + Snap + Inspector Tabs + Exporter */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleShowAnswers}
          aria-pressed={showAnswers}
          data-testid="toggle-answers-btn"
          title={
            showAnswers
              ? "Version enseignant (corrigés visibles) — cliquer pour masquer"
              : "Version élève (corrigés masqués) — cliquer pour afficher"
          }
          className={`flex flex-col items-center justify-center px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            showAnswers
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-white text-zinc-600 border border-[#d4d4d8]"
          }`}
        >
          {showAnswers ? (
            <Eye className="w-4 h-4" aria-hidden="true" />
          ) : (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          )}
          <span className="text-[10px] font-medium mt-0.5">
            {showAnswers ? "Corrigés" : "Élève"}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSnap}
          aria-pressed={snapEnabled}
          title="Alignement magnétique (8 px)"
          className={`flex flex-col items-center justify-center px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            snapEnabled
              ? "bg-white/85 text-blue-700 shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
              : "text-zinc-600 hover:bg-black/5"
          }`}
        >
          <Grid3x3 className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-medium mt-0.5">Grille</span>
        </button>

        <div className="hidden xl:flex items-center gap-0.5 bg-[#dcdce0] p-0.5 rounded-md shrink-0">
          {(
            [
              { id: "elements", label: "Éléments", icon: LayoutGrid },
              { id: "format", label: "Format", icon: SlidersHorizontal },
              { id: "document", label: "Manuel", icon: FileText },
              { id: "ai", label: "IA", icon: Wand2 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeInspectorTab(t.id)}
                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
                  inspectorTab === t.id
                    ? "bg-white text-zinc-950 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <Icon className="w-3 h-3" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div ref={exportRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setExportOpen((v) => !v)}
            data-testid="toolbar-export-btn"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-800 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded-md shadow-[0_1px_1px_rgba(0,0,0,0.04)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
            <span>Exporter</span>
            <ChevronDown className="w-3 h-3 text-zinc-500" aria-hidden="true" />
          </button>

          {exportOpen && (
            <div className="absolute right-0 top-full mt-1.5 z-50 w-44 bg-white border border-[#d4d4d8] rounded-lg shadow-lg p-1.5 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onOpenPreview();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-800 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Aperçu & PDF (A4)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onExportWord();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-800 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Exporter Word (.doc)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onExportEpub();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-800 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Exporter ePub (.epub)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  onExportJson();
                }}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-600 hover:bg-zinc-100 rounded text-left cursor-pointer"
              >
                Sauvegarde JSON
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
