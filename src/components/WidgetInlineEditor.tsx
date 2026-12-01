import type { CollectionThemeId, PageWidget } from "../types/textbook";
import { TONE_CLASSES, getScaleTextClass, getThemeColors } from "./WidgetRenderer";

interface WidgetInlineEditorProps {
  widget: PageWidget;
  themeId: CollectionThemeId;
  isOnDarkCover: boolean;
  onUpdate: (patch: Partial<PageWidget>) => void;
}

export function WidgetInlineEditor({
  widget,
  themeId,
  isOnDarkCover,
  onUpdate,
}: WidgetInlineEditorProps) {
  const tone = TONE_CLASSES[widget.tone] ?? TONE_CLASSES.cobalt;
  const theme = getThemeColors(themeId);
  const bodySize = getScaleTextClass(widget.textScale);

  const inputBase = isOnDarkCover
    ? "bg-white/10 text-white placeholder:text-white/50 border border-white/30 rounded px-2 py-1 focus:outline-none focus:border-white"
    : "bg-white text-slate-900 placeholder:text-slate-400 border border-blue-300 rounded px-2 py-1 focus:outline-none focus:border-blue-600";

  switch (widget.type) {
    case "hero_title":
      return (
        <div
          className={`h-full rounded-lg p-3 flex flex-col justify-center gap-2 ${
            isOnDarkCover ? "bg-slate-950/35" : `${tone.softBg} border ${tone.border}`
          }`}
        >
          <input
            type="text"
            value={widget.badge ?? ""}
            onChange={(e) => onUpdate({ badge: e.target.value })}
            placeholder="Rubrique / Repère"
            className={`text-xs font-medium ${inputBase}`}
          />
          <input
            type="text"
            autoFocus
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Grand titre"
            className={`font-serif text-xl font-bold ${inputBase}`}
          />
          <input
            type="text"
            value={widget.subtitle ?? ""}
            onChange={(e) => onUpdate({ subtitle: e.target.value })}
            placeholder="Sous-titre"
            className={`text-xs ${inputBase}`}
          />
        </div>
      );

    case "section_title":
    case "subsection_title":
      return (
        <div className="h-full flex items-center gap-2 bg-white px-2 rounded-lg border border-blue-300">
          <input
            type="text"
            value={widget.badge ?? ""}
            onChange={(e) => onUpdate({ badge: e.target.value })}
            placeholder="N°"
            className="w-12 text-center font-serif font-bold text-sm border border-slate-200 rounded px-1 py-1 text-slate-900 focus:outline-none focus:border-blue-600"
          />
          <input
            type="text"
            autoFocus
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre"
            style={{ color: theme.primaryHex }}
            className="flex-1 font-serif text-lg font-semibold border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-blue-600"
          />
        </div>
      );

    case "vocabulary":
    case "index_block":
      return (
        <div className={`h-full border rounded-lg p-2.5 flex flex-col gap-1.5 ${tone.softBg} ${tone.border}`}>
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder={widget.type === "index_block" ? "Index" : "Vocabulaire"}
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.vocabEntries ?? []).map((v) => `${v.term} : ${v.definition}`).join("\n")}
            onChange={(e) =>
              onUpdate({
                vocabEntries: e.target.value
                  .split("\n")
                  .filter((line) => line.trim())
                  .map((line) => {
                    const [term, ...rest] = line.split(":");
                    return { term: (term ?? "").trim(), definition: rest.join(":").trim() };
                  }),
              })
            }
            placeholder="Terme : Page ou Définition (1 par ligne)"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "bullet_list":
    case "numbered_list":
    case "objectives":
    case "remember":
    case "steps":
    case "chrono_order":
    case "schema":
    case "diagram":
    case "map_visual":
    case "smartart_pyramid":
    case "bibliography_block":
      return (
        <div
          className={`h-full border rounded-lg p-2.5 flex flex-col gap-1.5 ${
            isOnDarkCover ? "bg-slate-950/50 border-white/30" : `${tone.softBg} ${tone.border}`
          }`}
        >
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.items ?? []).join("\n")}
            onChange={(e) => onUpdate({ items: e.target.value.split("\n") })}
            placeholder="1 ligne par point..."
            className={`flex-1 w-full resize-none leading-snug ${bodySize} ${inputBase}`}
          />
        </div>
      );

    case "quote":
      return (
        <div
          className={`h-full border rounded-lg p-3 flex flex-col gap-1.5 ${
            isOnDarkCover ? "bg-slate-950/50 border-white/30" : `${tone.softBg} ${tone.border}`
          }`}
        >
          {!isOnDarkCover && (
            <input
              type="text"
              value={widget.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Étiquette"
              className={`text-xs font-semibold ${inputBase}`}
            />
          )}
          <textarea
            autoFocus
            value={widget.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            placeholder="Citation..."
            className={`flex-1 w-full resize-none font-serif italic text-[13px] ${inputBase}`}
          />
          <input
            type="text"
            value={widget.author ?? ""}
            onChange={(e) => onUpdate({ author: e.target.value })}
            placeholder="Auteur"
            className={`text-xs ${inputBase}`}
          />
        </div>
      );

    case "table_simple":
    case "table_compare":
    case "table_fill":
    case "measurement_table":
      return (
        <div className="h-full border border-slate-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre du tableau"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.tableRows ?? []).map((r) => r.join(" | ")).join("\n")}
            onChange={(e) =>
              onUpdate({
                tableRows: e.target.value
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l) => l.split("|").map((c) => c.trim())),
              })
            }
            placeholder="Colonne 1 | Colonne 2 | Colonne 3"
            className={`flex-1 w-full resize-none font-mono text-xs ${inputBase}`}
          />
        </div>
      );

    case "quiz_qcm":
      return (
        <div className="h-full border border-violet-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Question QCM"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.qcmChoices ?? [])
              .map((c) => `${c.correct ? "*" : ""}${c.label}`)
              .join("\n")}
            onChange={(e) =>
              onUpdate({
                qcmChoices: e.target.value
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l) => {
                    const trimmed = l.trim();
                    const correct = trimmed.startsWith("*");
                    return { label: correct ? trimmed.slice(1).trim() : trimmed, correct };
                  }),
              })
            }
            placeholder="Préfixez * devant la bonne réponse (1 par ligne)"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "true_false":
      return (
        <div className="h-full border border-emerald-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre Vrai/Faux"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.tfItems ?? [])
              .map((t) => `${t.statement} | ${t.answer ? "V" : "F"}`)
              .join("\n")}
            onChange={(e) =>
              onUpdate({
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
            placeholder="Affirmation | V ou F"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "matching":
      return (
        <div className="h-full border border-amber-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.matchingPairs ?? []).map((p) => `${p.left} | ${p.right}`).join("\n")}
            onChange={(e) =>
              onUpdate({
                matchingPairs: e.target.value
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l) => {
                    const [left, right] = l.split("|");
                    return { left: (left ?? "").trim(), right: (right ?? "").trim() };
                  }),
              })
            }
            placeholder="Gauche | Droite"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "fraction_visual": {
      const fr = widget.fraction ?? { numerator: 3, denominator: 4, shape: "bar" as const };
      return (
        <div className="h-full border border-blue-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <div className="grid grid-cols-3 gap-1.5">
            <input
              type="number"
              min={0}
              max={12}
              value={fr.numerator}
              onChange={(e) =>
                onUpdate({ fraction: { ...fr, numerator: Number(e.target.value) || 0 } })
              }
              className={`text-xs font-mono ${inputBase}`}
            />
            <input
              type="number"
              min={1}
              max={12}
              value={fr.denominator}
              onChange={(e) =>
                onUpdate({ fraction: { ...fr, denominator: Math.max(1, Number(e.target.value) || 1) } })
              }
              className={`text-xs font-mono ${inputBase}`}
            />
            <select
              value={fr.shape}
              onChange={(e) =>
                onUpdate({ fraction: { ...fr, shape: e.target.value as "bar" | "circle" } })
              }
              className={`text-xs ${inputBase}`}
            >
              <option value="bar">Barre</option>
              <option value="circle">Disque</option>
            </select>
          </div>
          <input
            type="text"
            value={widget.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            placeholder="Commentaire"
            className={`text-xs ${inputBase}`}
          />
        </div>
      );
    }

    case "chart":
    case "pie_chart":
      return (
        <div className="h-full border border-slate-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre du graphique"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.chartData ?? []).map((d) => `${d.label} | ${d.value}`).join("\n")}
            onChange={(e) =>
              onUpdate({
                chartData: e.target.value
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l) => {
                    const [label, val] = l.split("|");
                    return { label: (label ?? "").trim(), value: Number(val) || 0 };
                  }),
              })
            }
            placeholder="Libellé | Valeur"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "dialogue":
      return (
        <div className="h-full border border-violet-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre du dialogue"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.dialogueLines ?? []).map((d) => `${d.speaker} : ${d.text}`).join("\n")}
            onChange={(e) =>
              onUpdate({
                dialogueLines: e.target.value
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l) => {
                    const [speaker, ...rest] = l.split(":");
                    return { speaker: (speaker ?? "").trim(), text: rest.join(":").trim() };
                  }),
              })
            }
            placeholder="Personnage : Réplique"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "conjugation":
      return (
        <div className="h-full border border-violet-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Verbe et temps"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.conjugationRows ?? []).map((r) => `${r.pronoun} | ${r.form}`).join("\n")}
            onChange={(e) =>
              onUpdate({
                conjugationRows: e.target.value
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l) => {
                    const [pronoun, form] = l.split("|");
                    return { pronoun: (pronoun ?? "").trim(), form: (form ?? "").trim() };
                  }),
              })
            }
            placeholder="Pronom | Forme verbale"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "timeline":
      return (
        <div className="h-full border border-slate-200 rounded-lg p-2.5 bg-slate-50 flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre de la frise"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.timelineNodes ?? []).map((n) => `${n.period} | ${n.label}`).join("\n")}
            onChange={(e) =>
              onUpdate({
                timelineNodes: e.target.value
                  .split("\n")
                  .filter((line) => line.trim())
                  .map((line) => {
                    const [period, label] = line.split("|");
                    return { period: (period ?? "").trim(), label: (label ?? "").trim() };
                  }),
              })
            }
            placeholder="Date | Libellé (1 par ligne)"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "portraits":
      return (
        <div className="h-full border border-slate-200 rounded-lg p-2.5 bg-slate-50 flex flex-col gap-1.5">
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.portraitItems ?? [])
              .map((p) => `${p.name} | ${p.dates} | ${p.caption ?? ""}`)
              .join("\n")}
            onChange={(e) =>
              onUpdate({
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
            placeholder="Nom | Dates | Détail"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "toc_group":
    case "illustration_table":
      return (
        <div className="h-full border border-slate-200 rounded-lg p-2.5 bg-white flex flex-col gap-1.5">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={widget.badge ?? ""}
              onChange={(e) => onUpdate({ badge: e.target.value })}
              placeholder="Partie"
              className={`w-24 text-xs font-semibold ${inputBase}`}
            />
            <input
              type="text"
              value={widget.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Intitulé"
              className={`flex-1 text-xs font-semibold ${inputBase}`}
            />
          </div>
          <textarea
            autoFocus
            value={(widget.tocItems ?? [])
              .map((t) => `${t.number} | ${t.title} | ${t.pageNumber}`)
              .join("\n")}
            onChange={(e) =>
              onUpdate({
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
            placeholder="N° | Titre | Page"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "illustration":
      return (
        <div className="h-full border border-slate-200 rounded-lg p-2.5 bg-white flex flex-col gap-2">
          <input
            type="text"
            value={widget.badge ?? ""}
            onChange={(e) => onUpdate({ badge: e.target.value })}
            placeholder="Repère (ex. Fig. 1)"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <input
            type="text"
            autoFocus
            value={widget.caption ?? ""}
            onChange={(e) => onUpdate({ caption: e.target.value })}
            placeholder="Légende de l'image..."
            className={`text-xs ${inputBase}`}
          />
          <p className="text-[11px] text-slate-400">
            Changez ou importez l'image depuis l'onglet « Format » à droite.
          </p>
        </div>
      );

    case "example":
    case "activity":
    case "exercise":
    case "answer":
      return (
        <div className={`h-full border rounded-lg p-2.5 flex flex-col gap-1.5 bg-white ${tone.border}`}>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={widget.badge ?? ""}
              onChange={(e) => onUpdate({ badge: e.target.value })}
              placeholder="Repère"
              className={`w-28 text-xs font-semibold ${inputBase}`}
            />
            <input
              type="text"
              value={widget.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Titre"
              className={`flex-1 text-xs font-semibold ${inputBase}`}
            />
          </div>
          <textarea
            autoFocus
            value={widget.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            placeholder="Consigne ou réponse..."
            className={`flex-1 w-full resize-none ${bodySize} ${inputBase}`}
          />
          <textarea
            rows={2}
            value={(widget.items ?? []).join("\n")}
            onChange={(e) => onUpdate({ items: e.target.value.split("\n") })}
            placeholder="Questions / points (1 par ligne)"
            className={`w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "shape":
      return (
        <div className={`h-full border rounded-lg p-2.5 flex flex-col justify-center gap-1.5 bg-white ${tone.border}`}>
          <input
            type="text"
            autoFocus
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Texte principal de la forme..."
            className={`text-xs font-semibold text-center ${inputBase}`}
          />
          <input
            type="text"
            value={widget.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            placeholder="Sous-texte optionnel..."
            className={`text-xs text-center ${inputBase}`}
          />
        </div>
      );

    case "graphic_element":
      return (
        <div className={`h-full border rounded-lg p-2.5 flex flex-col gap-1.5 bg-white ${tone.border}`}>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={widget.badge ?? ""}
              onChange={(e) => onUpdate({ badge: e.target.value })}
              placeholder="Repère / Badge"
              className={`w-24 text-xs font-semibold ${inputBase}`}
            />
            <input
              type="text"
              autoFocus
              value={widget.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Titre / Libellé..."
              className={`flex-1 text-xs font-semibold ${inputBase}`}
            />
          </div>
          {Array.isArray(widget.items) ? (
            <textarea
              value={widget.items.join("\n")}
              onChange={(e) => onUpdate({ items: e.target.value.split("\n") })}
              placeholder="1 ligne par élément..."
              className={`flex-1 w-full resize-none text-xs ${inputBase}`}
            />
          ) : (
            <textarea
              value={widget.content}
              onChange={(e) => onUpdate({ content: e.target.value })}
              placeholder="Contenu ou sous-texte optionnel..."
              className={`flex-1 w-full resize-none text-xs ${inputBase}`}
            />
          )}
        </div>
      );

    case "smartart_org":
      return (
        <div className={`h-full border rounded-lg p-2.5 flex flex-col gap-1.5 bg-white ${tone.border}`}>
          <input
            type="text"
            value={widget.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            placeholder="Boîte racine (sommet)"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <textarea
            autoFocus
            value={(widget.items ?? []).join("\n")}
            onChange={(e) => onUpdate({ items: e.target.value.split("\n") })}
            placeholder="Branche | Sous-élément 1, Sous-élément 2"
            className={`flex-1 w-full resize-none text-xs ${inputBase}`}
          />
        </div>
      );

    case "qr_code":
    case "hyperlink":
      return (
        <div className={`h-full border rounded-lg p-2.5 flex flex-col gap-1.5 bg-white ${tone.border}`}>
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="Titre"
            className={`text-xs font-semibold ${inputBase}`}
          />
          <input
            type="url"
            autoFocus
            value={widget.linkUrl ?? widget.content}
            onChange={(e) => onUpdate({ linkUrl: e.target.value, content: e.target.value })}
            placeholder="https://..."
            className={`text-xs font-mono ${inputBase}`}
          />
          {widget.type === "qr_code" && (
            <input
              type="text"
              value={widget.qrLabel ?? ""}
              onChange={(e) => onUpdate({ qrLabel: e.target.value })}
              placeholder="Texte explicatif..."
              className={`text-xs ${inputBase}`}
            />
          )}
        </div>
      );

    default:
      // paragraph, textbox, footnote, definition, theorem, rule, remark, warning, tip, culture, fill_blanks, math_formula, reading_text, science_experiment, mindmap, crossword, classification
      return (
        <div
          className={`h-full border rounded-lg p-2.5 flex flex-col gap-1.5 ${
            isOnDarkCover ? "bg-slate-950/50 border-white/30" : `${tone.softBg} ${tone.border}`
          }`}
        >
          <div className="flex gap-1.5">
            <input
              type="text"
              value={widget.badge ?? ""}
              onChange={(e) => onUpdate({ badge: e.target.value })}
              placeholder="Repère"
              className={`w-24 text-xs font-semibold ${inputBase}`}
            />
            <input
              type="text"
              value={widget.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Titre"
              className={`flex-1 text-xs font-semibold ${inputBase}`}
            />
          </div>
          <textarea
            autoFocus
            value={widget.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            placeholder="Saisissez votre texte ici..."
            className={`flex-1 w-full resize-none leading-relaxed ${bodySize} ${inputBase}`}
          />
        </div>
      );
  }
}
