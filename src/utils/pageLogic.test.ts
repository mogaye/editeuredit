import assert from "node:assert/strict";
import test from "node:test";
import { ELEMENT_CATALOG } from "../data/elementCatalog";
import { SEED_PAGE_BOOKS } from "../data/seedPageBooks";
import { buildEpubBytes, buildWordDocumentHtml } from "./exportBook";
import {
  PAGE_HEIGHT,
  PAGE_TEMPLATE_META,
  PAGE_WIDTH,
  PRIMARY_SUBJECT_THEMES,
  clampFrame,
  computeAutoNumbering,
  countBookWords,
  createBlankPage,
  createPageFromTemplate,
  createTextbook,
  createWidget,
  duplicatePage,
  duplicateTextbook,
  duplicateWidget,
  ensureWidgetFrames,
  findFreeSpot,
  getSpreadPageIndices,
  moveItem,
  parseImportedTextbook,
  reorderItems,
  serializeTextbook,
  snapToGrid,
  syncBookToc,
  updatePageWidget,
  validateNewTextbookInput,
} from "./pageLogic";
import type { PageTemplateId } from "../types/textbook";

test("validateNewTextbookInput checks required title, subject, and gradeLevel", () => {
  assert.equal(
    validateNewTextbookInput({
      title: "",
      subject: "Français",
      gradeLevel: "Terminale",
    }),
    "Le titre du manuel est obligatoire."
  );

  assert.equal(
    validateNewTextbookInput({
      title: "SVT",
      subject: "SVT",
      gradeLevel: "4e",
    }),
    null
  );
});

test("all 48 element catalog types instantiate with valid clamped frames", () => {
  assert.equal(ELEMENT_CATALOG.length, 48);
  for (const item of ELEMENT_CATALOG) {
    const widget = createWidget(item.type);
    assert.equal(widget.type, item.type);
    assert.ok(widget.frame);
    assert.ok(widget.frame!.width >= 120);
    assert.ok(widget.frame!.height >= 44);
  }
});

test("all 22 page templates instantiate cleanly and support 5 subject themes", () => {
  assert.equal(PRIMARY_SUBJECT_THEMES.length, 5);
  const templateIds = Object.keys(PAGE_TEMPLATE_META) as PageTemplateId[];
  assert.equal(templateIds.length, 22);
  for (const tpl of templateIds) {
    const page = createPageFromTemplate(tpl, "Test Manuel", "Sciences", "CM2", "sciences");
    assert.equal(page.templateId, tpl);
    assert.ok(page.title.length > 0);
  }
});

test("snapToGrid and clampFrame keep freeform elements inside A4 page bounds", () => {
  assert.equal(snapToGrid(19, 8), 16);
  assert.equal(snapToGrid(21, 8), 24);

  const clamped = clampFrame({ x: 700, y: -20, width: 200, height: 30, zIndex: 4 });
  assert.equal(clamped.width, 200);
  assert.equal(clamped.height, 44);
  assert.equal(clamped.x, PAGE_WIDTH - 200);
  assert.equal(clamped.y, 0);
  assert.equal(clamped.zIndex, 4);

  const oversized = clampFrame({ x: 0, y: 0, width: 999, height: 1500 });
  assert.ok(oversized.width <= PAGE_WIDTH);
  assert.ok(oversized.height <= PAGE_HEIGHT);
});

test("findFreeSpot and ensureWidgetFrames place widgets without piling at origin", () => {
  const page = createBlankPage(1);
  page.widgets.push(createWidget("paragraph", { frame: { x: 44, y: 80, width: 320, height: 140, zIndex: 1 } }));
  const spot = findFreeSpot(page.widgets, 260, 140, 44, 80);
  assert.ok(spot.y > 80);
  assert.equal(spot.width, 260);
  assert.equal(spot.height, 140);

  const migrated = ensureWidgetFrames([
    {
      id: "legacy_1",
      type: "paragraph",
      placement: "left",
      tone: "cobalt",
      title: "Bloc gauche",
      content: "Texte",
    },
    {
      id: "legacy_2",
      type: "remember",
      placement: "right",
      tone: "slate",
      title: "Bloc droit",
      content: "",
      items: ["A", "B"],
    },
  ]);

  assert.ok(migrated[0].frame);
  assert.ok(migrated[1].frame);
  assert.ok(migrated[1].frame!.x > migrated[0].frame!.x);
});

test("createTextbook supports blank and complete mandatory structures", () => {
  const blank = createTextbook({
    title: "MATHS VIERGE",
    subject: "Mathématiques",
    gradeLevel: "3e",
    starterPack: "blank",
  });
  assert.equal(blank.pages.length, 2);
  assert.equal(blank.pages[0].widgets.length, 0);
  assert.equal(countBookWords(blank), 0);

  const complete = createTextbook({
    title: "Histoire CM2",
    subject: "Histoire-Géo",
    gradeLevel: "CM2",
    collectionTheme: "histoire",
    starterPack: "complete",
  });
  assert.equal(complete.pages.length, 18);
  assert.equal(complete.pages[0].templateId, "cover");
  assert.ok(complete.pages.some((p) => p.templateId === "toc"));
  assert.ok(complete.pages.some((p) => p.templateId === "chapter_opener"));
  assert.ok(complete.pages.some((p) => p.templateId === "answers"));
  assert.ok(complete.pages.some((p) => p.templateId === "back_cover"));
});

test("SEED_PAGE_BOOKS includes pre-filled CM2 Fractions textbook and auto-numbering works", () => {
  const cm2 = SEED_PAGE_BOOKS[0];
  assert.equal(cm2.id, "book_fractions_cm2");
  assert.equal(cm2.gradeLevel, "CM2");
  assert.ok(cm2.pages.length >= 15);
  assert.ok(countBookWords(cm2) > 200);

  const numbering = computeAutoNumbering(cm2);
  assert.ok(Object.keys(numbering.exerciseNumberByWidgetId).length >= 2);
  assert.ok(Object.keys(numbering.figureNumberByWidgetId).length >= 2);
});

test("reorderItems, syncBookToc, Word HTML and ePub binary export work accurately", () => {
  const reordered = reorderItems(["A", "B", "C", "D"], 0, 2);
  assert.deepEqual(reordered, ["B", "C", "A", "D"]);

  const cm2 = SEED_PAGE_BOOKS[0];
  const synced = syncBookToc(cm2);
  const tocPage = synced.pages.find((p) => p.templateId === "toc");
  assert.ok(tocPage);
  assert.ok(tocPage!.widgets.some((w) => w.type === "toc_group" && (w.tocItems?.length ?? 0) > 0));

  const teacherHtml = buildWordDocumentHtml({ ...cm2, showAnswers: true });
  const studentHtml = buildWordDocumentHtml({ ...cm2, showAnswers: false });
  assert.ok(teacherHtml.includes("Corrigé — Écriture et compléments"));
  assert.ok(!studentHtml.includes("Corrigé — Écriture et compléments"));

  const epub = buildEpubBytes(cm2);
  // ZIP magic signature "PK\x03\x04"
  assert.equal(epub[0], 0x50);
  assert.equal(epub[1], 0x4b);
  assert.equal(epub[2], 0x03);
  assert.equal(epub[3], 0x04);
  const textSample = new TextDecoder().decode(epub.slice(0, 120));
  assert.ok(textSample.includes("application/epub+zip"));
});

test("updatePageWidget, duplicateWidget, moveItem, duplicateTextbook, and JSON round-trip work", () => {
  const page = createBlankPage(1);
  page.widgets = [
    createWidget("paragraph", { title: "Bloc 1" }),
    createWidget("definition", { title: "Bloc 2" }),
  ];
  const firstId = page.widgets[0].id;
  const updated = updatePageWidget(page, firstId, {
    title: "Nouveau titre",
    tone: "crimson",
    frame: { x: 64, y: 120, width: 400, height: 160, zIndex: 5 },
  });
  assert.equal(updated.widgets[0].title, "Nouveau titre");
  assert.equal(updated.widgets[0].tone, "crimson");
  assert.equal(updated.widgets[0].frame?.x, 64);

  const dup = duplicateWidget(updated.widgets[0]);
  assert.notEqual(dup.id, updated.widgets[0].id);

  const moved = moveItem(updated.widgets, 0, "down");
  assert.equal(moved[1].id, firstId);

  const book = createTextbook({
    title: "HISTOIRE",
    subject: "Histoire",
    gradeLevel: "1re",
    starterPack: "minimal",
  });
  const pageCopy = duplicatePage(book.pages[0]);
  assert.notEqual(pageCopy.id, book.pages[0].id);

  const bookCopy = duplicateTextbook(book);
  assert.notEqual(bookCopy.id, book.id);

  const json = serializeTextbook(book);
  const imported = parseImportedTextbook(json);
  assert.notEqual(imported.id, book.id);
  assert.equal(imported.pages.length, book.pages.length);
  assert.deepEqual(getSpreadPageIndices(0, 6), [0, 1]);
  assert.deepEqual(getSpreadPageIndices(4, 5), [4]);
});
