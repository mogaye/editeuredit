import { useState } from "react";
import { Loader2, Upload, Wand2, X } from "lucide-react";
import type {
  CollectionThemeId,
  ColorMode,
  NewTextbookInput,
  PageOrientation,
  PageSize,
  Textbook,
} from "../types/textbook";
import {
  COLLECTION_THEMES,
  PAGE_SIZE_META,
  PRIMARY_SUBJECT_THEMES,
  createPageFromTemplate,
  createTextbook,
  createWidget,
  syncBookToc,
  validateNewTextbookInput,
} from "../utils/pageLogic";

interface NewBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: NewTextbookInput) => void;
  onCreatedFullBook: (book: Textbook) => void;
  onImportDocumentFile: (
    file: File,
    overrides?: Partial<NewTextbookInput>
  ) => Promise<void>;
  onImportJson: (jsonText: string) => void;
}

const GRADE_OPTIONS = [
  "CP",
  "CE1",
  "CE2",
  "CM1",
  "CM2",
  "6e",
  "5e",
  "4e",
  "3e",
  "2nde",
  "1re",
  "Terminale",
  "Université",
];

type CreationTab = "manual" | "ai" | "import";

export function NewBookModal({
  isOpen,
  onClose,
  onSubmit,
  onCreatedFullBook,
  onImportDocumentFile,
  onImportJson,
}: NewBookModalProps) {
  const [tab, setTab] = useState<CreationTab>("manual");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [subject, setSubject] = useState("Mathématiques");
  const [gradeLevel, setGradeLevel] = useState("CM2");
  const [country, setCountry] = useState("Programme officiel");
  const [language, setLanguage] = useState("Français");
  const [academicYear, setAcademicYear] = useState("2026–2027");
  const [author, setAuthor] = useState("");
  const [publisher, setPublisher] = useState("Éditions Atelier");
  const [isbn, setIsbn] = useState("");
  const [folder, setFolder] = useState("");
  const [targetPageCount, setTargetPageCount] = useState<number>(24);
  const [pageSize, setPageSize] = useState<PageSize>("A4");
  const [customWidthMm, setCustomWidthMm] = useState<number>(210);
  const [customHeightMm, setCustomHeightMm] = useState<number>(297);
  const [orientation, setOrientation] = useState<PageOrientation>("portrait");
  const [bleedMm, setBleedMm] = useState<number>(3);
  const [colorMode, setColorMode] = useState<ColorMode>("rgb");
  const [collectionTheme, setCollectionTheme] = useState<CollectionThemeId>("maths");
  const [kidFriendlyFont, setKidFriendlyFont] = useState(true);
  const [starterPack, setStarterPack] = useState<"complete" | "blank">("complete");

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const baseInputPayload = (): NewTextbookInput => ({
    title: title || "Nouveau manuel",
    subtitle,
    subject,
    gradeLevel,
    country,
    language,
    academicYear,
    author,
    publisher,
    isbn,
    folder,
    targetPageCount,
    pageSize,
    customWidthMm: pageSize === "custom" ? customWidthMm : undefined,
    customHeightMm: pageSize === "custom" ? customHeightMm : undefined,
    orientation,
    bleedMm,
    colorMode,
    collectionTheme,
    kidFriendlyFont,
    starterPack,
  });

  const handleSubmitManual = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: NewTextbookInput = {
      ...baseInputPayload(),
      title,
    };
    const err = validateNewTextbookInput(payload);
    if (err) {
      setError(err);
      return;
    }
    onSubmit(payload);
    setTitle("");
    setSubtitle("");
    setError(null);
  };

  const handleAiCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) {
      setError("Décrivez le sujet ou le programme du manuel à générer.");
      return;
    }
    setAiLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "book_outline",
          bookTitle: title || aiPrompt.trim(),
          subject,
          gradeLevel,
          prompt: aiPrompt.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la génération IA.");
      }

      const result = data.result ?? {};
      const baseBook = createTextbook({
        ...baseInputPayload(),
        title: title.trim() || result.title || "Manuel généré par IA",
        subtitle: subtitle.trim() || result.subtitle || "",
        starterPack: "minimal",
      });

      const generatedChapterPages = (result.chapters ?? []).flatMap(
        (ch: {
          chapterTitle: string;
          summary: string;
          keyTakeaway: string;
          exercisePrompt: string;
        }) => {
          const opener = createPageFromTemplate(
            "chapter_opener",
            baseBook.title,
            baseBook.subject,
            baseBook.gradeLevel,
            baseBook.collectionTheme
          );
          opener.title = ch.chapterTitle;
          opener.chapterTitle = ch.chapterTitle;

          const course = createPageFromTemplate(
            "course",
            baseBook.title,
            baseBook.subject,
            baseBook.gradeLevel,
            baseBook.collectionTheme
          );
          course.title = `${ch.chapterTitle} — Cours`;
          course.chapterTitle = ch.chapterTitle;
          course.widgets = [
            createWidget("section_title", {
              title: ch.chapterTitle,
              badge: "Cours",
              frame: { x: 44, y: 84, width: 652, height: 54, zIndex: 2 },
            }),
            createWidget("paragraph", {
              title: "Synthèse du cours",
              content: ch.summary,
              frame: { x: 44, y: 152, width: 652, height: 210, zIndex: 2 },
            }),
            createWidget("remember", {
              title: "À retenir",
              items: [ch.keyTakeaway],
              frame: { x: 44, y: 380, width: 652, height: 150, zIndex: 2 },
            }),
            createWidget("exercise", {
              title: "Application directe",
              content: ch.exercisePrompt,
              frame: { x: 44, y: 550, width: 652, height: 180, zIndex: 2 },
            }),
          ];
          return [opener, course];
        }
      );

      const finalBook = syncBookToc({
        ...baseBook,
        pages: [
          baseBook.pages[0],
          baseBook.pages[1],
          ...generatedChapterPages,
          baseBook.pages[baseBook.pages.length - 1],
        ],
      });
      onCreatedFullBook(finalBook);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de créer le manuel avec l'IA."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setImportLoading(true);
    try {
      if (file.name.toLowerCase().endsWith(".json")) {
        const text = await file.text();
        onImportJson(text);
        onClose();
      } else {
        await onImportDocumentFile(file, {
          ...baseInputPayload(),
          title: title.trim() || undefined,
        });
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'importation.");
    } finally {
      setImportLoading(false);
      e.target.value = "";
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-book-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="new-book-modal-title"
              className="font-serif text-xl font-semibold text-slate-900"
            >
              Créer ou importer un manuel
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Paramétrez le format d'impression (A4, A5, B5, 17×24, Carré, Sur mesure) et démarrez votre ouvrage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Creation Mode Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 bg-slate-50 flex items-center gap-1">
          {(
            [
              { id: "manual", label: "Nouveau manuel" },
              { id: "ai", label: "Créer avec l'IA" },
              { id: "import", label: "Importer Word / PDF / JSON" },
            ] as { id: CreationTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              data-testid={`newbook-tab-${t.id}`}
              onClick={() => {
                setTab(t.id);
                setError(null);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg border-t border-x cursor-pointer ${
                tab === t.id
                  ? "bg-white text-blue-700 border-slate-200 -mb-px pb-2.5"
                  : "bg-transparent text-slate-600 border-transparent hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {/* Shared Format & Metadata Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="nb-title" className="block text-xs font-semibold text-slate-700 mb-1">
                Titre du manuel {tab === "manual" ? "*" : "(optionnel)"}
              </label>
              <input
                id="nb-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Sciences de la Vie et de la Terre"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label htmlFor="nb-subtitle" className="block text-xs font-semibold text-slate-700 mb-1">
                Sous-titre
              </label>
              <input
                id="nb-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Ex. Manuel conforme aux programmes"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="nb-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                Matière *
              </label>
              <input
                id="nb-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-grade" className="block text-xs font-semibold text-slate-700 mb-1">
                Niveau *
              </label>
              <input
                id="nb-grade"
                list="nb-grade-options"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
              <datalist id="nb-grade-options">
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="nb-lang" className="block text-xs font-semibold text-slate-700 mb-1">
                Langue
              </label>
              <select
                id="nb-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
              >
                <option value="Français">Français</option>
                <option value="Anglais">Anglais</option>
                <option value="Arabe">Arabe (RTL)</option>
                <option value="Wolof">Wolof</option>
              </select>
            </div>
            <div>
              <label htmlFor="nb-folder" className="block text-xs font-semibold text-slate-700 mb-1">
                Dossier
              </label>
              <input
                id="nb-folder"
                type="text"
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                placeholder="Ex. Primaire 2026"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          {/* Format, Orientation, Bleed, Color Mode */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <span className="block text-xs font-semibold text-slate-800">
              Format de page & Paramètres d'impression
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label htmlFor="nb-size" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Format
                </label>
                <select
                  id="nb-size"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as PageSize)}
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
                >
                  {(Object.keys(PAGE_SIZE_META) as PageSize[]).map((sz) => (
                    <option key={sz} value={sz}>
                      {PAGE_SIZE_META[sz].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="nb-orient" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Orientation
                </label>
                <select
                  id="nb-orient"
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as PageOrientation)}
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Paysage</option>
                </select>
              </div>

              <div>
                <label htmlFor="nb-bleed" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Fond perdu
                </label>
                <select
                  id="nb-bleed"
                  value={bleedMm}
                  onChange={(e) => setBleedMm(Number(e.target.value))}
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
                >
                  <option value={0}>0 mm (Écran)</option>
                  <option value={3}>3 mm (Imprimeur)</option>
                  <option value={5}>5 mm (Couverture)</option>
                </select>
              </div>

              <div>
                <label htmlFor="nb-cmyk" className="block text-[11px] font-medium text-slate-600 mb-1">
                  Espace couleur
                </label>
                <select
                  id="nb-cmyk"
                  value={colorMode}
                  onChange={(e) => setColorMode(e.target.value as ColorMode)}
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
                >
                  <option value="rgb">RVB (Numérique)</option>
                  <option value="cmyk">CMJN (Impression)</option>
                </select>
              </div>
            </div>

            {pageSize === "custom" && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-0.5">Largeur (mm)</label>
                  <input
                    type="number"
                    min={100}
                    max={420}
                    value={customWidthMm}
                    onChange={(e) => setCustomWidthMm(Number(e.target.value) || 210)}
                    className="w-full px-2.5 py-1 text-xs font-mono bg-white border border-slate-200 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-0.5">Hauteur (mm)</label>
                  <input
                    type="number"
                    min={100}
                    max={420}
                    value={customHeightMm}
                    onChange={(e) => setCustomHeightMm(Number(e.target.value) || 297)}
                    className="w-full px-2.5 py-1 text-xs font-mono bg-white border border-slate-200 rounded"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="nb-author" className="block text-[11px] font-medium text-slate-600 mb-1">
                Auteur(s)
              </label>
              <input
                id="nb-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ex. M. Ndiaye"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-publisher" className="block text-[11px] font-medium text-slate-600 mb-1">
                Éditeur
              </label>
              <input
                id="nb-publisher"
                type="text"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-isbn" className="block text-[11px] font-medium text-slate-600 mb-1">
                ISBN
              </label>
              <input
                id="nb-isbn"
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978-2-..."
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-pages-target" className="block text-[11px] font-medium text-slate-600 mb-1">
                Pagination cible
              </label>
              <input
                id="nb-pages-target"
                type="number"
                min={2}
                max={600}
                value={targetPageCount}
                onChange={(e) => setTargetPageCount(Number(e.target.value) || 24)}
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          {/* Theme Palette */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Thème couleur par matière
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {PRIMARY_SUBJECT_THEMES.map((tId) => {
                const palette = COLLECTION_THEMES[tId];
                const active = collectionTheme === tId;
                return (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => setCollectionTheme(tId)}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className="block w-full h-2.5 rounded-sm mb-1"
                      style={{ backgroundColor: palette.primaryHex }}
                    />
                    <span className="block text-[11px] font-semibold text-slate-900 leading-tight">
                      {palette.subjectLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Specific Section */}
          {tab === "manual" && (
            <form onSubmit={handleSubmitManual} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStarterPack("complete")}
                  className={`p-3 rounded-lg border text-left cursor-pointer ${
                    starterPack === "complete"
                      ? "border-blue-700 bg-blue-50/50 ring-1 ring-blue-700"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900">
                    Structure complète obligatoire (18 pages)
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Liminaires, Sommaire auto, Chapitre 1, Leçon, Exercices, Évaluation, Corrigés, Lexique, Annexes & 4e couv.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setStarterPack("blank")}
                  className={`p-3 rounded-lg border text-left cursor-pointer ${
                    starterPack === "blank"
                      ? "border-blue-700 bg-blue-50/50 ring-1 ring-blue-700"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900">
                    Manuel vierge (2 feuilles blanches)
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Partez de zéro en plaçant librement vos éléments page par page.
                  </p>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label htmlFor="nb-country" className="block text-[11px] font-medium text-slate-600 mb-1">
                    Programme / Pays
                  </label>
                  <input
                    id="nb-country"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="nb-year" className="block text-[11px] font-medium text-slate-600 mb-1">
                    Année scolaire
                  </label>
                  <input
                    id="nb-year"
                    type="text"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={kidFriendlyFont}
                  onChange={(e) => setKidFriendlyFont(e.target.checked)}
                />
                <span>Police lisible et aérée pour les élèves (recommandée CP–CM2)</span>
              </label>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Créer le manuel
                </button>
              </div>
            </form>
          )}

          {tab === "ai" && (
            <form onSubmit={handleAiCreateBook} className="space-y-4">
              <div>
                <label htmlFor="nb-ai-prompt" className="block text-xs font-semibold text-slate-700 mb-1">
                  Sujet, programme et objectifs du manuel à générer *
                </label>
                <textarea
                  id="nb-ai-prompt"
                  rows={4}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Ex. : Manuel complet de géométrie et mesures pour le CM2 : droites perpendiculaires, polygones, périmètres et aires avec exercices gradués."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Génération du manuel...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>Générer la structure et les chapitres</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {tab === "import" && (
            <div className="space-y-4">
              <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-300 hover:border-blue-600 rounded-xl bg-slate-50/70 cursor-pointer text-center">
                <Upload className="w-8 h-8 text-blue-700 mb-2" aria-hidden="true" />
                <span className="text-sm font-semibold text-slate-900">
                  {importLoading
                    ? "Analyse et pagination automatique en cours..."
                    : "Sélectionnez un fichier Word (.docx, .doc), PDF (.pdf), HTML, TXT ou JSON"}
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Le texte sera automatiquement découpé en pages au format {PAGE_SIZE_META[pageSize].label} sans coupure de titre.
                </span>
                <input
                  type="file"
                  accept=".docx,.doc,.html,.htm,.txt,.pdf,.json"
                  disabled={importLoading}
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>

              <div className="pt-2 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
