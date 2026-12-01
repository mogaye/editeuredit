import assert from "node:assert/strict";
import test from "node:test";
import { ELEMENT_CATALOG } from "../data/elementCatalog";
import {
  SPECIAL_CATEGORIES,
  SPECIAL_ELEMENTS,
  createSpecialGraphicWidget,
} from "../data/specialElementsCatalog";
import { SEED_PAGE_BOOKS } from "../data/seedPageBooks";
import { buildEpubBytes, buildWordDocumentHtml } from "./exportBook";
import {
  BULLET_STYLE_META,
  MIN_WIDGET_HEIGHT,
  MIN_WIDGET_WIDTH,
  NUMBERING_STYLE_META,
  PAGE_HEIGHT,
  PAGE_TEMPLATE_META,
  PAGE_WIDTH,
  PRIMARY_SUBJECT_THEMES,
  SHAPE_CATALOG,
  applyMasterPageToPages,
  autoReflowPage,
  calculateSpineWidthMm,
  clampFrame,
  computeAutoNumbering,
  computeBookStats,
  countBookWords,
  createBlankPage,
  createPageFromTemplate,
  createShapeWidget,
  createTextbook,
  createVersionSnapshot,
  createWidget,
  duplicatePage,
  duplicateTextbook,
  duplicateWidget,
  ensureWidgetFrames,
  findFreeSpot,
  fixQualityIssue,
  formatBulletMarker,
  formatNumberedLines,
  generateIllustrationTableItems,
  generateIndexEntries,
  getBookCompletionProgress,
  getPageDimensions,
  getSpreadPageIndices,
  moveItem,
  paginateLongTextToPages,
  parseImportedTextbook,
  reorderItems,
  runFrenchTypographySpellCheck,
  runQualityControlAudit,
  searchAndReplaceInBook,
  serializeTextbook,
  snapToGrid,
  syncBookToc,
  updatePageWidget,
  validateNewTextbookInput,
} from "./pageLogic";
import type { MasterPage, PageTemplateId, Textbook } from "../types/textbook";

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

test("all 59 element catalog types instantiate with valid clamped frames", () => {
  assert.equal(ELEMENT_CATALOG.length, 59);
  for (const item of ELEMENT_CATALOG) {
    const widget = createWidget(item.type);
    assert.equal(widget.type, item.type);
    assert.ok(widget.frame);
    assert.ok(widget.frame!.width >= MIN_WIDGET_WIDTH);
    assert.ok(widget.frame!.height >= MIN_WIDGET_HEIGHT);
  }
});

test("all 240 special graphic elements across 13 categories instantiate cleanly", () => {
  assert.equal(SPECIAL_CATEGORIES.length, 13);
  const categorySum = SPECIAL_CATEGORIES.reduce((sum, c) => sum + c.count, 0);
  assert.equal(categorySum, 240);
  assert.equal(SPECIAL_ELEMENTS.length, 240);

  const seenIds = new Set<string>();
  SPECIAL_ELEMENTS.forEach((item, idx) => {
    assert.equal(item.num, idx + 1);
    assert.ok(!seenIds.has(item.id), `Duplicate id ${item.id}`);
    seenIds.add(item.id);

    const w = createSpecialGraphicWidget(item.id);
    assert.equal(w.type, "graphic_element");
    assert.equal(w.graphicId, item.id);
    assert.ok(w.frame);
    assert.ok(w.frame!.width >= MIN_WIDGET_WIDTH);
    assert.ok(w.frame!.height >= MIN_WIDGET_HEIGHT);
    assert.ok(w.frame!.width <= PAGE_WIDTH);
    assert.ok(w.frame!.height <= PAGE_HEIGHT);
  });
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
  assert.equal(clamped.height, MIN_WIDGET_HEIGHT);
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

test("getPageDimensions handles all 6 formats, orientation, custom mm, sizeOverride, and margin presets", () => {
  const a4Portrait = getPageDimensions({ pageSize: "A4", orientation: "portrait", margins: "normal" });
  assert.deepEqual(a4Portrait, { width: 740, height: 1046, margin: 44, widthMm: 210, heightMm: 297 });

  const a5Landscape = getPageDimensions({ pageSize: "A5", orientation: "landscape", margins: "narrow" });
  assert.deepEqual(a5Landscape, { width: 740, height: 524, margin: 24, widthMm: 210, heightMm: 148 });

  const b5Portrait = getPageDimensions({ pageSize: "B5", orientation: "portrait", margins: "normal" });
  assert.equal(b5Portrait.widthMm, 176);
  assert.equal(b5Portrait.heightMm, 250);

  const fmt17x24 = getPageDimensions({ pageSize: "17x24", orientation: "portrait", margins: "normal" });
  assert.equal(fmt17x24.widthMm, 170);
  assert.equal(fmt17x24.heightMm, 240);

  const square = getPageDimensions({ pageSize: "square", orientation: "portrait", margins: "normal" });
  assert.equal(square.width, square.height);
  assert.equal(square.widthMm, 210);

  const custom = getPageDimensions({
    pageSize: "custom",
    customWidthMm: 200,
    customHeightMm: 260,
    orientation: "portrait",
    margins: "wide",
  });
  assert.equal(custom.margin, 64);
  assert.equal(custom.widthMm, 200);
  assert.equal(custom.heightMm, 260);

  const overrideDims = getPageDimensions(
    { pageSize: "A4", orientation: "portrait", margins: "normal" },
    { sizeOverride: "A5" }
  );
  assert.equal(overrideDims.widthMm, 148);
  assert.equal(overrideDims.heightMm, 210);
});

test("bullets, single/multi-level numbering, and shape catalog work accurately", () => {
  assert.equal(BULLET_STYLE_META.length, 12);
  assert.equal(formatBulletMarker("check"), "✓");
  assert.equal(formatBulletMarker("custom", "⭐"), "⭐");

  assert.equal(NUMBERING_STYLE_META.length, 18);
  const roman = formatNumberedLines(["Un", "Deux", "Trois"], "roman_upper");
  assert.deepEqual(
    roman.map((r) => r.marker),
    ["I.", "II.", "III."]
  );

  const multi = formatNumberedLines(
    ["Partie 1", "> Sous-partie A", "> Sous-partie B", "Partie 2"],
    "multi_1_1"
  );
  assert.deepEqual(
    multi.map((m) => [m.marker, m.indentLevel]),
    [
      ["1.1", 0],
      ["1.1.1", 1],
      ["1.1.2", 1],
      ["1.2", 0],
    ]
  );

  assert.equal(SHAPE_CATALOG.length, 28);
  for (const s of SHAPE_CATALOG) {
    const w = createShapeWidget(s.kind);
    assert.equal(w.type, "shape");
    assert.equal(w.shapeKind, s.kind);
    assert.ok(w.frame);
  }
});

test("spellcheck, illustration table, index entries, and book stats work accurately", () => {
  const page = createBlankPage(1);
  page.widgets.push(
    createWidget("paragraph", {
      title: "Texte test",
      content: "Bonjour  les élèves! Voici un mot mot malgrés tout.",
    })
  );
  const issues = runFrenchTypographySpellCheck(page);
  assert.ok(issues.length >= 3);

  const cm2 = SEED_PAGE_BOOKS[0];
  const figItems = generateIllustrationTableItems(cm2);
  assert.ok(figItems.length >= 1);

  const idxEntries = generateIndexEntries(cm2);
  assert.ok(idxEntries.length >= 1);

  const stats = computeBookStats(cm2, cm2.pages[0]);
  assert.equal(stats.totalPages, cm2.pages.length);
  assert.ok(stats.totalWords > 200);
  assert.ok(stats.estimatedReadingMinutes >= 1);
});

test("spine width, completion progress, autoReflowPage, and long text pagination work", () => {
  assert.ok(calculateSpineWidthMm(120, 90) > calculateSpineWidthMm(40, 90));
  assert.ok(calculateSpineWidthMm(100, 115) > calculateSpineWidthMm(100, 80));

  const cm2 = SEED_PAGE_BOOKS[0];
  const progress = getBookCompletionProgress(cm2);
  assert.ok(progress >= 70 && progress <= 100);

  const overlappingPage = createBlankPage(1);
  overlappingPage.widgets = [
    createWidget("paragraph", { title: "Bloc A", frame: { x: 44, y: 90, width: 320, height: 140, zIndex: 1 } }),
    createWidget("paragraph", { title: "Bloc B", frame: { x: 44, y: 100, width: 320, height: 140, zIndex: 2 } }),
  ];
  const reflowed = autoReflowPage(overlappingPage, getPageDimensions(cm2));
  const f0 = reflowed.widgets[0].frame!;
  const f1 = reflowed.widgets[1].frame!;
  assert.ok(f1.y >= f0.y + f0.height || f1.x >= f0.x + f0.width);

  const longParagraphs = Array.from({ length: 14 }, (_, i) =>
    `Paragraphe ${i + 1} : ${"Voici un développement pédagogique détaillé destiné aux élèves du collège pour expliquer la méthode étape par étape. ".repeat(3)}`
  ).join("\n\n");
  const paginated = paginateLongTextToPages("Chapitre paginé", longParagraphs, cm2);
  assert.ok(paginated.length >= 2);
  assert.equal(paginated[0].title, "Chapitre paginé");
});

test("searchAndReplaceInBook, master pages, version snapshots, and quality audit/fix work", () => {
  const book = createTextbook({
    title: "Sciences 5e",
    subject: "SVT",
    gradeLevel: "5e",
    starterPack: "minimal",
  });

  const { updatedBook, matchCount } = searchAndReplaceInBook(book, "Sciences", "Biologie", false);
  assert.ok(matchCount >= 1);
  assert.ok(JSON.stringify(updatedBook).includes("Biologie"));

  const master: MasterPage = {
    id: "m_1",
    name: "Gabarit SVT",
    runningHeaderLeft: "SVT 5e",
    runningHeaderRight: "Chapitre",
    footerLeft: "Atelier",
    footerRight: "2026",
    pageBorder: "simple",
    pageColor: "#fffdf7",
    watermark: "SPÉCIMEN",
    columns: 2,
  };
  const withMaster = applyMasterPageToPages(updatedBook, master, [updatedBook.pages[1].id]);
  assert.equal(withMaster.pages[1].masterPageId, "m_1");
  assert.equal(withMaster.pages[1].columns, 2);
  assert.equal(withMaster.pages[1].watermark, "SPÉCIMEN");

  const snap = createVersionSnapshot(withMaster, "Avant révision");
  assert.equal(snap.label, "Avant révision");
  assert.equal(snap.pageCount, withMaster.pages.length);

  // Inject an out-of-bounds widget and empty page to verify preflight audit + 1-click fix
  const brokenBook: Textbook = {
    ...withMaster,
    isbn: "",
    pages: [
      ...withMaster.pages,
      {
        ...createBlankPage(99),
        widgets: [
          createWidget("paragraph", {
            title: "Débordement",
            content: "Texte  avec erreur!",
            frame: { x: 600, y: 980, width: 300, height: 180, zIndex: 2 },
          }),
        ],
      },
      createBlankPage(100),
    ],
  };
  const issues = runQualityControlAudit(brokenBook);
  assert.ok(issues.some((i) => i.category === "metadata"));
  assert.ok(issues.some((i) => i.category === "empty_page"));
  assert.ok(issues.some((i) => i.category === "typography"));

  let fixed: Textbook = brokenBook;
  for (const iss of issues) {
    if (iss.fixable) fixed = fixQualityIssue(fixed, iss);
  }
  const remaining = runQualityControlAudit(fixed);
  assert.ok(remaining.length < issues.length);
  assert.ok(Boolean(fixed.isbn));
});
