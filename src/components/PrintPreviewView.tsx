import { useMemo, useState } from "react";
import { ArrowLeft, BookOpen, Download, Eye, EyeOff, FileText, Printer } from "lucide-react";
import type { Textbook } from "../types/textbook";
import { computeAutoNumbering } from "../utils/pageLogic";
import { PageRenderer } from "./PageRenderer";

interface PrintPreviewViewProps {
  book: Textbook;
  onBackToEditor: () => void;
  onToggleShowAnswers: () => void;
  onExportWord: () => void;
  onExportEpub: () => void;
  onExportJson: () => void;
}

export function PrintPreviewView({
  book,
  onBackToEditor,
  onToggleShowAnswers,
  onExportWord,
  onExportEpub,
  onExportJson,
}: PrintPreviewViewProps) {
  const [spreadMode, setSpreadMode] = useState<"single" | "spread">("single");
  const scale = spreadMode === "spread" ? 0.8 : 0.96;
  const showAnswers = book.showAnswers !== false;
  const numbering = useMemo(() => computeAutoNumbering(book), [book]);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="no-print sticky top-11 z-20 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToEditor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retour à l'éditeur</span>
            </button>
            <span className="text-xs text-slate-500 tabular-nums hidden sm:inline">
              {book.pages.length} {book.pages.length > 1 ? "pages" : "page"} · Format A4
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleShowAnswers}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                showAnswers
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              {showAnswers ? (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{showAnswers ? "Mode Enseignant (Corrigés)" : "Mode Élève (Sans corrigés)"}</span>
            </button>

            <div className="hidden lg:inline-flex items-center p-0.5 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setSpreadMode("single")}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  spreadMode === "single"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Page par page</span>
              </button>
              <button
                type="button"
                onClick={() => setSpreadMode("spread")}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  spreadMode === "spread"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Double page</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onExportWord}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Word</span>
            </button>

            <button
              type="button"
              onClick={onExportEpub}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ePub</span>
            </button>

            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>JSON</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PDF haute qualité</span>
            </button>
          </div>
        </div>
      </div>

      <div
        className={`print-only-container mx-auto px-4 py-8 ${
          spreadMode === "spread"
            ? "max-w-[1340px] grid grid-cols-1 xl:grid-cols-2 gap-6 justify-items-center"
            : "max-w-[820px] space-y-8"
        }`}
      >
        {book.pages.map((page, index) => (
          <PageRenderer
            key={page.id}
            book={book}
            page={page}
            pageIndex={index}
            scale={scale}
            interactive={false}
            chapterLabel={numbering.chapterByPageId[page.id]}
            exerciseNumberByWidgetId={numbering.exerciseNumberByWidgetId}
            figureNumberByWidgetId={numbering.figureNumberByWidgetId}
          />
        ))}
      </div>
    </div>
  );
}
