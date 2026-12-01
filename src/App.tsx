import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TopBar, type AppView } from "./components/TopBar";
import { EditorToolbar, type InspectorTab } from "./components/EditorToolbar";
import { LibraryView } from "./components/LibraryView";
import { PageRail } from "./components/PageRail";
import { PageRenderer } from "./components/PageRenderer";
import { WidgetInspector } from "./components/WidgetInspector";
import { NewBookModal } from "./components/NewBookModal";
import { PageTemplateModal } from "./components/PageTemplateModal";
import { PrintPreviewView } from "./components/PrintPreviewView";
import { SEED_PAGE_BOOKS } from "./data/seedPageBooks";
import type {
  NewTextbookInput,
  PageTemplateId,
  PageWidget,
  Textbook,
  TextbookPage,
  WidgetFrame,
  WidgetType,
} from "./types/textbook";
import { buildEpubBytes, buildWordDocumentHtml } from "./utils/exportBook";
import {
  clampFrame,
  computeAutoNumbering,
  countBookWords,
  createBlankPage,
  createPageFromTemplate,
  createTextbook,
  createWidget,
  duplicatePage,
  duplicateTextbook,
  duplicateWidget,
  ensureWidgetFrames,
  findFreeSpot,
  getSpreadPageIndices,
  migrateTextbookFrames,
  moveItem,
  parseImportedTextbook,
  reorderItems,
  serializeTextbook,
  syncBookToc,
  updatePageWidget,
} from "./utils/pageLogic";

const STORAGE_BOOKS_KEY = "atelier-manuel:page-books-v5";
const STORAGE_ACTIVE_BOOK_KEY = "atelier-manuel:active-page-book-v5";

const RULER_H_TICKS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
const RULER_V_TICKS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28];

function loadInitialBooks(): Textbook[] {
  try {
    const raw = localStorage.getItem(STORAGE_BOOKS_KEY);
    if (!raw) return SEED_PAGE_BOOKS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && Array.isArray(parsed[0]?.pages)) {
      return parsed.map(migrateTextbookFrames);
    }
    return SEED_PAGE_BOOKS;
  } catch {
    return SEED_PAGE_BOOKS;
  }
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/(^-|-$)/g, "") || "manuel-scolaire"
  );
}

export default function App() {
  const [books, setBooks] = useState<Textbook[]>(loadInitialBooks);
  const [activeBookId, setActiveBookId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_BOOK_KEY) || SEED_PAGE_BOOKS[0].id;
    } catch {
      return SEED_PAGE_BOOKS[0].id;
    }
  });

  const [activeView, setActiveView] = useState<AppView>("editor");
  const [activePageId, setActivePageId] = useState<string>("");
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [spreadMode, setSpreadMode] = useState<"single" | "spread">("spread");
  const [zoom, setZoom] = useState<number>(56);
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("elements");
  const [newBookModalOpen, setNewBookModalOpen] = useState(false);
  const [addPageModalOpen, setAddPageModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKS_KEY, JSON.stringify(books));
    } catch {
      // Ignore quota errors
    }
  }, [books]);

  useEffect(() => {
    try {
      if (activeBookId) {
        localStorage.setItem(STORAGE_ACTIVE_BOOK_KEY, activeBookId);
      }
    } catch {
      // Ignore
    }
  }, [activeBookId]);

  const activeBook = useMemo(() => {
    return books.find((b) => b.id === activeBookId) ?? books[0] ?? null;
  }, [books, activeBookId]);

  const activePageIndex = useMemo(() => {
    if (!activeBook) return 0;
    const idx = activeBook.pages.findIndex((p) => p.id === activePageId);
    return idx >= 0 ? idx : 0;
  }, [activeBook, activePageId]);

  const activePage = useMemo(() => {
    if (!activeBook) return null;
    const raw = activeBook.pages[activePageIndex] ?? activeBook.pages[0] ?? null;
    return raw ? { ...raw, widgets: ensureWidgetFrames(raw.widgets) } : null;
  }, [activeBook, activePageIndex]);

  const visiblePages = useMemo(() => {
    if (!activeBook || !activePage) return [];
    if (spreadMode === "single") {
      return [{ page: activePage, index: activePageIndex }];
    }
    const indices = getSpreadPageIndices(activePageIndex, activeBook.pages.length);
    return indices.map((idx) => {
      const p = activeBook.pages[idx];
      return {
        page: { ...p, widgets: ensureWidgetFrames(p.widgets) },
        index: idx,
      };
    });
  }, [activeBook, activePage, activePageIndex, spreadMode]);

  const selectedWidget = useMemo(() => {
    if (!activePage || !selectedWidgetId) return null;
    return activePage.widgets.find((w) => w.id === selectedWidgetId) ?? null;
  }, [activePage, selectedWidgetId]);

  const bookWordCount = useMemo(() => {
    return activeBook ? countBookWords(activeBook) : 0;
  }, [activeBook]);

  const autoNumbering = useMemo(() => {
    return activeBook
      ? computeAutoNumbering(activeBook)
      : { chapterByPageId: {}, exerciseNumberByWidgetId: {}, figureNumberByWidgetId: {} };
  }, [activeBook]);

  const updateActiveBook = useCallback(
    (updater: (book: Textbook) => Textbook) => {
      if (!activeBook) return;
      setBooks((prev) =>
        prev.map((b) =>
          b.id === activeBook.id
            ? { ...updater(b), updatedAt: new Date().toISOString() }
            : b
        )
      );
    },
    [activeBook]
  );

  const updatePageById = useCallback(
    (pageId: string, updater: (page: TextbookPage) => TextbookPage) => {
      updateActiveBook((book) => ({
        ...book,
        pages: book.pages.map((p) => (p.id === pageId ? updater(p) : p)),
      }));
    },
    [updateActiveBook]
  );

  const updateActivePage = useCallback(
    (updater: (page: TextbookPage) => TextbookPage) => {
      if (!activePage) return;
      updatePageById(activePage.id, updater);
    },
    [activePage, updatePageById]
  );

  useEffect(() => {
    if (activeView !== "editor" || !selectedWidget || !selectedWidget.frame) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        updateActivePage((page) => ({
          ...page,
          widgets: page.widgets.filter((w) => w.id !== selectedWidget.id),
        }));
        setSelectedWidgetId(null);
        return;
      }

      const step = e.shiftKey ? 16 : 4;
      let dx = 0;
      let dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else return;

      e.preventDefault();
      const f = selectedWidget.frame!;
      updateActivePage((page) =>
        updatePageWidget(page, selectedWidget.id, {
          frame: clampFrame({ ...f, x: f.x + dx, y: f.y + dy }),
        })
      );
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeView, selectedWidget, updateActivePage]);

  const handleChangeSpreadMode = (mode: "single" | "spread") => {
    setSpreadMode(mode);
    if (mode === "spread" && zoom > 65) {
      setZoom(56);
    } else if (mode === "single" && zoom < 75) {
      setZoom(80);
    }
  };

  // Book CRUD
  const handleCreateNewBook = (input: NewTextbookInput) => {
    const created = createTextbook(input);
    setBooks((prev) => [created, ...prev]);
    setActiveBookId(created.id);
    setActivePageId(created.pages[0]?.id ?? "");
    setSelectedWidgetId(null);
    setNewBookModalOpen(false);
    setActiveView("editor");
  };

  const handleOpenBook = (bookId: string, view: "editor" | "preview") => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;
    setActiveBookId(target.id);
    setActivePageId(target.pages[0]?.id ?? "");
    setSelectedWidgetId(null);
    setActiveView(view);
  };

  const handleDuplicateBook = (bookId: string) => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;
    const dup = duplicateTextbook(target);
    setBooks((prev) => [dup, ...prev]);
  };

  const handleDeleteBook = (bookId: string) => {
    setBooks((prev) => {
      const next = prev.filter((b) => b.id !== bookId);
      if (activeBookId === bookId) {
        setActiveBookId(next[0]?.id ?? null);
        setActivePageId(next[0]?.pages[0]?.id ?? "");
        if (next.length === 0) setActiveView("library");
      }
      return next;
    });
  };

  const handleExportJson = (bookId: string) => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;
    const json = serializeTextbook(target);
    triggerBlobDownload(
      new Blob([json], { type: "application/json" }),
      `${slugifyTitle(target.title)}.json`
    );
  };

  const handleExportWord = (book: Textbook) => {
    const html = buildWordDocumentHtml(book);
    triggerBlobDownload(
      new Blob([html], { type: "application/msword;charset=utf-8" }),
      `${slugifyTitle(book.title)}.doc`
    );
  };

  const handleExportEpub = (book: Textbook) => {
    const bytes = buildEpubBytes(book);
    triggerBlobDownload(
      new Blob([bytes.buffer as ArrayBuffer], { type: "application/epub+zip" }),
      `${slugifyTitle(book.title)}.epub`
    );
  };

  const handleImportJson = (jsonText: string) => {
    const imported = parseImportedTextbook(jsonText);
    setBooks((prev) => [imported, ...prev]);
    setActiveBookId(imported.id);
    setActivePageId(imported.pages[0]?.id ?? "");
    setSelectedWidgetId(null);
    setActiveView("editor");
  };

  // Page CRUD
  const handleAddPageFromTemplate = (templateId: PageTemplateId) => {
    if (!activeBook) return;
    const newPage =
      templateId === "custom"
        ? createBlankPage(activeBook.pages.length + 1)
        : createPageFromTemplate(
            templateId,
            activeBook.title,
            activeBook.subject,
            activeBook.gradeLevel,
            activeBook.collectionTheme
          );
    updateActiveBook((book) => ({
      ...book,
      pages: [...book.pages, newPage],
    }));
    setActivePageId(newPage.id);
    setSelectedWidgetId(null);
  };

  const handleAddGeneratedChapter = (newPages: TextbookPage[]) => {
    if (!activeBook || newPages.length === 0) return;
    updateActiveBook((book) =>
      syncBookToc({
        ...book,
        pages: [...book.pages, ...newPages],
      })
    );
    setActivePageId(newPages[0].id);
    setSelectedWidgetId(null);
  };

  const handleMovePage = (index: number, dir: "up" | "down") => {
    updateActiveBook((book) => ({
      ...book,
      pages: moveItem(book.pages, index, dir),
    }));
  };

  const handleReorderPage = (fromIndex: number, toIndex: number) => {
    updateActiveBook((book) => ({
      ...book,
      pages: reorderItems(book.pages, fromIndex, toIndex),
    }));
  };

  const handleSyncToc = () => {
    updateActiveBook((book) => syncBookToc(book));
  };

  const handleDuplicatePage = (pageId: string) => {
    if (!activeBook) return;
    const idx = activeBook.pages.findIndex((p) => p.id === pageId);
    if (idx === -1) return;
    const copy = duplicatePage(activeBook.pages[idx]);
    updateActiveBook((book) => {
      const next = [...book.pages];
      next.splice(idx + 1, 0, copy);
      return { ...book, pages: next };
    });
    setActivePageId(copy.id);
    setSelectedWidgetId(null);
  };

  const handleDeletePage = (pageId: string) => {
    if (!activeBook || activeBook.pages.length <= 1) return;
    updateActiveBook((book) => {
      const next = book.pages.filter((p) => p.id !== pageId);
      if (activePage?.id === pageId) {
        setActivePageId(next[0]?.id ?? "");
        setSelectedWidgetId(null);
      }
      return { ...book, pages: next };
    });
  };

  // Freeform Widget CRUD
  const handleQuickAddWidget = (type: WidgetType) => {
    if (!activePage) return;
    const base = createWidget(type);
    const frame = findFreeSpot(
      activePage.widgets,
      base.frame?.width ?? 320,
      base.frame?.height ?? 160
    );
    const placed: PageWidget = { ...base, frame };
    updatePageById(activePage.id, (page) => ({
      ...page,
      widgets: [...ensureWidgetFrames(page.widgets), placed],
    }));
    setSelectedWidgetId(placed.id);
    setInspectorTab("format");
  };

  const handleDropNewWidgetOnPage = (
    pageId: string,
    type: WidgetType,
    x: number,
    y: number
  ) => {
    if (!activeBook) return;
    const targetPage = activeBook.pages.find((p) => p.id === pageId);
    if (!targetPage) return;
    const base = createWidget(type);
    const maxZ = targetPage.widgets.reduce(
      (m, w) => Math.max(m, w.frame?.zIndex ?? 1),
      0
    );
    const frame = clampFrame({
      x,
      y,
      width: base.frame?.width ?? 320,
      height: base.frame?.height ?? 160,
      zIndex: maxZ + 1,
    });
    const placed: PageWidget = { ...base, frame };
    updatePageById(pageId, (page) => ({
      ...page,
      widgets: [...ensureWidgetFrames(page.widgets), placed],
    }));
    setActivePageId(pageId);
    setSelectedWidgetId(placed.id);
    setInspectorTab("format");
  };

  const handleAddWidget = (widget: PageWidget) => {
    if (!activePage) return;
    const frame = findFreeSpot(
      activePage.widgets,
      widget.frame?.width ?? 360,
      widget.frame?.height ?? 160
    );
    const placed: PageWidget = { ...widget, frame };
    updatePageById(activePage.id, (page) => ({
      ...page,
      widgets: [...ensureWidgetFrames(page.widgets), placed],
    }));
    setSelectedWidgetId(placed.id);
  };

  const handleUpdateWidgetOnPage = useCallback(
    (pageId: string, widgetId: string, patch: Partial<PageWidget>) => {
      updatePageById(pageId, (page) => updatePageWidget(page, widgetId, patch));
    },
    [updatePageById]
  );

  const handleUpdateWidgetFrameOnPage = useCallback(
    (pageId: string, widgetId: string, frame: WidgetFrame) => {
      updatePageById(pageId, (page) => updatePageWidget(page, widgetId, { frame }));
    },
    [updatePageById]
  );

  const handleBringLayerOnPage = (
    pageId: string,
    widgetId: string,
    dir: "front" | "back"
  ) => {
    const targetPage = activeBook?.pages.find((p) => p.id === pageId);
    if (!targetPage) return;
    const zValues = targetPage.widgets.map((w) => w.frame?.zIndex ?? 1);
    const maxZ = Math.max(1, ...zValues);
    const minZ = Math.min(1, ...zValues);
    const target = targetPage.widgets.find((w) => w.id === widgetId);
    if (!target || !target.frame) return;
    const nextZ = dir === "front" ? maxZ + 1 : Math.max(1, minZ - 1);
    handleUpdateWidgetOnPage(pageId, widgetId, {
      frame: { ...target.frame, zIndex: nextZ },
    });
  };

  const handleDuplicateWidgetOnPage = (pageId: string, widgetId: string) => {
    const targetPage = activeBook?.pages.find((p) => p.id === pageId);
    if (!targetPage) return;
    const target = targetPage.widgets.find((w) => w.id === widgetId);
    if (!target) return;
    const copy = duplicateWidget(target);
    updatePageById(pageId, (page) => ({
      ...page,
      widgets: [...page.widgets, copy],
    }));
    setActivePageId(pageId);
    setSelectedWidgetId(copy.id);
  };

  const handleDeleteWidgetOnPage = (pageId: string, widgetId: string) => {
    updatePageById(pageId, (page) => ({
      ...page,
      widgets: page.widgets.filter((w) => w.id !== widgetId),
    }));
    if (selectedWidgetId === widgetId) {
      setSelectedWidgetId(null);
    }
  };

  const handleReplacePageWidgets = (title: string, widgets: PageWidget[]) => {
    const framed = ensureWidgetFrames(widgets);
    updateActivePage((page) => ({
      ...page,
      title,
      widgets: framed,
    }));
    setSelectedWidgetId(framed[0]?.id ?? null);
  };

  return (
    <div
      className={`flex flex-col bg-[#e4e4e7] text-zinc-900 ${
        activeView === "editor" ? "min-h-screen lg:h-screen lg:overflow-hidden" : "min-h-screen"
      }`}
    >
      <TopBar
        activeView={activeView}
        hasActiveBook={Boolean(activeBook)}
        onNavigate={setActiveView}
        onCreateNew={() => setNewBookModalOpen(true)}
      />

      {activeView === "editor" && activeBook && activePage && (
        <EditorToolbar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          spreadMode={spreadMode}
          onChangeSpreadMode={handleChangeSpreadMode}
          zoom={zoom}
          onChangeZoom={setZoom}
          snapEnabled={snapEnabled}
          onToggleSnap={() => setSnapEnabled((v) => !v)}
          showAnswers={activeBook.showAnswers !== false}
          onToggleShowAnswers={() =>
            updateActiveBook((b) => ({ ...b, showAnswers: b.showAnswers === false }))
          }
          inspectorTab={inspectorTab}
          onChangeInspectorTab={setInspectorTab}
          onQuickAddWidget={handleQuickAddWidget}
          onOpenAddPageModal={() => setAddPageModalOpen(true)}
          onOpenPreview={() => setActiveView("preview")}
          onExportWord={() => handleExportWord(activeBook)}
          onExportEpub={() => handleExportEpub(activeBook)}
          onExportJson={() => handleExportJson(activeBook.id)}
        />
      )}

      {activeView === "library" && (
        <LibraryView
          textbooks={books}
          activeBookId={activeBook?.id ?? null}
          onOpenEditor={(id) => handleOpenBook(id, "editor")}
          onOpenPreview={(id) => handleOpenBook(id, "preview")}
          onCreateNew={() => setNewBookModalOpen(true)}
          onDuplicate={handleDuplicateBook}
          onDelete={handleDeleteBook}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
        />
      )}

      {activeView === "editor" && activeBook && activePage && (
        <main className="flex-1 min-h-0 flex flex-col lg:flex-row lg:overflow-hidden">
          {sidebarOpen && (
            <PageRail
              book={activeBook}
              activePageId={activePage.id}
              onSelectPage={(id) => {
                setActivePageId(id);
                setSelectedWidgetId(null);
              }}
              onOpenAddPageModal={() => setAddPageModalOpen(true)}
              onMovePage={handleMovePage}
              onReorderPage={handleReorderPage}
              onSyncToc={handleSyncToc}
              onDuplicatePage={handleDuplicatePage}
              onDeletePage={handleDeletePage}
            />
          )}

          <section
            aria-label="Zone de mise en page libre A4"
            className="flex-1 min-w-0 min-h-0 bg-[#e4e4e7] flex flex-col relative overflow-hidden"
          >
            <div className="no-print h-5 bg-[#f4f4f5] border-b border-[#d4d4d8] flex items-end pl-5 shrink-0 select-none overflow-hidden">
              <div className="flex-1 flex items-end justify-between px-6 font-mono text-[9px] text-zinc-500 tabular-nums">
                {RULER_H_TICKS.map((n) => (
                  <div key={n} className="flex flex-col items-center">
                    <span>{n}</span>
                    <span className="w-px h-1.5 bg-zinc-400" />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-0 flex overflow-hidden relative">
              <div className="no-print w-5 bg-[#f4f4f5] border-r border-[#d4d4d8] hidden sm:flex flex-col justify-between py-6 items-end pr-0.5 shrink-0 select-none font-mono text-[8.5px] text-zinc-500 tabular-nums">
                {RULER_V_TICKS.map((n) => (
                  <div key={n} className="flex items-center gap-0.5">
                    <span>{n}</span>
                    <span className="h-px w-1 bg-zinc-400" />
                  </div>
                ))}
              </div>

              <div
                className="flex-1 overflow-auto p-5 sm:p-7 pb-14 flex justify-center items-start"
                onClick={() => setSelectedWidgetId(null)}
              >
                <div className="flex flex-wrap xl:flex-nowrap items-start justify-center gap-5">
                  {visiblePages.map(({ page: sheetPage, index: sheetIdx }) => (
                    <PageRenderer
                      key={sheetPage.id}
                      book={activeBook}
                      page={sheetPage}
                      pageIndex={sheetIdx}
                      scale={zoom / 100}
                      snapEnabled={snapEnabled}
                      interactive={true}
                      isActiveSheet={sheetPage.id === activePage.id}
                      selectedWidgetId={selectedWidgetId}
                      chapterLabel={autoNumbering.chapterByPageId[sheetPage.id]}
                      exerciseNumberByWidgetId={autoNumbering.exerciseNumberByWidgetId}
                      figureNumberByWidgetId={autoNumbering.figureNumberByWidgetId}
                      onActivatePage={() => setActivePageId(sheetPage.id)}
                      onSelectWidget={(wId) => {
                        setSelectedWidgetId(wId);
                        if (wId) setInspectorTab("format");
                      }}
                      onUpdateWidget={(wId, patch) =>
                        handleUpdateWidgetOnPage(sheetPage.id, wId, patch)
                      }
                      onUpdateWidgetFrame={(wId, frame) =>
                        handleUpdateWidgetFrameOnPage(sheetPage.id, wId, frame)
                      }
                      onBringLayer={(wId, dir) =>
                        handleBringLayerOnPage(sheetPage.id, wId, dir)
                      }
                      onDuplicateWidget={(wId) =>
                        handleDuplicateWidgetOnPage(sheetPage.id, wId)
                      }
                      onDeleteWidget={(wId) =>
                        handleDeleteWidgetOnPage(sheetPage.id, wId)
                      }
                      onDropNewWidget={(type, x, y) =>
                        handleDropNewWidgetOnPage(sheetPage.id, type, x, y)
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="no-print pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center z-20">
                <div className="pointer-events-auto inline-flex items-center gap-2 bg-white/95 backdrop-blur-xs border border-[#d4d4d8] shadow-sm rounded-full px-3 py-1 text-[11px] font-medium text-zinc-700 tabular-nums">
                  <button
                    type="button"
                    disabled={activePageIndex === 0}
                    onClick={() => {
                      const prev = activeBook.pages[activePageIndex - 1];
                      if (prev) {
                        setActivePageId(prev.id);
                        setSelectedWidgetId(null);
                      }
                    }}
                    aria-label="Page précédente"
                    className="p-0.5 text-zinc-500 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span>
                    {bookWordCount.toLocaleString("fr-FR")} mots · Page{" "}
                    {activePageIndex + 1} / {activeBook.pages.length}
                  </span>
                  <button
                    type="button"
                    disabled={activePageIndex >= activeBook.pages.length - 1}
                    onClick={() => {
                      const next = activeBook.pages[activePageIndex + 1];
                      if (next) {
                        setActivePageId(next.id);
                        setSelectedWidgetId(null);
                      }
                    }}
                    aria-label="Page suivante"
                    className="p-0.5 text-zinc-500 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <WidgetInspector
            book={activeBook}
            page={activePage}
            selectedWidget={selectedWidget}
            inspectorTab={inspectorTab}
            onChangeInspectorTab={setInspectorTab}
            onUpdateBook={(patch) =>
              updateActiveBook((book) => ({ ...book, ...patch }))
            }
            onUpdatePage={(patch) =>
              updateActivePage((page) => ({ ...page, ...patch }))
            }
            onInsertWidgetType={handleQuickAddWidget}
            onAddWidget={handleAddWidget}
            onAddGeneratedChapter={handleAddGeneratedChapter}
            onUpdateWidget={(wId, patch) =>
              handleUpdateWidgetOnPage(activePage.id, wId, patch)
            }
            onDuplicateWidget={(wId) =>
              handleDuplicateWidgetOnPage(activePage.id, wId)
            }
            onDeleteWidget={(wId) =>
              handleDeleteWidgetOnPage(activePage.id, wId)
            }
            onBringLayer={(wId, dir) =>
              handleBringLayerOnPage(activePage.id, wId, dir)
            }
            onReplacePageWidgets={handleReplacePageWidgets}
          />
        </main>
      )}

      {activeView === "preview" && activeBook && (
        <PrintPreviewView
          book={activeBook}
          onBackToEditor={() => setActiveView("editor")}
          onToggleShowAnswers={() =>
            updateActiveBook((b) => ({ ...b, showAnswers: b.showAnswers === false }))
          }
          onExportWord={() => handleExportWord(activeBook)}
          onExportEpub={() => handleExportEpub(activeBook)}
          onExportJson={() => handleExportJson(activeBook.id)}
        />
      )}

      <NewBookModal
        isOpen={newBookModalOpen}
        onClose={() => setNewBookModalOpen(false)}
        onSubmit={handleCreateNewBook}
      />

      <PageTemplateModal
        isOpen={addPageModalOpen}
        onClose={() => setAddPageModalOpen(false)}
        onSelectTemplate={handleAddPageFromTemplate}
      />
    </div>
  );
}
