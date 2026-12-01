import { Plus, X } from "lucide-react";
import type { PageSectionCategory, PageTemplateId } from "../types/textbook";
import { PAGE_TEMPLATE_META } from "../utils/pageLogic";

interface PageTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (templateId: PageTemplateId) => void;
}

const SECTION_GROUPS: { id: PageSectionCategory; title: string; templates: PageTemplateId[] }[] = [
  {
    id: "libre",
    title: "Feuille libre",
    templates: ["custom"],
  },
  {
    id: "liminaires",
    title: "A. Pages liminaires",
    templates: ["cover", "title_page", "legal", "preface", "toc", "guide", "competencies"],
  },
  {
    id: "chapitre",
    title: "B & C. Chapitres et Leçons",
    templates: [
      "chapter_opener",
      "course",
      "text_study",
      "method",
      "exercises",
      "evaluation",
      "answers",
    ],
  },
  {
    id: "fin",
    title: "D. Pages de fin de manuel",
    templates: [
      "summary",
      "exam",
      "glossary",
      "index_page",
      "bibliography",
      "annexes",
      "back_cover",
    ],
  },
];

export function PageTemplateModal({
  isOpen,
  onClose,
  onSelectTemplate,
}: PageTemplateModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="page-tpl-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <div>
            <h2
              id="page-tpl-modal-title"
              className="font-serif text-xl font-semibold text-slate-900"
            >
              Ajouter une page au manuel
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choisissez une feuille vierge ou une rubrique prête à compléter.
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

        <div className="p-6 overflow-y-auto space-y-6">
          {SECTION_GROUPS.map((group) => (
            <div key={group.id} className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {group.title}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {group.templates.map((tplId) => {
                  const meta = PAGE_TEMPLATE_META[tplId];
                  return (
                    <button
                      key={tplId}
                      type="button"
                      data-testid={`add-page-tpl-${tplId}`}
                      onClick={() => {
                        onSelectTemplate(tplId);
                        onClose();
                      }}
                      className="text-left p-3 rounded-lg border border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 transition-colors flex flex-col justify-between gap-1.5 cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 group-hover:text-blue-800">
                          {meta.label}
                        </span>
                        <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 shrink-0" aria-hidden="true" />
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug">
                        {meta.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
