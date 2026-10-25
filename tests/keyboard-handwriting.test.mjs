import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { answerHtmlForCard, escapeHtml, questionForCard, questionHtmlForCard } from '../js/card-renderer.js';
import { canRateCard, canRevealAnswer, categoryLabel } from '../js/practice-policy.js';
import { writingItems } from '../data/writing.js';
import { recognitionItems } from '../data/recognition.js';
import { exampleWordPinyin } from '../data/example-pinyin.js';

const writing = { module: 'writing', charPinyin: 'xīn', char: '欣', primaryWord: '欣赏', primaryWordPinyin: 'xīn shǎng', primaryWordMeaning: '喜欢并领略美好事物。', additionalWords: [{ text: '欣喜', pinyin: 'xīn xǐ', meaning: '欢喜。' }] };
const writingPrompt = questionForCard(writing).prompt;
assert.match(writingPrompt, /本字拼音：xīn/u);
assert.match(writingPrompt, /搭配拼音：xīn shǎng/u);
assert.match(writingPrompt, /在线下写/u);
assert.doesNotMatch(writingPrompt, /欣|赏/u);
assert.match(answerHtmlForCard(writing), /answer-focus character-focus/u);
assert.match(answerHtmlForCard(writing), /answer-word-primary/u);

const recognition = { module: 'recognition', char: '蓑', pinyin: 'suō', group: '蓑衣', primaryGroupPinyin: 'suō yī', groups: ['蓑衣', '雨蓑', '蓑草'], meanings: ['防雨衣物。', '蓑衣。', '一种草。'] };
const recognitionPrompt = questionForCard(recognition).prompt;
assert.match(recognitionPrompt, /本字拼音：suō/u);
assert.match(recognitionPrompt, /搭配拼音：suō yī/u);
assert.doesNotMatch(recognitionPrompt, /蓑|衣/u);
assert.match(answerHtmlForCard(recognition), /三个组词/u);
assert.equal(categoryLabel(recognition), '识字表');

// More words have a separate recall step: no Chinese words or definitions
// enter the answer markup until that step is confirmed.
for (const card of [...writingItems, ...recognitionItems]) {
  const questionHtml = questionHtmlForCard(card);
  assert.ok(questionHtml.includes(card.module === 'writing' ? card.charPinyin : card.pinyin));
  assert.ok(questionHtml.includes(card.module === 'writing' ? card.primaryWordPinyin : card.primaryGroupPinyin));
  assert.ok(!questionHtml.includes(card.char), `${card.id}: highlighted question must not reveal the target character`);
  const extraWords = card.module === 'writing' ? card.additionalWords
    : card.groups.slice(1).map((text, index) => ({ text, meaning: card.meanings[index + 1] }));
  if (!extraWords.length) continue;
  const initial = answerHtmlForCard(card).split('<section class="more-words">')[1]?.split('</section>')[0];
  const confirmed = answerHtmlForCard(card, { moreWordsRevealed: true }).split('<section class="more-words">')[1]?.split('</section>')[0];
  assert.ok(initial && confirmed, `${card.id}: more-word section must exist in both stages`);
  assert.match(initial, /data-reveal-more-words/u);
  assert.doesNotMatch(confirmed, /data-reveal-more-words/u);
  assert.match(confirmed, /data-hide-more-words/u);
  assert.doesNotMatch(initial, /data-hide-more-words/u);
  assert.equal(answerHtmlForCard(card, { moreWordsRevealed: false }), answerHtmlForCard(card), 'Returning to pinyin must restore the original recall view');
  for (const word of extraWords) {
    const pinyin = exampleWordPinyin(word.text, word.pinyin);
    assert.ok(pinyin && !/[\u3400-\u9fff]/u.test(pinyin), `${word.text}: full-word pinyin is required`);
    assert.ok(initial.includes(pinyin), `${word.text}: show pinyin before confirmation`);
    assert.ok(!initial.includes(word.text), `${word.text}: withhold the word before confirmation`);
    assert.ok(!initial.includes(word.meaning), `${word.text}: withhold its definition before confirmation`);
    assert.ok(confirmed.includes(word.text) && confirmed.includes(word.meaning), `${word.text}: show word and definition after confirmation`);
  }
}
for (const [word, pinyin] of [['《论语》', 'lún yǔ'], ['自传', 'zì zhuàn'], ['商贾', 'shāng gǔ'], ['擅长', 'shàn cháng'], ['博闻强识', 'bó wén qiáng zhì']]) {
  assert.equal(exampleWordPinyin(word), pinyin);
}

const vocab = { module: 'vocab', word: '欣赏', pinyin: 'xīn shǎng', meaning: '喜欢并领略。' };
const vocabPrompt = questionForCard(vocab).prompt;
assert.match(vocabPrompt, /在线下写/u);
assert.doesNotMatch(vocabPrompt, /欣赏/u);
assert.equal(canRevealAnswer(vocab, {}), true);
assert.equal(canRateCard(vocab, { answerRevealed: false }), false);
assert.equal(canRateCard(vocab, { answerRevealed: true }), true);

const gardenIdiom = { module: 'garden', subtype: 'accum_word', text: '如鱼得水', pinyin: 'rú yú dé shuǐ', answer: { text: '如鱼得水', meaning: '比喻得到很适合自己的环境。', example: '他来到图书馆如鱼得水。' } };
assert.equal(canRevealAnswer(gardenIdiom, {}), true);
assert.match(answerHtmlForCard(gardenIdiom), /garden-meaning/u);
assert.match(answerHtmlForCard(gardenIdiom), /garden-example-main/u);

const polysemy = { module: 'garden', subtype: 'polysemy', answer: { text: '温和', meaning: '两个义项。', senses: [{ label: '形容气候', meaning: '不冷不热。', example: '这里气候温和。' }, { label: '形容性格', meaning: '性情平和。', example: '老师性格温和。' }] } };
const polysemyHtml = answerHtmlForCard(polysemy);
assert.match(polysemyHtml, /garden-senses/u);
assert.equal((polysemyHtml.match(/garden-sense"/gu) || []).length, 2);

const poem = { module: 'garden', subtype: 'poem', answer: { title: '示例诗', dynasty: '唐', author: '作者', fullText: '第一句\n第二句', explanation: '诗意。', keyWords: [['重点', '解释。']] } };
const poemHtml = answerHtmlForCard(poem);
assert.match(poemHtml, /poem-focus/u);
assert.match(poemHtml, /poem-original/u);
assert.match(poemHtml, /第一句<br \/>第二句/u);
assert.equal(escapeHtml('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
assert.doesNotMatch(questionHtmlForCard({ module: 'writing', charPinyin: '<img src=x onerror=alert(1)>', primaryWordPinyin: 'a & b' }), /<img/u);
assert.equal(questionHtmlForCard({ prompt: '<script>bad()</script>' }), '&lt;script&gt;bad()&lt;/script&gt;');

const [appSource, htmlSource, cssSource] = await Promise.all([
  fs.readFile(new URL('../app.js', import.meta.url), 'utf8'),
  fs.readFile(new URL('../index.html', import.meta.url), 'utf8'),
  fs.readFile(new URL('../styles.css', import.meta.url), 'utf8'),
]);
assert.match(htmlSource, /id="showAnswerButton"[^>]*>空格键 \/ 点击查看答案/u);
assert.match(htmlSource, /答案 · 请核对线下书写/u);
assert.doesNotMatch(htmlSource, /<canvas|firstWriting|secondWriting|完成复写|本页画板/u);
assert.match(htmlSource, /id="authBackdrop"/u);
assert.match(htmlSource, /aria-controls="authPanel" aria-expanded="false"/u);
assert.match(htmlSource, /data-character-category="writing"/u);
assert.match(htmlSource, /data-character-category="recognition"/u);
assert.doesNotMatch(appSource, /handwriting|Handwriting|firstWriting|secondWriting/u);
assert.match(appSource, /answerText'\)\.innerHTML = answerHtmlForCard/u);
assert.match(appSource, /event\.code !== 'Space'/u);
assert.match(appSource, /function setAuthPanelOpen\(open\)/u);
assert.match(appSource, /panel\.scrollIntoView\(\{ behavior: 'smooth', block: 'start' \}\)/u);
assert.match(appSource, /event\.key === 'Escape'/u);
assert.match(appSource, /state\.reverseGarden = event\.target\.checked/u);
assert.doesNotMatch(cssSource, /handwriting-stage|handwriting-toolbar|inline-handwriting/u);
const ids = [...htmlSource.matchAll(/\sid="([^"]+)"/gu)].map((match) => match[1]);
assert.equal(new Set(ids).size, ids.length, 'HTML ids must be unique');
assert.match(cssSource, /@media \(max-width: 480px\)[\s\S]*\.module-cards, \.dashboard \{ grid-template-columns: minmax\(0, 1fr\); \}/u);
assert.match(cssSource, /@media \(max-width: 650px\)[\s\S]*\.auth-panel \{ position: fixed; z-index: 1000;/u);
assert.match(cssSource, /@media \(max-width: 650px\)[\s\S]*\.how > div \{ grid-template-columns: 1fr; \}/u);
assert.match(cssSource, /\.shell \{ width: calc\(100% - 22px\); max-width: 600px;/u);
assert.match(cssSource, /\.garden-meaning \{[^}]*font-size: clamp\(18px/u);
assert.doesNotMatch(cssSource, /overflow-x:\s*hidden/u);
console.log('keyboard-handwriting.test: ok');
