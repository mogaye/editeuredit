import type { PageWidget, Textbook } from "../types/textbook";
import { SPECIAL_ELEMENT_MAP } from "../data/specialElementsCatalog";
import { formatBulletMarker, formatNumberedLines } from "./pageLogic";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderWidgetToHtml(widget: PageWidget, showAnswers: boolean): string {
  if (widget.hidden) return "";
  if (widget.type === "answer" && !showAnswers) return "";

  const decorations = [
    widget.textUnderline ? "underline" : "",
    widget.textStrikethrough ? "line-through" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const textStyle = [
    widget.fontWeight === "bold" ? "font-weight:700;" : "",
    widget.fontStyle === "italic" ? "font-style:italic;" : "",
    decorations ? `text-decoration:${decorations};` : "",
    widget.textColor ? `color:${escapeHtml(widget.textColor)};` : "",
    widget.textAlign ? `text-align:${widget.textAlign};` : "",
    widget.fontSizePt ? `font-size:${widget.fontSizePt}pt;` : "",
    widget.indentPx ? `padding-left:${widget.indentPx}px;` : "",
  ]
    .filter(Boolean)
    .join("");

  const parts: string[] = [];
  if (widget.badge || widget.title) {
    parts.push(
      `<h3 style="margin:0 0 6px 0;font-size:13pt;color:#0f2744;${
        widget.textAlign ? `text-align:${widget.textAlign};` : ""
      }">${
        widget.badge ? `[${escapeHtml(widget.badge)}] ` : ""
      }${escapeHtml(widget.title)}</h3>`
    );
  }
  if (widget.subtitle) {
    parts.push(`<p style="margin:0 0 6px 0;font-style:italic;color:#475569;">${escapeHtml(widget.subtitle)}</p>`);
  }
  if (widget.content) {
    const body =
      widget.type === "fill_blanks"
        ? escapeHtml(widget.content.replace(/\[([^\]]+)\]/g, showAnswers ? "[$1]" : "________"))
        : escapeHtml(widget.content);
    const bgHighlight = widget.highlightColor
      ? `background:${escapeHtml(widget.highlightColor)};padding:1px 3px;`
      : "";
    parts.push(`<p style="margin:0 0 8px 0;white-space:pre-line;${textStyle}${bgHighlight}">${body}</p>`);
  }
  if (widget.items && widget.items.length > 0) {
    if (widget.type === "numbered_list" || widget.numberingStyle) {
      const formatted = formatNumberedLines(
        widget.items,
        widget.numberingStyle ?? "decimal"
      );
      parts.push(
        `<ul style="list-style:none;padding-left:6px;margin:4px 0 8px 0;${textStyle}">${formatted
          .map(
            (it) =>
              `<li style="margin-left:${it.indentLevel * 18}px;"><strong>${escapeHtml(
                it.marker
              )}</strong> ${escapeHtml(it.text)}</li>`
          )
          .join("")}</ul>`
      );
    } else {
      const bullet = escapeHtml(
        formatBulletMarker(widget.bulletStyle, widget.customBulletIcon)
      );
      parts.push(
        `<ul style="list-style:none;padding-left:8px;margin:4px 0 8px 0;${textStyle}">${widget.items
          .map((it) => `<li>${bullet} ${escapeHtml(it)}</li>`)
          .join("")}</ul>`
      );
    }
  }
  if (widget.vocabEntries && widget.vocabEntries.length > 0) {
    parts.push(
      `<ul style="margin:4px 0 8px 18px;">${widget.vocabEntries
        .map((v) => `<li><strong>${escapeHtml(v.term)}</strong> : ${escapeHtml(v.definition)}</li>`)
        .join("")}</ul>`
    );
  }
  if (widget.tocItems && widget.tocItems.length > 0) {
    parts.push(
      `<ul style="list-style:none;padding-left:4px;margin:4px 0 8px 0;">${widget.tocItems
        .map(
          (t) =>
            `<li><strong>${escapeHtml(t.number)}</strong> — ${escapeHtml(
              t.title
            )} <span style="color:#64748b;">(p. ${escapeHtml(t.pageNumber)})</span></li>`
        )
        .join("")}</ul>`
    );
  }
  if (widget.tableRows && widget.tableRows.length > 0) {
    parts.push(
      `<table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;width:100%;margin:6px 0;">${widget.tableRows
        .map(
          (row, rIdx) =>
            `<tr>${row
              .map((cell) =>
                rIdx === 0
                  ? `<th style="background:#f1f5f9;text-align:left;">${escapeHtml(cell)}</th>`
                  : `<td>${escapeHtml(cell)}</td>`
              )
              .join("")}</tr>`
        )
        .join("")}</table>`
    );
  }
  if (widget.chartData && widget.chartData.length > 0) {
    parts.push(
      `<ul style="margin:4px 0 8px 18px;">${widget.chartData
        .map((d) => `<li>${escapeHtml(d.label)} : <strong>${d.value}</strong></li>`)
        .join("")}</ul>`
    );
  }
  if (widget.qcmChoices && widget.qcmChoices.length > 0) {
    parts.push(
      `<ul style="list-style:none;padding-left:8px;margin:4px 0;">${widget.qcmChoices
        .map(
          (c, i) =>
            `<li>${String.fromCharCode(65 + i)}. ${escapeHtml(c.label)}${
              showAnswers && c.correct ? " <strong>(Bonne réponse)</strong>" : ""
            }</li>`
        )
        .join("")}</ul>`
    );
  }
  if (widget.tfItems && widget.tfItems.length > 0) {
    parts.push(
      `<ul style="list-style:none;padding-left:8px;margin:4px 0;">${widget.tfItems
        .map(
          (t) =>
            `<li>☐ Vrai &nbsp; ☐ Faux — ${escapeHtml(t.statement)}${
              showAnswers ? ` <strong>(${t.answer ? "Vrai" : "Faux"})</strong>` : ""
            }</li>`
        )
        .join("")}</ul>`
    );
  }
  if (widget.matchingPairs && widget.matchingPairs.length > 0) {
    parts.push(
      `<table border="1" cellspacing="0" cellpadding="5" style="border-collapse:collapse;width:100%;margin:6px 0;">${widget.matchingPairs
        .map((p) => `<tr><td>${escapeHtml(p.left)}</td><td>↔</td><td>${escapeHtml(p.right)}</td></tr>`)
        .join("")}</table>`
    );
  }
  if (widget.dialogueLines && widget.dialogueLines.length > 0) {
    parts.push(
      `<div style="margin:6px 0;">${widget.dialogueLines
        .map((d) => `<p style="margin:2px 0;"><strong>${escapeHtml(d.speaker)} :</strong> ${escapeHtml(d.text)}</p>`)
        .join("")}</div>`
    );
  }
  if (widget.conjugationRows && widget.conjugationRows.length > 0) {
    parts.push(
      `<table border="1" cellspacing="0" cellpadding="5" style="border-collapse:collapse;width:100%;margin:6px 0;">${widget.conjugationRows
        .map((r) => `<tr><td><strong>${escapeHtml(r.pronoun)}</strong></td><td>${escapeHtml(r.form)}</td></tr>`)
        .join("")}</table>`
    );
  }
  if (widget.experiment) {
    parts.push(
      `<div style="margin:6px 0;">
        <p><strong>Matériel :</strong> ${escapeHtml(widget.experiment.materials)}</p>
        <p><strong>Protocole :</strong></p>
        <ol>${widget.experiment.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>
        <p><strong>Observation :</strong> ${escapeHtml(widget.experiment.observation)}</p>
        <p><strong>Conclusion :</strong> ${escapeHtml(widget.experiment.conclusion)}</p>
      </div>`
    );
  }
  if (widget.fraction) {
    parts.push(
      `<p style="margin:4px 0;"><strong>Fraction illustrée :</strong> ${widget.fraction.numerator}/${widget.fraction.denominator} ${
        widget.fraction.label ? `(${escapeHtml(widget.fraction.label)})` : ""
      }</p>`
    );
  }
  if (widget.linkUrl && (widget.type === "hyperlink" || widget.type === "qr_code")) {
    parts.push(
      `<p style="margin:4px 0;font-size:10pt;color:#1d4ed8;">${
        widget.type === "qr_code" ? "QR Code : " : "Lien : "
      }<a href="${escapeHtml(widget.linkUrl)}">${escapeHtml(widget.linkUrl)}</a></p>`
    );
  }
  if (widget.author) {
    parts.push(`<p style="text-align:right;font-style:italic;">— ${escapeHtml(widget.author)}</p>`);
  }
  if (widget.caption) {
    parts.push(`<p style="font-size:10pt;color:#64748b;">${escapeHtml(widget.caption)}</p>`);
  }
  if (parts.length === 0 && widget.type === "graphic_element") {
    const def = SPECIAL_ELEMENT_MAP[widget.graphicId || ""];
    parts.push(
      `<p style="margin:0;font-size:10pt;color:#475569;">[Élément graphique : ${escapeHtml(
        def?.label || "Forme spéciale"
      )}]</p>`
    );
  }

  return `<div style="border:1px solid #cbd5e1;border-radius:6px;padding:10px 12px;margin-bottom:10px;">${parts.join("")}</div>`;
}

export function buildWordDocumentHtml(book: Textbook): string {
  const showAnswers = book.showAnswers !== false;
  const pagesHtml = book.pages
    .map((page, idx) => {
      const sorted = [...page.widgets].sort(
        (a, b) => (a.frame?.y ?? 0) - (b.frame?.y ?? 0)
      );
      const body = sorted.map((w) => renderWidgetToHtml(w, showAnswers)).join("");
      return `
        <section style="page-break-after:always;padding:18mm 16mm;">
          <div style="border-bottom:1px solid #e2e8f0;padding-bottom:6px;margin-bottom:14px;font-size:9.5pt;color:#64748b;">
            <strong>${escapeHtml(book.title)}</strong> · ${escapeHtml(page.title)} · Page ${idx + 1}
          </div>
          ${body || "<p style='color:#94a3b8;'>(Page vierge)</p>"}
        </section>`;
    })
    .join("");

  const isRtl = book.language === "Arabe";
  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="${isRtl ? "ar" : "fr"}" dir="${isRtl ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(book.title)}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; font-size: 11pt; line-height: 1.5; color: #0f172a; }
  </style>
</head>
<body>
  ${pagesHtml}
</body>
</html>`;
}

export function buildStandaloneHtml(book: Textbook): string {
  const showAnswers = book.showAnswers !== false;
  const isRtl = book.language === "Arabe";
  const pagesHtml = book.pages
    .map((page, idx) => {
      const sorted = [...page.widgets].sort(
        (a, b) => (a.frame?.y ?? 0) - (b.frame?.y ?? 0)
      );
      const body = sorted.map((w) => renderWidgetToHtml(w, showAnswers)).join("");
      return `
        <article class="sheet" id="page-${idx + 1}">
          <header class="sheet-header">
            <span>${escapeHtml(page.runningHeaderLeft || book.title)}</span>
            <span>${escapeHtml(page.runningHeaderRight || page.title)}</span>
          </header>
          <div class="sheet-body">${body || "<p class='empty'>(Page vierge)</p>"}</div>
          <footer class="sheet-footer">
            <span>${escapeHtml(page.footerLeft || [book.subject, book.gradeLevel].filter(Boolean).join(" · "))}</span>
            <span>${book.showPageNumbers ? `Page ${idx + 1}` : ""}</span>
          </footer>
        </article>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="${isRtl ? "ar" : "fr"}" dir="${isRtl ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(book.title)}</title>
  <style>
    body { margin: 0; background: #f1f5f9; font-family: system-ui, -apple-system, sans-serif; color: #0f172a; }
    .topbar { background: #0f172a; color: #ffffff; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; }
    .topbar h1 { margin: 0; font-size: 18px; }
    .topbar p { margin: 2px 0 0; font-size: 12px; color: #cbd5e1; }
    main { max-width: 820px; margin: 24px auto; padding: 0 16px; display: flex; flex-direction: column; gap: 24px; }
    .sheet { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 28px 32px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
    .sheet-header, .sheet-footer { display: flex; justify-content: space-between; font-size: 11px; color: #64748b; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 16px; }
    .sheet-footer { border-bottom: 0; border-top: 1px solid #e2e8f0; padding-bottom: 0; padding-top: 8px; margin-bottom: 0; margin-top: 16px; }
    .empty { color: #94a3b8; font-style: italic; }
    @media print { body { background: #fff; } .topbar { display: none; } main { margin: 0; max-width: none; } .sheet { box-shadow: none; border: 0; page-break-after: always; } }
  </style>
</head>
<body>
  <div class="topbar">
    <div>
      <h1>${escapeHtml(book.title)}</h1>
      <p>${escapeHtml([book.subject, book.gradeLevel, book.author, book.isbn ? `ISBN ${book.isbn}` : ""].filter(Boolean).join(" · "))}</p>
    </div>
  </div>
  <main>${pagesHtml}</main>
</body>
</html>`;
}

// CRC32 + Uncompressed ZIP builder for valid .epub export in zero dependencies
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildStoredZip(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const encoder = new TextEncoder();
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const crc = crc32(file.data);
    const size = file.data.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // STORED
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, file.data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + size;
  }

  const centralSize = centralChunks.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const chunk of localChunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  for (const chunk of centralChunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  out.set(eocd, pos);
  return out;
}

export function buildEpubBytes(book: Textbook): Uint8Array {
  const encoder = new TextEncoder();
  const showAnswers = book.showAnswers !== false;
  const bookId = `urn:uuid:${book.id}`;

  const chaptersXhtml = book.pages
    .map((page, idx) => {
      const sorted = [...page.widgets].sort(
        (a, b) => (a.frame?.y ?? 0) - (b.frame?.y ?? 0)
      );
      const body = sorted.map((w) => renderWidgetToHtml(w, showAnswers)).join("");
      return `<section id="page-${idx + 1}"><h2>${escapeHtml(page.title)}</h2>${body}</section>`;
    })
    .join("\n");

  const bookXhtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="fr">
<head>
  <title>${escapeHtml(book.title)}</title>
  <style>body{font-family:sans-serif;line-height:1.5;margin:1.5em;} h2{color:#0f2744;border-bottom:1px solid #cbd5e1;padding-bottom:4px;}</style>
</head>
<body>
  <h1>${escapeHtml(book.title)}</h1>
  <p>${escapeHtml([book.subject, book.gradeLevel, book.author].filter(Boolean).join(" · "))}</p>
  ${chaptersXhtml}
</body>
</html>`;

  const containerXml = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`;

  const contentOpf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="BookId">${escapeHtml(bookId)}</dc:identifier>
    <dc:title>${escapeHtml(book.title)}</dc:title>
    <dc:creator>${escapeHtml(book.author || "Auteur")}</dc:creator>
    <dc:language>fr</dc:language>
  </metadata>
  <manifest>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    <item id="book" href="book.xhtml" media-type="application/xhtml+xml"/>
  </manifest>
  <spine toc="ncx">
    <itemref idref="book"/>
  </spine>
</package>`;

  const tocNcx = `<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="${escapeHtml(bookId)}"/></head>
  <docTitle><text>${escapeHtml(book.title)}</text></docTitle>
  <navMap>
    ${book.pages
      .map(
        (p, idx) =>
          `<navPoint id="nav-${idx + 1}" playOrder="${idx + 1}"><navLabel><text>${escapeHtml(
            p.title
          )}</text></navLabel><content src="book.xhtml#page-${idx + 1}"/></navPoint>`
      )
      .join("\n    ")}
  </navMap>
</ncx>`;

  return buildStoredZip([
    { name: "mimetype", data: encoder.encode("application/epub+zip") },
    { name: "META-INF/container.xml", data: encoder.encode(containerXml) },
    { name: "OEBPS/content.opf", data: encoder.encode(contentOpf) },
    { name: "OEBPS/toc.ncx", data: encoder.encode(tocNcx) },
    { name: "OEBPS/book.xhtml", data: encoder.encode(bookXhtml) },
  ]);
}
