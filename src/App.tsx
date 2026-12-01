import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  FileText,
  Globe,
  Minus,
  Plus,
  Square,
} from "lucide-react";
import { TopBar, type AppView } from "./components/TopBar";
import {
  EditorToolbar,
  type EditorViewMode,
  type InspectorTab,
  type RibbonTab,
} from "./components/EditorToolbar";
import { LibraryView } from "./components/LibraryView";
import { PageRail } from "./components/PageRail";
import { PageRenderer } from "./components/PageRenderer";
import { WidgetInspector } from "./components/WidgetInspector";
import { NewBookModal } from "./components/NewBookModal";
import { PageTemplateModal } from "./components/PageTemplateModal";
import { PrintPreviewView } from "./components/PrintPreviewView";
import {
  QualityAndToolsModal,
  type ToolsModalTab,
} from "./components/QualityAndToolsModal";
import { ReadingModeView } from "./components/ReadingModeView";
import { ReviewDrawer, type ReviewTab } from "./components/ReviewDrawer";
import type { LibraryNavigationRequest } from "./components/ElementLibraryPanel";
import { SEED_PAGE_BOOKS } from "./data/seedPageBooks";
import {
  createSpecialGraphicWidget,
  type SpecialElementCategoryId,
} from "./data/specialElementsCatalog";
import type {
  BulletStyle,
  NewTextbookInput,
  NumberingStyle,
  PageComment,
  PageTemplateId,
  PageWidget,
  ShapeKind,
  Textbook,
  TextbookPage,
  WidgetFrame,
  WidgetType,
} from "./types/textbook";
import {
  buildEpubBytes,
  buildStandaloneHtml,
  buildWordDocumentHtml,
} from "./utils/exportBook";
import {
  importPdfToBook,
  importWordOrTextToBook,
} from "./utils/documentImport";
import {
  WIDGET_TYPE_LABELS,
  autoReflowPage,
  clampFrame,
  computeAutoNumbering,
  countBookWords,
  createBlankPage,
  createPageFromTemplate,
  createShapeWidget,
  createTextbook,
  createWidget,
  duplicatePage,
  duplicateTextbook,
  duplicateWidget,
  ensureWidgetFrames,
  findFreeSpot,
  generateId,
  generateIllustrationTableItems,
  generateIndexEntries,
  getPageDimensions,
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
const STORAGE_PERSONAL_LIB_KEY = "atelier-manuel:personal-lib-v1";

type CopiedStylePatch = Pick<
  PageWidget,
  | "fontFamily"
  | "fontSizePt"
  | "textScale"
  | "fontWeight"
  | "fontStyle"
  | "textUnderline"
  | "textStrikethrough"
  | "indentPx"
  | "textColor"
  | "highlightColor"
  | "lineHeight"
  | "letterSpacing"
  | "textAlign"
  | "tone"
  | "bulletStyle"
  | "customBulletIcon"
  | "numberingStyle"
>;

function loadPersonalLibrary(): PageWidget[] {
  try {
    const raw = localStorage.getItem(STORAGE_PERSONAL_LIB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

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

function fixFrenchTypographyText(text: string): string {
  return text
    .replace(/[ \t]{2,}/g, " ")
    .replace(/([a-zà-ÿ0-9])([;:?!])/gi, "$1\u00A0$2")
    .replace(/\b([a-zà-ÿ]{2,})\s+\1\b/gi, "$1")
    .replace(/\bmalgrés\b/gi, "malgré")
    .replace(/\bpar ce que\b/gi, "parce que")
    .replace(/\bce ci\b/gi, "ceci");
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
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>("accueil");
  const [viewMode, setViewMode] = useState<EditorViewMode>("page");
  const [activePageId, setActivePageId] = useState<string>("");
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [spreadMode, setSpreadMode] = useState<"single" | "spread">("spread");
  const [zoom, setZoom] = useState<number>(56);
  const [showRuler, setShowRuler] = useState<boolean>(true);
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  const [showBleed, setShowBleed] = useState<boolean>(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("elements");
  const [libraryNavigationRequest, setLibraryNavigationRequest] =
    useState<LibraryNavigationRequest | null>(null);
  const [newBookModalOpen, setNewBookModalOpen] = useState(false);
  const [addPageModalOpen, setAddPageModalOpen] = useState(false);
  const [toolsModalTab, setToolsModalTab] = useState<ToolsModalTab | null>(null);
  const [copiedWidget, setCopiedWidget] = useState<PageWidget | null>(null);
  const [formatPainterStyle, setFormatPainterStyle] =
    useState<CopiedStylePatch | null>(null);
  const [reviewDrawerTab, setReviewDrawerTab] = useState<ReviewTab | null>(null);
  const [personalLibrary, setPersonalLibrary] = useState<PageWidget[]>(loadPersonalLibrary);
  const [undoStack, setUndoStack] = useState<Record<string, Textbook[]>>({});
  const [redoStack, setRedoStack] = useState<Record<string, Textbook[]>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKS_KEY, JSON.stringify(books));
    } catch {
      // Ignore quota errors
    }
  }, [books]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PERSONAL_LIB_KEY, JSON.stringify(personalLibrary));
    } catch {
      // Ignore quota errors
    }
  }, [personalLibrary]);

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

  const pageDims = useMemo(
    () => getPageDimensions(activeBook, activePage),
    [activeBook, activePage]
  );

  const rulerHTicks = useMemo(() => {
    const cmMax = Math.round(pageDims.width / 35);
    return Array.from({ length: Math.floor(cmMax / 2) + 1 }, (_, i) => i * 2);
  }, [pageDims.width]);

  const rulerVTicks = useMemo(() => {
    const cmMax = Math.round(pageDims.height / 35);
    return Array.from({ length: Math.floor(cmMax / 2) + 1 }, (_, i) => i * 2);
  }, [pageDims.height]);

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

  useEffect(() => {
    if (!selectedWidget && ribbonTab === "shape_format") {
      setRibbonTab("accueil");
    }
  }, [selectedWidget, ribbonTab]);

  const bookWordCount = useMemo(() => {
    return activeBook ? countBookWords(activeBook) : 0;
  }, [activeBook]);

  const autoNumbering = useMemo(() => {
    return activeBook
      ? computeAutoNumbering(activeBook)
      : { chapterByPageId: {}, exerciseNumberByWidgetId: {}, figureNumberByWidgetId: {} };
  }, [activeBook]);

  const activePageCommentsCount = useMemo(() => {
    if (!activeBook || !activePage) return 0;
    return (activeBook.comments ?? []).filter(
      (c) => c.pageId === activePage.id && !c.resolved
    ).length;
  }, [activeBook, activePage]);

  const canUndo = Boolean(activeBook && (undoStack[activeBook.id]?.length ?? 0) > 0);
  const canRedo = Boolean(activeBook && (redoStack[activeBook.id]?.length ?? 0) > 0);

  const updateActiveBook = useCallback(
    (updater: (book: Textbook) => Textbook, skipHistory = false) => {
      if (!activeBook) return;
      if (!skipHistory) {
        setUndoStack((prev) => ({
          ...prev,
          [activeBook.id]: [...(prev[activeBook.id] ?? []), activeBook].slice(-25),
        }));
        setRedoStack((prev) => ({ ...prev, [activeBook.id]: [] }));
      }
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

  const handleUndo = useCallback(() => {
    if (!activeBook) return;
    const stack = undoStack[activeBook.id] ?? [];
    if (stack.length === 0) return;
    const previous = stack[stack.length - 1];
    setUndoStack((prev) => ({
      ...prev,
      [activeBook.id]: stack.slice(0, -1),
    }));
    setRedoStack((prev) => ({
      ...prev,
      [activeBook.id]: [...(prev[activeBook.id] ?? []), activeBook].slice(-25),
    }));
    setBooks((prev) => prev.map((b) => (b.id === activeBook.id ? previous : b)));
  }, [activeBook, undoStack]);

  const handleRedo = useCallback(() => {
    if (!activeBook) return;
    const stack = redoStack[activeBook.id] ?? [];
    if (stack.length === 0) return;
    const nextBook = stack[stack.length - 1];
    setRedoStack((prev) => ({
      ...prev,
      [activeBook.id]: stack.slice(0, -1),
    }));
    setUndoStack((prev) => ({
      ...prev,
      [activeBook.id]: [...(prev[activeBook.id] ?? []), activeBook].slice(-25),
    }));
    setBooks((prev) => prev.map((b) => (b.id === activeBook.id ? nextBook : b)));
  }, [activeBook, redoStack]);

  const appendChangeEntry = useCallback(
    (book: Textbook, page: TextbookPage | null, action: string, detail: string): Textbook => {
      if (!book.trackChangesEnabled) return book;
      const entry = {
        id: generateId("chg"),
        pageId: page?.id ?? "",
        pageTitle: page?.title ?? "",
        action,
        detail,
        timestamp: new Date().toISOString(),
      };
      return {
        ...book,
        changeLog: [entry, ...(book.changeLog ?? [])].slice(0, 100),
      };
    },
    []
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

  // Keyboard shortcuts: Delete / Arrow Nudge / Copy-Paste
  useEffect(() => {
    if (activeView !== "editor" || viewMode !== "page") return;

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

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setToolsModalTab("search");
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c" && selectedWidget) {
        setCopiedWidget(JSON.parse(JSON.stringify(selectedWidget)));
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "v" && copiedWidget && activePage) {
        e.preventDefault();
        const dup = duplicateWidget(copiedWidget);
        const spot = findFreeSpot(
          activePage.widgets,
          dup.frame?.width ?? 300,
          dup.frame?.height ?? 140,
          (dup.frame?.x ?? 44) + 16,
          (dup.frame?.y ?? 100) + 16,
          pageDims.width,
          pageDims.height,
          pageDims.margin
        );
        const placed = { ...dup, frame: spot };
        updatePageById(activePage.id, (page) => ({
          ...page,
          widgets: [...ensureWidgetFrames(page.widgets), placed],
        }));
        setSelectedWidgetId(placed.id);
        return;
      }

      if (!selectedWidget || !selectedWidget.frame) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        updateActiveBook((book) => {
          const next = {
            ...book,
            pages: book.pages.map((p) =>
              p.id === activePage?.id
                ? { ...p, widgets: p.widgets.filter((w) => w.id !== selectedWidget.id) }
                : p
            ),
          };
          return appendChangeEntry(
            next,
            activePage,
            "Suppression",
            `Bloc supprimé : ${selectedWidget.title || WIDGET_TYPE_LABELS[selectedWidget.type]}`
          );
        });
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
          frame: clampFrame(
            { ...f, x: f.x + dx, y: f.y + dy },
            pageDims.width,
            pageDims.height
          ),
        })
      );
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activePage,
    activeView,
    appendChangeEntry,
    copiedWidget,
    handleRedo,
    handleUndo,
    pageDims.height,
    pageDims.margin,
    pageDims.width,
    selectedWidget,
    updateActiveBook,
    updateActivePage,
    updatePageById,
    viewMode,
  ]);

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
    setViewMode("page");
    setActiveView("editor");
  };

  const handleCreatedFullBook = (created: Textbook) => {
    setBooks((prev) => [created, ...prev]);
    setActiveBookId(created.id);
    setActivePageId(created.pages[0]?.id ?? "");
    setSelectedWidgetId(null);
    setNewBookModalOpen(false);
    setViewMode("page");
    setActiveView("editor");
  };

  const handleUpdateBookById = (bookId: string, patch: Partial<Textbook>) => {
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId
          ? { ...b, ...patch, updatedAt: new Date().toISOString() }
          : b
      )
    );
  };

  const handleOpenBook = (bookId: string, view: "editor" | "preview") => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;
    setActiveBookId(target.id);
    setActivePageId(target.pages[0]?.id ?? "");
    setSelectedWidgetId(null);
    setViewMode("page");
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

  const handleExportHtml = (book: Textbook) => {
    const html = buildStandaloneHtml(book);
    triggerBlobDownload(
      new Blob([html], { type: "text/html;charset=utf-8" }),
      `${slugifyTitle(book.title)}.html`
    );
  };

  const handleImportJson = (jsonText: string) => {
    const imported = parseImportedTextbook(jsonText);
    setBooks((prev) => [imported, ...prev]);
    setActiveBookId(imported.id);
    setActivePageId(imported.pages[0]?.id ?? "");
    setSelectedWidgetId(null);
    setNewBookModalOpen(false);
    setViewMode("page");
    setActiveView("editor");
  };

  const handleImportDocumentFile = async (
    file: File,
    overrides?: Partial<NewTextbookInput>
  ) => {
    const lower = file.name.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    const imported = lower.endsWith(".pdf")
      ? await importPdfToBook({ name: file.name, arrayBuffer }, overrides)
      : await importWordOrTextToBook({ name: file.name, arrayBuffer }, overrides);
    setBooks((prev) => [imported, ...prev]);
    setActiveBookId(imported.id);
    setActivePageId(imported.pages[0]?.id ?? "");
    setSelectedWidgetId(null);
    setNewBookModalOpen(false);
    setViewMode("page");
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
    updateActiveBook((book) =>
      appendChangeEntry(
        { ...book, pages: [...book.pages, newPage] },
        newPage,
        "Nouvelle page",
        newPage.title
      )
    );
    setActivePageId(newPage.id);
    setSelectedWidgetId(null);
  };

  const handleInsertPageBreak = () => {
    if (!activeBook) return;
    const newPage = createBlankPage(activeBook.pages.length + 1);
    updateActiveBook((book) => {
      const next = [...book.pages];
      next.splice(activePageIndex + 1, 0, newPage);
      return appendChangeEntry(
        { ...book, pages: next },
        newPage,
        "Saut de page",
        `Page vierge insérée après p. ${activePageIndex + 1}`
      );
    });
    setActivePageId(newPage.id);
    setSelectedWidgetId(null);
  };

  const handleInsertSectionBreak = () => {
    if (!activeBook) return;
    const newPage = createPageFromTemplate(
      "chapter_opener",
      activeBook.title,
      activeBook.subject,
      activeBook.gradeLevel,
      activeBook.collectionTheme
    );
    updateActiveBook((book) => {
      const next = [...book.pages];
      next.splice(activePageIndex + 1, 0, newPage);
      return appendChangeEntry(
        { ...book, pages: next },
        newPage,
        "Saut de section",
        `Nouvelle section après p. ${activePageIndex + 1}`
      );
    });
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

  const handleSyncAndJumpToc = () => {
    if (!activeBook) return;
    const existingToc = activeBook.pages.find((p) => p.templateId === "toc");
    if (existingToc) {
      updateActiveBook((book) => syncBookToc(book));
      setActivePageId(existingToc.id);
      setSelectedWidgetId(null);
    } else {
      const tocPage = createPageFromTemplate(
        "toc",
        activeBook.title,
        activeBook.subject,
        activeBook.gradeLevel,
        activeBook.collectionTheme
      );
      updateActiveBook((book) =>
        syncBookToc({
          ...book,
          pages: [...book.pages, tocPage],
        })
      );
      setActivePageId(tocPage.id);
      setSelectedWidgetId(null);
    }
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

  // Insert helper that preserves user's current inspector tab (fixes "can't add multiple elements" frustration!)
  const insertWidgetOnActivePage = useCallback(
    (base: PageWidget, preferredX?: number, preferredY?: number) => {
      if (!activePage) return;
      const frame = findFreeSpot(
        activePage.widgets,
        base.frame?.width ?? 320,
        base.frame?.height ?? 150,
        preferredX ?? pageDims.margin,
        preferredY ?? 92,
        pageDims.width,
        pageDims.height,
        pageDims.margin
      );
      const placed: PageWidget = { ...base, frame };
      updateActiveBook((book) => {
        const nextBook = {
          ...book,
          pages: book.pages.map((p) =>
            p.id === activePage.id
              ? { ...p, widgets: [...ensureWidgetFrames(p.widgets), placed] }
              : p
          ),
        };
        return appendChangeEntry(
          nextBook,
          activePage,
          "Ajout de bloc",
          placed.title || WIDGET_TYPE_LABELS[placed.type]
        );
      });
      setSelectedWidgetId(placed.id);
    },
    [
      activePage,
      appendChangeEntry,
      pageDims.height,
      pageDims.margin,
      pageDims.width,
      updateActiveBook,
    ]
  );

  const handleQuickAddWidget = (type: WidgetType) => {
    const base = createWidget(type);
    insertWidgetOnActivePage(base, base.frame?.x, base.frame?.y);
  };

  const handleInsertShape = (kind: ShapeKind) => {
    const base = createShapeWidget(kind);
    insertWidgetOnActivePage(base, base.frame?.x, base.frame?.y);
    setRibbonTab("shape_format");
  };

  const handleInsertSpecialGraphic = (graphicId: string) => {
    const base = createSpecialGraphicWidget(graphicId);
    insertWidgetOnActivePage(base, base.frame?.x, base.frame?.y);
    if (ribbonTab === "insertion") {
      setRibbonTab("shape_format");
    }
  };

  const handleOpenSpecialLibrary = (category?: SpecialElementCategoryId) => {
    setInspectorOpen(true);
    setInspectorTab("elements");
    setLibraryNavigationRequest({
      mode: "specials",
      category: category ?? "all",
      seq: Date.now(),
    });
  };

  const handleInsertImageDataUrl = (dataUrl: string, name?: string) => {
    const base = createWidget("illustration", {
      title: name ? name.replace(/\.[^.]+$/, "") : "Image importée",
      imageUrl: dataUrl,
      caption: name || "Illustration importée",
    });
    insertWidgetOnActivePage(base, base.frame?.x, base.frame?.y);
  };

  const handleInsertSymbol = (symbol: string) => {
    if (selectedWidget && activePage) {
      handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
        content: selectedWidget.content
          ? `${selectedWidget.content} ${symbol}`
          : symbol,
      });
      return;
    }
    const base = createWidget("textbox", {
      content: `Symbole : ${symbol}`,
      fontSizePt: 16,
      frame: { x: pageDims.margin, y: 120, width: 220, height: 80, zIndex: 3 },
    });
    insertWidgetOnActivePage(base, base.frame?.x, base.frame?.y);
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
    const dims = getPageDimensions(activeBook, targetPage);
    const base = createWidget(type);
    const maxZ = targetPage.widgets.reduce(
      (m, w) => Math.max(m, w.frame?.zIndex ?? 1),
      0
    );
    const frame = clampFrame(
      {
        x,
        y,
        width: base.frame?.width ?? 320,
        height: base.frame?.height ?? 160,
        zIndex: maxZ + 1,
      },
      dims.width,
      dims.height
    );
    const placed: PageWidget = { ...base, frame };
    updateActiveBook((book) => {
      const next = {
        ...book,
        pages: book.pages.map((p) =>
          p.id === pageId
            ? { ...p, widgets: [...ensureWidgetFrames(p.widgets), placed] }
            : p
        ),
      };
      return appendChangeEntry(
        next,
        targetPage,
        "Glisser-déposer",
        placed.title || WIDGET_TYPE_LABELS[placed.type]
      );
    });
    setActivePageId(pageId);
    setSelectedWidgetId(placed.id);
  };

  const handleDropNewSpecialGraphicOnPage = (
    pageId: string,
    graphicId: string,
    x: number,
    y: number
  ) => {
    if (!activeBook) return;
    const targetPage = activeBook.pages.find((p) => p.id === pageId);
    if (!targetPage) return;
    const dims = getPageDimensions(activeBook, targetPage);
    const base = createSpecialGraphicWidget(graphicId);
    const maxZ = targetPage.widgets.reduce(
      (m, w) => Math.max(m, w.frame?.zIndex ?? 1),
      0
    );
    const frame = clampFrame(
      {
        x,
        y,
        width: base.frame?.width ?? 180,
        height: base.frame?.height ?? 120,
        zIndex: maxZ + 1,
      },
      dims.width,
      dims.height
    );
    const placed: PageWidget = { ...base, frame };
    updateActiveBook((book) => {
      const next = {
        ...book,
        pages: book.pages.map((p) =>
          p.id === pageId
            ? { ...p, widgets: [...ensureWidgetFrames(p.widgets), placed] }
            : p
        ),
      };
      return appendChangeEntry(
        next,
        targetPage,
        "Glisser-déposer",
        placed.title || WIDGET_TYPE_LABELS[placed.type]
      );
    });
    setActivePageId(pageId);
    setSelectedWidgetId(placed.id);
  };

  const handleAddWidget = (widget: PageWidget) => {
    insertWidgetOnActivePage(widget, widget.frame?.x, widget.frame?.y);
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
    const targetPage = activeBook?.pages.find((p) => p.id === pageId) ?? null;
    const targetWidget = targetPage?.widgets.find((w) => w.id === widgetId);
    updateActiveBook((book) => {
      const next = {
        ...book,
        pages: book.pages.map((p) =>
          p.id === pageId
            ? { ...p, widgets: p.widgets.filter((w) => w.id !== widgetId) }
            : p
        ),
      };
      return targetWidget
        ? appendChangeEntry(
            next,
            targetPage,
            "Suppression",
            targetWidget.title || WIDGET_TYPE_LABELS[targetWidget.type]
          )
        : next;
    });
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

  // Ribbon Accueil Handlers
  const handleCopyWidget = () => {
    if (!selectedWidget) return;
    setCopiedWidget(JSON.parse(JSON.stringify(selectedWidget)));
  };

  const handlePasteWidget = () => {
    if (!copiedWidget || !activePage) return;
    const dup = duplicateWidget(copiedWidget);
    insertWidgetOnActivePage(
      dup,
      (dup.frame?.x ?? pageDims.margin) + 16,
      (dup.frame?.y ?? 100) + 16
    );
  };

  const handleToggleFormatPainter = () => {
    if (formatPainterStyle) {
      setFormatPainterStyle(null);
      return;
    }
    if (!selectedWidget) return;
    setFormatPainterStyle({
      fontFamily: selectedWidget.fontFamily,
      fontSizePt: selectedWidget.fontSizePt,
      textScale: selectedWidget.textScale,
      fontWeight: selectedWidget.fontWeight,
      fontStyle: selectedWidget.fontStyle,
      textUnderline: selectedWidget.textUnderline,
      textStrikethrough: selectedWidget.textStrikethrough,
      indentPx: selectedWidget.indentPx,
      textColor: selectedWidget.textColor,
      highlightColor: selectedWidget.highlightColor,
      lineHeight: selectedWidget.lineHeight,
      letterSpacing: selectedWidget.letterSpacing,
      textAlign: selectedWidget.textAlign,
      tone: selectedWidget.tone,
      bulletStyle: selectedWidget.bulletStyle,
      customBulletIcon: selectedWidget.customBulletIcon,
      numberingStyle: selectedWidget.numberingStyle,
    });
  };

  const handleAutoReflowPage = () => {
    if (!activeBook || !activePage) return;
    const reflowed = autoReflowPage(activePage, pageDims);
    updatePageById(activePage.id, () => reflowed);
  };

  const handleSaveToPersonalLibrary = (widget: PageWidget) => {
    const copy: PageWidget = {
      ...JSON.parse(JSON.stringify(widget)),
      id: generateId("lib"),
    };
    setPersonalLibrary((prev) => [copy, ...prev].slice(0, 40));
  };

  const handleDeleteSavedWidget = (widgetId: string) => {
    setPersonalLibrary((prev) => prev.filter((w) => w.id !== widgetId));
  };

  const handleSelectWidgetWithPainter = (pageId: string, widgetId: string | null) => {
    if (widgetId && formatPainterStyle) {
      handleUpdateWidgetOnPage(pageId, widgetId, formatPainterStyle);
      setFormatPainterStyle(null);
      setSelectedWidgetId(widgetId);
      return;
    }
    setSelectedWidgetId(widgetId);
  };

  const handleApplyTextStylePreset = (preset: "h1" | "h2" | "h3" | "normal") => {
    if (selectedWidget && activePage) {
      if (preset === "h1") {
        handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
          fontFamily: "serif",
          fontSizePt: 22,
          fontWeight: "bold",
          textScale: "lg",
        });
      } else if (preset === "h2") {
        handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
          fontFamily: "sans",
          fontSizePt: 16,
          fontWeight: "bold",
          textScale: "md",
        });
      } else if (preset === "h3") {
        handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
          fontFamily: "sans",
          fontSizePt: 13,
          fontWeight: "bold",
          textScale: "md",
        });
      } else {
        handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
          fontFamily: "sans",
          fontSizePt: 11,
          fontWeight: "normal",
          fontStyle: "normal",
          textUnderline: false,
          textScale: "md",
        });
      }
      return;
    }

    const typeMap: Record<typeof preset, WidgetType> = {
      h1: "hero_title",
      h2: "section_title",
      h3: "subsection_title",
      normal: "paragraph",
    };
    handleQuickAddWidget(typeMap[preset]);
  };

  const handleApplyBulletStyle = (style: BulletStyle, customIcon?: string) => {
    if (selectedWidget && activePage) {
      const nextItems =
        selectedWidget.items && selectedWidget.items.length > 0
          ? selectedWidget.items
          : selectedWidget.content
          ? selectedWidget.content.split("\n").filter((l) => l.trim())
          : ["Premier point à retenir", "Deuxième point important"];
      handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
        bulletStyle: style,
        customBulletIcon: customIcon ?? selectedWidget.customBulletIcon,
        numberingStyle: undefined,
        items: nextItems,
      });
      return;
    }
    const w = createWidget("bullet_list", {
      bulletStyle: style,
      customBulletIcon: customIcon,
    });
    insertWidgetOnActivePage(w, w.frame?.x, w.frame?.y);
  };

  const handleApplyNumberingStyle = (style: NumberingStyle) => {
    const isMulti = style.startsWith("multi_");
    if (selectedWidget && activePage) {
      const nextItems =
        selectedWidget.items && selectedWidget.items.length > 0
          ? selectedWidget.items
          : isMulti
          ? [
              "Partie principale",
              "> Sous-point détaillé A",
              "> Sous-point détaillé B",
              "Deuxième partie",
            ]
          : ["Première étape", "Deuxième étape", "Troisième étape"];
      handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
        numberingStyle: style,
        bulletStyle: undefined,
        items: nextItems,
      });
      return;
    }
    const w = createWidget("numbered_list", {
      numberingStyle: style,
      items: isMulti
        ? [
            "Notion principale",
            "> Sous-partie 1",
            "> Sous-partie 2",
            "Application directe",
          ]
        : undefined,
    });
    insertWidgetOnActivePage(w, w.frame?.x, w.frame?.y);
  };

  // Références Handlers
  const handleAddCaption = (kind: "figure" | "table") => {
    if (!activeBook || !activePage) return;
    if (selectedWidget) {
      const prefix = kind === "figure" ? "Fig." : "Tab.";
      const num =
        kind === "figure"
          ? autoNumbering.figureNumberByWidgetId[selectedWidget.id] ?? 1
          : 1;
      handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
        caption: `${prefix} ${num} — ${selectedWidget.title || "Légende du document"}`,
      });
      return;
    }
    const w = createWidget("textbox", {
      title: "",
      content:
        kind === "figure"
          ? "Figure 1 — Légende explicative de l'illustration."
          : "Tableau 1 — Synthèse des valeurs observées.",
      fontStyle: "italic",
      fontSizePt: 10,
      frame: { x: pageDims.margin, y: 240, width: 340, height: 56, zIndex: 3 },
    });
    insertWidgetOnActivePage(w, w.frame?.x, w.frame?.y);
  };

  const handleInsertIllustrationTable = () => {
    if (!activeBook) return;
    const items = generateIllustrationTableItems(activeBook);
    const w = createWidget("illustration_table", {
      tocItems:
        items.length > 0
          ? items
          : [{ number: "Fig. 1", title: "Aucune figure détectée pour l'instant", pageNumber: "1" }],
    });
    insertWidgetOnActivePage(w, w.frame?.x, w.frame?.y);
  };

  const handleInsertIndexBlock = () => {
    if (!activeBook) return;
    const entries = generateIndexEntries(activeBook);
    const w = createWidget("index_block", {
      vocabEntries:
        entries.length > 0
          ? entries
          : [{ term: "Notion clé", definition: "p. 1" }],
    });
    insertWidgetOnActivePage(w, w.frame?.x, w.frame?.y);
  };

  // Révision Handlers
  const handleAutoFixTypography = (widgetId: string) => {
    if (!activePage) return;
    const w = activePage.widgets.find((item) => item.id === widgetId);
    if (!w) return;
    handleUpdateWidgetOnPage(activePage.id, widgetId, {
      title: fixFrenchTypographyText(w.title),
      subtitle: w.subtitle ? fixFrenchTypographyText(w.subtitle) : w.subtitle,
      content: fixFrenchTypographyText(w.content),
      items: w.items?.map(fixFrenchTypographyText),
    });
  };

  const handleAddComment = (text: string, author: string) => {
    if (!activeBook || !activePage) return;
    const comment: PageComment = {
      id: generateId("cmt"),
      pageId: activePage.id,
      widgetId: selectedWidgetId ?? undefined,
      author,
      text,
      createdAt: new Date().toISOString(),
      resolved: false,
    };
    updateActiveBook((book) => ({
      ...book,
      comments: [comment, ...(book.comments ?? [])],
    }));
  };

  const handleToggleResolveComment = (commentId: string) => {
    updateActiveBook((book) => ({
      ...book,
      comments: (book.comments ?? []).map((c) =>
        c.id === commentId ? { ...c, resolved: !c.resolved } : c
      ),
    }));
  };

  const handleDeleteComment = (commentId: string) => {
    updateActiveBook((book) => ({
      ...book,
      comments: (book.comments ?? []).filter((c) => c.id !== commentId),
    }));
  };

  // Full-screen Reading or Web Mode inside editor
  if (
    activeView === "editor" &&
    activeBook &&
    (viewMode === "reading" || viewMode === "web")
  ) {
    return (
      <ReadingModeView
        book={activeBook}
        mode={viewMode}
        initialPageIndex={activePageIndex}
        onExit={() => setViewMode("page")}
        onSwitchMode={(m) => setViewMode(m)}
      />
    );
  }

  return (
    <div
      className={`flex flex-col bg-[#e6e6e6] text-zinc-900 ${
        activeView === "editor" ? "min-h-screen lg:h-screen lg:overflow-hidden" : "min-h-screen"
      }`}
    >
      <TopBar
        activeView={activeView}
        hasActiveBook={Boolean(activeBook)}
        onNavigate={(v) => {
          setViewMode("page");
          setActiveView(v);
        }}
        onCreateNew={() => setNewBookModalOpen(true)}
      />

      {activeView === "editor" && activeBook && activePage && (
        <EditorToolbar
          ribbonTab={ribbonTab}
          onChangeRibbonTab={setRibbonTab}
          book={activeBook}
          page={activePage}
          selectedWidget={selectedWidget}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          inspectorOpen={inspectorOpen}
          onToggleInspector={() => setInspectorOpen((v) => !v)}
          spreadMode={spreadMode}
          onChangeSpreadMode={handleChangeSpreadMode}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          zoom={zoom}
          onChangeZoom={setZoom}
          showRuler={showRuler}
          onToggleRuler={() => setShowRuler((v) => !v)}
          snapEnabled={snapEnabled}
          onToggleSnap={() => setSnapEnabled((v) => !v)}
          showAnswers={activeBook.showAnswers !== false}
          onToggleShowAnswers={() =>
            updateActiveBook((b) => ({ ...b, showAnswers: b.showAnswers === false }))
          }
          inspectorTab={inspectorTab}
          onChangeInspectorTab={(tab) => {
            setInspectorOpen(true);
            setInspectorTab(tab);
          }}
          canUndo={canUndo}
          canRedo={canRedo}
          canPaste={Boolean(copiedWidget)}
          showBleed={showBleed}
          formatPainterActive={Boolean(formatPainterStyle)}
          commentsCount={activePageCommentsCount}
          wordCount={bookWordCount}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onToggleBleed={() => setShowBleed((v) => !v)}
          onAutoReflowPage={handleAutoReflowPage}
          onOpenToolsModal={(tab) => setToolsModalTab(tab)}
          onUpdateBook={(patch) =>
            updateActiveBook((book) => ({ ...book, ...patch }))
          }
          onUpdatePage={(patch) =>
            updateActivePage((page) => ({ ...page, ...patch }))
          }
          onUpdateSelectedWidget={(patch) => {
            if (selectedWidget) {
              handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, patch);
            }
          }}
          onCopyWidget={handleCopyWidget}
          onPasteWidget={handlePasteWidget}
          onToggleFormatPainter={handleToggleFormatPainter}
          onApplyTextStylePreset={handleApplyTextStylePreset}
          onApplyBulletStyle={handleApplyBulletStyle}
          onApplyNumberingStyle={handleApplyNumberingStyle}
          onQuickAddWidget={handleQuickAddWidget}
          onInsertShape={handleInsertShape}
          onInsertSpecialGraphic={handleInsertSpecialGraphic}
          onOpenSpecialLibrary={handleOpenSpecialLibrary}
          onOpenFormatPane={() => {
            setInspectorOpen(true);
            setInspectorTab("format");
          }}
          onBringLayerSelected={(dir) => {
            if (selectedWidget) {
              handleBringLayerOnPage(activePage.id, selectedWidget.id, dir);
            }
          }}
          onDuplicateSelected={() => {
            if (selectedWidget) {
              handleDuplicateWidgetOnPage(activePage.id, selectedWidget.id);
            }
          }}
          onDeleteSelected={() => {
            if (selectedWidget) {
              handleDeleteWidgetOnPage(activePage.id, selectedWidget.id);
            }
          }}
          onInsertImageDataUrl={handleInsertImageDataUrl}
          onInsertSymbol={handleInsertSymbol}
          onAddPageFromTemplate={handleAddPageFromTemplate}
          onInsertPageBreak={handleInsertPageBreak}
          onInsertSectionBreak={handleInsertSectionBreak}
          onOpenAddPageModal={() => setAddPageModalOpen(true)}
          onSyncAndJumpToc={handleSyncAndJumpToc}
          onAddCaption={handleAddCaption}
          onInsertIllustrationTable={handleInsertIllustrationTable}
          onInsertIndexBlock={handleInsertIndexBlock}
          onOpenReview={(tab) => setReviewDrawerTab(tab)}
          onToggleTrackChanges={() =>
            updateActiveBook((b) => ({
              ...b,
              trackChangesEnabled: !b.trackChangesEnabled,
            }))
          }
          onOpenPreview={() => setActiveView("preview")}
          onExportWord={() => handleExportWord(activeBook)}
          onExportEpub={() => handleExportEpub(activeBook)}
          onExportHtml={() => handleExportHtml(activeBook)}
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
          onCreateQuickTemplate={handleCreateNewBook}
          onUpdateBookById={handleUpdateBookById}
          onDuplicate={handleDuplicateBook}
          onDelete={handleDeleteBook}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onImportDocumentFile={(file) => handleImportDocumentFile(file)}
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
            aria-label="Zone de mise en page libre"
            className="flex-1 min-w-0 min-h-0 bg-[#e6e6e6] flex flex-col relative overflow-hidden"
          >
            {showRuler && (
              <div className="no-print h-5 bg-[#f3f2f1] border-b border-[#d4d4d8] flex items-end pl-5 shrink-0 select-none overflow-hidden">
                <div className="flex-1 flex items-end justify-between px-6 font-mono text-[9px] text-zinc-500 tabular-nums">
                  {rulerHTicks.map((n) => (
                    <div key={n} className="flex flex-col items-center">
                      <span>{n}</span>
                      <span className="w-px h-1.5 bg-zinc-400" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex-1 min-h-0 flex overflow-hidden relative">
              {showRuler && (
                <div className="no-print w-5 bg-[#f3f2f1] border-r border-[#d4d4d8] hidden sm:flex flex-col justify-between py-6 items-end pr-0.5 shrink-0 select-none font-mono text-[8.5px] text-zinc-500 tabular-nums">
                  {rulerVTicks.map((n) => (
                    <div key={n} className="flex items-center gap-0.5">
                      <span>{n}</span>
                      <span className="h-px w-1 bg-zinc-400" />
                    </div>
                  ))}
                </div>
              )}

              <div
                className="flex-1 overflow-auto p-5 sm:p-7 flex justify-center items-start"
                onClick={() => {
                  setSelectedWidgetId(null);
                  setFormatPainterStyle(null);
                }}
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
                      showBleed={showBleed}
                      interactive={true}
                      isActiveSheet={sheetPage.id === activePage.id}
                      selectedWidgetId={selectedWidgetId}
                      formatPainterActive={Boolean(formatPainterStyle)}
                      pageCommentsCount={
                        (activeBook.comments ?? []).filter(
                          (c) => c.pageId === sheetPage.id && !c.resolved
                        ).length
                      }
                      chapterLabel={autoNumbering.chapterByPageId[sheetPage.id]}
                      exerciseNumberByWidgetId={autoNumbering.exerciseNumberByWidgetId}
                      figureNumberByWidgetId={autoNumbering.figureNumberByWidgetId}
                      onActivatePage={() => setActivePageId(sheetPage.id)}
                      onSelectWidget={(wId) =>
                        handleSelectWidgetWithPainter(sheetPage.id, wId)
                      }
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
                      onDropNewSpecialGraphic={(graphicId, x, y) =>
                        handleDropNewSpecialGraphicOnPage(sheetPage.id, graphicId, x, y)
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {inspectorOpen && (
            <WidgetInspector
              book={activeBook}
              page={activePage}
              selectedWidget={selectedWidget}
              inspectorTab={inspectorTab}
              personalLibrary={personalLibrary}
              onChangeInspectorTab={setInspectorTab}
              onClose={() => setInspectorOpen(false)}
              onUpdateBook={(patch) =>
                updateActiveBook((book) => ({ ...book, ...patch }))
              }
              onUpdatePage={(patch) =>
                updateActivePage((page) => ({ ...page, ...patch }))
              }
              onInsertWidgetType={handleQuickAddWidget}
              onInsertSpecialGraphic={handleInsertSpecialGraphic}
              libraryNavigationRequest={libraryNavigationRequest}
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
              onSaveToPersonalLibrary={handleSaveToPersonalLibrary}
              onDeleteSavedWidget={handleDeleteSavedWidget}
            />
          )}
        </main>
      )}

      {/* Microsoft Word-style Bottom Status Bar */}
      {activeView === "editor" && activeBook && activePage && (
        <footer
          data-testid="word-status-bar"
          className="no-print h-7 bg-[#f3f2f1] border-t border-[#d4d4d8] px-3 flex items-center justify-between gap-3 text-[11px] text-zinc-700 shrink-0 select-none tabular-nums"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1">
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
                className="p-0.5 rounded hover:bg-black/5 disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="font-medium whitespace-nowrap">
                Page {activePageIndex + 1} sur {activeBook.pages.length}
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
                className="p-0.5 rounded hover:bg-black/5 disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <span className="text-zinc-300">|</span>
            <span className="whitespace-nowrap">
              {bookWordCount.toLocaleString("fr-FR")} mots
            </span>
            <span className="hidden sm:inline text-zinc-300">|</span>
            <span className="hidden sm:inline text-zinc-500 truncate">
              Format {activeBook.pageSize ?? "A4"}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-0.5">
              <button
                type="button"
                title="Mode Page"
                aria-label="Mode Page"
                onClick={() => setViewMode("page")}
                className={`p-1 rounded cursor-pointer ${
                  viewMode === "page"
                    ? "bg-white text-[#2b579a] shadow-xs"
                    : "text-zinc-600 hover:bg-black/5"
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                title="Mode Lecture"
                aria-label="Mode Lecture"
                onClick={() => setViewMode("reading")}
                className={`p-1 rounded cursor-pointer ${
                  viewMode === "reading"
                    ? "bg-white text-[#2b579a] shadow-xs"
                    : "text-zinc-600 hover:bg-black/5"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                title="Mode Web"
                aria-label="Mode Web"
                onClick={() => setViewMode("web")}
                className={`p-1 rounded cursor-pointer ${
                  viewMode === "web"
                    ? "bg-white text-[#2b579a] shadow-xs"
                    : "text-zinc-600 hover:bg-black/5"
                }`}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <span className="hidden md:inline text-zinc-300">|</span>

            <div className="hidden md:flex items-center gap-0.5">
              <button
                type="button"
                title="Afficher 1 page"
                aria-label="Afficher 1 page"
                onClick={() => handleChangeSpreadMode("single")}
                className={`p-1 rounded cursor-pointer ${
                  spreadMode === "single"
                    ? "bg-white text-[#2b579a] shadow-xs"
                    : "text-zinc-600 hover:bg-black/5"
                }`}
              >
                <Square className="w-3 h-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                title="Afficher 2 pages côte à côte"
                aria-label="Afficher 2 pages"
                onClick={() => handleChangeSpreadMode("spread")}
                className={`p-1 rounded cursor-pointer ${
                  spreadMode === "spread"
                    ? "bg-white text-[#2b579a] shadow-xs"
                    : "text-zinc-600 hover:bg-black/5"
                }`}
              >
                <Columns2 className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Zoom arrière"
                onClick={() => setZoom((z) => Math.max(40, z - 10))}
                className="p-0.5 rounded hover:bg-black/5 cursor-pointer"
              >
                <Minus className="w-3 h-3" aria-hidden="true" />
              </button>
              <input
                type="range"
                aria-label="Curseur de zoom"
                min={40}
                max={130}
                step={2}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-20 sm:w-24 accent-[#2b579a] cursor-pointer"
              />
              <button
                type="button"
                aria-label="Zoom avant"
                onClick={() => setZoom((z) => Math.min(130, z + 10))}
                className="p-0.5 rounded hover:bg-black/5 cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
              </button>
              <span className="w-9 text-right font-mono font-medium">{zoom}%</span>
            </div>
          </div>
        </footer>
      )}

      {activeView === "editor" && activeBook && activePage && (
        <ReviewDrawer
          activeTab={reviewDrawerTab}
          book={activeBook}
          activePage={activePage}
          selectedWidgetContent={selectedWidget?.content}
          onClose={() => setReviewDrawerTab(null)}
          onChangeTab={setReviewDrawerTab}
          onAutoFixTypography={handleAutoFixTypography}
          onSelectWidget={(wId) => {
            setSelectedWidgetId(wId);
            setInspectorTab("format");
          }}
          onAddComment={handleAddComment}
          onToggleResolveComment={handleToggleResolveComment}
          onDeleteComment={handleDeleteComment}
          onToggleTrackChanges={() =>
            updateActiveBook((b) => ({
              ...b,
              trackChangesEnabled: !b.trackChangesEnabled,
            }))
          }
          onClearChangeLog={() =>
            updateActiveBook((b) => ({ ...b, changeLog: [] }))
          }
          onApplyTranslation={
            selectedWidget
              ? (translated) =>
                  handleUpdateWidgetOnPage(activePage.id, selectedWidget.id, {
                    content: translated,
                  })
              : undefined
          }
        />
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
          onExportHtml={() => handleExportHtml(activeBook)}
          onExportJson={() => handleExportJson(activeBook.id)}
        />
      )}

      {activeBook && activePage && (
        <QualityAndToolsModal
          activeTab={toolsModalTab}
          book={activeBook}
          activePage={activePage}
          onClose={() => setToolsModalTab(null)}
          onChangeTab={setToolsModalTab}
          onJumpToPage={(pageId, widgetId) => {
            setActivePageId(pageId);
            setSelectedWidgetId(widgetId ?? null);
            setToolsModalTab(null);
          }}
          onUpdateBookState={(updated) => updateActiveBook(() => updated)}
          onAppendPaginatedPages={handleAddGeneratedChapter}
        />
      )}

      <NewBookModal
        isOpen={newBookModalOpen}
        onClose={() => setNewBookModalOpen(false)}
        onSubmit={handleCreateNewBook}
        onCreatedFullBook={handleCreatedFullBook}
        onImportDocumentFile={handleImportDocumentFile}
        onImportJson={handleImportJson}
      />

      <PageTemplateModal
        isOpen={addPageModalOpen}
        onClose={() => setAddPageModalOpen(false)}
        onSelectTemplate={handleAddPageFromTemplate}
      />
    </div>
  );
}
