import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Globe,
  Square,
} from "lucide-react";
import type { Textbook } from "../types/textbook";
import {
  computeAutoNumbering,
  getSpreadPageIndices,
} from "../utils/pageLogic";
import { PageRenderer } from "./PageRenderer";

interface ReadingModeViewProps {
  book: Textbook;
  mode: "reading" | "web";
  initialPageIndex: number;
  onExit: () => void;
  onSwitchMode: (mode: "reading" | "web") => void;
}

export function ReadingModeView({
  book,
  mode,
  initialPageIndex,
  onExit,
  onSwitchMode,
}: ReadingModeViewProps) {
  const [pageIndex, setPageIndex] = useState(
    Math.max(0, Math.min(book.pages.length - 1, initialPageIndex))
  );
  const [spread, setSpread] = useState(true);
  const numbering = useMemo(() => computeAutoNumbering(book), [book]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onExit();
        return;
      }
      if (mode !== "reading") return;
      if (e.key === "ArrowLeft") {
        setPageIndex((i) => Math.max(0, i - (spread ? 2 : 1)));
      } else if (e.key === "ArrowRight") {
        setPageIndex((i) => Math.min(book.pages.length - 1, i + (spread ? 2 : 1)));
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [book.pages.length, mode, onExit, spread]);

  const readingIndices = useMemo(() => {
    if (!spread) return [pageIndex];
    return getSpreadPageIndices(pageIndex, book.pages.length);
  }, [book.pages.length, pageIndex, spread]);

  if (mode === "web") {
    return (
      <div
        data-testid="web-reading-mode"
        className="min-h-screen bg-[#f4f5f7] text-zinc-900 flex flex-col"
      >
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-zinc-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Revenir à l'éditeur</span>
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{book.title}</p>
              <p className="text-[11px] text-zinc-500 truncate">
                Mode Web continu · {book.pages.length} pages
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Aller à la page"
              value={pageIndex}
              onChange={(e) => {
                const idx = Number(e.target.value);
                setPageIndex(idx);
                const el = document.getElementById(`web-page-${idx}`);
                el?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="px-2.5 py-1.5 text-xs bg-white border border-zinc-300 rounded-md"
            >
              {book.pages.map((p, idx) => (
                <option key={p.id} value={idx}>
                  p. {idx + 1} — {p.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onSwitchMode("reading")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-zinc-300 hover:bg-zinc-50 text-xs font-medium cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mode Lecture</span>
            </button>
          </div>
        </header>

        <div className="max-w-4xl mx-auto w-full px-4 py-8 space-y-8">
          {book.pages.map((page, idx) => (
            <article
              key={page.id}
              id={`web-page-${idx}`}
              className="space-y-2 scroll-mt-20"
            >
              <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
                <span className="font-semibold text-zinc-700">{page.title}</span>
                <span className="font-mono">Page {idx + 1}</span>
              </div>
              <PageRenderer
                book={book}
                page={page}
                pageIndex={idx}
                scale={0.86}
                interactive={false}
                chapterLabel={numbering.chapterByPageId[page.id]}
                exerciseNumberByWidgetId={numbering.exerciseNumberByWidgetId}
                figureNumberByWidgetId={numbering.figureNumberByWidgetId}
              />
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="reading-mode"
      className="min-h-screen bg-[#1f242c] text-zinc-100 flex flex-col"
    >
      <header className="px-5 py-3 bg-[#171b22] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white text-zinc-900 hover:bg-zinc-100 text-xs font-semibold cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Quitter le mode Lecture</span>
          </button>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{book.title}</p>
            <p className="text-[11px] text-zinc-400 truncate">
              {book.subject} · {book.gradeLevel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex bg-white/10 p-0.5 rounded-md">
            <button
              type="button"
              onClick={() => setSpread(false)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer ${
                !spread ? "bg-white text-zinc-900 font-semibold" : "text-zinc-300"
              }`}
            >
              <Square className="w-3 h-3" />
              <span>1 page</span>
            </button>
            <button
              type="button"
              onClick={() => setSpread(true)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer ${
                spread ? "bg-white text-zinc-900 font-semibold" : "text-zinc-300"
              }`}
            >
              <Columns2 className="w-3 h-3" />
              <span>Double page</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSwitchMode("web")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-xs font-medium cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mode Web</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center gap-4 px-4 py-6 overflow-auto">
        <button
          type="button"
          disabled={pageIndex === 0}
          onClick={() => setPageIndex((i) => Math.max(0, i - (spread ? 2 : 1)))}
          aria-label="Page précédente"
          className="p-3 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex flex-wrap xl:flex-nowrap items-center justify-center gap-5">
          {readingIndices.map((idx) => {
            const page = book.pages[idx];
            if (!page) return null;
            return (
              <PageRenderer
                key={page.id}
                book={book}
                page={page}
                pageIndex={idx}
                scale={spread ? 0.68 : 0.82}
                interactive={false}
                chapterLabel={numbering.chapterByPageId[page.id]}
                exerciseNumberByWidgetId={numbering.exerciseNumberByWidgetId}
                figureNumberByWidgetId={numbering.figureNumberByWidgetId}
              />
            );
          })}
        </div>

        <button
          type="button"
          disabled={pageIndex >= book.pages.length - 1}
          onClick={() =>
            setPageIndex((i) => Math.min(book.pages.length - 1, i + (spread ? 2 : 1)))
          }
          aria-label="Page suivante"
          className="p-3 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 cursor-pointer shrink-0"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <footer className="py-2.5 px-6 bg-[#171b22] border-t border-white/10 text-center text-xs text-zinc-400 font-mono tabular-nums">
        Page {readingIndices.map((i) => i + 1).join(" – ")} / {book.pages.length} · Échap pour quitter
      </footer>
    </div>
  );
}
