import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { onRequestGet, onRequestPost } from '../functions/api/progress.js';
import { combineDailyReviews, createHistoryView } from '../js/history.js';
import { mistakeItems } from '../data/mistakes.js';
import { lessonMeta } from '../data/catalog.js';
import { questionHtmlForCard, answerHtmlForCard, displaySource } from '../js/card-renderer.js';
import { cardsInSelection } from '../js/selection.js';

assert.equal(new Set(mistakeItems.map(({ id }) => id)).size, mistakeItems.length);
assert.deepEqual(new Set(mistakeItems.map(({ subtype }) => subtype)),
  new Set(['spelling', 'sound', 'polyphone', 'characters', 'meaning', 'idiom', 'quote']));
assert.ok(mistakeItems.every((card) => card.answer && card.explanation && questionHtmlForCard(card).includes('mistake-prompt')));
const spellingCards = mistakeItems.filter(({ subtype }) => subtype === 'spelling');
assert.equal(new Set(spellingCards.map((card) => [card.textbookUnit, card.lessonNumber, card.answer].join('/'))).size, spellingCards.length);
for (const card of mistakeItems) {
  if (card.lessonNumber !== null) {
    const lesson = lessonMeta(card.lessonNumber);
    assert.equal(card.textbookUnit, lesson.unit, card.id);
    assert.equal(displaySource(card), '第' + lesson.number + '课 · ' + lesson.title);
  } else {
    assert.match(displaySource(card), /复习|语文园地/);
  }
}
const secondUnit = cardsInSelection(mistakeItems, 'mistakes', { units: [2] });
for (const [id, lessonNumber] of [
  ['guerrilla', 4], ['spacing', 4], ['countless-or-endless', 4],
  ['classic', 5], ['coerce-strong', 5], ['dive', 6], ['howl-similar', 6],
  ['motionless', 7], ['abcc-pattern', 7], ['selfless-bravery', null], ['cherish-time-mao', null],
]) {
  const card = secondUnit.find((item) => item.id === 'mistakes.' + id);
  assert.equal(card?.lessonNumber, lessonNumber);
}
const maoCard = secondUnit.find((card) => card.id === 'mistakes.cherish-time-mao');
assert.match(displaySource(maoCard), /语文园地二 · 日积月累/);
assert.doesNotMatch(questionHtmlForCard(maoCard), /只争朝夕/);
assert.match(answerHtmlForCard(maoCard), /只争朝夕/);

const sqlite = new DatabaseSync(':memory:');
const env = { DB: {
  prepare(sql) {
    const bind = (...args) => ({
      run() {
        const result = sqlite.prepare(sql).run(...args);
        return { meta: { last_row_id: result.lastInsertRowid } };
      },
      all: () => ({ results: sqlite.prepare(sql).all(...args) }),
      first: () => sqlite.prepare(sql).get(...args),
    });
    return { ...bind(), bind };
  },
  async batch(statements) { return statements.map((statement) => statement.run()); },
} };

const url = 'https://local.test/api/progress';
const date = '2026-12-09';
const request = (token, day) => new Request(`${url}?date=${day}`, {
  headers: token ? { Cookie: `slashbro_session=${token}` } : {},
});
const get = (token, day = date) => onRequestGet({ request: request(token, day), env });
assert.equal((await get(null)).status, 401);
for (const user of ['reader-a', 'reader-b']) {
  sqlite.prepare('INSERT INTO users (id,username,password_hash,password_salt) VALUES (?,?,?,?)').run(user, user, 'unused', 'unused');
  const hash = createHash('sha256').update(user).digest('base64url');
  sqlite.prepare('INSERT INTO auth_sessions (token_hash,user_id,expires_at) VALUES (?,?,?)').run(hash, user, '2099-01-01');
}
const body = { cardId: mistakeItems[0].id, category: 'mistakes', rating: 'good', date };
const submit = () => onRequestPost({
  request: new Request(url, { method: 'POST', headers: { Cookie: 'slashbro_session=reader-a' }, body: JSON.stringify(body) }),
  env,
});
const first = await (await submit()).json();
const second = await (await submit()).json();
assert.ok(first.reviewId && first.reviewId !== second.reviewId);
const { reviews } = await (await get('reader-a')).json();
assert.deepEqual(reviews.map(({ reviewId }) => reviewId), [first.reviewId, second.reviewId]);
assert.deepEqual((await (await get('reader-a', '2026-12-08')).json()).reviews, []);
assert.deepEqual((await (await get('reader-b')).json()).reviews, []);
assert.equal((await get('reader-a', 'bad')).status, 400);
assert.equal(combineDailyReviews(reviews, [{ ...body, reviewId: first.reviewId }, body]).length, 2);
assert.equal(combineDailyReviews(reviews, [{ ...body, localOnly: true }]).length, 3);
sqlite.close();

// Archived records still open their canonical card. A removed card stays
// readable in the history, without pretending that its question can be opened.
const elements = new Map();
const ui = (id) => {
  if (!elements.has(id)) elements.set(id, {
    events: {},
    addEventListener(type, callback) { this.events[type] = callback; },
  });
  return elements.get(id);
};
const retryCard = { ...mistakeItems[0], legacyIds: ['old-review-card'] };
const retryLog = { ...body, cardId: 'old-review-card' };
ui('studyHistory').open = true;
ui('historyDate').value = date;
const clickedCards = [];
globalThis.document = { getElementById: ui };
try {
  const history = createHistoryView({
    cards: [retryCard],
    getUserId: () => undefined,
    getLogs: () => [retryLog, { ...body, cardId: 'removed-review-card' }],
    onRetry: (card) => clickedCards.push(card),
  });
  history.refresh();
  const list = ui('historyList');
  assert.ok(list.innerHTML.includes('data-retry-card="' + retryCard.id + '"'));
  assert.match(list.innerHTML, /原题已不在题库/);
  assert.doesNotMatch(list.innerHTML, /data-retry-card="removed-review-card"/);
  const button = { dataset: { retryCard: retryCard.id } };
  list.contains = (node) => node === button;
  list.events.click({ target: { closest: () => button } });
  list.events.click({ target: { closest: () => null } });
  assert.deepEqual(clickedCards, [retryCard]);
} finally {
  delete globalThis.document;
}
