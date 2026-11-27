// Money and percent formatting for Bargain Beacon.

export function money(value) {
  return '$' + value.toFixed(2).replace(/\.00$/, '');
}

export function moneyFull(value) {
  return '$' + value.toFixed(2);
}

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function saved(deal) {
  return deal.usual - deal.sale;
}

export function verdictLabel(verdict) {
  if (verdict === 'new-low') return 'NEW LOW';
  if (verdict === 'strong') return 'STRONG DEAL';
  return 'ROUTINE SALE';
}

export function verdictClass(verdict) {
  if (verdict === 'new-low') return 'verdict-new';
  if (verdict === 'strong') return 'verdict-strong';
  return 'verdict-routine';
}
