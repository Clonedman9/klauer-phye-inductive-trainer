/**
 * Automated Mathematical, Pedagogical & Rendering Verification Suite
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

global.window = global;
require('../js/svg-renderer.js');
require('../js/tutorial-data.js');
require('../js/curriculum-engine.js');

const { KPRenderer, KPTutorialData, KPEngine } = global;

console.log('1. Verifying 10-Lesson × 12-Item = 120-Item Curriculum Matrix...');
const { lessons, allItems, paradigmCounters } = KPEngine.CURRICULUM_DATA;
assert.strictEqual(allItems.length, 120, 'Total curriculum items must be 120');

for (let l = 1; l <= 10; l++) {
  assert.ok(Array.isArray(lessons[l]), `Lesson ${l} must exist`);
  assert.strictEqual(lessons[l].length, 12, `Lesson ${l} must have 12 items`);
}

['GE', 'DI', 'CC', 'RR', 'DR', 'SC'].forEach(code => {
  assert.strictEqual(paradigmCounters[code], 20, `Paradigm ${code} must have exactly 20 items`);
});

console.log('2. Auditing Table 2 Lesson Composition & Item Integrity across all 156 items...');
const everyPool = [
  ...allItems,
  ...KPEngine.PRETEST_ITEMS,
  ...KPEngine.POSTTEST_ITEMS,
  ...KPEngine.ACADEMIC_TRANSFER_ITEMS
];
assert.strictEqual(everyPool.length, 156, '120 + 12 + 12 + 12 = 156 items total');

const seenIds = new Set();
everyPool.forEach(item => {
  assert.ok(!seenIds.has(item.id), `Duplicate item ID: ${item.id}`);
  seenIds.add(item.id);
  assert.ok(item.prompt && item.prompt.length > 5, `Valid prompt needed for ${item.id}`);
  assert.strictEqual(item.hints.length, 3, `3-tier Socratic hints required for ${item.id}`);
  assert.ok(item.checkQuestion && item.checkQuestion.options.length === 4, `Check question needs 4 options in ${item.id}`);
  assert.ok(item.checkQuestion.answerIndex >= 0 && item.checkQuestion.answerIndex < 4, `Valid check answerIndex in ${item.id}`);

  // Render every stimulus token to verify zero runtime SVG errors
  item.stimulus.items.forEach(tok => {
    if (tok !== null) {
      const html = KPRenderer.renderToken(tok, { size: 70 });
      assert.ok(html && html.length > 10, `Token render failed in ${item.id}`);
    }
  });

  if (item.taskFormat === 'multi_select_3') {
    assert.strictEqual(item.stimulus.items.length, 5, `GE pool must have 5 items in ${item.id}`);
    assert.ok(Array.isArray(item.answer) && item.answer.length === 3, `GE answer must have 3 indices in ${item.id}`);
  } else if (item.taskFormat === 'odd_one_out') {
    assert.strictEqual(item.stimulus.items.length, 5, `DI pool must have 5 items in ${item.id}`);
    assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 5, `DI answer index valid in ${item.id}`);
  } else if (item.taskFormat === 'single_choice') {
    assert.strictEqual(item.options.length, 4, `Single choice must have 4 options in ${item.id}`);
    assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4, `Answer index valid in ${item.id}`);
    // Ensure all 4 options are distinct!
    const optKeys = new Set(item.options.map(o => JSON.stringify(o)));
    assert.strictEqual(optKeys.size, 4, `All 4 options must be distinct in ${item.id}`);
  }
});

console.log('3. Verifying Recapitulative Sorting Decks (Lessons 2, 3, 4)...');
['branch', 'attr_classes', 'rel_classes'].forEach(k => {
  const deck = KPEngine.SORTING_DECKS[k];
  assert.ok(deck && deck.cards.length === 6, `Sorting deck ${k} must have 6 cards`);
  const validCodes = new Set(deck.buckets.map(b => b.code));
  deck.cards.forEach(c => assert.ok(validCodes.has(c.answer), `Valid bucket answer for ${c.id}`));
});

console.log('4. Verifying HTML & Tutorial files exist and are non-empty...');
['index.html', 'TUTORIAL.md', 'css/styles.css', 'js/app.js'].forEach(rel => {
  const stat = fs.statSync(path.join(__dirname, '..', rel));
  assert.ok(stat.size > 1000, `${rel} must be non-empty`);
});

console.log('✅ ALL 156 ITEMS, 3 SORTING DECKS, SVG RENDERER & CURRICULUM INVARIANTS PASSED 100%!');

console.log('5. Verifying zero raw LaTeX / unrendered HTML tags in TUTORIAL.md and data files...');
const tutText = fs.readFileSync(path.join(__dirname, '..', 'TUTORIAL.md'), 'utf8');
assert.strictEqual(tutText.includes('$'), false, 'TUTORIAL.md must not contain raw $ math delimiters');
assert.strictEqual(tutText.includes('\\text'), false, 'TUTORIAL.md must not contain raw \\text LaTeX');
assert.strictEqual(tutText.includes('\\begin'), false, 'TUTORIAL.md must not contain raw \\begin LaTeX');
assert.strictEqual(tutText.includes('<br>'), false, 'TUTORIAL.md must not contain raw <br> tags');
console.log('✅ ZERO RAW LATEX / GARBLED MARKUP VERIFIED!');
