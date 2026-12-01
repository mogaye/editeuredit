import assert from "node:assert/strict";
import test from "node:test";
import { SEED_PAGE_BOOKS } from "../data/seedPageBooks";
import {
  importWordOrTextToBook,
  parseDocxXmlToParagraphs,
  stripHtmlToParagraphs,
} from "./documentImport";
import { buildStandaloneHtml } from "./exportBook";
import { createWidget } from "./pageLogic";

function buildSyntheticDocxBuffer(documentXml: string): ArrayBuffer {
  const enc = new TextEncoder();
  const nameBytes = enc.encode("word/document.xml");
  const dataBytes = enc.encode(documentXml);

  // Local file header (30 + nameLen) + data + Central Directory (46 + nameLen) + EOCD (22)
  const localHeaderSize = 30 + nameBytes.length;
  const cdOffset = localHeaderSize + dataBytes.length;
  const cdSize = 46 + nameBytes.length;
  const totalSize = cdOffset + cdSize + 22;

  const buf = new ArrayBuffer(totalSize);
  const bytes = new Uint8Array(buf);
  const view = new DataView(buf);

  // Local file header
  view.setUint32(0, 0x04034b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(8, 0, true); // stored
  view.setUint32(18, dataBytes.length, true);
  view.setUint32(22, dataBytes.length, true);
  view.setUint16(26, nameBytes.length, true);
  bytes.set(nameBytes, 30);
  bytes.set(dataBytes, localHeaderSize);

  // Central directory header
  view.setUint32(cdOffset, 0x02014b50, true);
  view.setUint16(cdOffset + 4, 20, true);
  view.setUint16(cdOffset + 6, 20, true);
  view.setUint16(cdOffset + 10, 0, true);
  view.setUint32(cdOffset + 20, dataBytes.length, true);
  view.setUint32(cdOffset + 24, dataBytes.length, true);
  view.setUint16(cdOffset + 28, nameBytes.length, true);
  view.setUint32(cdOffset + 42, 0, true);
  bytes.set(nameBytes, cdOffset + 46);

  // EOCD
  const eocdOffset = cdOffset + cdSize;
  view.setUint32(eocdOffset, 0x06054b50, true);
  view.setUint16(eocdOffset + 8, 1, true);
  view.setUint16(eocdOffset + 10, 1, true);
  view.setUint32(eocdOffset + 12, cdSize, true);
  view.setUint32(eocdOffset + 16, cdOffset, true);

  return buf;
}

test("parseDocxXmlToParagraphs and stripHtmlToParagraphs extract clean paragraphs", () => {
  const xml = `
    <w:document><w:body>
      <w:p><w:r><w:t>Chapitre 1</w:t></w:r></w:p>
      <w:p><w:r><w:t>Premier paragraphe &amp; exemple.</w:t></w:r></w:p>
    </w:body></w:document>
  `;
  assert.deepEqual(parseDocxXmlToParagraphs(xml), [
    "Chapitre 1",
    "Premier paragraphe & exemple.",
  ]);

  const html = `<html><body><h1>Titre</h1><p>Texte <b>important</b>.</p><script>alert(1)</script></body></html>`;
  assert.deepEqual(stripHtmlToParagraphs(html), ["Titre", "Texte important ."]);
});

test("importWordOrTextToBook imports TXT, HTML, and stored DOCX archives into paginated textbooks", async () => {
  const txtBook = await importWordOrTextToBook(
    {
      name: "geographie_cm2.txt",
      text: "Les fleuves de France\n\nLa Loire est le plus long fleuve de France.\n\nLe Rhône prend sa source en Suisse.",
    },
    { subject: "Géographie", gradeLevel: "CM2" }
  );
  assert.equal(txtBook.title, "geographie cm2");
  assert.equal(txtBook.subject, "Géographie");
  assert.ok(txtBook.pages.length >= 4);

  const docxXml = `<w:document><w:body><w:p><w:r><w:t>Introduction aux volcans</w:t></w:r></w:p><w:p><w:r><w:t>Un volcan émet du magma issu des profondeurs terrestres.</w:t></w:r></w:p></w:body></w:document>`;
  const docxBook = await importWordOrTextToBook({
    name: "volcans.docx",
    arrayBuffer: buildSyntheticDocxBuffer(docxXml),
  });
  assert.equal(docxBook.title, "volcans");
  assert.ok(JSON.stringify(docxBook).includes("Introduction aux volcans"));
});

test("buildStandaloneHtml supports RTL Arabic textbooks and strikethrough typography", () => {
  const base = SEED_PAGE_BOOKS[0];
  const arabicBook = {
    ...base,
    language: "Arabe",
    pages: [
      {
        ...base.pages[1],
        widgets: [
          createWidget("paragraph", {
            title: "الدرس الأول",
            content: "مثال نص",
            textStrikethrough: true,
          }),
        ],
      },
    ],
  };

  const html = buildStandaloneHtml(arabicBook);
  assert.ok(html.includes('dir="rtl"'));
  assert.ok(html.includes("line-through"));
  assert.ok(html.includes("الدرس الأول"));
});
