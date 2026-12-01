import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Copy, GripVertical, Plus, RefreshCw, Trash2 } from "lucide-react";
import type { PageSectionCategory, Textbook } from "../types/textbook";
import { PAGE_TEMPLATE_META } from "../utils/pageLogic";

interface PageRailProps {
  book: Textbook;
  activePageId: string;
  onSelectPage: (pageId: string) => void;
  onOpenAddPageModal: () => void;
  onMovePage: (index: number, dir: "up" | "down") => void;
  onReorderPage: (fromIndex: number, toIndex: number) => void;
  onSyncToc: () => void;
  onDuplicatePage: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
}

const SECTION_LABELS: Record<PageSectionCategory, string> = {
  liminaires: "Liminaires",
  chapitre: "Chapitre",
  lecon: "Leçon",
  fin: "Fin",
  libre: "Libre",
};

export function PageRail({
  book,
  activePageId,
  onSelectPage,
  onOpenAddPageModal,
  onMovePage,
  onReorderPage,
  onSyncToc,
  onDuplicatePage,
  onDeletePage,
}: PageRailProps) {
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = itemRefs.current[activePageId];
    if (el) {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [activePageId, book.pages.length]);

  return (
    <aside
      aria-label="Structure et sommaire du manuel"
      className="w-full lg:w-[240px] lg:h-full min-h-0 shrink-0 bg-[#f3f2f1] border-b lg:border-b-0 lg:border-r border-[#d4d4d8] flex flex-col"
    >
      <div className="px-3.5 py-2.5 border-b border-[#e4e4e7] shrink-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-zinc-900 truncate">
            Structure du manuel
          </h2>
          <span className="font-mono text-[11px] text-zinc-500 tabular-nums shrink-0">
            {book.pages.length} p.
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 truncate mt-0.5">
          {[book.title, book.gradeLevel].filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="flex-1 max-h-48 lg:max-h-none min-h-0 overflow-y-auto py-1.5 px-2 space-y-0.5">
        {book.pages.map((page, index) => {
          const isSelected = page.id === activePageId;
          const section =
            page.section ?? PAGE_TEMPLATE_META[page.templateId]?.section ?? "libre";
          const isDropTarget = overIdx === index && dragIdx !== null && dragIdx !== index;

          return (
            <div
              key={page.id}
              ref={(el) => {
                itemRefs.current[page.id] = el;
              }}
              draggable
              onDragStart={(e) => {
                setDragIdx(index);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(index));
              }}
              onDragOver={(e) => {
                e.preventDefault();
                if (overIdx !== index) setOverIdx(index);
              }}
              onDragLeave={() => {
                if (overIdx === index) setOverIdx(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIdx !== null && dragIdx !== index) {
                  onReorderPage(dragIdx, index);
                }
                setDragIdx(null);
                setOverIdx(null);
              }}
              onDragEnd={() => {
                setDragIdx(null);
                setOverIdx(null);
              }}
              data-testid={`page-rail-item-${index}`}
              className={`group rounded-md px-1.5 py-1.5 flex items-center justify-between gap-1 transition-colors ${
                isDropTarget
                  ? "ring-2 ring-blue-600 bg-blue-50"
                  : isSelected
                  ? "bg-white text-zinc-950 font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/8"
                  : "text-zinc-700 hover:bg-black/5"
              }`}
            >
              <span
                title="Glisser pour réorganiser"
                className="text-zinc-300 group-hover:text-zinc-500 cursor-grab shrink-0"
              >
                <GripVertical className="w-3 h-3" aria-hidden="true" />
              </span>

              <button
                type="button"
                onClick={() => onSelectPage(page.id)}
                className="flex-1 min-w-0 text-left flex flex-col cursor-pointer"
              >
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-[10.5px] text-zinc-400 tabular-nums shrink-0">
                    {index + 1}.
                  </span>
                  <span className="text-xs truncate">{page.title}</span>
                </div>
                <span className="text-[9.5px] font-normal text-zinc-400 pl-3.5 truncate">
                  {SECTION_LABELS[section]}
                </span>
              </button>

              <div
                className={`flex items-center gap-0.5 shrink-0 ${
                  isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onMovePage(index, "up")}
                  aria-label={`Monter la page ${index + 1}`}
                  className="p-0.5 text-zinc-400 hover:text-zinc-800 disabled:opacity-25 cursor-pointer"
                >
                  <ArrowUp className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={index === book.pages.length - 1}
                  onClick={() => onMovePage(index, "down")}
                  aria-label={`Descendre la page ${index + 1}`}
                  className="p-0.5 text-zinc-400 hover:text-zinc-800 disabled:opacity-25 cursor-pointer"
                >
                  <ArrowDown className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicatePage(page.id)}
                  aria-label={`Dupliquer la page ${index + 1}`}
                  className="p-0.5 text-zinc-400 hover:text-zinc-800 cursor-pointer"
                >
                  <Copy className="w-3 h-3" aria-hidden="true" />
                </button>
                {book.pages.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeletePage(page.id)}
                    aria-label={`Supprimer la page ${index + 1}`}
                    className="p-0.5 text-zinc-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-2.5 border-t border-[#e4e4e7] space-y-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenAddPageModal}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded-md shadow-[0_1px_1px_rgba(0,0,0,0.04)] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
          <span>Ajouter une page</span>
        </button>
        <button
          type="button"
          onClick={onSyncToc}
          title="Met à jour automatiquement le sommaire selon l'ordre des pages"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1 text-[11px] font-medium text-zinc-600 hover:text-zinc-900 hover:bg-black/5 rounded transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
          <span>Synchroniser le sommaire</span>
        </button>
      </div>
    </aside>
  );
}
