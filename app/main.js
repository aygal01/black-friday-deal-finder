// Bargain Beacon bootstrap: hash routing and control wiring.
// Routes: #/ is the deal list, #/deal/<id> is one deal's detail page.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { listPage, detailPage, missingPage } from './render.js';
import { applyFilters } from './filters.js';

const app = document.getElementById('app');

const state = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  verdict: 'All',
  sort: 'best',
};

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Bargain Beacon`;
    app.innerHTML = found ? detailPage(deals, found) : missingPage();
  } else {
    // Shareable filtered links: #/?q=airpods&category=TVs&store=Amazon&min=40&verdict=new-low&sort=discount
    const params = new URLSearchParams((location.hash.match(/^#\/\?(.*)$/) || [])[1] || '');
    if (params.has('q')) state.query = params.get('q');
    if (params.has('category')) state.category = params.get('category');
    if (params.has('store')) state.store = params.get('store');
    if (params.has('min')) state.minDiscount = Number(params.get('min')) || 0;
    if (params.has('verdict')) state.verdict = params.get('verdict');
    if (params.has('sort')) state.sort = params.get('sort');
    document.title = 'Bargain Beacon — Black Friday Deal Finder';
    app.innerHTML = listPage(deals, state);
    wireControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refreshList() {
  const shown = applyFilters(deals, state);
  const grid = document.getElementById('deals');
  const count = document.getElementById('count');
  if (!grid || !count) return;
  // Re-render only the grid and the count, so typing in the search box
  // never loses focus.
  import('./render.js').then((mod) => {
    grid.innerHTML = shown.map(mod.dealCard).join('') ||
      '<p class="empty">No deals match those filters. Try clearing them.</p>';
    count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  });
}

function wireControls() {
  const search = document.getElementById('search');
  const sort = document.getElementById('sort');
  const store = document.getElementById('store');
  const minDiscount = document.getElementById('min-discount');
  const verdict = document.getElementById('verdict');
  const reset = document.getElementById('reset');
  const chips = document.getElementById('categories');

  if (search) search.addEventListener('input', () => { state.query = search.value; refreshList(); });
  if (sort) sort.addEventListener('change', () => { state.sort = sort.value; refreshList(); });
  if (store) store.addEventListener('change', () => { state.store = store.value; refreshList(); });
  if (minDiscount) minDiscount.addEventListener('change', () => { state.minDiscount = Number(minDiscount.value); refreshList(); });
  if (verdict) verdict.addEventListener('change', () => { state.verdict = verdict.value; refreshList(); });
  if (reset) reset.addEventListener('click', () => {
    state.query = ''; state.category = 'All'; state.store = 'All';
    state.minDiscount = 0; state.verdict = 'All'; state.sort = 'best';
    render();
  });
  if (chips) chips.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    state.category = button.dataset.category;
    chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === button));
    refreshList();
  });
}

window.addEventListener('hashchange', render);
render();
