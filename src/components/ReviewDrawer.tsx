import { useState } from "react";
import {
  BarChart3,
  Check,
  CheckCircle2,
  History,
  Languages,
  Loader2,
  MessageSquare,
  SpellCheck,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import type {
  PageComment,
  Textbook,
  TextbookPage,
} from "../types/textbook";
import {
  computeBookStats,
  runFrenchTypographySpellCheck,
  type SpellIssue,
} from "../utils/pageLogic";

export type ReviewTab = "spell" | "comments" | "changes" | "translate" | "stats";

interface ReviewDrawerProps {
  activeTab: ReviewTab | null;
  book: Textbook;
  activePage: TextbookPage;
  selectedWidgetContent?: string;
  onClose: () => void;
  onChangeTab: (tab: ReviewTab) => void;
  onAutoFixTypography: (widgetId: string) => void;
  onSelectWidget: (widgetId: string) => void;
  onAddComment: (text: string, author: string) => void;
  onToggleResolveComment: (commentId: string) => void;
  onDeleteComment: (commentId: string) => void;
  onToggleTrackChanges: () => void;
  onClearChangeLog: () => void;
  onApplyTranslation?: (translatedText: string) => void;
}

export function ReviewDrawer({
  activeTab,
  book,
  activePage,
  selectedWidgetContent,
  onClose,
  onChangeTab,
  onAutoFixTypography,
  onSelectWidget,
  onAddComment,
  onToggleResolveComment,
  onDeleteComment,
  onToggleTrackChanges,
  onClearChangeLog,
  onApplyTranslation,
}: ReviewDrawerProps) {
  const [commentText, setCommentText] = useState("");
  const [commentAuthor, setCommentAuthor] = useState(book.author || "Enseignant");
  const [targetLang, setTargetLang] = useState("Anglais");
  const [sourceToTranslate, setSourceToTranslate] = useState(selectedWidgetContent || "");
  const [translateResult, setTranslateResult] = useState("");
  const [aiSpellResult, setAiSpellResult] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  if (!activeTab) return null;

  const spellIssues: SpellIssue[] = runFrenchTypographySpellCheck(activePage);
  const stats = computeBookStats(book, activePage);
  const pageComments: PageComment[] = (book.comments ?? []).filter(
    (c) => c.pageId === activePage.id
  );
  const changeLog = book.changeLog ?? [];

  const handleRunAiSpellcheck = async () => {
    const pageText = activePage.widgets
      .map((w) => [w.title, w.content, ...(w.items ?? [])].filter(Boolean).join("\n"))
      .filter(Boolean)
      .join("\n\n");
    if (!pageText.trim()) return;
    setLoadingAi(true);
    setAiError(null);
    setAiSpellResult(null);
    try {
      const resp = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "spellcheck",
          bookTitle: book.title,
          subject: book.subject,
          gradeLevel: book.gradeLevel,
          pageTitle: activePage.title,
          sourceText: pageText,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Erreur d'analyse.");
      setAiSpellResult(data.result?.summary || JSON.stringify(data.result));
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Vérification IA indisponible (clé API manquante)."
      );
    } finally {
      setLoadingAi(false);
    }
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    const txt = (sourceToTranslate || selectedWidgetContent || "").trim();
    if (!txt) {
      setAiError("Saisissez un texte ou sélectionnez un bloc sur la page.");
      return;
    }
    setLoadingAi(true);
    setAiError(null);
    setTranslateResult("");
    try {
      const resp = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "translate",
          bookTitle: book.title,
          subject: book.subject,
          gradeLevel: book.gradeLevel,
          sourceText: txt,
          prompt: `Traduire en ${targetLang} : ${txt}`,
          targetLanguage: targetLang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Erreur de traduction.");
      setTranslateResult(data.result?.translatedText || "");
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Traduction IA indisponible sans clé API."
      );
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Volet Révision"
      className="no-print fixed right-4 top-28 z-50 w-[340px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-8rem)] bg-white border border-[#d4d4d8] rounded-xl shadow-xl flex flex-col overflow-hidden"
    >
      <div className="px-3.5 py-2.5 bg-[#ededef] border-b border-[#d4d4d8] flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900">Révision & Statistiques</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le panneau Révision"
          className="p-1 rounded text-zinc-500 hover:text-zinc-900 hover:bg-black/5 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-5 gap-0.5 bg-[#e4e4e7] p-1 border-b border-[#d4d4d8]">
        {(
          [
            { id: "spell", label: "Ortho", icon: SpellCheck },
            { id: "comments", label: "Notes", icon: MessageSquare },
            { id: "changes", label: "Suivi", icon: History },
            { id: "translate", label: "Trad.", icon: Languages },
            { id: "stats", label: "Mots", icon: BarChart3 },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setAiError(null);
                onChangeTab(t.id);
              }}
              className={`flex flex-col items-center py-1 rounded text-[10px] font-medium cursor-pointer ${
                activeTab === t.id
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <Icon className="w-3.5 h-3.5 mb-0.5" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
        {activeTab === "spell" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-zinc-900">
                Contrôle typographique & orthographe
              </p>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-700">
                {spellIssues.length} alerte(s)
              </span>
            </div>

            {spellIssues.length === 0 ? (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Aucune anomalie typographique détectée sur cette page.</span>
              </div>
            ) : (
              <ul className="space-y-2">
                {spellIssues.map((iss, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 rounded-lg border border-amber-200 bg-amber-50/60 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectWidget(iss.widgetId)}
                        className="font-semibold text-zinc-900 hover:underline text-left truncate cursor-pointer"
                      >
                        {iss.widgetTitle}
                      </button>
                      <button
                        type="button"
                        onClick={() => onAutoFixTypography(iss.widgetId)}
                        className="px-2 py-0.5 rounded bg-zinc-900 text-white text-[10.5px] font-medium hover:bg-zinc-800 shrink-0 cursor-pointer"
                      >
                        Corriger
                      </button>
                    </div>
                    <p className="text-zinc-700">{iss.message}</p>
                    {iss.suggestion && (
                      <p className="text-[10.5px] text-zinc-500">{iss.suggestion}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              disabled={loadingAi}
              onClick={handleRunAiSpellcheck}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-blue-700 hover:bg-blue-800 text-white font-medium disabled:opacity-60 cursor-pointer"
            >
              {loadingAi ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>Analyse approfondie par IA</span>
            </button>

            {aiError && (
              <div className="p-2 rounded bg-red-50 border border-red-200 text-red-700 text-[11px]">
                {aiError}
              </div>
            )}
            {aiSpellResult && (
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 whitespace-pre-line">
                {aiSpellResult}
              </div>
            )}
          </div>
        )}

        {activeTab === "comments" && (
          <div className="space-y-3">
            <p className="font-semibold text-zinc-900">
              Commentaires sur « {activePage.title} »
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commentText.trim()) return;
                onAddComment(commentText.trim(), commentAuthor.trim() || "Auteur");
                setCommentText("");
              }}
              className="space-y-2 p-2.5 bg-zinc-50 border border-[#d4d4d8] rounded-lg"
            >
              <input
                type="text"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="Auteur"
                className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
              />
              <textarea
                rows={2}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Ajouter une remarque éditoriale..."
                className="w-full px-2 py-1 text-xs bg-white border border-[#d4d4d8] rounded"
              />
              <button
                type="submit"
                className="w-full py-1.5 px-3 rounded bg-zinc-900 hover:bg-zinc-800 text-white font-medium cursor-pointer"
              >
                Ajouter un commentaire
              </button>
            </form>

            {pageComments.length === 0 ? (
              <p className="text-zinc-500 text-center py-4">
                Aucun commentaire sur cette page.
              </p>
            ) : (
              <ul className="space-y-2">
                {pageComments.map((c) => (
                  <li
                    key={c.id}
                    className={`p-2.5 rounded-lg border space-y-1 ${
                      c.resolved
                        ? "bg-emerald-50/40 border-emerald-200 opacity-75"
                        : "bg-amber-50/50 border-amber-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-zinc-900">{c.author}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleResolveComment(c.id)}
                          title={c.resolved ? "Rouvrir" : "Marquer comme résolu"}
                          className="p-1 rounded hover:bg-white text-emerald-700 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteComment(c.id)}
                          title="Supprimer"
                          className="p-1 rounded hover:bg-white text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className={`text-zinc-800 ${c.resolved ? "line-through" : ""}`}>
                      {c.text}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === "changes" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 font-semibold text-zinc-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(book.trackChangesEnabled)}
                  onChange={onToggleTrackChanges}
                />
                <span>Suivi des modifications</span>
              </label>
              {changeLog.length > 0 && (
                <button
                  type="button"
                  onClick={onClearChangeLog}
                  className="text-[11px] text-zinc-500 hover:text-zinc-900 cursor-pointer"
                >
                  Effacer
                </button>
              )}
            </div>

            {changeLog.length === 0 ? (
              <p className="text-zinc-500 text-center py-4">
                {book.trackChangesEnabled
                  ? "Les prochaines modifications apparaîtront ici."
                  : "Activez le suivi pour enregistrer l'historique d'édition."}
              </p>
            ) : (
              <ul className="space-y-1.5">
                {changeLog.slice(0, 30).map((entry) => (
                  <li
                    key={entry.id}
                    className="p-2 rounded border border-zinc-200 bg-zinc-50 space-y-0.5"
                  >
                    <div className="flex items-center justify-between text-[10.5px] text-zinc-500">
                      <span className="font-semibold text-zinc-800">{entry.action}</span>
                      <span className="font-mono">
                        {new Date(entry.timestamp).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-zinc-700">{entry.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === "translate" && (
          <form onSubmit={handleTranslate} className="space-y-2.5">
            <div>
              <label className="block font-medium text-zinc-700 mb-1">Langue cible</label>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-[#d4d4d8] rounded"
              >
                <option value="Anglais">Anglais</option>
                <option value="Espagnol">Espagnol</option>
                <option value="Allemand">Allemand</option>
                <option value="Arabe">Arabe</option>
                <option value="Italien">Italien</option>
                <option value="Portugais">Portugais</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-zinc-700 mb-1">Texte à traduire</label>
              <textarea
                rows={4}
                value={sourceToTranslate || selectedWidgetContent || ""}
                onChange={(e) => setSourceToTranslate(e.target.value)}
                placeholder="Sélectionnez un bloc ou collez un texte ici..."
                className="w-full px-2 py-1.5 bg-white border border-[#d4d4d8] rounded"
              />
            </div>
            {aiError && (
              <div className="p-2 rounded bg-red-50 border border-red-200 text-red-700 text-[11px]">
                {aiError}
              </div>
            )}
            <button
              type="submit"
              disabled={loadingAi}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white font-medium disabled:opacity-60 cursor-pointer"
            >
              {loadingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
              <span>Traduire</span>
            </button>
            {translateResult && (
              <div className="p-2.5 rounded bg-blue-50 border border-blue-200 space-y-2">
                <p className="text-slate-900 whitespace-pre-line">{translateResult}</p>
                {onApplyTranslation && (
                  <button
                    type="button"
                    onClick={() => onApplyTranslation(translateResult)}
                    className="w-full py-1 px-2 rounded bg-blue-700 text-white font-medium hover:bg-blue-800 cursor-pointer"
                  >
                    Remplacer le texte du bloc sélectionné
                  </button>
                )}
              </div>
            )}
          </form>
        )}

        {activeTab === "stats" && (
          <div className="space-y-3">
            <p className="font-semibold text-zinc-900">Statistiques du manuel</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
                <p className="text-[10.5px] text-zinc-500">Mots (total)</p>
                <p className="text-lg font-mono font-bold text-zinc-900 tabular-nums">
                  {stats.totalWords.toLocaleString("fr-FR")}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
                <p className="text-[10.5px] text-zinc-500">Mots (page active)</p>
                <p className="text-lg font-mono font-bold text-blue-700 tabular-nums">
                  {stats.pageWords.toLocaleString("fr-FR")}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
                <p className="text-[10.5px] text-zinc-500">Pages / Blocs</p>
                <p className="text-base font-mono font-semibold text-zinc-900 tabular-nums">
                  {stats.totalPages} p. · {stats.totalWidgets} blocs
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
                <p className="text-[10.5px] text-zinc-500">Temps de lecture</p>
                <p className="text-base font-mono font-semibold text-zinc-900 tabular-nums">
                  ~{stats.estimatedReadingMinutes} min
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
                <p className="text-[10.5px] text-zinc-500">Exercices & Quiz</p>
                <p className="text-base font-mono font-semibold text-emerald-700 tabular-nums">
                  {stats.exercises}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
                <p className="text-[10.5px] text-zinc-500">Figures & Schémas</p>
                <p className="text-base font-mono font-semibold text-amber-700 tabular-nums">
                  {stats.figures}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-zinc-500">
              Volume total estimé : {stats.totalChars.toLocaleString("fr-FR")} caractères (espaces non comprises).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
