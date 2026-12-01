import { useRef, useState } from "react";
import {
  BookOpen,
  Copy,
  Download,
  Eye,
  FilePlus2,
  Pencil,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import type { Textbook } from "../types/textbook";
import { COLLECTION_THEMES } from "../utils/pageLogic";

interface LibraryViewProps {
  textbooks: Textbook[];
  activeBookId: string | null;
  onOpenEditor: (bookId: string) => void;
  onOpenPreview: (bookId: string) => void;
  onCreateNew: () => void;
  onDuplicate: (bookId: string) => void;
  onDelete: (bookId: string) => void;
  onExportJson: (bookId: string) => void;
  onImportJson: (jsonText: string) => void;
}

export function LibraryView({
  textbooks,
  activeBookId,
  onOpenEditor,
  onOpenPreview,
  onCreateNew,
  onDuplicate,
  onDelete,
  onExportJson,
  onImportJson,
}: LibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredBooks = textbooks.filter((book) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      book.title.toLowerCase().includes(q) ||
      book.subject.toLowerCase().includes(q) ||
      book.gradeLevel.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q)
    );
  });

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      onImportJson(text);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Impossible d'importer ce fichier JSON."
      );
    } finally {
      event.target.value = "";
    }
  };

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-700 mb-2">
            Création de manuels scolaires professionnels
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Vos manuels scolaires
          </h1>
          <p className="mt-2 text-base text-slate-600 leading-relaxed">
            Structurez, rédigez, illustrez et exportez vos manuels complets (A4, PDF, Word, ePub) avec 48 éléments pédagogiques et assistant IA intégré.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par titre, matière, niveau..."
              aria-label="Rechercher les manuels"
              className="pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 w-72"
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Importer un fichier manuel JSON"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Importer JSON</span>
          </button>
        </div>
      </div>

      {importError && (
        <div
          role="alert"
          className="mt-6 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 flex items-center justify-between"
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
        <div className="mt-12 bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-4" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-slate-900">
            Aucun manuel trouvé
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Créez un nouveau manuel complet ou vierge pour commencer votre mise en page.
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
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooks.map((book) => {
            const isActive = book.id === activeBookId;
            const totalBlocks = book.pages.reduce((sum, p) => sum + p.widgets.length, 0);
            const metaLine = [book.subject, book.gradeLevel].filter(Boolean).join(" · ");
            const theme = COLLECTION_THEMES[book.collectionTheme] ?? COLLECTION_THEMES.maths;

            return (
              <article
                key={book.id}
                data-testid={`book-card-${book.id}`}
                className={`bg-white border rounded-xl overflow-hidden flex flex-col transition-colors ${
                  isActive ? "border-blue-700 ring-1 ring-blue-700/20" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="h-40 bg-zinc-50 border-b border-slate-100 p-5 flex items-center justify-center">
                  <div className="w-full h-full bg-white border border-zinc-200 rounded-md shadow-xs overflow-hidden flex flex-col justify-between">
                    <div className="h-2 w-full" style={{ backgroundColor: theme.primaryHex }} />
                    <div className="px-4 py-2.5 flex-1 flex flex-col justify-between">
                      <span className="text-[11px] font-medium text-zinc-500 truncate">
                        {metaLine || "Feuille A4 libre"}
                      </span>
                      <div>
                        <h2 className="font-serif text-lg font-semibold text-zinc-900 leading-tight truncate">
                          {book.title}
                        </h2>
                        {book.subtitle && (
                          <p className="text-xs text-zinc-500 truncate mt-0.5">
                            {book.subtitle}
                          </p>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                        {totalBlocks === 0
                          ? "Pages vierges"
                          : `${totalBlocks} ${totalBlocks > 1 ? "éléments" : "élément"}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {book.title}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                    <span>
                      {book.pages.length} {book.pages.length > 1 ? "pages" : "page"}
                    </span>
                    {book.country && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{book.country}</span>
                      </>
                    )}
                    {book.academicYear && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{book.academicYear}</span>
                      </>
                    )}
                  </div>
                  {(book.author || book.schoolName) && (
                    <p className="mt-1 text-xs text-slate-500 truncate">
                      {[book.author, book.schoolName].filter(Boolean).join(" — ")}
                    </p>
                  )}

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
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

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onDuplicate(book.id)}
                        aria-label={`Dupliquer ${book.title}`}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportJson(book.id)}
                        aria-label={`Exporter ${book.title} en JSON`}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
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
                          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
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
