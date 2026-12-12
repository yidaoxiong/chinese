import { dateKey } from './progress.js?v=3.5.0';
import { displaySource, escapeHtml } from './card-renderer.js?v=3.5.0';
import { categoryLabel } from './practice-policy.js?v=3.5.0';

const ratings = { again: '重来', hard: '困难', good: '记住', easy: '简单' };

// Older local logs have no server ID. Pair identical historical entries by
// occurrence, so repeated reviews of the same card still count separately.
export function combineDailyReviews(remote, local, canonicalId = (id) => id) {
  const ids = new Set(remote.map((review) => review.reviewId));
  const linked = new Set(local.map((review) => review.reviewId).filter((id) => ids.has(id)));
  const key = (review) => JSON.stringify([canonicalId(review.cardId), review.rating]);
  const available = new Map();
  for (const review of remote) {
    if (linked.has(review.reviewId)) continue;
    const fingerprint = key(review);
    available.set(fingerprint, (available.get(fingerprint) || 0) + 1);
  }
  return [...remote, ...local.filter((review) => {
    if (review.reviewId) return !ids.has(review.reviewId);
    if (review.localOnly) return true;
    const fingerprint = key(review);
    const remaining = available.get(fingerprint) || 0;
    if (remaining) available.set(fingerprint, remaining - 1);
    return remaining === 0;
  })];
}

function reviewContent(card, cardId) {
  if (!card) return cardId;
  return card.reviewTitle || card.word || card.char || card.answer?.title || card.answer?.text || card.topic || card.title || cardId;
}

export function createHistoryView({ cards, getUserId, getLogs, onRetry }) {
  const panel = document.getElementById('studyHistory');
  const date = document.getElementById('historyDate');
  const status = document.getElementById('historyStatus');
  const list = document.getElementById('historyList');
  const cardIndex = new Map();
  for (const card of cards) {
    for (const id of [card.id, card.progressKey, ...(card.legacyIds || [])]) {
      if (id) cardIndex.set(id, card);
    }
  }

  let requestNumber = 0;
  let synced = [];
  let loadedUser;
  let loadedDate;
  let note = '';

  function render() {
    const local = getLogs().filter((review) => review.date === date.value);
    const reviews = combineDailyReviews(synced, local, (id) => cardIndex.get(id)?.id || id);
    const counts = { again: 0, hard: 0, good: 0, easy: 0 };
    for (const review of reviews) if (Object.hasOwn(counts, review.rating)) counts[review.rating]++;
    const remembered = reviews.length ? Math.round((counts.good + counts.easy) / reviews.length * 100) : 0;
    status.textContent = (reviews.length
      ? `复习 ${reviews.length} 次 · 记住或简单 ${remembered}% · ${Object.entries(counts).map(([rating, count]) => `${ratings[rating]} ${count}`).join(' · ')}`
      : '这一天还没有复习记录。') + note;
    list.innerHTML = reviews.slice().reverse().map((review) => {
      const card = cardIndex.get(review.cardId);
      const title = reviewContent(card, review.cardId);
      const details = [categoryLabel(card || { module: review.category }), card?.textbookUnit ? `第${card.textbookUnit}单元` : '', card ? displaySource(card) : ''].filter(Boolean);
      const rating = Object.hasOwn(ratings, review.rating) ? review.rating : '';
      const description = `<span class="review-copy"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(details.join(' · '))}</small></span>`;
      const badge = `<span class="review-rating ${rating}">${ratings[rating] || '未评级'}</span>`;
      if (!card) return `<li><div class="review-entry">${description}${badge}<small class="review-action">原题已不在题库</small></div></li>`;
      return `<li><button type="button" class="review-entry review-retry" data-retry-card="${escapeHtml(card.id)}">${description}${badge}<span class="review-action">重新打卡 <span aria-hidden="true">→</span></span></button></li>`;
    }).join('');
  }

  async function load() {
    const user = getUserId();
    const selected = date.value;
    const current = ++requestNumber;
    loadedUser = user;
    loadedDate = selected;
    synced = [];
    note = user ? ' 正在读取账号记录…' : ' 当前显示本机访客记录。';
    render();
    if (!user || !selected) return;
    const isCurrent = () => current === requestNumber && user === getUserId() && selected === date.value;
    try {
      const response = await fetch(`/api/progress?date=${encodeURIComponent(selected)}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('无法读取云端记录');
      const result = await response.json();
      if (!Array.isArray(result.reviews)) throw new Error('复习记录格式无效');
      if (!isCurrent()) return;
      synced = result.reviews;
      note = '';
    } catch {
      if (!isCurrent()) return;
      note = ' 账号同步暂不可用，当前显示本机记录。';
    }
    render();
  }

  function setDate(value) {
    date.value = value;
    document.getElementById('historyNext').disabled = value >= date.max;
    void load();
  }

  function moveDate(days) {
    const day = new Date(`${date.value || dateKey()}T12:00:00Z`);
    day.setUTCDate(day.getUTCDate() + days);
    setDate(day.toISOString().slice(0, 10));
  }

  document.getElementById('historyLink').addEventListener('click', () => { panel.open = true; });
  panel.addEventListener('toggle', () => {
    if (!panel.open) return;
    date.max = dateKey();
    setDate(date.value || date.max);
  });
  date.addEventListener('change', () => setDate(date.value && date.value <= date.max ? date.value : date.max));
  document.getElementById('historyPrev').addEventListener('click', () => moveDate(-1));
  document.getElementById('historyNext').addEventListener('click', () => moveDate(1));
  document.getElementById('historyToday').addEventListener('click', () => setDate(dateKey()));
  list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-retry-card]');
    if (!button || !list.contains(button)) return;
    const card = cardIndex.get(button.dataset.retryCard);
    if (card) onRetry(card);
  });

  return {
    focus(cardId) {
      panel.open = true;
      const button = [...list.querySelectorAll('[data-retry-card]')].find((row) => row.dataset.retryCard === cardId);
      const destination = button || panel.querySelector('summary');
      destination.focus({ preventScroll: true });
      destination.scrollIntoView({ block: 'nearest' });
    },
    refresh() {
      if (!panel.open) return;
      if (loadedUser !== getUserId() || loadedDate !== date.value) void load();
      else render();
    },
  };
}
