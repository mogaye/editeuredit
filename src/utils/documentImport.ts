import type { NewTextbookInput, Textbook } from "../types/textbook";
import { createTextbook, paginateLongTextToPages, syncBookToc } from "./pageLogic";

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, h) => String.fromCharCode(parseInt(h, 16)));
}

export function parseDocxXmlToParagraphs(xml: string): string[] {
  const paragraphs: string[] = [];
  const pMatches = xml.match(/<w:p[\s>][\s\S]*?<\/w:p>/g) ?? [];
  for (const pXml of pMatches) {
    const tMatches = pXml.match(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g) ?? [];
    const line = tMatches
      .map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, "")))
      .join("")
      .trim();
    if (line) {
      paragraphs.push(line);
    }
  }
  return paragraphs;
}

export function stripHtmlToParagraphs(html: string): string[] {
  const cleaned = html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<\/(p|div|h1|h2|h3|h4|li|tr|section|article|blockquote)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  return decodeXmlEntities(cleaned)
    .split(/\n{2,}/)
    .map((p) => p.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean);
}

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream !== "undefined") {
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    await writer.write(new Uint8Array(compressed));
    await writer.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(out);
  }
  // Fallback for Node.js environments if DecompressionStream is unavailable
  const zlib = await import("node:zlib");
  return new Uint8Array(zlib.inflateRawSync(compressed));
}

async function inflateZlibBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream !== "undefined") {
    try {
      const ds = new DecompressionStream("deflate");
      const writer = ds.writable.getWriter();
      await writer.write(new Uint8Array(compressed));
      await writer.close();
      const out = await new Response(ds.readable).arrayBuffer();
      return new Uint8Array(out);
    } catch {
      return inflateRawBytes(compressed);
    }
  }
  const zlib = await import("node:zlib");
  try {
    return new Uint8Array(zlib.inflateSync(compressed));
  } catch {
    return new Uint8Array(zlib.inflateRawSync(compressed));
  }
}

function findEocdOffset(bytes: Uint8Array): number {
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      return i;
    }
  }
  return -1;
}

export async function extractDocxText(arrayBuffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const decoder = new TextDecoder("utf-8");

  // Try ZIP Central Directory first (handles data-descriptor DOCX files reliably)
  const eocdOffset = findEocdOffset(bytes);
  if (eocdOffset >= 0) {
    const totalEntries = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);
    for (let i = 0; i < totalEntries && cdOffset + 46 <= bytes.length; i++) {
      if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
      const compressionMethod = view.getUint16(cdOffset + 10, true);
      const compressedSize = view.getUint32(cdOffset + 20, true);
      const nameLen = view.getUint16(cdOffset + 28, true);
      const extraLen = view.getUint16(cdOffset + 30, true);
      const commentLen = view.getUint16(cdOffset + 32, true);
      const localHeaderOffset = view.getUint32(cdOffset + 42, true);
      const fileName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));

      if (fileName === "word/document.xml") {
        const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
        const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
        const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
        const payload = bytes.subarray(dataStart, dataStart + compressedSize);
        const xmlBytes =
          compressionMethod === 0
            ? payload
            : compressionMethod === 8
            ? await inflateRawBytes(payload)
            : null;
        if (!xmlBytes) {
          throw new Error("Méthode de compression DOCX non supportée.");
        }
        const xml = decoder.decode(xmlBytes);
        const paragraphs = parseDocxXmlToParagraphs(xml);
        if (paragraphs.length > 0) {
          return paragraphs.join("\n\n");
        }
      }

      cdOffset += 46 + nameLen + extraLen + commentLen;
    }
  }

  throw new Error(
    "Impossible d'extraire le texte de ce fichier .docx. Essayez de l'enregistrer en .txt ou HTML."
  );
}

function unescapePdfString(raw: string): string {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\")
    .replace(/\\([0-7]{1,3})/g, (_m, oct) => String.fromCharCode(parseInt(oct, 8)));
}

function extractTextOperatorsFromStream(streamText: string): string[] {
  const lines: string[] = [];
  const btBlocks = streamText.match(/BT[\s\S]*?ET/g) ?? [streamText];
  for (const block of btBlocks) {
    const parts: string[] = [];
    // Handle (text) Tj and [(text) -20 (more)] TJ
    const opRegex = /\[((?:[^[\]]|\([^)]*\))*)\]\s*TJ|\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
    let match: RegExpExecArray | null;
    while ((match = opRegex.exec(block)) !== null) {
      if (match[2] !== undefined) {
        parts.push(unescapePdfString(match[2]));
      } else if (match[1] !== undefined) {
        const inner = match[1].match(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g) ?? [];
        const joined = inner.map((s) => unescapePdfString(s.slice(1, -1))).join("");
        if (joined) parts.push(joined);
      }
    }
    const text = parts.join(" ").replace(/\s+/g, " ").trim();
    if (text && /[a-zA-ZÀ-ÿ0-9]/.test(text)) {
      lines.push(text);
    }
  }
  return lines;
}

export async function extractPdfText(arrayBuffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(arrayBuffer);
  const latinDecoder = new TextDecoder("latin1");
  const rawPdf = latinDecoder.decode(bytes);
  const extractedChunks: string[] = [];

  const streamRegex = /<<([\s\S]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  while ((match = streamRegex.exec(rawPdf)) !== null) {
    const dict = match[1];
    const streamBodyStr = match[2];
    let decodedStream = streamBodyStr;

    if (/\/FlateDecode/i.test(dict)) {
      const startIdx = match.index + match[0].indexOf(streamBodyStr);
      const rawSlice = bytes.subarray(startIdx, startIdx + streamBodyStr.length);
      try {
        const inflated = await inflateZlibBytes(rawSlice);
        decodedStream = new TextDecoder("utf-8", { fatal: false }).decode(inflated);
      } catch {
        continue;
      }
    }

    const lines = extractTextOperatorsFromStream(decodedStream);
    if (lines.length > 0) {
      extractedChunks.push(lines.join("\n"));
    }
  }

  // Fallback for uncompressed plain-text PDF operators outside stream blocks
  if (extractedChunks.length === 0) {
    const direct = extractTextOperatorsFromStream(rawPdf);
    if (direct.length > 0) {
      extractedChunks.push(direct.join("\n"));
    }
  }

  const combined = extractedChunks.join("\n\n").trim();
  if (!combined) {
    throw new Error(
      "Aucun texte extractible dans ce PDF (il s'agit peut-être d'un document scanné). Copiez-collez le texte ou importez un fichier .docx / .txt."
    );
  }
  return combined;
}

export async function importWordOrTextToBook(
  input: { name: string; text?: string; arrayBuffer?: ArrayBuffer },
  overrides: Partial<NewTextbookInput> = {}
): Promise<Textbook> {
  const lower = input.name.toLowerCase();
  let rawParagraphsText = "";

  if (lower.endsWith(".docx") && input.arrayBuffer) {
    rawParagraphsText = await extractDocxText(input.arrayBuffer);
  } else {
    const raw =
      input.text ??
      (input.arrayBuffer ? new TextDecoder("utf-8").decode(input.arrayBuffer) : "");
    if (/<html|<body|<p[\s>]|<h1/i.test(raw)) {
      rawParagraphsText = stripHtmlToParagraphs(raw).join("\n\n");
    } else {
      rawParagraphsText = raw.trim();
    }
  }

  if (!rawParagraphsText.trim()) {
    throw new Error("Le fichier importé ne contient aucun texte exploitable.");
  }

  const baseTitle =
    overrides.title?.trim() ||
    input.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() ||
    "Manuel importé";

  const book = createTextbook({
    title: baseTitle,
    subject: overrides.subject || "Général",
    gradeLevel: overrides.gradeLevel || "Collège",
    starterPack: "minimal",
    ...overrides,
  });

  const contentPages = paginateLongTextToPages("Chapitre 1 — Contenu importé", rawParagraphsText, book);
  const fullBook: Textbook = {
    ...book,
    pages: [book.pages[0], book.pages[1], ...contentPages, book.pages[book.pages.length - 1]],
  };
  return syncBookToc(fullBook);
}

export async function importPdfToBook(
  input: { name: string; arrayBuffer: ArrayBuffer },
  overrides: Partial<NewTextbookInput> = {}
): Promise<Textbook> {
  const text = await extractPdfText(input.arrayBuffer);
  const baseTitle =
    overrides.title?.trim() ||
    input.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() ||
    "Manuel PDF importé";

  const book = createTextbook({
    title: baseTitle,
    subject: overrides.subject || "Général",
    gradeLevel: overrides.gradeLevel || "Collège",
    starterPack: "minimal",
    ...overrides,
  });

  const contentPages = paginateLongTextToPages("Contenu PDF importé", text, book);
  const fullBook: Textbook = {
    ...book,
    pages: [book.pages[0], book.pages[1], ...contentPages, book.pages[book.pages.length - 1]],
  };
  return syncBookToc(fullBook);
}
