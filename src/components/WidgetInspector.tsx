import { useState } from "react";
import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Italic,
  Loader2,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import type {
  ActivityPictogram,
  CollectionThemeId,
  PageTemplateId,
  PageWidget,
  Textbook,
  TextbookPage,
  WidgetFrame,
  WidgetTone,
  WidgetType,
} from "../types/textbook";
import type { InspectorTab } from "./EditorToolbar";
import { ElementLibraryPanel } from "./ElementLibraryPanel";
import {
  COLLECTION_THEMES,
  PAGE_MARGIN,
  PAGE_WIDTH,
  PRIMARY_SUBJECT_THEMES,
  WIDGET_TYPE_LABELS,
  clampFrame,
  createPageFromTemplate,
  createWidget,
} from "../utils/pageLogic";
import { CURATED_ASSETS } from "../data/seedPageBooks";

type AiActionMode =
  | "chapter"
  | "exercise"
  | "simplify"
  | "illustration"
  | "verify_vocab"
  | "widget"
  | "page";

interface VocabCheckResult {
  adapted: boolean;
  summary: string;
  complexWords: { word: string; simpler: string }[];
  suggestedRewrite?: string;
}

interface WidgetInspectorProps {
  book: Textbook;
  page: TextbookPage;
  selectedWidget: PageWidget | null;
  inspectorTab: InspectorTab;
  onChangeInspectorTab: (tab: InspectorTab) => void;
  onUpdateBook: (patch: Partial<Textbook>) => void;
  onUpdatePage: (patch: Partial<TextbookPage>) => void;
  onInsertWidgetType: (type: WidgetType) => void;
  onAddWidget: (widget: PageWidget) => void;
  onAddGeneratedChapter: (pages: TextbookPage[]) => void;
  onUpdateWidget: (widgetId: string, patch: Partial<PageWidget>) => void;
  onDuplicateWidget: (widgetId: string) => void;
  onDeleteWidget: (widgetId: string) => void;
  onBringLayer: (widgetId: string, dir: "front" | "back") => void;
  onReplacePageWidgets: (title: string, widgets: PageWidget[]) => void;
}

const TONE_OPTIONS: { id: WidgetTone; label: string; dot: string }[] = [
  { id: "cobalt", label: "Bleu Maths", dot: "bg-blue-700" },
  { id: "crimson", label: "Orange Français", dot: "bg-[#C2410C]" },
  { id: "emerald", label: "Vert Sciences", dot: "bg-emerald-700" },
  { id: "amber", label: "Ambre Histoire", dot: "bg-amber-700" },
  { id: "purple", label: "Violet Langues", dot: "bg-violet-700" },
  { id: "navy", label: "Bleu nuit", dot: "bg-[#0F2744]" },
  { id: "slate", label: "Ardoise", dot: "bg-slate-700" },
];

export function WidgetInspector({
  book,
  page,
  selectedWidget,
  inspectorTab,
  onChangeInspectorTab,
  onUpdateBook,
  onUpdatePage,
  onInsertWidgetType,
  onAddWidget,
  onAddGeneratedChapter,
  onUpdateWidget,
  onDuplicateWidget,
  onDeleteWidget,
  onBringLayer,
  onReplacePageWidgets,
}: WidgetInspectorProps) {
  const [formatSubTab, setFormatSubTab] = useState<"style" | "layout">("style");
  const [aiMode, setAiMode] = useState<AiActionMode>("exercise");
  const [aiWidgetType, setAiWidgetType] = useState<WidgetType>("paragraph");
  const [aiExerciseType, setAiExerciseType] = useState<
    "exercise" | "quiz_qcm" | "true_false" | "fill_blanks" | "matching"
  >("quiz_qcm");
  const [aiDifficulty, setAiDifficulty] = useState<1 | 2 | 3>(1);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuccess, setAiSuccess] = useState<string | null>(null);
  const [simplifiedPreview, setSimplifiedPreview] = useState<{
    simplifiedText: string;
    explanation: string;
  } | null>(null);
  const [vocabResult, setVocabResult] = useState<VocabCheckResult | null>(null);

  const handleImageUpload = (
    file: File | undefined,
    onResult: (dataUrl: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onResult(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const updateFrameField = (field: keyof WidgetFrame, rawValue: string) => {
    if (!selectedWidget || !selectedWidget.frame) return;
    const parsed = Number(rawValue);
    if (Number.isNaN(parsed)) return;
    const next = clampFrame({
      ...selectedWidget.frame,
      [field]: parsed,
    });
    onUpdateWidget(selectedWidget.id, { frame: next });
  };

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveText =
      aiPrompt.trim() || selectedWidget?.content?.trim() || "";
    if (!effectiveText) {
      setAiError("Décrivez le thème ou sélectionnez un bloc texte sur la page.");
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setAiSuccess(null);
    setSimplifiedPreview(null);
    setVocabResult(null);

    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: aiMode,
          widgetType: aiWidgetType,
          exerciseType: aiExerciseType,
          difficulty: aiDifficulty,
          sourceText: selectedWidget?.content || effectiveText,
          bookTitle: book.title,
          subject: book.subject,
          gradeLevel: book.gradeLevel,
          pageTitle: page.title,
          templateId: page.templateId,
          prompt: effectiveText,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de la génération.");
      }

      if (aiMode === "chapter") {
        const resChapter = data.result;
        const generatedPages: TextbookPage[] = (resChapter.pages ?? []).map(
          (gp: { templateId?: string; title?: string; widgets?: Partial<PageWidget>[] }) => {
            const tplId = (gp.templateId as PageTemplateId) || "course";
            const basePage = createPageFromTemplate(
              tplId,
              book.title,
              book.subject,
              book.gradeLevel,
              book.collectionTheme
            );
            const builtWidgets = (gp.widgets ?? []).map((w) =>
              createWidget((w.type as WidgetType) || "paragraph", {
                placement: w.placement || "full",
                tone: (w.tone as WidgetTone) || "cobalt",
                badge: w.badge,
                title: w.title || "Bloc",
                content: w.content || "",
                items: Array.isArray(w.items) ? w.items : undefined,
              })
            );
            return {
              ...basePage,
              title: gp.title || basePage.title,
              chapterTitle: resChapter.chapterTitle || gp.title,
              widgets: builtWidgets.length > 0 ? builtWidgets : basePage.widgets,
            };
          }
        );
        if (generatedPages.length > 0) {
          onAddGeneratedChapter(generatedPages);
          setAiSuccess(`Chapitre ajouté (${generatedPages.length} pages).`);
        }
      } else if (aiMode === "simplify") {
        setSimplifiedPreview(data.result);
        setAiSuccess("Version simplifiée prête ci-dessous.");
      } else if (aiMode === "verify_vocab") {
        setVocabResult(data.result);
        setAiSuccess("Analyse du vocabulaire terminée.");
      } else if (aiMode === "illustration") {
        const svgStr = String(data.result?.svgCode ?? "").trim();
        const encoded = svgStr.startsWith("<svg")
          ? `data:image/svg+xml;utf8,${encodeURIComponent(svgStr)}`
          : "";
        const created = createWidget("illustration", {
          title: data.result?.title || "Illustration pédagogique",
          caption: data.result?.caption || effectiveText,
          imageUrl: encoded,
        });
        onAddWidget(created);
        setAiSuccess(`Illustration « ${created.title} » ajoutée à la page.`);
      } else if (aiMode === "page") {
        const resPage = data.result;
        const widgets: PageWidget[] = (resPage.widgets ?? []).map(
          (w: Partial<PageWidget>) =>
            createWidget((w.type as WidgetType) || "paragraph", {
              placement: w.placement || "full",
              tone: (w.tone as WidgetTone) || "cobalt",
              badge: w.badge,
              title: w.title || "Bloc",
              content: w.content || "",
              author: w.author,
              items: Array.isArray(w.items) ? w.items : undefined,
            })
        );
        onReplacePageWidgets(resPage.title || page.title, widgets);
        setAiSuccess("Page générée sur la feuille.");
      } else {
        const w = data.result;
        const targetType =
          aiMode === "exercise"
            ? aiExerciseType
            : ((w.type as WidgetType) || aiWidgetType);
        const created = createWidget(targetType, {
          placement: w.placement || "full",
          tone: (w.tone as WidgetTone) || "cobalt",
          badge: w.badge,
          title: w.title || "Élément généré",
          content: w.content || "",
          author: w.author,
          difficulty: aiMode === "exercise" ? aiDifficulty : undefined,
          items: Array.isArray(w.items) ? w.items : undefined,
          qcmChoices: Array.isArray(w.qcmChoices) ? w.qcmChoices : undefined,
          tfItems: Array.isArray(w.tfItems) ? w.tfItems : undefined,
          matchingPairs: Array.isArray(w.matchingPairs) ? w.matchingPairs : undefined,
        });
        onAddWidget(created);
        setAiSuccess(`« ${created.title} » ajouté à la page.`);
      }
      if (aiMode !== "simplify" && aiMode !== "verify_vocab") {
        setAiPrompt("");
      }
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Erreur de communication avec l'assistant."
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <aside
      aria-label="Inspecteur Éléments, Format, Manuel et IA"
      className="w-full lg:w-[292px] lg:h-full min-h-0 shrink-0 bg-[#f3f3f4] border-t lg:border-t-0 lg:border-l border-[#d4d4d8] flex flex-col"
    >
      {/* Top 4-Tab Bar */}
      <div className="px-2.5 py-2 border-b border-[#d4d4d8] bg-[#ededef] shrink-0">
        <div className="grid grid-cols-4 gap-0.5 bg-[#dcdce0] p-0.5 rounded-md">
          {(
            [
              { id: "elements", label: "Éléments" },
              { id: "format", label: "Format" },
              { id: "document", label: "Manuel" },
              { id: "ai", label: "IA" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeInspectorTab(t.id)}
              className={`py-1 px-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                inspectorTab === t.id
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4">
        {/* TAB 0: 46 ELEMENT CATALOG */}
        {inspectorTab === "elements" && (
          <ElementLibraryPanel onInsertWidget={onInsertWidgetType} />
        )}

        {/* TAB 1: FORMAT */}
        {inspectorTab === "format" && selectedWidget && (
          <div className="space-y-4">
            <div className="pb-2.5 border-b border-[#d4d4d8] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-blue-700">
                    {WIDGET_TYPE_LABELS[selectedWidget.type]}
                  </p>
                  <h3 className="text-xs font-semibold text-zinc-950 truncate">
                    {selectedWidget.title || selectedWidget.badge || "Élément sélectionné"}
                  </h3>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onDuplicateWidget(selectedWidget.id)}
                    aria-label="Dupliquer cet élément"
                    title="Dupliquer"
                    className="p-1.5 text-zinc-600 hover:text-zinc-950 hover:bg-black/5 rounded cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteWidget(selectedWidget.id)}
                    aria-label="Supprimer cet élément"
                    title="Supprimer"
                    className="p-1.5 text-zinc-600 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="text-[10.5px] text-zinc-500">
                Double-cliquez sur le bloc sur la page pour éditer directement.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-0.5 bg-[#dcdce0] p-0.5 rounded-md">
              <button
                type="button"
                onClick={() => setFormatSubTab("style")}
                className={`py-1 text-[11px] font-medium rounded cursor-pointer ${
                  formatSubTab === "style"
                    ? "bg-white text-zinc-950 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Contenu & Style
              </button>
              <button
                type="button"
                onClick={() => setFormatSubTab("layout")}
                className={`py-1 text-[11px] font-medium rounded cursor-pointer ${
                  formatSubTab === "layout"
                    ? "bg-white text-zinc-950 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Disposition
              </button>
            </div>

            {formatSubTab === "style" && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <label htmlFor="w-badge" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Repère
                    </label>
                    <input
                      id="w-badge"
                      type="text"
                      value={selectedWidget.badge ?? ""}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, { badge: e.target.value })
                      }
                      className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                  <div className="col-span-2">
                    <label htmlFor="w-title" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Titre
                    </label>
                    <input
                      id="w-title"
                      type="text"
                      value={selectedWidget.title}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, { title: e.target.value })
                      }
                      className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                </div>

                {/* Pictogram + Difficulty */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label htmlFor="w-picto" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Pictogramme
                    </label>
                    <select
                      id="w-picto"
                      value={selectedWidget.pictogram ?? ""}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          pictogram: (e.target.value || undefined) as ActivityPictogram | undefined,
                        })
                      }
                      className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                    >
                      <option value="">Aucun</option>
                      <option value="decouvre">Je découvre</option>
                      <option value="apprends">J'apprends</option>
                      <option value="exerce">Je m'exerce</option>
                      <option value="evalue">Je m'évalue</option>
                    </select>
                  </div>
                  {selectedWidget.type === "exercise" && (
                    <div>
                      <label htmlFor="w-diff" className="block text-[11px] font-medium text-zinc-600 mb-1">
                        Difficulté
                      </label>
                      <select
                        id="w-diff"
                        value={selectedWidget.difficulty ?? 1}
                        onChange={(e) =>
                          onUpdateWidget(selectedWidget.id, {
                            difficulty: Number(e.target.value) as 1 | 2 | 3,
                          })
                        }
                        className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                      >
                        <option value={1}>★ Facile</option>
                        <option value={2}>★★ Moyen</option>
                        <option value={3}>★★★ Difficile</option>
                      </select>
                    </div>
                  )}
                </div>

                {(selectedWidget.type === "hero_title" ||
                  selectedWidget.type === "toc_group" ||
                  selectedWidget.type === "math_formula") && (
                  <div>
                    <label htmlFor="w-sub" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Sous-titre / Note
                    </label>
                    <input
                      id="w-sub"
                      type="text"
                      value={selectedWidget.subtitle ?? ""}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, { subtitle: e.target.value })
                      }
                      className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type !== "hero_title" &&
                  selectedWidget.type !== "section_title" &&
                  selectedWidget.type !== "subsection_title" &&
                  selectedWidget.type !== "timeline" &&
                  selectedWidget.type !== "portraits" &&
                  selectedWidget.type !== "vocabulary" &&
                  selectedWidget.type !== "toc_group" &&
                  selectedWidget.type !== "illustration" &&
                  selectedWidget.type !== "science_experiment" &&
                  selectedWidget.type !== "dialogue" &&
                  selectedWidget.type !== "conjugation" &&
                  selectedWidget.type !== "crossword" && (
                    <div>
                      <label htmlFor="w-content" className="block text-[11px] font-medium text-zinc-600 mb-1">
                        Contenu
                      </label>
                      <textarea
                        id="w-content"
                        rows={3}
                        value={selectedWidget.content}
                        onChange={(e) =>
                          onUpdateWidget(selectedWidget.id, { content: e.target.value })
                        }
                        className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded leading-relaxed"
                      />
                    </div>
                  )}

                {(selectedWidget.type === "quote" ||
                  selectedWidget.type === "reading_text") && (
                  <div>
                    <label htmlFor="w-author" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Auteur / Source
                    </label>
                    <input
                      id="w-author"
                      type="text"
                      value={selectedWidget.author ?? ""}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, { author: e.target.value })
                      }
                      className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {(selectedWidget.type === "bullet_list" ||
                  selectedWidget.type === "numbered_list" ||
                  selectedWidget.type === "objectives" ||
                  selectedWidget.type === "remember" ||
                  selectedWidget.type === "steps" ||
                  selectedWidget.type === "example" ||
                  selectedWidget.type === "activity" ||
                  selectedWidget.type === "exercise" ||
                  selectedWidget.type === "answer" ||
                  selectedWidget.type === "fill_blanks" ||
                  selectedWidget.type === "chrono_order" ||
                  selectedWidget.type === "schema" ||
                  selectedWidget.type === "diagram" ||
                  selectedWidget.type === "map_visual") && (
                  <div>
                    <label htmlFor="w-items" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Liste (1 ligne par point)
                    </label>
                    <textarea
                      id="w-items"
                      rows={3}
                      value={(selectedWidget.items ?? []).join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          items: e.target.value.split("\n"),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded leading-relaxed"
                    />
                  </div>
                )}

                {selectedWidget.type === "vocabulary" && (
                  <div>
                    <label htmlFor="w-vocab" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Mots (Terme : Définition)
                    </label>
                    <textarea
                      id="w-vocab"
                      rows={4}
                      value={(selectedWidget.vocabEntries ?? [])
                        .map((v) => `${v.term} : ${v.definition}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          vocabEntries: e.target.value
                            .split("\n")
                            .filter((line) => line.trim())
                            .map((line) => {
                              const [term, ...rest] = line.split(":");
                              return {
                                term: (term ?? "").trim(),
                                definition: rest.join(":").trim(),
                              };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {(selectedWidget.type === "table_simple" ||
                  selectedWidget.type === "table_compare" ||
                  selectedWidget.type === "table_fill" ||
                  selectedWidget.type === "measurement_table") && (
                  <div>
                    <label htmlFor="w-tbl" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Lignes du tableau (cellules séparées par |)
                    </label>
                    <textarea
                      id="w-tbl"
                      rows={4}
                      value={(selectedWidget.tableRows ?? [])
                        .map((r) => r.join(" | "))
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          tableRows: e.target.value
                            .split("\n")
                            .filter((l) => l.trim())
                            .map((l) => l.split("|").map((c) => c.trim())),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "quiz_qcm" && (
                  <div>
                    <label htmlFor="w-qcm" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Choix (* devant la bonne réponse)
                    </label>
                    <textarea
                      id="w-qcm"
                      rows={4}
                      value={(selectedWidget.qcmChoices ?? [])
                        .map((c) => `${c.correct ? "*" : ""}${c.label}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          qcmChoices: e.target.value
                            .split("\n")
                            .filter((l) => l.trim())
                            .map((l) => {
                              const trimmed = l.trim();
                              const correct = trimmed.startsWith("*");
                              return {
                                label: correct ? trimmed.slice(1).trim() : trimmed,
                                correct,
                              };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "true_false" && (
                  <div>
                    <label htmlFor="w-tf" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Affirmations (Phrase | V ou F)
                    </label>
                    <textarea
                      id="w-tf"
                      rows={4}
                      value={(selectedWidget.tfItems ?? [])
                        .map((t) => `${t.statement} | ${t.answer ? "V" : "F"}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          tfItems: e.target.value
                            .split("\n")
                            .filter((l) => l.trim())
                            .map((l) => {
                              const [statement, ans] = l.split("|");
                              return {
                                statement: (statement ?? "").trim(),
                                answer: (ans ?? "V").trim().toUpperCase().startsWith("V"),
                              };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "matching" && (
                  <div>
                    <label htmlFor="w-match" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Paires à relier (Gauche | Droite)
                    </label>
                    <textarea
                      id="w-match"
                      rows={4}
                      value={(selectedWidget.matchingPairs ?? [])
                        .map((p) => `${p.left} | ${p.right}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          matchingPairs: e.target.value
                            .split("\n")
                            .filter((l) => l.trim())
                            .map((l) => {
                              const [left, right] = l.split("|");
                              return { left: (left ?? "").trim(), right: (right ?? "").trim() };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "fraction_visual" && (
                  <div className="grid grid-cols-3 gap-1.5">
                    <div>
                      <label className="block text-[10.5px] text-zinc-600 mb-1">Num.</label>
                      <input
                        type="number"
                        min={0}
                        max={12}
                        value={selectedWidget.fraction?.numerator ?? 3}
                        onChange={(e) =>
                          onUpdateWidget(selectedWidget.id, {
                            fraction: {
                              denominator: selectedWidget.fraction?.denominator ?? 4,
                              shape: selectedWidget.fraction?.shape ?? "bar",
                              label: selectedWidget.fraction?.label,
                              numerator: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-2 py-1 text-xs font-mono bg-white border border-[#d4d4d8] rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-zinc-600 mb-1">Dén.</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={selectedWidget.fraction?.denominator ?? 4}
                        onChange={(e) =>
                          onUpdateWidget(selectedWidget.id, {
                            fraction: {
                              numerator: selectedWidget.fraction?.numerator ?? 3,
                              shape: selectedWidget.fraction?.shape ?? "bar",
                              label: selectedWidget.fraction?.label,
                              denominator: Math.max(1, Number(e.target.value) || 1),
                            },
                          })
                        }
                        className="w-full px-2 py-1 text-xs font-mono bg-white border border-[#d4d4d8] rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-zinc-600 mb-1">Forme</label>
                      <select
                        value={selectedWidget.fraction?.shape ?? "bar"}
                        onChange={(e) =>
                          onUpdateWidget(selectedWidget.id, {
                            fraction: {
                              numerator: selectedWidget.fraction?.numerator ?? 3,
                              denominator: selectedWidget.fraction?.denominator ?? 4,
                              label: selectedWidget.fraction?.label,
                              shape: e.target.value as "bar" | "circle",
                            },
                          })
                        }
                        className="w-full px-1.5 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                      >
                        <option value="bar">Barre</option>
                        <option value="circle">Disque</option>
                      </select>
                    </div>
                  </div>
                )}

                {selectedWidget.type === "chart" && (
                  <div>
                    <label htmlFor="w-chart" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Données (Libellé | Valeur)
                    </label>
                    <textarea
                      id="w-chart"
                      rows={4}
                      value={(selectedWidget.chartData ?? [])
                        .map((d) => `${d.label} | ${d.value}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          chartData: e.target.value
                            .split("\n")
                            .filter((l) => l.trim())
                            .map((l) => {
                              const [label, val] = l.split("|");
                              return { label: (label ?? "").trim(), value: Number(val) || 0 };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "dialogue" && (
                  <div>
                    <label htmlFor="w-dlg" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Répliques (Nom : Texte)
                    </label>
                    <textarea
                      id="w-dlg"
                      rows={4}
                      value={(selectedWidget.dialogueLines ?? [])
                        .map((d) => `${d.speaker} : ${d.text}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          dialogueLines: e.target.value
                            .split("\n")
                            .filter((l) => l.trim())
                            .map((l) => {
                              const [speaker, ...rest] = l.split(":");
                              return { speaker: (speaker ?? "").trim(), text: rest.join(":").trim() };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "conjugation" && (
                  <div>
                    <label htmlFor="w-conj" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Conjugaison (Pronom | Forme)
                    </label>
                    <textarea
                      id="w-conj"
                      rows={4}
                      value={(selectedWidget.conjugationRows ?? [])
                        .map((r) => `${r.pronoun} | ${r.form}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          conjugationRows: e.target.value
                            .split("\n")
                            .filter((l) => l.trim())
                            .map((l) => {
                              const [pronoun, form] = l.split("|");
                              return { pronoun: (pronoun ?? "").trim(), form: (form ?? "").trim() };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "timeline" && (
                  <div>
                    <label htmlFor="w-timeline" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Repères (Date | Libellé)
                    </label>
                    <textarea
                      id="w-timeline"
                      rows={4}
                      value={(selectedWidget.timelineNodes ?? [])
                        .map((n) => `${n.period} | ${n.label}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          timelineNodes: e.target.value
                            .split("\n")
                            .filter((line) => line.trim())
                            .map((line) => {
                              const [period, label] = line.split("|");
                              return {
                                period: (period ?? "").trim(),
                                label: (label ?? "").trim(),
                              };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "portraits" && (
                  <div>
                    <label htmlFor="w-portraits" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Portraits (Nom | Dates | Détail)
                    </label>
                    <textarea
                      id="w-portraits"
                      rows={4}
                      value={(selectedWidget.portraitItems ?? [])
                        .map((p) => `${p.name} | ${p.dates} | ${p.caption ?? ""}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          portraitItems: e.target.value
                            .split("\n")
                            .filter((line) => line.trim())
                            .map((line) => {
                              const [name, dates, caption] = line.split("|");
                              return {
                                name: (name ?? "").trim(),
                                dates: (dates ?? "").trim(),
                                caption: (caption ?? "").trim(),
                              };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "toc_group" && (
                  <div>
                    <label htmlFor="w-toc-items" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Chapitres (N° | Titre | Page)
                    </label>
                    <textarea
                      id="w-toc-items"
                      rows={4}
                      value={(selectedWidget.tocItems ?? [])
                        .map((t) => `${t.number} | ${t.title} | ${t.pageNumber}`)
                        .join("\n")}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          tocItems: e.target.value
                            .split("\n")
                            .filter((line) => line.trim())
                            .map((line) => {
                              const [number, title, pageNumber] = line.split("|");
                              return {
                                number: (number ?? "").trim(),
                                title: (title ?? "").trim(),
                                pageNumber: (pageNumber ?? "").trim(),
                              };
                            }),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                )}

                {selectedWidget.type === "illustration" && (
                  <div className="space-y-2.5">
                    <div>
                      <label htmlFor="w-img-preset" className="block text-[11px] font-medium text-zinc-600 mb-1">
                        Image intégrée
                      </label>
                      <select
                        id="w-img-preset"
                        value={
                          CURATED_ASSETS.some((a) => a.url === selectedWidget.imageUrl)
                            ? selectedWidget.imageUrl
                            : ""
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            onUpdateWidget(selectedWidget.id, { imageUrl: e.target.value });
                          }
                        }}
                        className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                      >
                        <option value="">Choisir une image...</option>
                        {CURATED_ASSETS.map((a) => (
                          <option key={a.id} value={a.url}>
                            {a.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-[#d4d4d8] hover:bg-zinc-50 rounded cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Importer une photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) =>
                            onUpdateWidget(selectedWidget.id, { imageUrl: url })
                          )
                        }
                        className="hidden"
                      />
                    </label>

                    <div>
                      <label htmlFor="w-caption" className="block text-[11px] font-medium text-zinc-600 mb-1">
                        Légende
                      </label>
                      <input
                        id="w-caption"
                        type="text"
                        value={selectedWidget.caption ?? ""}
                        onChange={(e) =>
                          onUpdateWidget(selectedWidget.id, { caption: e.target.value })
                        }
                        className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                      />
                    </div>
                  </div>
                )}

                {/* Typography & Color */}
                <div className="pt-3 border-t border-[#d4d4d8] space-y-2.5">
                  <span className="block text-[11px] font-semibold text-zinc-800">
                    Police & Couleur
                  </span>

                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      aria-label="Famille de police"
                      value={selectedWidget.fontFamily ?? "sans"}
                      onChange={(e) =>
                        onUpdateWidget(selectedWidget.id, {
                          fontFamily: e.target.value as "serif" | "sans",
                        })
                      }
                      className="px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded text-zinc-800"
                    >
                      <option value="sans">Sans-serif</option>
                      <option value="serif">Serif</option>
                    </select>

                    <div className="flex items-center border border-[#d4d4d8] rounded bg-white p-0.5">
                      {(["sm", "md", "lg"] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => onUpdateWidget(selectedWidget.id, { textScale: sz })}
                          className={`flex-1 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
                            (selectedWidget.textScale ?? "md") === sz
                              ? "bg-zinc-900 text-white"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          {sz === "sm" ? "11pt" : sz === "md" ? "13pt" : "15pt"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center border border-[#d4d4d8] rounded bg-white p-0.5">
                      <button
                        type="button"
                        aria-label="Gras"
                        onClick={() =>
                          onUpdateWidget(selectedWidget.id, {
                            fontWeight: selectedWidget.fontWeight === "bold" ? "normal" : "bold",
                          })
                        }
                        className={`p-1.5 rounded cursor-pointer ${
                          selectedWidget.fontWeight === "bold"
                            ? "bg-zinc-900 text-white"
                            : "text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        <Bold className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Italique"
                        onClick={() =>
                          onUpdateWidget(selectedWidget.id, {
                            fontStyle: selectedWidget.fontStyle === "italic" ? "normal" : "italic",
                          })
                        }
                        className={`p-1.5 rounded cursor-pointer ${
                          selectedWidget.fontStyle === "italic"
                            ? "bg-zinc-900 text-white"
                            : "text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        <Italic className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center border border-[#d4d4d8] rounded bg-white p-0.5">
                      {(
                        [
                          { id: "left", label: "Aligner à gauche", icon: AlignLeft },
                          { id: "center", label: "Centrer", icon: AlignCenter },
                          { id: "right", label: "Aligner à droite", icon: AlignRight },
                          { id: "justify", label: "Justifier", icon: AlignJustify },
                        ] as const
                      ).map((al) => {
                        const Icon = al.icon;
                        const active = (selectedWidget.textAlign ?? "left") === al.id;
                        return (
                          <button
                            key={al.id}
                            type="button"
                            aria-label={al.label}
                            onClick={() =>
                              onUpdateWidget(selectedWidget.id, { textAlign: al.id })
                            }
                            className={`p-1.5 rounded cursor-pointer ${
                              active
                                ? "bg-zinc-900 text-white"
                                : "text-zinc-700 hover:bg-zinc-100"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-medium text-zinc-600">Couleur</span>
                    <div className="flex items-center gap-1.5">
                      {TONE_OPTIONS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          title={t.label}
                          aria-label={t.label}
                          onClick={() => onUpdateWidget(selectedWidget.id, { tone: t.id })}
                          className={`w-4 h-4 rounded-full ${t.dot} cursor-pointer ${
                            selectedWidget.tone === t.id
                              ? "ring-2 ring-offset-1 ring-zinc-900 scale-110"
                              : "opacity-80 hover:opacity-100"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {formatSubTab === "layout" && selectedWidget.frame && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-zinc-800">
                    Position & Taille (px)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onBringLayer(selectedWidget.id, "front")}
                      title="Mettre devant"
                      className="p-1 text-zinc-600 hover:text-zinc-950 hover:bg-white rounded border border-transparent hover:border-[#d4d4d8] cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onBringLayer(selectedWidget.id, "back")}
                      title="Mettre derrière"
                      className="p-1 text-zinc-600 hover:text-zinc-950 hover:bg-white rounded border border-transparent hover:border-[#d4d4d8] cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="pos-x" className="block text-[10.5px] text-zinc-600 mb-0.5">
                      Position X
                    </label>
                    <input
                      id="pos-x"
                      type="number"
                      value={selectedWidget.frame.x}
                      onChange={(e) => updateFrameField("x", e.target.value)}
                      className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                  <div>
                    <label htmlFor="pos-y" className="block text-[10.5px] text-zinc-600 mb-0.5">
                      Position Y
                    </label>
                    <input
                      id="pos-y"
                      type="number"
                      value={selectedWidget.frame.y}
                      onChange={(e) => updateFrameField("y", e.target.value)}
                      className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                  <div>
                    <label htmlFor="pos-w" className="block text-[10.5px] text-zinc-600 mb-0.5">
                      Largeur
                    </label>
                    <input
                      id="pos-w"
                      type="number"
                      value={selectedWidget.frame.width}
                      onChange={(e) => updateFrameField("width", e.target.value)}
                      className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                  <div>
                    <label htmlFor="pos-h" className="block text-[10.5px] text-zinc-600 mb-0.5">
                      Hauteur
                    </label>
                    <input
                      id="pos-h"
                      type="number"
                      value={selectedWidget.frame.height}
                      onChange={(e) => updateFrameField("height", e.target.value)}
                      className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#d4d4d8] rounded"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const f = selectedWidget.frame!;
                      onUpdateWidget(selectedWidget.id, {
                        frame: clampFrame({
                          ...f,
                          x: Math.round((PAGE_WIDTH - f.width) / 2),
                        }),
                      });
                    }}
                    title="Centrer horizontalement"
                    className="py-1 text-[11px] font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded inline-flex items-center justify-center cursor-pointer"
                  >
                    <AlignCenterHorizontal className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWidget(selectedWidget.id, {
                        frame: clampFrame({
                          ...selectedWidget.frame!,
                          x: PAGE_MARGIN,
                          width: PAGE_WIDTH - PAGE_MARGIN * 2,
                        }),
                      })
                    }
                    className="py-1 text-[11px] font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded cursor-pointer"
                  >
                    100%
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWidget(selectedWidget.id, {
                        frame: clampFrame({
                          ...selectedWidget.frame!,
                          x: PAGE_MARGIN,
                          width: 316,
                        }),
                      })
                    }
                    className="py-1 text-[11px] font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded cursor-pointer"
                  >
                    Gauche
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWidget(selectedWidget.id, {
                        frame: clampFrame({
                          ...selectedWidget.frame!,
                          x: 380,
                          width: 316,
                        }),
                      })
                    }
                    className="py-1 text-[11px] font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded cursor-pointer"
                  >
                    Droite
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {inspectorTab === "format" && !selectedWidget && (
          <div className="space-y-3">
            <div className="p-3 bg-white border border-[#d4d4d8] rounded-md text-xs text-zinc-600 leading-relaxed">
              Cliquez sur un bloc sur la feuille pour modifier son contenu, sa police ou sa position. Double-cliquez pour taper directement sur la page.
            </div>
            <button
              type="button"
              onClick={() => onChangeInspectorTab("elements")}
              className="w-full py-1.5 px-3 text-xs font-medium text-zinc-800 bg-white hover:bg-zinc-50 border border-[#d4d4d8] rounded-md cursor-pointer"
            >
              Ouvrir la bibliothèque (48 éléments)
            </button>
          </div>
        )}

        {/* TAB 2: MANUEL & PAGE */}
        {inspectorTab === "document" && (
          <div className="space-y-4">
            <div className="space-y-2.5 pb-3 border-b border-[#d4d4d8]">
              <h3 className="text-xs font-semibold text-zinc-900">Page actuelle</h3>
              <div>
                <label htmlFor="pg-title" className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Nom dans le sommaire
                </label>
                <input
                  id="pg-title"
                  type="text"
                  value={page.title}
                  onChange={(e) => onUpdatePage({ title: e.target.value })}
                  className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                />
              </div>

              {page.templateId === "cover" && page.coverConfig && (
                <div className="space-y-2 pt-1">
                  <label className="block text-[11px] font-medium text-zinc-600">
                    Style de couverture
                  </label>
                  <select
                    value={page.coverConfig.layout}
                    onChange={(e) =>
                      onUpdatePage({
                        coverConfig: {
                          ...page.coverConfig!,
                          layout: e.target.value as "sidebar" | "centered" | "plain",
                        },
                      })
                    }
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  >
                    <option value="sidebar">Bandeau + photo droite</option>
                    <option value="centered">Pleine couleur</option>
                    <option value="plain">Fond blanc épuré</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label htmlFor="pg-hl" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    En-tête gauche
                  </label>
                  <input
                    id="pg-hl"
                    type="text"
                    value={page.runningHeaderLeft}
                    onChange={(e) => onUpdatePage({ runningHeaderLeft: e.target.value })}
                    placeholder="Auto"
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  />
                </div>
                <div>
                  <label htmlFor="pg-hr" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    En-tête droite
                  </label>
                  <input
                    id="pg-hr"
                    type="text"
                    value={page.runningHeaderRight}
                    onChange={(e) => onUpdatePage({ runningHeaderRight: e.target.value })}
                    placeholder="Auto"
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-zinc-900">Paramètres du manuel</h3>

              <div>
                <span className="block text-[11px] font-medium text-zinc-600 mb-1.5">
                  Thème couleur par matière
                </span>
                <div className="grid grid-cols-5 gap-1">
                  {PRIMARY_SUBJECT_THEMES.map((tId) => {
                    const p = COLLECTION_THEMES[tId];
                    const active = book.collectionTheme === tId;
                    return (
                      <button
                        key={tId}
                        type="button"
                        title={p.name}
                        onClick={() => onUpdateBook({ collectionTheme: tId as CollectionThemeId })}
                        className={`p-1 rounded border text-center cursor-pointer ${
                          active ? "border-zinc-900 bg-white ring-1 ring-zinc-900" : "border-[#d4d4d8] bg-white"
                        }`}
                      >
                        <span
                          className="block w-full h-3 rounded-xs"
                          style={{ backgroundColor: p.primaryHex }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="bk-title" className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Titre
                </label>
                <input
                  id="bk-title"
                  type="text"
                  value={book.title}
                  onChange={(e) => onUpdateBook({ title: e.target.value })}
                  className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label htmlFor="bk-subject" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Matière
                  </label>
                  <input
                    id="bk-subject"
                    type="text"
                    value={book.subject}
                    onChange={(e) => onUpdateBook({ subject: e.target.value })}
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  />
                </div>
                <div>
                  <label htmlFor="bk-grade" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Niveau
                  </label>
                  <input
                    id="bk-grade"
                    type="text"
                    value={book.gradeLevel}
                    onChange={(e) => onUpdateBook({ gradeLevel: e.target.value })}
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label htmlFor="bk-country" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Programme / Pays
                  </label>
                  <input
                    id="bk-country"
                    type="text"
                    value={book.country ?? ""}
                    onChange={(e) => onUpdateBook({ country: e.target.value })}
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  />
                </div>
                <div>
                  <label htmlFor="bk-lang" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Langue
                  </label>
                  <input
                    id="bk-lang"
                    type="text"
                    value={book.language ?? ""}
                    onChange={(e) => onUpdateBook({ language: e.target.value })}
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label htmlFor="bk-author" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Auteur
                  </label>
                  <input
                    id="bk-author"
                    type="text"
                    value={book.author}
                    onChange={(e) => onUpdateBook({ author: e.target.value })}
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  />
                </div>
                <div>
                  <label htmlFor="bk-school" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Établissement
                  </label>
                  <input
                    id="bk-school"
                    type="text"
                    value={book.schoolName ?? ""}
                    onChange={(e) => onUpdateBook({ schoolName: e.target.value })}
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={book.showPageNumbers}
                    onChange={(e) => onUpdateBook({ showPageNumbers: e.target.checked })}
                  />
                  <span>Numérotation automatique des pages</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={book.kidFriendlyFont ?? true}
                    onChange={(e) => onUpdateBook({ kidFriendlyFont: e.target.checked })}
                  />
                  <span>Police lisible et aérée pour élèves</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={book.showAnswers !== false}
                    onChange={(e) => onUpdateBook({ showAnswers: e.target.checked })}
                  />
                  <span>Mode enseignant (afficher les corrigés)</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: AI ASSISTANT (5 capabilities + page/widget) */}
        {inspectorTab === "ai" && (
          <div className="space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                <span>Assistant IA Pédagogique</span>
              </h3>
              <p className="mt-1 text-[11px] text-zinc-500 leading-relaxed">
                {[book.subject, book.gradeLevel].filter(Boolean).join(" · ") || "Manuel scolaire"}
              </p>
            </div>

            <div>
              <label htmlFor="ai-mode-select" className="block text-[11px] font-medium text-zinc-600 mb-1">
                Action souhaitée
              </label>
              <select
                id="ai-mode-select"
                value={aiMode}
                onChange={(e) => {
                  setAiMode(e.target.value as AiActionMode);
                  setAiError(null);
                  setAiSuccess(null);
                }}
                className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded font-medium text-zinc-900"
              >
                <option value="chapter">Générer un chapitre complet (4 pages)</option>
                <option value="exercise">Générer un exercice / QCM ciblé</option>
                <option value="simplify">Simplifier le texte pour le niveau</option>
                <option value="illustration">Créer une illustration pédagogique</option>
                <option value="verify_vocab">Vérifier le niveau de vocabulaire</option>
                <option value="page">Remplir toute la page actuelle</option>
                <option value="widget">Ajouter un bloc simple</option>
              </select>
            </div>

            <form onSubmit={handleAiGenerate} className="space-y-2.5">
              {aiMode === "exercise" && (
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Format
                    </label>
                    <select
                      value={aiExerciseType}
                      onChange={(e) =>
                        setAiExerciseType(
                          e.target.value as
                            | "exercise"
                            | "quiz_qcm"
                            | "true_false"
                            | "fill_blanks"
                            | "matching"
                        )
                      }
                      className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                    >
                      <option value="quiz_qcm">QCM (4 choix)</option>
                      <option value="true_false">Vrai / Faux</option>
                      <option value="fill_blanks">Texte à trous</option>
                      <option value="matching">Relier</option>
                      <option value="exercise">Exercice classique</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Difficulté
                    </label>
                    <select
                      value={aiDifficulty}
                      onChange={(e) => setAiDifficulty(Number(e.target.value) as 1 | 2 | 3)}
                      className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                    >
                      <option value={1}>★ Facile</option>
                      <option value={2}>★★ Moyen</option>
                      <option value={3}>★★★ Difficile</option>
                    </select>
                  </div>
                </div>
              )}

              {aiMode === "widget" && (
                <div>
                  <label htmlFor="ai-wtype" className="block text-[11px] font-medium text-zinc-600 mb-1">
                    Type d'élément
                  </label>
                  <select
                    id="ai-wtype"
                    value={aiWidgetType}
                    onChange={(e) => setAiWidgetType(e.target.value as WidgetType)}
                    className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
                  >
                    <option value="paragraph">Paragraphe</option>
                    <option value="definition">Définition</option>
                    <option value="remember">À retenir</option>
                    <option value="tip">Astuce</option>
                    <option value="warning">Attention / Piège</option>
                    <option value="culture">Culture / Histoire</option>
                    <option value="steps">Méthode 1-2-3</option>
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="ai-prompt" className="block text-[11px] font-medium text-zinc-600 mb-1">
                  {aiMode === "simplify" || aiMode === "verify_vocab"
                    ? selectedWidget?.content
                      ? "Texte (laisse vide pour utiliser le bloc sélectionné)"
                      : "Texte à analyser"
                    : "Thème / Consigne"}
                </label>
                <textarea
                  id="ai-prompt"
                  rows={4}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder={
                    aiMode === "chapter"
                      ? "Ex. : Les fractions décimales en CM2"
                      : aiMode === "illustration"
                      ? "Ex. : Schéma d'un disque partagé en 6 parts égales"
                      : "Ex. : Additionner deux fractions de même dénominateur..."
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-[#d4d4d8] rounded leading-relaxed"
                />
              </div>

              {aiError && (
                <div role="alert" className="p-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded">
                  {aiError}
                </div>
              )}

              {aiSuccess && (
                <div className="p-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded">
                  {aiSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={aiLoading}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 rounded-md cursor-pointer"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Traitement...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Lancer l'assistant IA</span>
                  </>
                )}
              </button>
            </form>

            {simplifiedPreview && (
              <div className="p-2.5 bg-white border border-[#d4d4d8] rounded-md space-y-2 text-xs">
                <p className="font-semibold text-zinc-900">Texte simplifié :</p>
                <p className="text-zinc-700 leading-relaxed whitespace-pre-line">
                  {simplifiedPreview.simplifiedText}
                </p>
                <p className="text-[10.5px] text-zinc-500">{simplifiedPreview.explanation}</p>
                {selectedWidget && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWidget(selectedWidget.id, {
                        content: simplifiedPreview.simplifiedText,
                      })
                    }
                    className="w-full py-1 px-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded cursor-pointer"
                  >
                    Appliquer au bloc sélectionné
                  </button>
                )}
              </div>
            )}

            {vocabResult && (
              <div className="p-2.5 bg-white border border-[#d4d4d8] rounded-md space-y-2 text-xs">
                <p className="font-semibold text-zinc-900">
                  {vocabResult.adapted ? "Vocabulaire adapté" : "Mots à simplifier détectés"}
                </p>
                <p className="text-zinc-600">{vocabResult.summary}</p>
                {vocabResult.complexWords.length > 0 && (
                  <ul className="space-y-1 text-[11px] text-zinc-700">
                    {vocabResult.complexWords.map((cw, idx) => (
                      <li key={idx}>
                        <strong>{cw.word}</strong> → {cw.simpler}
                      </li>
                    ))}
                  </ul>
                )}
                {vocabResult.suggestedRewrite && selectedWidget && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWidget(selectedWidget.id, {
                        content: vocabResult.suggestedRewrite,
                      })
                    }
                    className="w-full py-1 px-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded cursor-pointer"
                  >
                    Appliquer la version adaptée
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
