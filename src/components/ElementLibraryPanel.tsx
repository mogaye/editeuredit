import { useEffect, useMemo, useState } from "react";
import { Bookmark, Layers, Plus, Search, Shapes, Trash2 } from "lucide-react";
import {
  ELEMENT_CATALOG,
  ELEMENT_CATEGORIES,
  type ElementCategoryId,
} from "../data/elementCatalog";
import {
  SPECIAL_CATEGORIES,
  SPECIAL_ELEMENTS,
  type SpecialElementCategoryId,
} from "../data/specialElementsCatalog";
import type { PageWidget, WidgetType } from "../types/textbook";
import { SpecialGraphicPreview } from "./SpecialGraphicRenderer";

export interface LibraryNavigationRequest {
  mode: "specials" | "blocks";
  category: SpecialElementCategoryId | "all";
  seq: number;
}

interface ElementLibraryPanelProps {
  onInsertWidget: (type: WidgetType) => void;
  onInsertSpecialGraphic?: (graphicId: string) => void;
  personalLibrary?: PageWidget[];
  onInsertSavedWidget?: (widget: PageWidget) => void;
  onDeleteSavedWidget?: (widgetId: string) => void;
  navigationRequest?: LibraryNavigationRequest | null;
}

export function ElementLibraryPanel({
  onInsertWidget,
  onInsertSpecialGraphic,
  personalLibrary = [],
  onInsertSavedWidget,
  onDeleteSavedWidget,
  navigationRequest,
}: ElementLibraryPanelProps) {
  const [libraryMode, setLibraryMode] = useState<"specials" | "blocks">("specials");
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<ElementCategoryId | "all">("all");
  const [activeSpecialCategory, setActiveSpecialCategory] = useState<
    SpecialElementCategoryId | "all"
  >("all");

  useEffect(() => {
    if (!navigationRequest) return;
    setLibraryMode(navigationRequest.mode);
    if (navigationRequest.mode === "specials") {
      setActiveSpecialCategory(navigationRequest.category);
    }
    setQuery("");
  }, [navigationRequest]);

  const trimmedQuery = query.trim().toLowerCase();

  const filteredBlocks = useMemo(() => {
    return ELEMENT_CATALOG.filter((item) => {
      if (!trimmedQuery && activeCategory !== "all" && item.category !== activeCategory) {
        return false;
      }
      if (!trimmedQuery) return true;
      return (
        item.label.toLowerCase().includes(trimmedQuery) ||
        item.shortDesc.toLowerCase().includes(trimmedQuery)
      );
    });
  }, [trimmedQuery, activeCategory]);

  const groupedBlocks = useMemo(() => {
    return ELEMENT_CATEGORIES.map((cat) => ({
      ...cat,
      items: filteredBlocks.filter((i) => i.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredBlocks]);

  const filteredSpecials = useMemo(() => {
    return SPECIAL_ELEMENTS.filter((item) => {
      if (
        !trimmedQuery &&
        activeSpecialCategory !== "all" &&
        item.category !== activeSpecialCategory
      ) {
        return false;
      }
      if (!trimmedQuery) return true;
      const catMeta = SPECIAL_CATEGORIES.find((c) => c.id === item.category);
      return (
        item.label.toLowerCase().includes(trimmedQuery) ||
        String(item.num) === trimmedQuery ||
        (catMeta?.label.toLowerCase().includes(trimmedQuery) ?? false)
      );
    });
  }, [trimmedQuery, activeSpecialCategory]);

  const groupedSpecials = useMemo(() => {
    return SPECIAL_CATEGORIES.map((cat) => ({
      ...cat,
      items: filteredSpecials.filter((i) => i.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredSpecials]);

  const showSpecials = trimmedQuery ? groupedSpecials.length > 0 : libraryMode === "specials";
  const showBlocks = trimmedQuery ? groupedBlocks.length > 0 : libraryMode === "blocks";

  return (
    <div className="space-y-3">
      {personalLibrary.length > 0 && onInsertSavedWidget && (
        <div className="p-2.5 bg-white border border-[#d4d4d8] rounded-md space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-900 inline-flex items-center gap-1">
              <Bookmark className="w-3 h-3 text-blue-700" aria-hidden="true" />
              Ma bibliothèque ({personalLibrary.length})
            </span>
          </div>
          <div className="space-y-1">
            {personalLibrary.map((saved) => (
              <div
                key={saved.id}
                className="flex items-center justify-between gap-1 px-2 py-1 bg-zinc-50 hover:bg-blue-50 border border-zinc-200 rounded"
              >
                <button
                  type="button"
                  onClick={() => onInsertSavedWidget(saved)}
                  className="flex-1 min-w-0 text-left text-[11px] font-medium text-zinc-800 truncate cursor-pointer"
                >
                  + {saved.title || saved.badge || saved.type}
                </button>
                {onDeleteSavedWidget && (
                  <button
                    type="button"
                    onClick={() => onDeleteSavedWidget(saved.id)}
                    aria-label="Retirer de ma bibliothèque"
                    className="p-0.5 text-zinc-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mode Switcher: 240 Graphic Elements vs 59 Course Blocks */}
      <div className="grid grid-cols-2 gap-1 bg-[#dcdce0] p-0.5 rounded-md">
        <button
          type="button"
          data-testid="library-mode-specials"
          onClick={() => setLibraryMode("specials")}
          className={`inline-flex items-center justify-center gap-1 py-1.5 px-1.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
            libraryMode === "specials"
              ? "bg-white text-blue-800 shadow-xs"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          <Shapes className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Formes ({SPECIAL_ELEMENTS.length})</span>
        </button>
        <button
          type="button"
          data-testid="library-mode-blocks"
          onClick={() => setLibraryMode("blocks")}
          className={`inline-flex items-center justify-center gap-1 py-1.5 px-1.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
            libraryMode === "blocks"
              ? "bg-white text-zinc-950 shadow-xs"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Blocs ({ELEMENT_CATALOG.length})</span>
        </button>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-zinc-900">
          {libraryMode === "specials"
            ? `Formes & éléments graphiques (${SPECIAL_ELEMENTS.length})`
            : `Blocs pédagogiques (${ELEMENT_CATALOG.length})`}
        </h3>
        <p className="text-[10.5px] text-zinc-500 mt-0.5">
          Cliquez ou glissez un élément sur la feuille.
        </p>
      </div>

      <div className="relative">
        <Search
          className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          data-testid="library-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            libraryMode === "specials"
              ? "Rechercher (étoile, venn, polaroid, sceau...)"
              : "Rechercher (QCM, fraction, carte...)"
          }
          aria-label="Rechercher un élément"
          className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-600"
        />
      </div>

      {/* Clean Category Filter Select (frees vertical space for visual gallery) */}
      {!trimmedQuery && libraryMode === "specials" && (
        <div>
          <select
            aria-label="Filtrer par catégorie graphique"
            data-testid="special-category-select"
            value={activeSpecialCategory}
            onChange={(e) =>
              setActiveSpecialCategory(e.target.value as SpecialElementCategoryId | "all")
            }
            className="w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-[#d4d4d8] rounded-md text-zinc-800 focus:outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="all">Toutes les catégories ({SPECIAL_ELEMENTS.length})</option>
            {SPECIAL_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.order}. {cat.label} ({cat.count})
              </option>
            ))}
          </select>
        </div>
      )}

      {!trimmedQuery && libraryMode === "blocks" && (
        <div>
          <select
            aria-label="Filtrer par catégorie de bloc"
            data-testid="block-category-select"
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value as ElementCategoryId | "all")}
            className="w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-[#d4d4d8] rounded-md text-zinc-800 focus:outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="all">Tous les blocs ({ELEMENT_CATALOG.length})</option>
            {ELEMENT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {!showSpecials && !showBlocks && (
        <p className="text-xs text-zinc-500 py-4 text-center">Aucun élément trouvé.</p>
      )}

      {/* 240 Special Shapes & Graphic Elements */}
      {showSpecials && (
        <div className="space-y-3">
          {groupedSpecials.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-zinc-700">
                  {group.order}. {group.label}
                </p>
                <span className="text-[10.5px] font-mono text-zinc-400 tabular-nums">
                  {group.items.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    draggable
                    data-testid={`special-element-${item.num}`}
                    title={`${item.num}. ${item.label}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("application/x-special-graphic-id", item.id);
                      e.dataTransfer.effectAllowed = "copy";
                    }}
                    onClick={() => onInsertSpecialGraphic?.(item.id)}
                    className="text-left p-1.5 bg-white hover:bg-blue-50/70 border border-[#d4d4d8] hover:border-blue-500 rounded-md flex flex-col gap-1 transition-colors cursor-pointer group"
                  >
                    <div className="w-full h-11 rounded bg-zinc-50 border border-zinc-200/70 flex items-center justify-center p-1 overflow-hidden">
                      <SpecialGraphicPreview graphicId={item.id} />
                    </div>
                    <div className="flex items-center justify-between gap-1 min-w-0">
                      <span className="text-[10.5px] font-medium text-zinc-800 truncate group-hover:text-blue-800">
                        {item.num}. {item.label}
                      </span>
                      <Plus
                        className="w-3 h-3 text-zinc-400 group-hover:text-blue-700 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 59 Pedagogical Course Blocks */}
      {showBlocks && (
        <div className="space-y-3">
          {trimmedQuery && showSpecials && (
            <div className="pt-2 border-t border-[#d4d4d8]">
              <p className="text-[11px] font-semibold text-zinc-700">
                Blocs de cours correspondants
              </p>
            </div>
          )}
          {groupedBlocks.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <p className="text-[11px] font-semibold text-zinc-700">
                {group.label}
              </p>
              <div className="grid grid-cols-1 gap-1">
                {group.items.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    draggable
                    data-testid={`element-catalog-${item.type}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("application/x-widget-type", item.type);
                      e.dataTransfer.effectAllowed = "copy";
                    }}
                    onClick={() => onInsertWidget(item.type)}
                    className="w-full text-left px-2.5 py-1.5 bg-white hover:bg-blue-50/70 border border-[#d4d4d8] hover:border-blue-400 rounded-md flex items-center justify-between gap-2 transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-900 truncate group-hover:text-blue-800">
                        {item.label}
                      </p>
                      <p className="text-[10.5px] text-zinc-500 truncate">
                        {item.shortDesc}
                      </p>
                    </div>
                    <Plus
                      className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-700 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
