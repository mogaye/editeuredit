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
    <header className="no-print sticky top-0 z-30 bg-[#2b579a] text-white border-b border-[#1e3f73]">
      <div className="max-w-[1720px] mx-auto px-4 h-11 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("library")}
          className="font-serif text-[15px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-blue-100 transition-colors cursor-pointer"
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
                ? "border-white text-white font-semibold"
                : "border-transparent text-blue-100/80 hover:text-white"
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
                ? "border-transparent text-white/35 cursor-not-allowed"
                : activeView === "editor"
                ? "border-white text-white font-semibold cursor-pointer"
                : "border-transparent text-blue-100/80 hover:text-white cursor-pointer"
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
                ? "border-transparent text-white/35 cursor-not-allowed"
                : activeView === "preview"
                ? "border-white text-white font-semibold cursor-pointer"
                : "border-transparent text-blue-100/80 hover:text-white cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1e3f73] bg-white hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Nouveau manuel</span>
          </button>
        </div>
      </div>
    </header>
  );
}
