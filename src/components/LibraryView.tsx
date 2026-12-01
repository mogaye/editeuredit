import { useMemo, useRef, useState } from "react";
import {
  Archive,
  BookOpen,
  Check,
  Copy,
  Download,
  Eye,
  FilePlus2,
  FolderOpen,
  Pencil,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import type { NewTextbookInput, ProjectStatus, Textbook } from "../types/textbook";
import {
  COLLECTION_THEMES,
  PAGE_SIZE_META,
  getBookCompletionProgress,
} from "../utils/pageLogic";

interface LibraryViewProps {
  textbooks: Textbook[];
  activeBookId: string | null;
  onOpenEditor: (bookId: string) => void;
  onOpenPreview: (bookId: string) => void;
  onCreateNew: () => void;
  onCreateQuickTemplate: (input: NewTextbookInput) => void;
  onUpdateBookById: (bookId: string, patch: Partial<Textbook>) => void;
  onDuplicate: (bookId: string) => void;
  onDelete: (bookId: string) => void;
  onExportJson: (bookId: string) => void;
  onImportJson: (jsonText: string) => void;
  onImportDocumentFile: (file: File) => Promise<void>;
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  brouillon: "Brouillon",
  en_cours: "En cours",
  termine: "Terminé",
  publie: "Publié",
};

type ViewFilter = "active" | "favorites" | "archived" | ProjectStatus;
type SortMode = "recent" | "title" | "pages";

export function LibraryView({
  textbooks,
  activeBookId,
  onOpenEditor,
  onOpenPreview,
  onCreateNew,
  onCreateQuickTemplate,
  onUpdateBookById,
  onDuplicate,
  onDelete,
  onExportJson,
  onImportJson,
  onImportDocumentFile,
}: LibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewFilter, setViewFilter] = useState<ViewFilter>("active");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const storageKb = useMemo(() => {
    try {
      const bytes = new Blob([JSON.stringify(textbooks)]).size;
      return Math.max(1, Math.round(bytes / 1024));
    } catch {
      return 12;
    }
  }, [textbooks]);

  const storageLimitKb = 5120;
  const storagePct = Math.min(100, Math.max(2, Math.round((storageKb / storageLimitKb) * 100)));

  const subjects = useMemo(() => {
    const set = new Set<string>();
    for (const b of textbooks) {
      if (b.subject?.trim()) set.add(b.subject.trim());
    }
    return Array.from(set);
  }, [textbooks]);

  const folders = useMemo(() => {
    const set = new Set<string>();
    for (const b of textbooks) {
      if (b.folder?.trim()) set.add(b.folder.trim());
    }
    return Array.from(set);
  }, [textbooks]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = textbooks.filter((book) => {
      if (viewFilter === "archived") {
        if (!book.archived) return false;
      } else {
        if (book.archived) return false;
        if (viewFilter === "favorites" && !book.favorite) return false;
        if (
          viewFilter !== "active" &&
          viewFilter !== "favorites" &&
          (book.status ?? "brouillon") !== viewFilter
        ) {
          return false;
        }
      }

      if (subjectFilter !== "all" && book.subject.trim() !== subjectFilter) return false;
      if (folderFilter !== "all" && (book.folder?.trim() || "") !== folderFilter) return false;

      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.subject.toLowerCase().includes(q) ||
        book.gradeLevel.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        (book.isbn ?? "").toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === "title") return a.title.localeCompare(b.title, "fr");
      if (sortMode === "pages") return b.pages.length - a.pages.length;
      return (b.updatedAt || "").localeCompare(a.updatedAt || "");
    });
  }, [textbooks, viewFilter, subjectFilter, folderFilter, searchQuery, sortMode]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImporting(true);
    try {
      if (file.name.toLowerCase().endsWith(".json")) {
        const text = await file.text();
        onImportJson(text);
      } else {
        await onImportDocumentFile(file);
      }
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Impossible d'importer ce fichier."
      );
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  };

  const commitRename = (bookId: string) => {
    const trimmed = renameValue.trim();
    if (trimmed) {
      onUpdateBookById(bookId, { title: trimmed });
    }
    setRenamingId(null);
  };

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-700 mb-1.5">
            Studio d'édition et de mise en page scolaire
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Vos manuels et projets
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Créez, importez (Word, PDF, JSON), organisez par dossier et exportez en PDF imprimeur, Word, ePub ou HTML.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-600 min-w-[164px]">
            <div className="flex items-center justify-between gap-2 tabular-nums">
              <span>Stockage local</span>
              <span className="font-mono font-semibold text-slate-800">{storageKb} Ko</span>
            </div>
            <div className="mt-1 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-700" style={{ width: `${storagePct}%` }} />
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.docx,.doc,.html,.htm,.txt,.pdf"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Importer un fichier manuel"
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{importing ? "Import..." : "Importer Word / PDF / JSON"}</span>
          </button>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nouveau manuel</span>
          </button>
        </div>
      </div>

      {/* Quick Start Templates */}
      <section aria-label="Modèles rapides" className="mt-6">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Démarrage rapide par format & modèle
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: "Manuel scolaire complet",
              desc: "A4 · 18 pages structurées · Sommaire auto",
              input: {
                title: "Nouveau Manuel Scolaire",
                subject: "Mathématiques",
                gradeLevel: "CM2",
                pageSize: "A4" as const,
                collectionTheme: "maths" as const,
                starterPack: "complete" as const,
              },
            },
            {
              label: "Édition B5 (176 × 250 mm)",
              desc: "B5 · Format éditeur classique · Couverture & cours",
              input: {
                title: "Précis de Français",
                subject: "Français",
                gradeLevel: "4e",
                pageSize: "B5" as const,
                collectionTheme: "francais" as const,
                starterPack: "complete" as const,
              },
            },
            {
              label: "Manuel 17 × 24 cm Sciences",
              desc: "17 × 24 cm · Fiches expériences & schémas",
              input: {
                title: "Sciences Physiques & SVT",
                subject: "Sciences",
                gradeLevel: "3e",
                pageSize: "17x24" as const,
                collectionTheme: "sciences" as const,
                starterPack: "complete" as const,
              },
            },
            {
              label: "Cahier libre vierge",
              desc: "A4 · 2 feuilles blanches · Mise en page libre",
              input: {
                title: "Cahier Pédagogique Libre",
                subject: "Histoire",
                gradeLevel: "5e",
                pageSize: "A4" as const,
                collectionTheme: "histoire" as const,
                starterPack: "blank" as const,
              },
            },
          ].map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => onCreateQuickTemplate(tpl.input)}
              className="text-left p-3.5 bg-white border border-slate-200 hover:border-blue-600 rounded-xl transition-colors cursor-pointer group"
            >
              <p className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 truncate">
                {tpl.label}
              </p>
              <p className="text-[11px] text-slate-500 mt-1 truncate">{tpl.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Filters & Search Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "active", label: "Tous" },
              { id: "favorites", label: "Favoris" },
              { id: "brouillon", label: "Brouillon" },
              { id: "en_cours", label: "En cours" },
              { id: "termine", label: "Terminé" },
              { id: "publie", label: "Publié" },
              { id: "archived", label: "Archivés" },
            ] as { id: ViewFilter; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              data-testid={`library-filter-${f.id}`}
              onClick={() => setViewFilter(f.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                viewFilter === f.id
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher titre, matière, ISBN..."
              aria-label="Rechercher les manuels"
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 w-64"
            />
          </div>

          {subjects.length > 0 && (
            <select
              aria-label="Filtrer par matière"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
            >
              <option value="all">Toutes matières</option>
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}

          {folders.length > 0 && (
            <select
              aria-label="Filtrer par dossier"
              value={folderFilter}
              onChange={(e) => setFolderFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
            >
              <option value="all">Tous dossiers</option>
              {folders.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Trier les manuels"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
          >
            <option value="recent">Plus récents</option>
            <option value="title">Ordre alphabétique</option>
            <option value="pages">Nombre de pages</option>
          </select>
        </div>
      </div>

      {importError && (
        <div
          role="alert"
          className="mt-5 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 flex items-center justify-between"
        >
          <span>{importError}</span>
          <button
            type="button"
            onClick={() => setImportError(null)}
            className="text-xs font-medium underline ml-4 cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}

      {filteredBooks.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-4" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-slate-900">
            Aucun manuel dans cette vue
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Modifiez vos filtres ou créez un nouveau manuel scolaire pour démarrer.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" aria-hidden="true" />
            <span>Créer un manuel</span>
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBooks.map((book) => {
            const isActive = book.id === activeBookId;
            const totalBlocks = book.pages.reduce((sum, p) => sum + p.widgets.length, 0);
            const metaLine = [book.subject, book.gradeLevel].filter(Boolean).join(" · ");
            const theme = COLLECTION_THEMES[book.collectionTheme] ?? COLLECTION_THEMES.maths;
            const status = book.status ?? "brouillon";
            const progress = getBookCompletionProgress(book);
            const formatLabel = PAGE_SIZE_META[book.pageSize ?? "A4"]?.label.split(" ")[0] ?? "A4";
            const isRenaming = renamingId === book.id;

            return (
              <article
                key={book.id}
                data-testid={`book-card-${book.id}`}
                className={`bg-white border rounded-xl overflow-hidden flex flex-col transition-colors ${
                  isActive
                    ? "border-blue-700 ring-1 ring-blue-700/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="h-36 bg-zinc-50 border-b border-slate-100 p-4 flex items-center justify-center relative">
                  <div className="w-full h-full bg-white border border-zinc-200 rounded-md shadow-xs overflow-hidden flex flex-col justify-between">
                    <div className="h-2 w-full" style={{ backgroundColor: theme.primaryHex }} />
                    <div className="px-4 py-2.5 flex-1 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-zinc-500">
                        <span className="truncate">{metaLine || "Feuille libre"}</span>
                        <span className="font-mono shrink-0">{formatLabel}</span>
                      </div>
                      <div>
                        <h3 className="font-serif text-base font-semibold text-zinc-900 leading-tight truncate">
                          {book.title}
                        </h3>
                        {book.subtitle && (
                          <p className="text-xs text-zinc-500 truncate mt-0.5">{book.subtitle}</p>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono tabular-nums">
                        <span>
                          {totalBlocks === 0
                            ? "Pages vierges"
                            : `${totalBlocks} ${totalBlocks > 1 ? "éléments" : "élément"}`}
                        </span>
                        <span>{progress}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-0.5 w-full bg-slate-100">
                  <div
                    className="h-full transition-all"
                    style={{ width: `${progress}%`, backgroundColor: theme.primaryHex }}
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    {isRenaming ? (
                      <div className="flex-1 flex items-center gap-1">
                        <input
                          type="text"
                          value={renameValue}
                          autoFocus
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRename(book.id);
                            if (e.key === "Escape") setRenamingId(null);
                          }}
                          className="flex-1 px-2 py-0.5 text-xs border border-blue-600 rounded focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(book.id)}
                          aria-label="Valider le nom"
                          className="p-1 text-emerald-700 hover:bg-emerald-50 rounded cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(book.id);
                          setRenameValue(book.title);
                        }}
                        title="Cliquer pour renommer"
                        className="text-sm font-semibold text-slate-900 hover:text-blue-700 text-left truncate flex-1 cursor-pointer"
                      >
                        {book.title}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onUpdateBookById(book.id, { favorite: !book.favorite })}
                      aria-label={book.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                      className={`p-1 rounded cursor-pointer ${
                        book.favorite ? "text-amber-500" : "text-slate-300 hover:text-amber-500"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${book.favorite ? "fill-amber-400" : ""}`} />
                    </button>
                  </div>

                  {/* Clean unboxed single metadata line (zero pills) */}
                  <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 tabular-nums">
                    <span>{STATUS_LABELS[status]}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {book.pages.length} {book.pages.length > 1 ? "pages" : "page"}
                    </span>
                    {book.folder && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <FolderOpen className="w-3 h-3" aria-hidden="true" />
                          {book.folder}
                        </span>
                      </>
                    )}
                    {book.academicYear && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{book.academicYear}</span>
                      </>
                    )}
                  </div>

                  {/* Status & Folder inline quick controls */}
                  <div className="mt-3 flex items-center gap-2 text-[11px]">
                    <select
                      aria-label={`Statut de ${book.title}`}
                      value={status}
                      onChange={(e) =>
                        onUpdateBookById(book.id, { status: e.target.value as ProjectStatus })
                      }
                      className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-700 cursor-pointer"
                    >
                      <option value="brouillon">Brouillon</option>
                      <option value="en_cours">En cours</option>
                      <option value="termine">Terminé</option>
                      <option value="publie">Publié</option>
                    </select>
                    <input
                      type="text"
                      value={book.folder ?? ""}
                      onChange={(e) => onUpdateBookById(book.id, { folder: e.target.value })}
                      placeholder="Dossier..."
                      aria-label={`Dossier de ${book.title}`}
                      className="flex-1 min-w-0 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-700 placeholder:text-slate-400"
                    />
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenEditor(book.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Éditer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenPreview(book.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Aperçu</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onDuplicate(book.id)}
                        aria-label={`Dupliquer ${book.title}`}
                        title="Dupliquer"
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportJson(book.id)}
                        aria-label={`Exporter ${book.title} en JSON`}
                        title="Exporter JSON"
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateBookById(book.id, { archived: !book.archived })}
                        aria-label={book.archived ? `Désarchiver ${book.title}` : `Archiver ${book.title}`}
                        title={book.archived ? "Désarchiver" : "Archiver"}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      {confirmDeleteId === book.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(book.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                        >
                          Confirmer
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(book.id)}
                          aria-label={`Supprimer ${book.title}`}
                          title="Supprimer"
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
