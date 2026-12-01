import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Box,
  Crop,
  Download,
  Eye,
  EyeOff,
  FileText,
  Printer,
} from "lucide-react";
import type { Textbook } from "../types/textbook";
import {
  COLLECTION_THEMES,
  PAGE_SIZE_META,
  calculateSpineWidthMm,
  computeAutoNumbering,
} from "../utils/pageLogic";
import { PageRenderer } from "./PageRenderer";

interface PrintPreviewViewProps {
  book: Textbook;
  onBackToEditor: () => void;
  onToggleShowAnswers: () => void;
  onExportWord: () => void;
  onExportEpub: () => void;
  onExportHtml: () => void;
  onExportJson: () => void;
}

export function PrintPreviewView({
  book,
  onBackToEditor,
  onToggleShowAnswers,
  onExportWord,
  onExportEpub,
  onExportHtml,
  onExportJson,
}: PrintPreviewViewProps) {
  const [spreadMode, setSpreadMode] = useState<"single" | "spread" | "mockup">("single");
  const [showBleedMarks, setShowBleedMarks] = useState(false);
  const [paperGsm, setPaperGsm] = useState<number>(90);
  const [bookOpen3d, setBookOpen3d] = useState(false);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(book.pages.length);

  const scale = spreadMode === "spread" ? 0.8 : 0.96;
  const showAnswers = book.showAnswers !== false;
  const numbering = useMemo(() => computeAutoNumbering(book), [book]);
  const spineMm = calculateSpineWidthMm(book.pages.length, paperGsm);
  const theme = COLLECTION_THEMES[book.collectionTheme] ?? COLLECTION_THEMES.maths;
  const sizeMeta = PAGE_SIZE_META[book.pageSize ?? "A4"];

  const visiblePages = useMemo(() => {
    const startIdx = Math.max(0, Math.min(book.pages.length - 1, rangeStart - 1));
    const endIdx = Math.max(startIdx, Math.min(book.pages.length - 1, rangeEnd - 1));
    return book.pages
      .map((page, index) => ({ page, index }))
      .filter(({ index }) => index >= startIdx && index <= endIdx);
  }, [book.pages, rangeStart, rangeEnd]);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="no-print sticky top-11 z-20 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToEditor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retour à l'éditeur</span>
            </button>
            <span className="text-xs text-slate-500 tabular-nums hidden md:inline">
              {book.pages.length} p. · {sizeMeta.label} · Dos {spineMm} mm
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Page range */}
            <div className="hidden xl:inline-flex items-center gap-1 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
              <span>Pages</span>
              <input
                type="number"
                min={1}
                max={book.pages.length}
                value={rangeStart}
                onChange={(e) => setRangeStart(Number(e.target.value) || 1)}
                aria-label="Page de début"
                className="w-11 px-1 text-center font-mono bg-white border border-slate-200 rounded"
              />
              <span>–</span>
              <input
                type="number"
                min={1}
                max={book.pages.length}
                value={rangeEnd}
                onChange={(e) => setRangeEnd(Number(e.target.value) || book.pages.length)}
                aria-label="Page de fin"
                className="w-11 px-1 text-center font-mono bg-white border border-slate-200 rounded"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowBleedMarks((v) => !v)}
              aria-pressed={showBleedMarks}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                showBleedMarks
                  ? "bg-rose-50 border-rose-200 text-rose-800"
                  : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <Crop className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Fonds perdus</span>
            </button>

            <button
              type="button"
              onClick={onToggleShowAnswers}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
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
              <span>{showAnswers ? "Corrigés" : "Élève"}</span>
            </button>

            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setSpreadMode("single")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  spreadMode === "single"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>1 page</span>
              </button>
              <button
                type="button"
                onClick={() => setSpreadMode("spread")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  spreadMode === "spread"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Double</span>
              </button>
              <button
                type="button"
                data-testid="preview-mockup-tab"
                onClick={() => setSpreadMode("mockup")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  spreadMode === "mockup"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Maquette 2D/3D</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onExportWord}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Word</span>
            </button>

            <button
              type="button"
              onClick={onExportEpub}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ePub</span>
            </button>

            <button
              type="button"
              onClick={onExportHtml}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>HTML</span>
            </button>

            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>JSON</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PDF haute qualité</span>
            </button>
          </div>
        </div>
      </div>

      {spreadMode === "mockup" ? (
        <div className="max-w-[1160px] mx-auto px-6 py-10 space-y-8">
          {/* Spine Calculator & Specs */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-lg font-semibold text-slate-900">
                Couverture complète (4e · Dos · 1re) & Prévisualisation 3D
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Largeur totale à plat :{" "}
                {Math.round((sizeMeta.widthMm * 2 + spineMm) * 10) / 10} mm × {sizeMeta.heightMm} mm ·
                Dos calculé : <strong>{spineMm} mm</strong> ({book.pages.length} pages · {book.colorMode === "cmyk" ? "CMJN" : "RVB"})
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs text-slate-600 flex items-center gap-1.5">
                <span>Grammage papier :</span>
                <select
                  value={paperGsm}
                  onChange={(e) => setPaperGsm(Number(e.target.value))}
                  className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-mono"
                >
                  <option value={80}>80 g/m² (standard)</option>
                  <option value={90}>90 g/m² (scolaire)</option>
                  <option value={115}>115 g/m² (couché)</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => setBookOpen3d((v) => !v)}
                className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                {bookOpen3d ? "Vue fermée 3D" : "Ouvrir le livre 3D"}
              </button>
            </div>
          </div>

          {/* 2D Flat Cover + Spine + Back */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
            <p className="text-xs font-semibold text-slate-500 mb-4 uppercase tracking-wider">
              Gabarit de couverture à plat (2D Imprimeur · Fond perdu {book.bleedMm ?? 3} mm)
            </p>
            <div className="flex items-stretch justify-center min-w-[680px]">
              {/* Back Cover */}
              <div
                className="w-72 h-96 border border-slate-300 p-6 flex flex-col justify-between bg-slate-50"
                style={{ borderColor: theme.primaryHex }}
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: theme.primaryHex }}>
                    {book.subject} · {book.gradeLevel}
                  </p>
                  <h3 className="font-serif text-lg font-bold text-slate-900 mt-2">{book.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {book.subtitle || "Ouvrage pédagogique structuré, exercices progressifs et fiches de synthèse."}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-200 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                  <span>{book.publisher || "Atelier Manuel"}</span>
                  <span>{book.isbn ? `ISBN ${book.isbn}` : "978-2-XXXX-XXXX-X"}</span>
                </div>
              </div>

              {/* Spine */}
              <div
                className="flex items-center justify-center text-white font-semibold text-xs select-none border-y border-slate-300"
                style={{
                  width: `${Math.max(26, Math.round(spineMm * 2.2))}px`,
                  backgroundColor: theme.primaryHex,
                }}
              >
                <span className="[writing-mode:vertical-rl] rotate-180 truncate max-h-80 tracking-wide">
                  {book.title} — {book.gradeLevel}
                </span>
              </div>

              {/* Front Cover */}
              <div
                className="w-72 h-96 p-6 flex flex-col justify-between text-white shadow-md"
                style={{ backgroundColor: theme.primaryHex }}
              >
                <div>
                  <span className="inline-block px-2 py-0.5 bg-white/15 rounded text-[11px] font-medium">
                    {book.gradeLevel} · {book.subject}
                  </span>
                  <h3 className="font-serif text-2xl font-bold leading-tight mt-4">{book.title}</h3>
                  {book.subtitle && <p className="text-xs text-white/80 mt-2">{book.subtitle}</p>}
                </div>
                <div className="text-xs text-white/85">
                  <p className="font-semibold">{book.author}</p>
                  <p className="text-[11px] text-white/70">{book.academicYear}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3D Interactive Book Preview */}
          <div className="bg-slate-900 rounded-2xl p-10 flex flex-col items-center justify-center min-h-[380px] text-white">
            <p className="text-xs text-slate-400 mb-6 uppercase tracking-wider">
              Simulation 3D du volume ({bookOpen3d ? "Livre ouvert" : "Couverture reliée"})
            </p>
            {!bookOpen3d ? (
              <div
                className="relative w-64 h-88 rounded-r-lg shadow-2xl flex transition-transform duration-500"
                style={{
                  backgroundColor: theme.primaryHex,
                  transform: "perspective(1100px) rotateY(-22deg) rotateX(4deg)",
                  boxShadow: "16px 20px 40px rgba(0,0,0,0.5)",
                }}
              >
                <div className="w-4 h-full bg-black/25 rounded-l-xs shrink-0" />
                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/75">{book.subject}</p>
                    <h3 className="font-serif text-2xl font-bold leading-tight mt-2">{book.title}</h3>
                    <p className="text-xs text-white/80 mt-2">{book.gradeLevel}</p>
                  </div>
                  <div className="text-xs text-white/80 border-t border-white/20 pt-3">
                    <p>{book.author || "Édition scolaire"}</p>
                    <p className="text-[10.5px] text-white/60 font-mono mt-0.5">{book.pages.length} pages</p>
                  </div>
                </div>
                <div className="w-2.5 h-[96%] my-auto bg-gradient-to-r from-slate-200 to-white rounded-r-xs" />
              </div>
            ) : (
              <div
                className="flex items-stretch shadow-2xl"
                style={{ transform: "perspective(1200px) rotateX(8deg)" }}
              >
                <div className="w-64 h-80 bg-white text-slate-900 p-5 rounded-l-md border-r border-slate-200 flex flex-col justify-between">
                  <p className="text-[10px] font-mono text-slate-400">{book.title}</p>
                  <div>
                    <h4 className="font-serif text-base font-semibold text-slate-900">
                      {book.pages[1]?.title || "Sommaire"}
                    </h4>
                    <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                      Aperçu de la page de gauche avec marges {book.margins ?? "normal"} et foliotage.
                    </p>
                  </div>
                  <p className="text-[10px] font-mono text-slate-400">Page 2</p>
                </div>
                <div className="w-3 bg-gradient-to-r from-slate-300 via-slate-100 to-slate-300" />
                <div className="w-64 h-80 bg-white text-slate-900 p-5 rounded-r-md flex flex-col justify-between">
                  <p className="text-[10px] font-mono text-slate-400 text-right">{book.subject}</p>
                  <div>
                    <h4 className="font-serif text-base font-semibold text-slate-900">
                      {book.pages[2]?.title || "Chapitre 1"}
                    </h4>
                    <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                      Aperçu de la page de droite prête pour le tirage.
                    </p>
                  </div>
                  <p className="text-[10px] font-mono text-slate-400 text-right">Page 3</p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          className={`print-only-container mx-auto px-4 py-8 ${
            spreadMode === "spread"
              ? "max-w-[1340px] grid grid-cols-1 xl:grid-cols-2 gap-6 justify-items-center"
              : "max-w-[820px] space-y-8"
          }`}
        >
          {visiblePages.map(({ page, index }) => (
            <PageRenderer
              key={page.id}
              book={book}
              page={page}
              pageIndex={index}
              scale={scale}
              showBleed={showBleedMarks}
              interactive={false}
              chapterLabel={numbering.chapterByPageId[page.id]}
              exerciseNumberByWidgetId={numbering.exerciseNumberByWidgetId}
              figureNumberByWidgetId={numbering.figureNumberByWidgetId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
