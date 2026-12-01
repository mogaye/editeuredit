import { Plus } from "lucide-react";

export type AppView = "library" | "editor" | "preview";

interface TopBarProps {
  activeView: AppView;
  hasActiveBook: boolean;
  onNavigate: (view: AppView) => void;
  onCreateNew: () => void;
}

export function TopBar({
  activeView,
  hasActiveBook,
  onNavigate,
  onCreateNew,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-[#f5f5f6] border-b border-[#d4d4d8]">
      <div className="max-w-[1600px] mx-auto px-4 h-11 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("library")}
          className="font-serif text-base font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 hover:text-blue-700 transition-colors cursor-pointer"
        >
          Atelier Manuel
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Navigation principale"
          className="flex items-center gap-5 sm:gap-7 text-xs sm:text-[13px] font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigate("library")}
            className={`py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === "library"
                ? "border-zinc-900 text-zinc-950 font-semibold"
                : "border-transparent text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <span className="hidden sm:inline">Mes manuels</span>
            <span className="sm:hidden">Manuels</span>
          </button>

          <button
            type="button"
            disabled={!hasActiveBook}
            onClick={() => onNavigate("editor")}
            className={`py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              !hasActiveBook
                ? "border-transparent text-zinc-300 cursor-not-allowed"
                : activeView === "editor"
                ? "border-zinc-900 text-zinc-950 font-semibold cursor-pointer"
                : "border-transparent text-zinc-600 hover:text-zinc-900 cursor-pointer"
            }`}
          >
            Éditeur
          </button>

          <button
            type="button"
            disabled={!hasActiveBook}
            onClick={() => onNavigate("preview")}
            className={`py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              !hasActiveBook
                ? "border-transparent text-zinc-300 cursor-not-allowed"
                : activeView === "preview"
                ? "border-zinc-900 text-zinc-950 font-semibold cursor-pointer"
                : "border-transparent text-zinc-600 hover:text-zinc-900 cursor-pointer"
            }`}
          >
            <span className="hidden sm:inline">Aperçu & PDF</span>
            <span className="sm:hidden">PDF</span>
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCreateNew}
            aria-label="Nouveau manuel"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Nouveau manuel</span>
          </button>
        </div>
      </div>
    </header>
  );
}
