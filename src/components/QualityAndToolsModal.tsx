import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileText,
  History,
  Info,
  Layers,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type {
  BookVersionSnapshot,
  MasterPage,
  PageBorderStyle,
  Textbook,
  TextbookPage,
} from "../types/textbook";
import {
  applyMasterPageToPages,
  createVersionSnapshot,
  fixQualityIssue,
  generateId,
  paginateLongTextToPages,
  runQualityControlAudit,
  searchAndReplaceInBook,
  type QualityControlIssue,
} from "../utils/pageLogic";

export type ToolsModalTab =
  | "quality"
  | "search"
  | "masters"
  | "paginate"
  | "versions";

interface QualityAndToolsModalProps {
  activeTab: ToolsModalTab | null;
  book: Textbook;
  activePage: TextbookPage;
  onClose: () => void;
  onChangeTab: (tab: ToolsModalTab) => void;
  onJumpToPage: (pageId: string, widgetId?: string) => void;
  onUpdateBookState: (updated: Textbook) => void;
  onAppendPaginatedPages: (pages: TextbookPage[]) => void;
}

export function QualityAndToolsModal({
  activeTab,
  book,
  activePage,
  onClose,
  onChangeTab,
  onJumpToPage,
  onUpdateBookState,
  onAppendPaginatedPages,
}: QualityAndToolsModalProps) {
  const [findQuery, setFindQuery] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [replaceFeedback, setReplaceFeedback] = useState<string | null>(null);

  const [masterName, setMasterName] = useState("Gabarit Leçon");
  const [masterHeaderLeft, setMasterHeaderLeft] = useState(book.title);
  const [masterHeaderRight, setMasterHeaderRight] = useState(book.subject);
  const [masterFooterLeft, setMasterFooterLeft] = useState(book.publisher || book.title);
  const [masterFooterRight, setMasterFooterRight] = useState(book.gradeLevel);
  const [masterBorder, setMasterBorder] = useState<PageBorderStyle>("none");
  const [masterWatermark, setMasterWatermark] = useState("");
  const [masterColumns, setMasterColumns] = useState<1 | 2 | 3>(1);

  const [longChapterTitle, setLongChapterTitle] = useState("Nouveau chapitre paginé");
  const [longRawText, setLongRawText] = useState("");
  const [paginateMsg, setPaginateMsg] = useState<string | null>(null);

  const [versionLabel, setVersionLabel] = useState("");

  const issues = useMemo(() => {
    if (!activeTab || activeTab !== "quality") return [];
    return runQualityControlAudit(book);
  }, [activeTab, book]);

  if (!activeTab) return null;

  const handleFixAll = () => {
    let current = book;
    const currentIssues = runQualityControlAudit(current);
    for (const iss of currentIssues) {
      if (iss.fixable) {
        current = fixQualityIssue(current, iss);
      }
    }
    onUpdateBookState(current);
  };

  const handleRunSearchReplace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!findQuery.trim()) return;
    const { updatedBook, matchCount } = searchAndReplaceInBook(
      book,
      findQuery,
      replaceText,
      caseSensitive
    );
    onUpdateBookState(updatedBook);
    setReplaceFeedback(
      matchCount === 0
        ? "Aucune occurrence trouvée dans le manuel."
        : `${matchCount} occurrence(s) remplacée(s) dans le manuel.`
    );
  };

  const handleCreateMaster = (e: React.FormEvent) => {
    e.preventDefault();
    const newMaster: MasterPage = {
      id: generateId("mst"),
      name: masterName.trim() || "Gabarit personnalisé",
      runningHeaderLeft: masterHeaderLeft,
      runningHeaderRight: masterHeaderRight,
      footerLeft: masterFooterLeft,
      footerRight: masterFooterRight,
      pageBorder: masterBorder,
      pageColor: "#ffffff",
      watermark: masterWatermark,
      columns: masterColumns,
    };
    onUpdateBookState({
      ...book,
      masterPages: [newMaster, ...(book.masterPages ?? [])],
    });
  };

  const handlePaginateInsert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!longRawText.trim()) return;
    const generated = paginateLongTextToPages(
      longChapterTitle.trim() || "Chapitre",
      longRawText,
      book
    );
    if (generated.length > 0) {
      onAppendPaginatedPages(generated);
      setPaginateMsg(`${generated.length} page(s) générée(s) sans orphelines ni coupures.`);
      setLongRawText("");
    }
  };

  const handleSaveSnapshot = (e: React.FormEvent) => {
    e.preventDefault();
    const snap = createVersionSnapshot(book, versionLabel);
    onUpdateBookState({
      ...book,
      versions: [snap, ...(book.versions ?? [])].slice(0, 20),
    });
    setVersionLabel("");
  };

  const handleRestoreSnapshot = (snap: BookVersionSnapshot) => {
    onUpdateBookState({
      ...book,
      pages: JSON.parse(JSON.stringify(snap.pages)),
    });
    onClose();
  };

  const tabs: { id: ToolsModalTab; label: string; icon: typeof CheckCircle2 }[] = [
    { id: "quality", label: "Contrôle qualité", icon: CheckCircle2 },
    { id: "search", label: "Rechercher / Remplacer", icon: Search },
    { id: "masters", label: "Pages maîtres", icon: Layers },
    { id: "paginate", label: "Pagination auto", icon: FileText },
    { id: "versions", label: "Versions", icon: History },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Outils éditoriaux et contrôle qualité"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-serif text-base font-semibold text-slate-900">
              Suite éditoriale & Pré-presse
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-2.5 border-b border-slate-200 bg-slate-50/60 flex items-center gap-1 overflow-x-auto shrink-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`tools-tab-${t.id}`}
                onClick={() => onChangeTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg border-t border-x whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-white text-blue-700 border-slate-200 -mb-px pb-2.5"
                    : "bg-transparent text-slate-600 border-transparent hover:text-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
          {/* TAB 1: QUALITY CONTROL */}
          {activeTab === "quality" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Audit pré-presse du manuel ({issues.length}{" "}
                    {issues.length > 1 ? "points détectés" : "point détecté"})
                  </p>
                  <p className="text-xs text-slate-500">
                    Vérifie les pages vides, chevauchements, débordements, typographie française, alt-textes, ISBN et sommaire.
                  </p>
                </div>
                {issues.some((i) => i.fixable) && (
                  <button
                    type="button"
                    data-testid="qc-fix-all-btn"
                    onClick={handleFixAll}
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                  >
                    Tout corriger automatiquement
                  </button>
                )}
              </div>

              {issues.length === 0 ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-900">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">Manuel conforme pour l'impression</p>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Aucun chevauchement, débordement ou anomalie critique détecté.
                    </p>
                  </div>
                </div>
              ) : (
                <ul className="space-y-2">
                  {issues.map((issue: QualityControlIssue) => (
                    <li
                      key={issue.id}
                      className="p-3 bg-white border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        {issue.severity === "error" ? (
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        ) : issue.severity === "warning" ? (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        ) : (
                          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-900">{issue.message}</p>
                          {issue.pageTitle && (
                            <p className="text-[11px] text-slate-500 mt-0.5">{issue.pageTitle}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {issue.pageId && (
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToPage(issue.pageId!, issue.widgetId);
                              onClose();
                            }}
                            className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                          >
                            Voir
                          </button>
                        )}
                        {issue.fixable && (
                          <button
                            type="button"
                            onClick={() => onUpdateBookState(fixQualityIssue(book, issue))}
                            className="px-2.5 py-1 text-[11px] font-medium text-white bg-slate-900 hover:bg-slate-800 rounded cursor-pointer"
                          >
                            {issue.fixLabel || "Corriger"}
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* TAB 2: SEARCH & REPLACE */}
          {activeTab === "search" && (
            <form onSubmit={handleRunSearchReplace} className="space-y-4">
              <p className="text-xs text-slate-600">
                Recherche et remplace un mot ou une expression dans toutes les pages, titres, encadrés et lexiques du manuel.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sr-find" className="block text-xs font-semibold text-slate-700 mb-1">
                    Rechercher
                  </label>
                  <input
                    id="sr-find"
                    type="text"
                    value={findQuery}
                    onChange={(e) => setFindQuery(e.target.value)}
                    placeholder="Ex. numérateur"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="sr-replace" className="block text-xs font-semibold text-slate-700 mb-1">
                    Remplacer par
                  </label>
                  <input
                    id="sr-replace"
                    type="text"
                    value={replaceText}
                    onChange={(e) => setReplaceText(e.target.value)}
                    placeholder="Ex. numérateur (haut)"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                />
                <span>Respecter la casse (majuscules / minuscules)</span>
              </label>

              {replaceFeedback && (
                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900">
                  {replaceFeedback}
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Remplacer dans tout le manuel
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: MASTER PAGES */}
          {activeTab === "masters" && (
            <div className="space-y-5">
              <form onSubmit={handleCreateMaster} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <p className="text-xs font-semibold text-slate-900">
                  Créer une page maître (gabarit réutilisable d'en-têtes, pieds de page & colonnes)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={masterName}
                    onChange={(e) => setMasterName(e.target.value)}
                    placeholder="Nom du gabarit"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                  <input
                    type="text"
                    value={masterHeaderLeft}
                    onChange={(e) => setMasterHeaderLeft(e.target.value)}
                    placeholder="En-tête gauche"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                  <input
                    type="text"
                    value={masterHeaderRight}
                    onChange={(e) => setMasterHeaderRight(e.target.value)}
                    placeholder="En-tête droite"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                  <input
                    type="text"
                    value={masterFooterLeft}
                    onChange={(e) => setMasterFooterLeft(e.target.value)}
                    placeholder="Pied gauche"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                  <input
                    type="text"
                    value={masterFooterRight}
                    onChange={(e) => setMasterFooterRight(e.target.value)}
                    placeholder="Pied droite"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                  <input
                    type="text"
                    value={masterWatermark}
                    onChange={(e) => setMasterWatermark(e.target.value)}
                    placeholder="Filigrane (optionnel)"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <select
                      value={masterBorder}
                      onChange={(e) => setMasterBorder(e.target.value as PageBorderStyle)}
                      className="px-2 py-1 text-xs bg-white border border-slate-200 rounded"
                    >
                      <option value="none">Sans bordure</option>
                      <option value="simple">Bordure simple</option>
                      <option value="double">Bordure double</option>
                    </select>
                    <select
                      value={masterColumns}
                      onChange={(e) => setMasterColumns(Number(e.target.value) as 1 | 2 | 3)}
                      className="px-2 py-1 text-xs bg-white border border-slate-200 rounded"
                    >
                      <option value={1}>1 colonne</option>
                      <option value={2}>2 colonnes</option>
                      <option value={3}>3 colonnes</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Enregistrer le gabarit</span>
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {(book.masterPages ?? []).length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Aucune page maître enregistrée pour ce manuel.
                  </p>
                ) : (
                  (book.masterPages ?? []).map((m) => (
                    <div
                      key={m.id}
                      className="p-3 bg-white border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{m.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {m.runningHeaderLeft || "—"} | {m.runningHeaderRight || "—"} · {m.columns} col.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookState(applyMasterPageToPages(book, m, [activePage.id]))
                          }
                          className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                        >
                          Appliquer à cette page
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookState(
                              applyMasterPageToPages(
                                book,
                                m,
                                book.pages
                                  .filter((p) => p.templateId !== "cover" && p.templateId !== "back_cover")
                                  .map((p) => p.id)
                              )
                            )
                          }
                          className="px-2.5 py-1 text-[11px] font-medium text-white bg-blue-700 hover:bg-blue-800 rounded cursor-pointer"
                        >
                          Appliquer au corps du livre
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookState({
                              ...book,
                              masterPages: (book.masterPages ?? []).filter((item) => item.id !== m.id),
                            })
                          }
                          aria-label={`Supprimer ${m.name}`}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: LONG TEXT AUTO PAGINATION */}
          {activeTab === "paginate" && (
            <form onSubmit={handlePaginateInsert} className="space-y-3">
              <p className="text-xs text-slate-600">
                Collez un texte long (chapitre, cours complet, annales) : le moteur le découpe automatiquement en pages successives adaptées au format {book.pageSize ?? "A4"} en évitant les titres orphelins.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Titre du chapitre / section
                </label>
                <input
                  type="text"
                  value={longChapterTitle}
                  onChange={(e) => setLongChapterTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Texte source (séparez les paragraphes par une ligne vide)
                </label>
                <textarea
                  rows={8}
                  value={longRawText}
                  onChange={(e) => setLongRawText(e.target.value)}
                  placeholder="Collez ici plusieurs paragraphes..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg leading-relaxed"
                />
              </div>
              {paginateMsg && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                  {paginateMsg}
                </div>
              )}
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Paginer et ajouter au manuel
              </button>
            </form>
          )}

          {/* TAB 5: VERSION SNAPSHOTS */}
          {activeTab === "versions" && (
            <div className="space-y-4">
              <form onSubmit={handleSaveSnapshot} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={versionLabel}
                  onChange={(e) => setVersionLabel(e.target.value)}
                  placeholder="Nom du point de restauration (ex. Avant relecture)"
                  className="flex-1 min-w-[200px] px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Créer une version
                </button>
              </form>

              <div className="space-y-2">
                {(book.versions ?? []).length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Aucune version enregistrée. Créez un instantané avant une modification importante.
                  </p>
                ) : (
                  (book.versions ?? []).map((snap) => (
                    <div
                      key={snap.id}
                      className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{snap.label}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {new Date(snap.createdAt).toLocaleString("fr-FR")} · {snap.pageCount} pages · {snap.wordCount} mots
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRestoreSnapshot(snap)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restaurer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookState({
                              ...book,
                              versions: (book.versions ?? []).filter((v) => v.id !== snap.id),
                            })
                          }
                          aria-label={`Supprimer ${snap.label}`}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
