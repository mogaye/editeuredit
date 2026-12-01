import { useState } from "react";
import { X } from "lucide-react";
import type { CollectionThemeId, NewTextbookInput } from "../types/textbook";
import {
  COLLECTION_THEMES,
  PRIMARY_SUBJECT_THEMES,
  validateNewTextbookInput,
} from "../utils/pageLogic";

interface NewBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: NewTextbookInput) => void;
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

export function NewBookModal({ isOpen, onClose, onSubmit }: NewBookModalProps) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [subject, setSubject] = useState("Mathématiques");
  const [gradeLevel, setGradeLevel] = useState("CM2");
  const [country, setCountry] = useState("Programme officiel");
  const [language, setLanguage] = useState("Français");
  const [academicYear, setAcademicYear] = useState("2026–2027");
  const [author, setAuthor] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [collectionTheme, setCollectionTheme] = useState<CollectionThemeId>("maths");
  const [kidFriendlyFont, setKidFriendlyFont] = useState(true);
  const [starterPack, setStarterPack] = useState<"complete" | "blank">("complete");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: NewTextbookInput = {
      title,
      subtitle,
      subject,
      gradeLevel,
      country,
      language,
      academicYear,
      author,
      schoolName,
      collectionTheme,
      kidFriendlyFont,
      starterPack,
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

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-book-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="new-book-modal-title"
              className="font-serif text-xl font-semibold text-slate-900"
            >
              Créer un nouveau manuel scolaire
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Renseignez les informations du manuel et choisissez la structure de départ.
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

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="nb-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Titre du manuel *
            </label>
            <input
              id="nb-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Sciences de la Vie et de la Terre"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="nb-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                Matière *
              </label>
              <input
                id="nb-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ex. Mathématiques, Français, SVT"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label htmlFor="nb-grade" className="block text-xs font-semibold text-slate-700 mb-1">
                Niveau scolaire (CP à Université) *
              </label>
              <input
                id="nb-grade"
                list="nb-grade-options"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                placeholder="Ex. CM2, 3e, Terminale"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
              <datalist id="nb-grade-options">
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="nb-country" className="block text-xs font-semibold text-slate-700 mb-1">
                Pays / Programme officiel
              </label>
              <input
                id="nb-country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Ex. France, Sénégal, Maroc"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-lang" className="block text-xs font-semibold text-slate-700 mb-1">
                Langue
              </label>
              <input
                id="nb-lang"
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-year" className="block text-xs font-semibold text-slate-700 mb-1">
                Année scolaire
              </label>
              <input
                id="nb-year"
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="nb-author" className="block text-xs font-semibold text-slate-700 mb-1">
                Nom de l'auteur
              </label>
              <input
                id="nb-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Optionnel"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="nb-school" className="block text-xs font-semibold text-slate-700 mb-1">
                Nom de l'établissement / Éditeur
              </label>
              <input
                id="nb-school"
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Optionnel"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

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
                      className="block w-full h-2.5 rounded-sm mb-1.5"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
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
      </div>
    </div>
  );
}
