// Search, filter and sort logic for Bargain Beacon.
// Pure functions over the deals array, so the list and the counts stay in
// sync no matter which control the shopper touches.

import { discountPct } from './format.js';

export function applyFilters(deals, state) {
  const query = state.query.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (state.minDiscount > 0 && discountPct(d) < state.minDiscount) return false;
    if (state.verdict !== 'All' && d.verdict !== state.verdict) return false;
    if (query) {
      const hay = (d.title + ' ' + d.store + ' ' + d.category).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
  out = sortDeals(out, state.sort);
  return out;
}

export function sortDeals(list, sort) {
  const copy = list.slice();
  if (sort === 'discount') {
    copy.sort((a, b) => discountPct(b) - discountPct(a) || a.sale - b.sale);
  } else if (sort === 'price-low') {
    copy.sort((a, b) => a.sale - b.sale);
  } else if (sort === 'price-high') {
    copy.sort((a, b) => b.sale - a.sale);
  } else if (sort === 'saved') {
    copy.sort((a, b) => (b.usual - b.sale) - (a.usual - a.sale));
  } else {
    // best: new lows first, then strong deals, then routine sales,
    // biggest discount first inside each band.
    const rank = { 'new-low': 0, strong: 1, routine: 2 };
    copy.sort((a, b) => rank[a.verdict] - rank[b.verdict] || discountPct(b) - discountPct(a));
  }
  return copy;
}

export function findRelated(deals, deal) {
  // The same product at other stores, for the detail page's comparison.
  return deals.filter((d) => d.id !== deal.id && d.title === deal.title);
}

export function summaryStats(deals) {
  const total = deals.length;
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  const stores = new Set(deals.map((d) => d.store)).size;
  const avg = total ? Math.round(deals.reduce((s, d) => s + discountPct(d), 0) / total) : 0;
  return { total, newLows, stores, avg };
}
