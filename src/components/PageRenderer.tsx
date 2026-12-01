import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import type {
  PageWidget,
  Textbook,
  TextbookPage,
  WidgetFrame,
  WidgetType,
} from "../types/textbook";
import {
  MIN_WIDGET_HEIGHT,
  MIN_WIDGET_WIDTH,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  WIDGET_TYPE_LABELS,
  clampFrame,
  ensureWidgetFrames,
  snapToGrid,
} from "../utils/pageLogic";
import { WidgetInlineEditor } from "./WidgetInlineEditor";
import { WidgetRenderer, getThemeColors } from "./WidgetRenderer";

interface PageRendererProps {
  book: Textbook;
  page: TextbookPage;
  pageIndex: number;
  scale?: number;
  snapEnabled?: boolean;
  interactive?: boolean;
  selectedWidgetId?: string | null;
  isActiveSheet?: boolean;
  chapterLabel?: string;
  exerciseNumberByWidgetId?: Record<string, number>;
  figureNumberByWidgetId?: Record<string, number>;
  onActivatePage?: () => void;
  onSelectWidget?: (widgetId: string | null) => void;
  onUpdateWidget?: (widgetId: string, patch: Partial<PageWidget>) => void;
  onUpdateWidgetFrame?: (widgetId: string, frame: WidgetFrame) => void;
  onBringLayer?: (widgetId: string, dir: "front" | "back") => void;
  onDuplicateWidget?: (widgetId: string) => void;
  onDeleteWidget?: (widgetId: string) => void;
  onDropNewWidget?: (type: WidgetType, x: number, y: number) => void;
}

type ResizeDir = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const QUICK_INSERT_TYPES: WidgetType[] = [
  "paragraph",
  "remember",
  "definition",
  "exercise",
  "quiz_qcm",
  "fraction_visual",
  "table_simple",
  "illustration",
  "section_title",
  "timeline",
];

export function PageRenderer({
  book,
  page,
  pageIndex,
  scale = 1,
  snapEnabled = true,
  interactive = false,
  selectedWidgetId = null,
  isActiveSheet = true,
  chapterLabel,
  exerciseNumberByWidgetId,
  figureNumberByWidgetId,
  onActivatePage,
  onSelectWidget,
  onUpdateWidget,
  onUpdateWidgetFrame,
  onBringLayer,
  onDuplicateWidget,
  onDeleteWidget,
  onDropNewWidget,
}: PageRendererProps) {
  const theme = getThemeColors(book.collectionTheme);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const widgets = ensureWidgetFrames(page.widgets);
  const isCover = page.templateId === "cover";
  const isBackCover = page.templateId === "back_cover";
  const showAnswers = book.showAnswers !== false;
  const kidFriendlyFont = book.kidFriendlyFont ?? true;

  const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);
  const [dragGuides, setDragGuides] = useState<{ vCenter: boolean; hCenter: boolean }>({
    vCenter: false,
    hCenter: false,
  });
  const [quickAddMenu, setQuickAddMenu] = useState<{ x: number; y: number } | null>(null);
  const [dropActive, setDropActive] = useState(false);

  const interactionRef = useRef<{
    mode: "drag" | "resize";
    widgetId: string;
    dir?: ResizeDir;
    startClientX: number;
    startClientY: number;
    startFrame: WidgetFrame;
  } | null>(null);

  useEffect(() => {
    setQuickAddMenu(null);
    setEditingWidgetId(null);
  }, [page.id]);

  useEffect(() => {
    if (selectedWidgetId !== editingWidgetId) {
      setEditingWidgetId(null);
    }
  }, [selectedWidgetId, editingWidgetId]);

  useEffect(() => {
    if (!interactive) return;

    const handlePointerMove = (e: PointerEvent) => {
      const active = interactionRef.current;
      if (!active || !onUpdateWidgetFrame) return;

      const dx = (e.clientX - active.startClientX) / scale;
      const dy = (e.clientY - active.startClientY) / scale;
      const sf = active.startFrame;

      if (active.mode === "drag") {
        let nextX = sf.x + dx;
        let nextY = sf.y + dy;
        if (snapEnabled) {
          nextX = snapToGrid(nextX);
          nextY = snapToGrid(nextY);
        }

        const centerX = nextX + sf.width / 2;
        const centerY = nextY + sf.height / 2;
        const vCenter = Math.abs(centerX - PAGE_WIDTH / 2) <= 10;
        const hCenter = Math.abs(centerY - PAGE_HEIGHT / 2) <= 10;
        if (vCenter) nextX = Math.round(PAGE_WIDTH / 2 - sf.width / 2);
        if (hCenter) nextY = Math.round(PAGE_HEIGHT / 2 - sf.height / 2);
        setDragGuides({ vCenter, hCenter });

        onUpdateWidgetFrame(
          active.widgetId,
          clampFrame({ ...sf, x: nextX, y: nextY })
        );
      } else if (active.mode === "resize" && active.dir) {
        let { x, y, width, height } = sf;
        const dir = active.dir;

        if (dir.includes("e")) {
          width = sf.width + dx;
        }
        if (dir.includes("s")) {
          height = sf.height + dy;
        }
        if (dir.includes("w")) {
          const maxLeftDelta = sf.width - MIN_WIDGET_WIDTH;
          const clampedDx = Math.min(dx, maxLeftDelta);
          x = sf.x + clampedDx;
          width = sf.width - clampedDx;
        }
        if (dir.includes("n")) {
          const maxTopDelta = sf.height - MIN_WIDGET_HEIGHT;
          const clampedDy = Math.min(dy, maxTopDelta);
          y = sf.y + clampedDy;
          height = sf.height - clampedDy;
        }

        if (snapEnabled) {
          x = snapToGrid(x);
          y = snapToGrid(y);
          width = snapToGrid(width);
          height = snapToGrid(height);
        }

        onUpdateWidgetFrame(
          active.widgetId,
          clampFrame({ x, y, width, height, zIndex: sf.zIndex })
        );
      }
    };

    const handlePointerUp = () => {
      if (interactionRef.current) {
        interactionRef.current = null;
        setDragGuides({ vCenter: false, hCenter: false });
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [interactive, onUpdateWidgetFrame, scale, snapEnabled]);

  const coverCfg = page.coverConfig ?? {
    layout: "sidebar",
    badgeTop: `${book.subject} · ${book.gradeLevel}`,
    keywords: [],
    quote: "",
    quoteAuthor: book.author,
    bottomLabel: book.publisher,
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !onDropNewWidget || !sheetRef.current) return;
    if (e.target !== sheetRef.current && !(e.target as HTMLElement).dataset.canvasBg) {
      return;
    }
    const rect = sheetRef.current.getBoundingClientRect();
    const x = Math.max(16, Math.min(PAGE_WIDTH - 260, Math.round((e.clientX - rect.left) / scale)));
    const y = Math.max(40, Math.min(PAGE_HEIGHT - 160, Math.round((e.clientY - rect.top) / scale)));
    setQuickAddMenu({ x, y });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (!interactive || !onDropNewWidget || !sheetRef.current) return;
    e.preventDefault();
    setDropActive(false);
    const widgetType = e.dataTransfer.getData("application/x-widget-type") as WidgetType;
    if (!widgetType) return;
    const rect = sheetRef.current.getBoundingClientRect();
    const x = snapToGrid((e.clientX - rect.left) / scale - 100);
    const y = snapToGrid((e.clientY - rect.top) / scale - 40);
    onDropNewWidget(widgetType, x, y);
  };

  const headerLeft = page.runningHeaderLeft || (!isCover && !isBackCover && page.templateId !== "title_page" ? chapterLabel || book.title : "");
  const headerRight = page.runningHeaderRight || (!isCover && !isBackCover && page.templateId !== "title_page" ? page.title : "");
  const footerLeft = page.footerLeft || (!isCover && !isBackCover ? book.title : "");
  const footerRight = page.footerRight || (!isCover && !isBackCover ? [book.subject, book.gradeLevel].filter(Boolean).join(" · ") : "");

  return (
    <div
      className="textbook-sheet-wrapper relative mx-auto"
      style={{
        width: `${Math.round(PAGE_WIDTH * scale)}px`,
        height: `${Math.round(PAGE_HEIGHT * scale)}px`,
      }}
    >
      <div
        ref={sheetRef}
        data-testid={`rendered-page-${page.id}`}
        data-canvas-bg="true"
        onClick={(e) => {
          if (interactive) {
            e.stopPropagation();
            onActivatePage?.();
            onSelectWidget?.(null);
            setEditingWidgetId(null);
            setQuickAddMenu(null);
          }
        }}
        onDoubleClick={(e) => {
          if (interactive) {
            onActivatePage?.();
          }
          handleCanvasDoubleClick(e);
        }}
        onDragOver={(e) => {
          if (!interactive) return;
          e.preventDefault();
          setDropActive(true);
        }}
        onDragLeave={() => setDropActive(false)}
        onDrop={(e) => {
          onActivatePage?.();
          handleDrop(e);
        }}
        style={{
          width: `${PAGE_WIDTH}px`,
          height: `${PAGE_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
        className={`textbook-sheet relative bg-white border shadow-[0_2px_12px_rgba(0,0,0,0.09)] overflow-hidden ${
          editingWidgetId ? "" : "select-none"
        } ${
          dropActive
            ? "border-blue-600 ring-2 ring-blue-300"
            : interactive && isActiveSheet
            ? "border-[#b4b4ba]"
            : "border-[#d4d4d8]"
        }`}
      >
        {/* Background Layer */}
        {isCover ? (
          coverCfg.layout === "sidebar" ? (
            <div data-canvas-bg="true" className="absolute inset-0 flex pointer-events-none">
              <div
                className="w-[56%] h-full"
                style={{ backgroundColor: theme.primaryHex }}
              />
              <div className="w-[44%] h-full relative bg-slate-900 overflow-hidden">
                {coverCfg.imageUrl ? (
                  <img
                    src={coverCfg.imageUrl}
                    alt={`Couverture ${book.title}`}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover scale-110"
                  />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(155deg, ${theme.secondaryHex} 0%, ${theme.primaryHex} 100%)`,
                    }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-slate-950/35" />
                <div className="relative z-10 p-6 text-right text-white/85 font-mono text-xs tabular-nums">
                  {book.academicYear}
                </div>
                <div className="absolute bottom-6 left-6 right-6 z-10 text-white">
                  <p className="text-xs font-medium opacity-90">{book.author}</p>
                  <p className="text-[11px] opacity-75 mt-0.5">{book.publisher}</p>
                  {book.schoolName && (
                    <p className="text-[10.5px] opacity-70 mt-0.5">{book.schoolName}</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div
              data-canvas-bg="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundColor:
                  coverCfg.layout === "plain" ? "#FFFFFF" : theme.primaryHex,
              }}
            >
              {coverCfg.imageUrl && coverCfg.layout !== "plain" && (
                <img
                  src={coverCfg.imageUrl}
                  alt={`Couverture ${book.title}`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-20"
                />
              )}
              <div
                className={`absolute bottom-6 left-10 right-10 pt-3 border-t flex items-center justify-between text-xs ${
                  coverCfg.layout === "plain"
                    ? "border-slate-200 text-slate-600"
                    : "border-white/20 text-white/80"
                }`}
              >
                <span>{book.author}</span>
                <span>{book.publisher}</span>
              </div>
            </div>
          )
        ) : (
          <>
            {(headerLeft || headerRight) && (
              <header
                data-canvas-bg="true"
                className="absolute top-6 left-11 right-11 pb-2 border-b border-slate-200 flex items-center justify-between text-[11px] pointer-events-none"
              >
                <span className="font-semibold truncate max-w-[55%]" style={{ color: theme.primaryHex }}>
                  {headerLeft}
                </span>
                <span className="text-slate-500 truncate max-w-[40%]">{headerRight}</span>
              </header>
            )}

            {(book.showPageNumbers || footerLeft || footerRight) && (
              <footer
                data-canvas-bg="true"
                className={`absolute bottom-6 left-11 right-11 pt-2 flex items-center justify-between text-[11px] text-slate-500 pointer-events-none ${
                  footerLeft || footerRight ? "border-t border-slate-200" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  {book.showPageNumbers && (
                    <span className="font-mono font-semibold text-zinc-600 tabular-nums">
                      {pageIndex + 1}
                    </span>
                  )}
                  {footerLeft && <span className="truncate max-w-[260px]">{footerLeft}</span>}
                </div>
                {footerRight && <span className="truncate max-w-[220px]">{footerRight}</span>}
              </footer>
            )}
          </>
        )}

        {/* Interactive Alignment Guides */}
        {interactive && dragGuides.vCenter && (
          <div className="no-print absolute top-0 bottom-0 left-1/2 w-px bg-blue-500/70 pointer-events-none z-40" />
        )}
        {interactive && dragGuides.hCenter && (
          <div className="no-print absolute left-0 right-0 top-1/2 h-px bg-blue-500/70 pointer-events-none z-40" />
        )}

        {/* Empty Canvas Hint */}
        {interactive && isActiveSheet && widgets.length === 0 && (
          <div
            data-canvas-bg="true"
            className="no-print absolute inset-x-14 top-1/3 border border-dashed border-zinc-300/80 rounded-xl p-8 text-center text-sm text-zinc-400 pointer-events-none"
          >
            Feuille vierge — double-cliquez n'importe où ou choisissez un élément dans la bibliothèque à droite.
          </div>
        )}

        {/* Freeform Positioned & Resizable Widgets */}
        {widgets.map((widget) => {
          const frame = widget.frame!;
          const selected = interactive && selectedWidgetId === widget.id;
          const isEditing = interactive && editingWidgetId === widget.id;
          const isOnDarkCover =
            isCover &&
            ((coverCfg.layout === "sidebar" && frame.x < 390) ||
              coverCfg.layout === "centered");

          if (!interactive && widget.type === "answer" && !showAnswers) {
            return null;
          }

          return (
            <div
              key={widget.id}
              data-testid={`page-widget-${widget.id}`}
              style={{
                left: `${frame.x}px`,
                top: `${frame.y}px`,
                width: `${frame.width}px`,
                height: `${frame.height}px`,
                zIndex: selected || isEditing ? 30 : frame.zIndex ?? 2,
              }}
              onClick={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                onActivatePage?.();
                setQuickAddMenu(null);
                onSelectWidget?.(widget.id);
              }}
              onDoubleClick={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                onActivatePage?.();
                setQuickAddMenu(null);
                onSelectWidget?.(widget.id);
                setEditingWidgetId(widget.id);
              }}
              onKeyDown={(e) => {
                if (isEditing && e.key === "Escape") {
                  e.stopPropagation();
                  setEditingWidgetId(null);
                }
              }}
              onPointerDown={(e) => {
                if (!interactive || isEditing || e.button !== 0) return;
                e.stopPropagation();
                onActivatePage?.();
                setQuickAddMenu(null);
                onSelectWidget?.(widget.id);
                interactionRef.current = {
                  mode: "drag",
                  widgetId: widget.id,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startFrame: { ...frame },
                };
              }}
              className={`absolute rounded-lg ${
                isEditing ? "cursor-text select-text" : interactive ? "cursor-move" : ""
              } ${
                selected
                  ? "ring-2 ring-blue-600 ring-offset-2"
                  : interactive
                  ? "hover:ring-1 hover:ring-blue-400"
                  : ""
              }`}
            >
              {/* Floating Micro Toolbar */}
              {selected && (
                <div
                  className={`no-print absolute right-0 z-40 flex items-center gap-0.5 bg-slate-900 text-white rounded-md px-1.5 py-1 shadow-md text-[11px] ${
                    frame.y < 42 ? "-bottom-8" : "-top-8"
                  }`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setEditingWidgetId((prev) =>
                        prev === widget.id ? null : widget.id
                      )
                    }
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-medium cursor-pointer ${
                      isEditing
                        ? "bg-emerald-600 text-white"
                        : "bg-blue-600 hover:bg-blue-500 text-white"
                    }`}
                  >
                    {isEditing ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>OK</span>
                      </>
                    ) : (
                      <>
                        <Pencil className="w-3 h-3" aria-hidden="true" />
                        <span>Éditer</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onBringLayer?.(widget.id, "front")}
                    aria-label="Mettre au premier plan"
                    title="Premier plan"
                    className="p-1 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onBringLayer?.(widget.id, "back")}
                    aria-label="Mettre à l'arrière-plan"
                    title="Arrière-plan"
                    className="p-1 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateWidget?.(widget.id)}
                    aria-label={`Dupliquer ${widget.title || "l'élément"}`}
                    title="Dupliquer"
                    className="p-1 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteWidget?.(widget.id)}
                    aria-label={`Supprimer ${widget.title || "l'élément"}`}
                    title="Supprimer"
                    className="p-1 hover:bg-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* 8 Resize Handles */}
              {selected &&
                !isEditing &&
                (
                  [
                    { dir: "nw", cls: "-top-1.5 -left-1.5 cursor-nwse-resize" },
                    { dir: "n", cls: "-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize" },
                    { dir: "ne", cls: "-top-1.5 -right-1.5 cursor-nesw-resize" },
                    { dir: "e", cls: "top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize" },
                    { dir: "se", cls: "-bottom-1.5 -right-1.5 cursor-nwse-resize" },
                    { dir: "s", cls: "-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize" },
                    { dir: "sw", cls: "-bottom-1.5 -left-1.5 cursor-nesw-resize" },
                    { dir: "w", cls: "top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize" },
                  ] as const
                ).map((h) => (
                  <div
                    key={h.dir}
                    data-testid={`resize-handle-${h.dir}`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      interactionRef.current = {
                        mode: "resize",
                        dir: h.dir,
                        widgetId: widget.id,
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        startFrame: { ...frame },
                      };
                    }}
                    className={`no-print absolute w-3 h-3 bg-white border-2 border-blue-600 rounded-sm z-40 shadow-xs ${h.cls}`}
                  />
                ))}

              <div className="w-full h-full">
                {isEditing ? (
                  <WidgetInlineEditor
                    widget={widget}
                    themeId={book.collectionTheme}
                    isOnDarkCover={isOnDarkCover}
                    onUpdate={(patch) => onUpdateWidget?.(widget.id, patch)}
                  />
                ) : (
                  <WidgetRenderer
                    widget={widget}
                    themeId={book.collectionTheme}
                    isOnDarkCover={isOnDarkCover}
                    showAnswers={showAnswers}
                    kidFriendlyFont={kidFriendlyFont}
                    autoNumbering={true}
                    exerciseNumber={exerciseNumberByWidgetId?.[widget.id]}
                    figureNumber={figureNumberByWidgetId?.[widget.id]}
                    interactive={interactive}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* Double-Click Quick Add Popover */}
        {interactive && quickAddMenu && (
          <div
            className="no-print absolute z-50 bg-white border border-slate-200 rounded-xl shadow-lg p-3 w-60"
            style={{ left: `${quickAddMenu.x}px`, top: `${quickAddMenu.y}px` }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] font-semibold text-slate-700 mb-2">
              Ajouter à cet endroit
            </p>
            <div className="grid grid-cols-2 gap-1">
              {QUICK_INSERT_TYPES.map((wType) => (
                <button
                  key={wType}
                  type="button"
                  onClick={() => {
                    onDropNewWidget?.(wType, quickAddMenu.x, quickAddMenu.y);
                    setQuickAddMenu(null);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 rounded text-left truncate cursor-pointer"
                >
                  <Plus className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{WIDGET_TYPE_LABELS[wType]}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
