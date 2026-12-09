import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { onRequestGet, onRequestPost } from '../functions/api/progress.js';
import { combineDailyReviews } from '../js/history.js';
import { mistakeItems } from '../data/mistakes.js';
import { questionHtmlForCard } from '../js/card-renderer.js';

assert.equal(new Set(mistakeItems.map(({ id }) => id)).size, mistakeItems.length);
assert.equal(new Set(mistakeItems.map(({ subtype }) => subtype)).size, 6);
assert.ok(mistakeItems.every((card) => card.answer && card.explanation && questionHtmlForCard(card).includes('mistake-prompt')));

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
