import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  Lightbulb,
  PenLine,
  Sparkles,
  Target,
} from "lucide-react";
import type {
  ActivityPictogram,
  CollectionThemeId,
  PageWidget,
  WidgetTone,
} from "../types/textbook";
import { COLLECTION_THEMES } from "../utils/pageLogic";

export const TONE_CLASSES: Record<
  WidgetTone,
  {
    solidBg: string;
    softBg: string;
    border: string;
    headingText: string;
    badgeBg: string;
    strokeHex: string;
    fillHex: string;
  }
> = {
  navy: {
    solidBg: "bg-[#0F2744] text-white",
    softBg: "bg-slate-50",
    border: "border-slate-200",
    headingText: "text-[#0F2744]",
    badgeBg: "bg-[#0F2744] text-white",
    strokeHex: "#0F2744",
    fillHex: "#1E3A5F",
  },
  crimson: {
    solidBg: "bg-[#B91C1C] text-white",
    softBg: "bg-orange-50/50",
    border: "border-orange-200",
    headingText: "text-[#9A3412]",
    badgeBg: "bg-[#C2410C] text-white",
    strokeHex: "#C2410C",
    fillHex: "#EA580C",
  },
  emerald: {
    solidBg: "bg-emerald-700 text-white",
    softBg: "bg-emerald-50/50",
    border: "border-emerald-200",
    headingText: "text-emerald-800",
    badgeBg: "bg-emerald-700 text-white",
    strokeHex: "#047857",
    fillHex: "#10B981",
  },
  cobalt: {
    solidBg: "bg-blue-700 text-white",
    softBg: "bg-blue-50/45",
    border: "border-blue-200",
    headingText: "text-blue-800",
    badgeBg: "bg-blue-700 text-white",
    strokeHex: "#1D4ED8",
    fillHex: "#3B82F6",
  },
  amber: {
    solidBg: "bg-amber-700 text-white",
    softBg: "bg-amber-50/60",
    border: "border-amber-200",
    headingText: "text-amber-900",
    badgeBg: "bg-amber-700 text-white",
    strokeHex: "#B45309",
    fillHex: "#D97706",
  },
  purple: {
    solidBg: "bg-violet-700 text-white",
    softBg: "bg-violet-50/50",
    border: "border-violet-200",
    headingText: "text-violet-900",
    badgeBg: "bg-violet-700 text-white",
    strokeHex: "#6D28D9",
    fillHex: "#8B5CF6",
  },
  slate: {
    solidBg: "bg-slate-800 text-white",
    softBg: "bg-slate-50",
    border: "border-slate-200",
    headingText: "text-slate-900",
    badgeBg: "bg-slate-700 text-white",
    strokeHex: "#334155",
    fillHex: "#64748B",
  },
};

export function getThemeColors(themeId: CollectionThemeId) {
  return COLLECTION_THEMES[themeId] ?? COLLECTION_THEMES.maths;
}

export function getScaleTextClass(
  textScale?: "sm" | "md" | "lg",
  kidFriendlyFont?: boolean
) {
  if (kidFriendlyFont) {
    if (textScale === "sm") return "text-[12.5px] leading-relaxed";
    if (textScale === "lg") return "text-[15.5px] leading-relaxed";
    return "text-[13.5px] leading-relaxed";
  }
  if (textScale === "sm") return "text-[11.5px] leading-snug";
  if (textScale === "lg") return "text-[15px] leading-relaxed";
  return "text-[12.5px] leading-relaxed";
}

export function getTypographyClasses(widget: PageWidget, defaultSerif = false): string {
  const family =
    widget.fontFamily === "serif"
      ? "font-serif"
      : widget.fontFamily === "sans"
      ? "font-sans"
      : defaultSerif
      ? "font-serif"
      : "";
  const weight = widget.fontWeight === "bold" ? "font-bold" : "";
  const italic = widget.fontStyle === "italic" ? "italic" : "";
  const align =
    widget.textAlign === "center"
      ? "text-center"
      : widget.textAlign === "right"
      ? "text-right"
      : widget.textAlign === "justify"
      ? "text-justify"
      : "text-left";
  return [family, weight, italic, align].filter(Boolean).join(" ");
}

function PictogramBadge({ pictogram }: { pictogram?: ActivityPictogram }) {
  if (!pictogram) return null;
  const meta: Record<ActivityPictogram, { label: string; Icon: typeof Compass; cls: string }> = {
    decouvre: { label: "Je découvre", Icon: Compass, cls: "bg-emerald-100 text-emerald-800" },
    apprends: { label: "J'apprends", Icon: BookOpen, cls: "bg-blue-100 text-blue-800" },
    exerce: { label: "Je m'exerce", Icon: PenLine, cls: "bg-amber-100 text-amber-800" },
    evalue: { label: "Je m'évalue", Icon: CheckCircle2, cls: "bg-violet-100 text-violet-800" },
  };
  const { label, Icon, cls } = meta[pictogram];
  return (
    <span
      title={label}
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${cls}`}
    >
      <Icon className="w-3 h-3" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </span>
  );
}

function FractionSvg({
  numerator,
  denominator,
  shape,
  fillHex,
}: {
  numerator: number;
  denominator: number;
  shape: "bar" | "circle";
  fillHex: string;
}) {
  const safeDen = Math.max(1, Math.min(12, Math.round(denominator || 4)));
  const safeNum = Math.max(0, Math.min(safeDen, Math.round(numerator || 1)));

  if (shape === "circle") {
    const cx = 44;
    const cy = 44;
    const r = 38;
    if (safeDen === 1) {
      return (
        <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" aria-hidden="true">
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill={safeNum >= 1 ? fillHex : "#f1f5f9"}
            stroke="#1e293b"
            strokeWidth="1.5"
          />
        </svg>
      );
    }
    const slices = Array.from({ length: safeDen }, (_, i) => {
      const a0 = (i * 2 * Math.PI) / safeDen - Math.PI / 2;
      const a1 = ((i + 1) * 2 * Math.PI) / safeDen - Math.PI / 2;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const largeArc = a1 - a0 > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
      return (
        <path
          key={i}
          d={d}
          fill={i < safeNum ? fillHex : "#f8fafc"}
          fillOpacity={i < safeNum ? 0.85 : 1}
          stroke="#1e293b"
          strokeWidth="1.4"
        />
      );
    });
    return (
      <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" aria-hidden="true">
        {slices}
      </svg>
    );
  }

  // Bar representation
  const w = 180;
  const partW = w / safeDen;
  return (
    <svg viewBox={`0 0 ${w + 4} 40`} className="w-44 h-10 shrink-0" aria-hidden="true">
      {Array.from({ length: safeDen }, (_, i) => (
        <rect
          key={i}
          x={2 + i * partW}
          y={4}
          width={partW}
          height={30}
          fill={i < safeNum ? fillHex : "#f8fafc"}
          fillOpacity={i < safeNum ? 0.85 : 1}
          stroke="#1e293b"
          strokeWidth="1.4"
        />
      ))}
    </svg>
  );
}

interface WidgetRendererProps {
  widget: PageWidget;
  themeId: CollectionThemeId;
  isOnDarkCover: boolean;
  showAnswers?: boolean;
  kidFriendlyFont?: boolean;
  autoNumbering?: boolean;
  exerciseNumber?: number;
  figureNumber?: number;
  interactive?: boolean;
}

export function WidgetRenderer({
  widget,
  themeId,
  isOnDarkCover,
  showAnswers = true,
  kidFriendlyFont = true,
  autoNumbering = true,
  exerciseNumber,
  figureNumber,
  interactive = false,
}: WidgetRendererProps) {
  const tone = TONE_CLASSES[widget.tone] ?? TONE_CLASSES.cobalt;
  const theme = getThemeColors(themeId);
  const bodySize = getScaleTextClass(widget.textScale, kidFriendlyFont);
  const bodyTypo = getTypographyClasses(widget);

  if (widget.type === "answer" && !showAnswers) {
    if (!interactive) return null;
    return (
      <div className="h-full border border-dashed border-emerald-300 rounded-lg bg-emerald-50/40 p-3 flex items-center justify-center text-center text-xs text-emerald-700">
        Corrigé masqué (Mode élève) — activez « Corrigés » pour afficher.
      </div>
    );
  }

  switch (widget.type) {
    case "hero_title": {
      const heroAlign =
        widget.textAlign === "center"
          ? "text-center items-center"
          : widget.textAlign === "right"
          ? "text-right items-end"
          : "text-left";
      if (isOnDarkCover) {
        return (
          <div className={`h-full flex flex-col justify-center text-white overflow-hidden ${heroAlign}`}>
            {widget.badge && (
              <p className="text-xs font-medium tracking-wider opacity-85">
                {widget.badge}
              </p>
            )}
            <h1
              className={`mt-2 ${widget.fontFamily === "sans" ? "font-sans" : "font-serif"} font-bold tracking-tight leading-tight break-words ${
                widget.title.length > 22
                  ? "text-2xl sm:text-3xl"
                  : widget.title.length > 14
                  ? "text-3xl sm:text-4xl"
                  : "text-4xl sm:text-5xl"
              } ${widget.fontStyle === "italic" ? "italic" : ""}`}
            >
              {widget.title}
            </h1>
            {widget.subtitle && (
              <p
                className="mt-2 font-serif text-sm italic font-medium leading-snug"
                style={{ color: "#FDE68A" }}
              >
                {widget.subtitle}
              </p>
            )}
          </div>
        );
      }

      return (
        <div
          className={`h-full rounded-lg border p-4 flex flex-col justify-center overflow-hidden ${tone.border} ${tone.softBg} ${heroAlign}`}
        >
          {widget.badge && (
            <span
              className={`px-2.5 py-0.5 rounded text-[11px] font-semibold mb-2 ${tone.badgeBg} ${
                widget.textAlign === "center"
                  ? "self-center"
                  : widget.textAlign === "right"
                  ? "self-end"
                  : "self-start"
              }`}
            >
              {widget.badge}
            </span>
          )}
          <h1
            className={`${widget.fontFamily === "sans" ? "font-sans" : "font-serif"} font-bold tracking-tight leading-tight break-words ${
              widget.title.length > 26 ? "text-2xl" : "text-3xl"
            } ${widget.fontStyle === "italic" ? "italic" : ""}`}
            style={{ color: theme.primaryHex }}
          >
            {widget.title}
          </h1>
          {widget.subtitle && (
            <p className="mt-1.5 text-xs font-medium text-slate-600 leading-snug">
              {widget.subtitle}
            </p>
          )}
        </div>
      );
    }

    case "section_title":
      return (
        <div className="h-full flex items-center gap-3 pb-1.5 border-b border-slate-200 overflow-hidden bg-white/95 px-1">
          {widget.badge && (
            <span
              className={`min-w-[32px] h-8 px-2 whitespace-nowrap rounded-md flex items-center justify-center font-serif text-sm font-bold shrink-0 ${tone.badgeBg}`}
            >
              {widget.badge}
            </span>
          )}
          <h2
            className={`${widget.fontFamily === "sans" ? "font-sans" : "font-serif"} text-xl font-semibold tracking-tight leading-tight line-clamp-2 flex-1 ${bodyTypo}`}
            style={{ color: theme.primaryHex }}
          >
            {widget.title}
          </h2>
        </div>
      );

    case "subsection_title":
      return (
        <div className="h-full flex items-center gap-2 overflow-hidden px-1">
          {widget.badge && (
            <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold shrink-0 ${tone.badgeBg}`}>
              {widget.badge}
            </span>
          )}
          <h3 className={`font-serif text-base font-semibold truncate ${tone.headingText} ${bodyTypo}`}>
            {widget.title}
          </h3>
        </div>
      );

    case "paragraph": {
      const badgeText = (widget.badge ?? "").trim();
      const showTitle =
        Boolean(widget.title.trim()) &&
        widget.title.trim().toLowerCase() !== badgeText.toLowerCase();
      return (
        <div
          className={`h-full flex flex-col space-y-1.5 overflow-hidden rounded-lg p-2 ${
            isOnDarkCover ? "text-white" : "bg-white/95 border border-slate-100"
          }`}
        >
          {(badgeText || showTitle) && (
            <div className="flex items-center gap-2 shrink-0">
              {badgeText && (
                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
                  {badgeText}
                </span>
              )}
              {showTitle && (
                <h3
                  className={`${widget.fontFamily === "sans" ? "font-sans" : "font-serif"} text-sm font-semibold truncate ${
                    isOnDarkCover ? "text-white" : tone.headingText
                  }`}
                >
                  {widget.title}
                </h3>
              )}
            </div>
          )}
          <p
            className={`${bodySize} ${bodyTypo} whitespace-pre-line overflow-hidden ${
              isOnDarkCover ? "text-white/90" : "text-slate-700"
            }`}
          >
            {widget.content}
          </p>
        </div>
      );
    }

    case "bullet_list":
    case "numbered_list": {
      const isNum = widget.type === "numbered_list";
      return (
        <div className={`h-full border rounded-lg p-3 overflow-hidden bg-white ${tone.border}`}>
          <div className="flex items-center gap-2 mb-2">
            {widget.badge && (
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
                {widget.badge}
              </span>
            )}
            <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>
              {widget.title}
            </h3>
          </div>
          <ul className={`space-y-1 ${bodySize} ${bodyTypo} text-slate-800`}>
            {(widget.items ?? []).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-snug">
                <span className={`font-semibold shrink-0 ${tone.headingText}`}>
                  {isNum ? `${idx + 1}.` : "•"}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    case "objectives":
      return (
        <div className={`h-full border rounded-lg p-3 overflow-hidden ${tone.border} ${tone.softBg}`}>
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-start gap-1.5 min-w-0">
              <Target className={`w-4 h-4 shrink-0 mt-0.5 ${tone.headingText}`} aria-hidden="true" />
              <h3 className={`text-xs font-semibold leading-snug ${tone.headingText}`}>
                {widget.title}
              </h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <ul className={`space-y-1 ${bodySize} text-slate-800`}>
            {(widget.items ?? []).map((it, idx) => (
              <li key={idx} className="flex items-start gap-1.5 leading-snug">
                <span className="text-emerald-700 font-bold shrink-0">✓</span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case "definition":
    case "theorem":
    case "rule":
    case "remark":
    case "warning":
    case "tip":
    case "culture": {
      const badgeLabel = (
        widget.badge ||
        (widget.type === "warning"
          ? "Attention"
          : widget.type === "tip"
          ? "Astuce"
          : widget.type === "theorem"
          ? "Théorème"
          : widget.type === "rule"
          ? "Règle"
          : widget.type === "culture"
          ? "Culture"
          : "Définition")
      ).trim();
      const showTitle =
        Boolean(widget.title.trim()) &&
        widget.title.trim().toLowerCase() !== badgeLabel.toLowerCase();
      const Icon =
        widget.type === "warning"
          ? AlertTriangle
          : widget.type === "tip"
          ? Lightbulb
          : widget.type === "culture"
          ? Sparkles
          : null;

      return (
        <div className={`h-full border rounded-lg p-3 overflow-hidden flex flex-col ${tone.border} ${tone.softBg}`}>
          <div className="flex items-start justify-between gap-2 mb-1.5 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                {Icon && <Icon className="w-3 h-3" aria-hidden="true" />}
                <span>{badgeLabel}</span>
              </span>
              {showTitle && (
                <h3 className={`text-xs font-semibold leading-snug ${tone.headingText}`}>
                  {widget.title}
                </h3>
              )}
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <p className={`${bodySize} ${bodyTypo} text-slate-800 whitespace-pre-line overflow-hidden`}>
            {widget.content}
          </p>
        </div>
      );
    }

    case "remember":
      if (isOnDarkCover) {
        return (
          <div className="h-full border-t border-white/25 pt-3 text-white overflow-hidden">
            {widget.title && (
              <p className="text-xs font-medium tracking-wide opacity-80 mb-2">
                {widget.title}
              </p>
            )}
            <ul className={`space-y-1.5 ${getTypographyClasses(widget, true)} text-base opacity-95`}>
              {(widget.items ?? []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        );
      }
      return (
        <div className={`h-full border rounded-lg overflow-hidden flex flex-col ${tone.border} ${tone.softBg}`}>
          <div className={`px-3 py-1.5 text-xs font-semibold shrink-0 flex items-center justify-between ${tone.solidBg}`}>
            <span className="truncate">{widget.title}</span>
            {widget.badge && widget.badge !== widget.title && (
              <span className="text-[10px] opacity-85 shrink-0">{widget.badge}</span>
            )}
          </div>
          <ul className={`p-3 space-y-1.5 ${bodySize} ${bodyTypo} text-slate-800 overflow-hidden`}>
            {(widget.items ?? []).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-snug">
                <span className={`font-bold mt-0.5 ${tone.headingText}`} aria-hidden="true">
                  •
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case "example":
    case "activity":
    case "exercise":
    case "answer": {
      const isAnswer = widget.type === "answer";
      const isExercise = widget.type === "exercise";
      const rawBadge =
        widget.badge ||
        (isAnswer
          ? "Corrigé"
          : isExercise
          ? "Exercice"
          : widget.type === "activity"
          ? "Activité"
          : "Exemple résolu");
      const badgeLabel =
        isExercise && autoNumbering && exerciseNumber && rawBadge.trim().toLowerCase() === "exercice"
          ? `Exercice ${exerciseNumber}`
          : rawBadge;
      const showTitle =
        Boolean(widget.title.trim()) &&
        widget.title.trim().toLowerCase() !== badgeLabel.trim().toLowerCase();

      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-slate-50/80 flex items-start justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                {badgeLabel}
              </span>
              {showTitle && (
                <h3 className={`text-xs font-semibold leading-snug ${tone.headingText}`}>
                  {widget.title}
                </h3>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <PictogramBadge pictogram={widget.pictogram} />
              {isExercise && widget.difficulty && (
                <span className="text-[11px] text-amber-600 font-medium" title={`Difficulté ${widget.difficulty}/3`}>
                  {"★".repeat(widget.difficulty)}
                </span>
              )}
            </div>
          </div>
          <div className="p-3 space-y-1.5 overflow-hidden">
            {widget.content && (
              <p className={`${bodySize} ${bodyTypo} text-slate-700 whitespace-pre-line`}>
                {widget.content}
              </p>
            )}
            {(widget.items ?? []).length > 0 && (
              <ul className={`space-y-1 ${bodySize} text-slate-800`}>
                {(widget.items ?? []).map((q, idx) => (
                  <li key={idx} className="leading-snug">
                    {q}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      );
    }

    case "quote":
      if (isOnDarkCover) {
        return (
          <div className="h-full border-t border-white/25 pt-3 text-white overflow-hidden">
            <blockquote className={`${getTypographyClasses(widget, true)} italic text-sm opacity-95 leading-relaxed`}>
              {widget.content}
            </blockquote>
            {widget.author && <p className="mt-1.5 text-xs opacity-75">— {widget.author}</p>}
          </div>
        );
      }
      return (
        <div className={`h-full border rounded-lg p-3.5 overflow-hidden flex flex-col justify-center ${tone.border} ${tone.softBg}`}>
          {widget.title && (
            <span className={`self-start px-2 py-0.5 rounded text-[11px] font-semibold mb-1.5 ${tone.badgeBg}`}>
              {widget.title}
            </span>
          )}
          <blockquote className={`${getTypographyClasses(widget, true)} italic text-[13px] text-slate-900 leading-relaxed`}>
            {widget.content}
          </blockquote>
          {widget.author && (
            <p className="mt-1 text-right text-xs font-medium text-slate-600">— {widget.author}</p>
          )}
        </div>
      );

    case "vocabulary":
      return (
        <div className={`h-full border rounded-lg p-3 overflow-hidden ${tone.border} ${tone.softBg}`}>
          <h3 className="text-xs font-semibold text-slate-900 pb-1.5 mb-1.5 border-b border-slate-200">
            {widget.title}
          </h3>
          <dl className="space-y-1 text-[11.5px] leading-snug">
            {(widget.vocabEntries ?? []).map((entry, idx) => (
              <div key={idx}>
                <dt className="inline font-semibold text-slate-900">{entry.term} : </dt>
                <dd className="inline text-slate-700">{entry.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
      );

    case "steps":
      return (
        <div className={`h-full border rounded-lg p-3 overflow-hidden ${tone.border} ${tone.softBg}`}>
          <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-semibold mb-2.5 ${tone.badgeBg}`}>
            {widget.title}
          </span>
          <ol className="space-y-1.5">
            {(widget.items ?? []).map((step, idx) => (
              <li key={idx} className={`flex items-start gap-2 ${bodySize} text-slate-800`}>
                <span className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 ${tone.badgeBg}`}>
                  {idx + 1}
                </span>
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      );

    case "toc_group":
      return (
        <div className="h-full border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col">
          <div className={`px-3 py-1.5 flex items-center gap-2 shrink-0 ${tone.solidBg}`}>
            {widget.badge && (
              <span className="text-[11px] font-semibold opacity-90 shrink-0">{widget.badge}</span>
            )}
            <h3 className="text-xs font-semibold truncate">{widget.title}</h3>
          </div>
          {widget.subtitle && (
            <p className="px-3 pt-1.5 text-[11px] italic text-slate-500 shrink-0">
              {widget.subtitle}
            </p>
          )}
          <div className="p-3 space-y-1.5 overflow-hidden">
            {(widget.tocItems ?? []).map((item, idx) => (
              <div key={idx} className="flex items-baseline gap-2 text-[12px]">
                <span className={`w-5 h-5 rounded text-[10.5px] font-semibold flex items-center justify-center shrink-0 ${tone.badgeBg}`}>
                  {item.number}
                </span>
                <span className="text-slate-800 font-medium shrink-0 max-w-[75%] truncate">
                  {item.title}
                </span>
                <span className="flex-1 border-b border-dotted border-slate-300" />
                <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums shrink-0">
                  {item.pageNumber}
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    // Tableaux
    case "table_simple":
    case "table_compare":
    case "table_fill":
    case "measurement_table": {
      const rows = widget.tableRows ?? [];
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-slate-50/80 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {widget.badge && (
                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                  {widget.badge}
                </span>
              )}
              <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>
                {widget.title}
              </h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <div className="p-2.5 flex-1 overflow-hidden">
            {widget.content && (
              <p className="text-[11.5px] text-slate-600 mb-1.5">{widget.content}</p>
            )}
            <table className="w-full border-collapse text-[11.5px]">
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx === 0 ? "bg-slate-100 font-semibold text-slate-900" : ""}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="border border-slate-200 px-2 py-1 text-left align-middle min-w-[32px]"
                      >
                        {cell || (
                          <span className="text-slate-300 select-none">.......</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Formes pédagogiques
    case "quiz_qcm":
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-violet-50/70 flex items-start justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                {widget.badge || "QCM"}
              </span>
              <h3 className={`text-xs font-semibold leading-snug ${tone.headingText}`}>{widget.title}</h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <div className="p-2.5 space-y-1.5 overflow-hidden">
            {widget.content && <p className={`${bodySize} text-slate-700`}>{widget.content}</p>}
            <ul className="space-y-1 text-[12px]">
              {(widget.qcmChoices ?? []).map((choice, idx) => (
                <li
                  key={idx}
                  className={`flex items-center gap-2 px-2 py-1 rounded border ${
                    showAnswers && choice.correct
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-medium"
                      : "bg-slate-50/50 border-slate-200 text-slate-800"
                  }`}
                >
                  <span className="w-4 h-4 rounded border border-slate-400 bg-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    {showAnswers && choice.correct ? "✓" : String.fromCharCode(65 + idx)}
                  </span>
                  <span className="truncate">{choice.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );

    case "true_false":
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-emerald-50/60 flex items-start justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                {widget.badge || "Vrai / Faux"}
              </span>
              <h3 className={`text-xs font-semibold leading-snug ${tone.headingText}`}>{widget.title}</h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <div className="p-3 space-y-1.5 overflow-hidden text-[11.5px]">
            {widget.content && <p className="text-slate-600 mb-1">{widget.content}</p>}
            {(widget.tfItems ?? []).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 last:border-0">
                <span className="text-slate-800 leading-snug">{item.statement}</span>
                <div className="flex items-center gap-1 shrink-0 font-mono text-[10.5px]">
                  <span
                    className={`px-1.5 py-0.5 rounded border ${
                      showAnswers && item.answer
                        ? "bg-emerald-600 text-white border-emerald-600 font-semibold"
                        : "bg-white text-slate-500 border-slate-300"
                    }`}
                  >
                    Vrai
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border ${
                      showAnswers && !item.answer
                        ? "bg-emerald-600 text-white border-emerald-600 font-semibold"
                        : "bg-white text-slate-500 border-slate-300"
                    }`}
                  >
                    Faux
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "fill_blanks": {
      const segments = widget.content.split(/(\[[^\]]+\])/g);
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-slate-50 flex items-start justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                {widget.badge || "Texte à trous"}
              </span>
              <h3 className={`text-xs font-semibold leading-snug ${tone.headingText}`}>{widget.title}</h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <div className="p-2.5 space-y-2 overflow-hidden">
            {(widget.items ?? []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="text-slate-500 font-medium">Mots :</span>
                {(widget.items ?? []).map((word, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-medium text-slate-800">
                    {word}
                  </span>
                ))}
              </div>
            )}
            <p className={`${bodySize} text-slate-800 leading-relaxed`}>
              {segments.map((part, i) => {
                if (part.startsWith("[") && part.endsWith("]")) {
                  const ans = part.slice(1, -1);
                  return (
                    <span
                      key={i}
                      className={`inline-block min-w-[68px] text-center border-b-2 mx-1 px-1.5 font-semibold ${
                        showAnswers
                          ? "border-emerald-600 text-emerald-800 bg-emerald-50 rounded-t"
                          : "border-slate-400 text-transparent select-none"
                      }`}
                    >
                      {showAnswers ? ans : "_______"}
                    </span>
                  );
                }
                return <span key={i}>{part}</span>;
              })}
            </p>
          </div>
        </div>
      );
    }

    case "matching":
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-amber-50/60 flex items-start justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                {widget.badge || "Relier"}
              </span>
              <h3 className={`text-xs font-semibold leading-snug ${tone.headingText}`}>{widget.title}</h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <div className="p-3 space-y-1.5 overflow-hidden text-[12px]">
            {(widget.matchingPairs ?? []).map((pair, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_28px_1fr] items-center gap-2">
                <div className="px-2.5 py-1 rounded border border-slate-200 bg-slate-50 font-medium text-slate-800 flex items-center justify-between">
                  <span className="truncate">{pair.left}</span>
                  <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                </div>
                <div className="border-b border-dashed border-slate-300" />
                <div className="px-2.5 py-1 rounded border border-slate-200 bg-slate-50 text-slate-800 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                  <span className="truncate">{pair.right}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "crossword": {
      const clues = widget.crosswordClues ?? [];
      const maxLen = Math.max(6, ...clues.map((c) => c.answer.length));
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-violet-50/70 flex items-center gap-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {widget.badge || "Mots croisés"}
            </span>
            <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
          </div>
          <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 overflow-hidden">
            <div className="space-y-1.5">
              {clues.slice(0, 4).map((c, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <span className="w-4 text-[10px] font-mono font-bold text-violet-800">{c.number}.</span>
                  <div className="flex gap-0.5">
                    {Array.from({ length: Math.min(maxLen, c.answer.length) }, (_, k) => (
                      <span
                        key={k}
                        className="w-5 h-5 border border-slate-400 bg-slate-50 flex items-center justify-center font-mono text-[11px] font-bold text-slate-900"
                      >
                        {showAnswers ? c.answer[k] : ""}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-[11px] text-slate-700 overflow-hidden">
              {clues.map((c, idx) => (
                <p key={idx} className="leading-snug">
                  <strong className="text-violet-900">
                    {c.number} ({c.direction}) :
                  </strong>{" "}
                  {c.clue}
                </p>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case "classification": {
      const groups = widget.classificationGroups ?? [];
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-slate-50 flex items-center gap-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {widget.badge || "Classement"}
            </span>
            <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
          </div>
          <div className="p-2.5 space-y-2 flex-1 overflow-hidden">
            {widget.content && <p className="text-[11.5px] text-slate-600">{widget.content}</p>}
            <div
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${Math.max(1, groups.length)}, minmax(0, 1fr))` }}
            >
              {groups.map((g, idx) => (
                <div key={idx} className="border border-slate-200 rounded-md p-2 bg-slate-50/70">
                  <p className="text-[11px] font-semibold text-slate-900 border-b border-slate-200 pb-1 mb-1 truncate">
                    {g.title}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {showAnswers ? (
                      g.items.map((it, k) => (
                        <span key={k} className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium text-slate-800">
                          {it}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">À compléter...</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case "chrono_order":
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-amber-50/60 flex items-center gap-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {widget.badge || "Ordre chronologique"}
            </span>
            <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
          </div>
          <div className="p-3 space-y-1.5 overflow-hidden text-[12px]">
            {widget.content && <p className="text-slate-600 text-[11.5px]">{widget.content}</p>}
            <div className="space-y-1">
              {(widget.items ?? []).map((step, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 h-5 rounded border border-slate-300 bg-slate-50 flex items-center justify-center font-mono text-[11px] font-semibold text-slate-700 shrink-0">
                    {showAnswers ? idx + 1 : ""}
                  </span>
                  <span className="text-slate-800 truncate">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    // Visuels
    case "illustration": {
      const figPrefix =
        autoNumbering && figureNumber
          ? `Fig. ${figureNumber}`
          : widget.badge || "";
      return (
        <figure className="h-full border border-slate-200 rounded-lg p-2.5 bg-slate-50/90 flex flex-col overflow-hidden">
          {widget.imageUrl ? (
            <img
              src={widget.imageUrl}
              alt={widget.caption || widget.title}
              referrerPolicy="no-referrer"
              className="w-full flex-1 min-h-0 object-contain rounded bg-white pointer-events-none"
            />
          ) : (
            <div className="flex-1 min-h-0 rounded border border-dashed border-slate-300 bg-white flex items-center justify-center text-xs text-slate-400">
              {widget.title}
            </div>
          )}
          <figcaption className="mt-1.5 text-[11px] text-slate-600 leading-snug shrink-0">
            {figPrefix && (
              <strong className="font-semibold text-slate-800 mr-1">{figPrefix} —</strong>
            )}
            {widget.caption || widget.title}
          </figcaption>
        </figure>
      );
    }

    case "schema":
    case "diagram": {
      const items = widget.items ?? ["Donnée", "Traitement", "Résultat"];
      return (
        <div className={`h-full border rounded-lg p-3 bg-white flex flex-col justify-between overflow-hidden ${tone.border}`}>
          <div className="flex items-center justify-between gap-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {widget.badge || (widget.type === "schema" ? "Schéma" : "Diagramme")}
            </span>
            <h3 className={`text-xs font-semibold truncate flex-1 ${tone.headingText}`}>
              {widget.title}
            </h3>
          </div>
          {widget.content && (
            <p className="text-[11px] text-slate-600 mt-1 shrink-0">{widget.content}</p>
          )}
          <div className="flex items-center justify-between gap-2 my-auto py-2">
            {items.map((label, idx) => (
              <div key={idx} className="flex items-center gap-1.5 flex-1 min-w-0">
                <div className={`flex-1 rounded-md border p-2 text-center text-[11px] font-medium ${tone.border} ${tone.softBg} text-slate-900`}>
                  {label}
                </div>
                {idx < items.length - 1 && (
                  <span className={`text-sm font-bold shrink-0 ${tone.headingText}`} aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "map_visual": {
      const regions = widget.items ?? ["Zone Nord", "Bassin central", "Littoral"];
      return (
        <div className={`h-full border rounded-lg p-3 bg-white flex flex-col overflow-hidden ${tone.border}`}>
          <div className="flex items-center gap-2 mb-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {widget.badge || "Carte"}
            </span>
            <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
          </div>
          <div className="flex-1 min-h-0 flex gap-3 items-center">
            <svg viewBox="0 0 220 130" className="w-48 h-full max-h-32 rounded border border-slate-200 bg-sky-50 shrink-0" aria-hidden="true">
              <path d="M22,35 Q65,12 115,28 T195,45 L182,102 Q125,118 75,98 T25,75 Z" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
              <circle cx="70" cy="52" r="4" fill="#b91c1c" />
              <circle cx="122" cy="64" r="4" fill="#1d4ed8" />
              <circle cx="164" cy="82" r="4" fill="#047857" />
              <text x="195" y="22" fontSize="11" fontWeight="bold" fill="#334155">N</text>
              <line x1="199" y1="25" x2="199" y2="39" stroke="#334155" strokeWidth="1.5" />
            </svg>
            <div className="flex-1 min-w-0 space-y-1 text-[11px]">
              {widget.content && <p className="text-slate-600">{widget.content}</p>}
              <ul className="space-y-1">
                {regions.map((reg, idx) => (
                  <li key={idx} className="flex items-center gap-1.5 text-slate-800">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: idx === 0 ? "#b91c1c" : idx === 1 ? "#1d4ed8" : "#047857",
                      }}
                    />
                    <span className="truncate">{reg}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );
    }

    case "timeline": {
      const nodes = widget.timelineNodes ?? [];
      return (
        <div className="h-full border border-slate-200 rounded-lg p-3.5 bg-slate-50/70 overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className={`px-2.5 py-0.5 rounded text-xs font-semibold ${tone.badgeBg}`}>
              {widget.title}
            </span>
          </div>
          <div className="relative pt-2 my-auto">
            <div className="h-0.5 bg-slate-300 absolute left-6 right-6 top-4" />
            <div
              className="grid gap-2 relative"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, nodes.length)}, minmax(0, 1fr))`,
              }}
            >
              {nodes.map((node, idx) => (
                <div key={idx} className="text-center flex flex-col items-center">
                  <span className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${tone.badgeBg}`} />
                  <span className="mt-1.5 font-mono text-[10.5px] font-semibold text-slate-800 tabular-nums">
                    {node.period}
                  </span>
                  <span className="text-[10.5px] text-slate-600 leading-tight mt-0.5">
                    {node.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case "chart": {
      const data = widget.chartData ?? [];
      const maxVal = Math.max(1, ...data.map((d) => d.value));
      return (
        <div className={`h-full border rounded-lg p-3 bg-white flex flex-col overflow-hidden ${tone.border}`}>
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
              {widget.badge || "Graphique"}
            </span>
            <h3 className={`text-xs font-semibold leading-snug ${tone.headingText}`}>{widget.title}</h3>
          </div>
          {widget.content && <p className="text-[11px] text-slate-500 mb-1.5 shrink-0">{widget.content}</p>}
          <div className="flex-1 min-h-0 flex items-end gap-3 pt-3 px-2 border-b border-l border-slate-300">
            {data.map((d, idx) => {
              const pct = Math.max(8, Math.round((d.value / maxVal) * 100));
              return (
                <div key={idx} className="flex-1 h-full flex flex-col items-center justify-end gap-1 min-w-0">
                  <span className="font-mono text-[10px] font-semibold text-slate-700 tabular-nums">
                    {d.value}
                  </span>
                  <div
                    className="w-full max-w-[44px] rounded-t"
                    style={{ height: `${pct}%`, backgroundColor: tone.fillHex }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex gap-3 px-2 pt-1">
            {data.map((d, idx) => (
              <span key={idx} className="flex-1 text-center text-[10px] text-slate-600 truncate">
                {d.label}
              </span>
            ))}
          </div>
        </div>
      );
    }

    case "mindmap": {
      const branches = widget.mindmapBranches ?? [];
      return (
        <div className={`h-full border rounded-lg p-3 bg-slate-50/60 flex flex-col overflow-hidden ${tone.border}`}>
          <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {widget.badge || "Carte mentale"}
            </span>
            <h3 className={`text-xs font-semibold truncate flex-1 ${tone.headingText}`}>
              {widget.title}
            </h3>
          </div>
          <div className="flex-1 min-h-0 flex flex-col justify-center gap-2">
            <div className="self-center px-4 py-1.5 rounded-full font-serif text-xs font-bold shadow-xs text-white" style={{ backgroundColor: tone.strokeHex }}>
              {widget.content || widget.title}
            </div>
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${Math.min(4, Math.max(1, branches.length))}, minmax(0, 1fr))`,
              }}
            >
              {branches.map((b, idx) => (
                <div key={idx} className="border border-slate-200 rounded-md bg-white p-2">
                  <p className={`text-[11px] font-semibold mb-1 truncate ${tone.headingText}`}>
                    {b.topic}
                  </p>
                  <ul className="space-y-0.5 text-[10.5px] text-slate-600">
                    {b.notes.map((n, k) => (
                      <li key={k} className="truncate">• {n}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case "portraits": {
      const items = widget.portraitItems ?? [];
      return (
        <div className="h-full space-y-2 overflow-hidden flex flex-col bg-white/95 rounded-lg p-1.5">
          {widget.title && (
            <h3 className="text-xs font-semibold text-slate-700 shrink-0">{widget.title}</h3>
          )}
          <div
            className="grid gap-2 flex-1"
            style={{
              gridTemplateColumns: `repeat(${Math.min(3, Math.max(1, items.length))}, minmax(0, 1fr))`,
            }}
          >
            {items.map((p, idx) => {
              const initials = p.name
                .split(" ")
                .map((s) => s[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              return (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-lg p-2 bg-slate-50/70 text-center flex flex-col items-center justify-center"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-serif text-xs font-semibold text-slate-700">
                    {initials}
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-slate-900 leading-tight">
                    {p.name}
                  </p>
                  {p.dates && (
                    <p className="font-mono text-[10px] text-slate-500 tabular-nums">{p.dates}</p>
                  )}
                  {p.caption && (
                    <p className="mt-0.5 text-[10px] text-slate-600 leading-tight">{p.caption}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Maths & Sciences
    case "math_formula":
      return (
        <div className={`h-full border rounded-lg p-3 overflow-hidden flex flex-col justify-between ${tone.border} ${tone.softBg}`}>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {widget.badge || "Formule"}
            </span>
            <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
          </div>
          <div className="my-auto py-1.5 px-3 rounded bg-white border border-slate-200 text-center font-mono text-sm font-bold text-slate-900 tracking-wide">
            {widget.content}
          </div>
          {widget.subtitle && (
            <p className="text-[11px] text-slate-600 leading-snug shrink-0">{widget.subtitle}</p>
          )}
        </div>
      );

    case "fraction_visual": {
      const fr = widget.fraction ?? { numerator: 3, denominator: 4, shape: "bar" as const };
      const figLabel =
        autoNumbering && figureNumber
          ? `Fig. ${figureNumber}`
          : widget.badge || "Fraction";
      return (
        <div className={`h-full border rounded-lg p-3 bg-white flex flex-col justify-between overflow-hidden ${tone.border}`}>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {figLabel}
            </span>
            <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
          </div>
          <div className="flex items-center justify-center gap-3 my-auto">
            <FractionSvg
              numerator={fr.numerator}
              denominator={fr.denominator}
              shape={fr.shape}
              fillHex={tone.fillHex}
            />
            <div className="flex flex-col items-center font-serif font-bold text-slate-900 leading-none shrink-0">
              <span className="text-base border-b-2 border-slate-900 px-1.5 pb-0.5">
                {fr.numerator}
              </span>
              <span className="text-base pt-0.5">{fr.denominator}</span>
            </div>
          </div>
          {(fr.label || widget.content) && (
            <p className="text-[11px] text-slate-600 text-center truncate shrink-0">
              {widget.content || fr.label}
            </p>
          )}
        </div>
      );
    }

    case "science_experiment": {
      const exp = widget.experiment;
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-emerald-50/70 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                <FlaskConical className="w-3 h-3" aria-hidden="true" />
                <span>{widget.badge || "Expérience"}</span>
              </span>
              <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          {exp && (
            <div className="p-3 space-y-1.5 text-[11.5px] text-slate-800 overflow-hidden">
              <p>
                <strong className="text-emerald-900">Matériel :</strong> {exp.materials}
              </p>
              <div>
                <strong className="text-emerald-900">Protocole :</strong>
                <ol className="list-decimal pl-4 space-y-0.5 mt-0.5">
                  {exp.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>
              <p>
                <strong className="text-emerald-900">Observation :</strong> {exp.observation}
              </p>
              <p className="px-2 py-1 rounded bg-emerald-50 border border-emerald-200">
                <strong className="text-emerald-900">Conclusion :</strong> {exp.conclusion}
              </p>
            </div>
          )}
        </div>
      );
    }

    // Langues
    case "dialogue":
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-violet-50/60 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                {widget.badge || "Dialogue"}
              </span>
              <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <div className="p-3 space-y-1.5 overflow-hidden text-[12px]">
            {(widget.dialogueLines ?? []).map((line, idx) => (
              <p key={idx} className="leading-snug text-slate-800">
                <strong className={tone.headingText}>{line.speaker} :</strong> {line.text}
              </p>
            ))}
          </div>
        </div>
      );

    case "reading_text": {
      const lines = widget.content.split("\n");
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-orange-50/60 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${tone.badgeBg}`}>
                {widget.badge || "Lecture"}
              </span>
              <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
            </div>
            <PictogramBadge pictogram={widget.pictogram} />
          </div>
          <div className="p-3 space-y-1 flex-1 overflow-hidden">
            {lines.map((line, idx) => (
              <div key={idx} className="flex items-baseline gap-2">
                <span className="w-5 font-mono text-[10px] text-slate-400 tabular-nums shrink-0 text-right">
                  {idx + 1}
                </span>
                <p className={`${bodySize} font-serif text-slate-800 leading-relaxed`}>{line}</p>
              </div>
            ))}
            {widget.author && (
              <p className="pt-1 text-right text-[11px] italic text-slate-500">— {widget.author}</p>
            )}
          </div>
        </div>
      );
    }

    case "conjugation":
      return (
        <div className={`h-full border rounded-lg overflow-hidden bg-white flex flex-col ${tone.border}`}>
          <div className="px-3 py-1.5 border-b border-inherit bg-violet-50/70 flex items-center gap-2 shrink-0">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${tone.badgeBg}`}>
              {widget.badge || "Conjugaison"}
            </span>
            <h3 className={`text-xs font-semibold truncate ${tone.headingText}`}>{widget.title}</h3>
          </div>
          <table className="w-full text-[12px] border-collapse">
            <tbody>
              {(widget.conjugationRows ?? []).map((row, idx) => (
                <tr key={idx} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-1 font-medium text-slate-500 w-24">{row.pronoun}</td>
                  <td className="px-3 py-1 font-semibold text-slate-900">{row.form}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
