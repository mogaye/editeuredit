import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import {
  ELEMENT_CATALOG,
  ELEMENT_CATEGORIES,
  type ElementCategoryId,
} from "../data/elementCatalog";
import type { WidgetType } from "../types/textbook";

interface ElementLibraryPanelProps {
  onInsertWidget: (type: WidgetType) => void;
}

export function ElementLibraryPanel({ onInsertWidget }: ElementLibraryPanelProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<ElementCategoryId | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ELEMENT_CATALOG.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  const grouped = useMemo(() => {
    return ELEMENT_CATEGORIES.map((cat) => ({
      ...cat,
      items: filtered.filter((i) => i.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-xs font-semibold text-zinc-900">
          Bibliothèque d'éléments ({ELEMENT_CATALOG.length})
        </h3>
        <p className="text-[10.5px] text-zinc-500 mt-0.5">
          Cliquez ou glissez un élément sur la feuille A4.
        </p>
      </div>

      <div className="relative">
        <Search
          className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher (QCM, fraction, carte...)"
          aria-label="Rechercher un élément"
          className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-600"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`px-2 py-0.5 rounded text-[10.5px] font-medium cursor-pointer ${
            activeCategory === "all"
              ? "bg-zinc-900 text-white"
              : "bg-white border border-[#d4d4d8] text-zinc-600 hover:text-zinc-900"
          }`}
        >
          Tous
        </button>
        {ELEMENT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`px-2 py-0.5 rounded text-[10.5px] font-medium cursor-pointer ${
              activeCategory === cat.id
                ? "bg-zinc-900 text-white"
                : "bg-white border border-[#d4d4d8] text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {cat.label.split("&")[0].trim()}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <p className="text-xs text-zinc-500 py-4 text-center">
          Aucun élément trouvé.
        </p>
      ) : (
        <div className="space-y-3">
          {grouped.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-wide text-zinc-500">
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
                    <Plus className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-700 shrink-0" aria-hidden="true" />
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
