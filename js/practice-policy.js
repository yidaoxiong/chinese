export function canRevealAnswer() {
  return true;
}

export function canRateCard(_card, session = {}) {
  return Boolean(session.answerRevealed);
}

export function categoryLabel(card) {
  return ({ writing: '写字表', recognition: '识字表', vocab: '词语表', garden: '语文园地', 'pinyin-review': '看拼音写词语', mistakes: '错题' })[card?.module] || card?.module || '模块';
}
