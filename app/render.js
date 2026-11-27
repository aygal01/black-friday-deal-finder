// Rendering for Bargain Beacon: the deal list and the deal detail page.
// Builds HTML strings from the deals data; main.js puts them on screen.

import { money, discountPct, saved, verdictLabel, verdictClass } from './format.js';
import { applyFilters, findRelated, summaryStats } from './filters.js';
import { CATEGORIES, STORES, CHECKED_LABEL } from './data.js';

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  return `
<article class="card" data-id="${deal.id}">
  <div class="card-top">
    <span class="store">${esc(deal.store)}</span>
    <span class="verdict ${verdictClass(deal.verdict)}">${verdictLabel(deal.verdict)}</span>
  </div>
  <h3 class="card-title"><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
  <p class="card-cat">${esc(deal.category)}</p>
  <p class="card-prices">
    <span class="sale">${money(deal.sale)}</span>
    <span class="usual">${money(deal.usual)}</span>
    <span class="pct">−${pct}%</span>
  </p>
  <p class="card-save">You save ${money(saved(deal))}</p>
  <p class="card-evidence">${esc(deal.evidence)}</p>
  <p class="card-checked">Checked ${esc(CHECKED_LABEL)}</p>
  <div class="card-actions">
    <a class="btn" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
    <a class="btn btn-ghost" href="#/deal/${deal.id}">Details</a>
  </div>
</article>`;
}

export function controls(state) {
  const cats = CATEGORIES.map((c) =>
    `<button class="chip${state.category === c ? ' active' : ''}" data-category="${esc(c)}">${esc(c)}</button>`).join('');
  const stores = STORES.map((s) =>
    `<option value="${esc(s)}"${state.store === s ? ' selected' : ''}>${esc(s)}</option>`).join('');
  return `
<div class="controls">
  <div class="search-row">
    <input id="search" type="search" placeholder="Search deals — try “AirPods”, “TV”, “laptop”…" value="${esc(state.query)}" aria-label="Search deals">
    <select id="sort" aria-label="Sort deals">
      <option value="best"${state.sort === 'best' ? ' selected' : ''}>Best deals first</option>
      <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest % off</option>
      <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Most dollars saved</option>
      <option value="price-low"${state.sort === 'price-low' ? ' selected' : ''}>Price: low to high</option>
      <option value="price-high"${state.sort === 'price-high' ? ' selected' : ''}>Price: high to low</option>
    </select>
  </div>
  <div class="chips" id="categories">${cats}</div>
  <div class="filter-row">
    <label>Store
      <select id="store">${stores}</select>
    </label>
    <label>Min. discount
      <select id="min-discount">
        <option value="0"${state.minDiscount === 0 ? ' selected' : ''}>Any</option>
        <option value="20"${state.minDiscount === 20 ? ' selected' : ''}>20% off or more</option>
        <option value="30"${state.minDiscount === 30 ? ' selected' : ''}>30% off or more</option>
        <option value="40"${state.minDiscount === 40 ? ' selected' : ''}>40% off or more</option>
        <option value="50"${state.minDiscount === 50 ? ' selected' : ''}>50% off or more</option>
      </select>
    </label>
    <label>Deal quality
      <select id="verdict">
        <option value="All"${state.verdict === 'All' ? ' selected' : ''}>All deals</option>
        <option value="new-low"${state.verdict === 'new-low' ? ' selected' : ''}>New lows only</option>
        <option value="strong"${state.verdict === 'strong' ? ' selected' : ''}>Strong deals only</option>
        <option value="routine"${state.verdict === 'routine' ? ' selected' : ''}>Routine sales only</option>
      </select>
    </label>
    <button id="reset" class="btn btn-ghost" type="button">Clear filters</button>
  </div>
</div>`;
}

export function listPage(deals, state) {
  const shown = applyFilters(deals, state);
  const stats = summaryStats(deals);
  return `
<section class="hero">
  <h1>Black Friday deals, checked by hand.</h1>
  <p class="hero-sub">${stats.total} real deals from ${stats.stores} stores, each price read at its store or in a deals source that names the store on Fri 27 Nov 2026. Average discount ${stats.avg}% · ${stats.newLows} new lows.</p>
  <p class="hero-note">Every card shows the sale price, the usual price, the discount, when it was checked and where — plus an honest verdict on whether it is really a deal.</p>
</section>
${controls(state)}
<p class="count" id="count">Showing ${shown.length} of ${deals.length} deals</p>
<div class="deals" id="deals">${shown.map(dealCard).join('') || '<p class="empty">No deals match those filters. Try clearing them.</p>'}</div>`;
}

export function detailPage(deals, deal) {
  const pct = discountPct(deal);
  const related = findRelated(deals, deal);
  const compare = related.length
    ? `<h2>Same product at other stores</h2>
       <table class="compare">
         <tr><th>Store</th><th>Price</th><th>Discount</th><th>Verdict</th></tr>
         ${[deal, ...related].map((d) => `<tr><td>${esc(d.store)}</td><td>${money(d.sale)}</td><td>−${discountPct(d)}%</td><td>${verdictLabel(d.verdict)}</td></tr>`).join('')}
       </table>`
    : '';
  return `
<p class="back"><a href="#/">← Back to all deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store">${esc(deal.store)}</span>
    <span class="verdict ${verdictClass(deal.verdict)}">${verdictLabel(deal.verdict)}</span>
  </div>
  <h1>${esc(deal.title)}</h1>
  <p class="card-cat">${esc(deal.category)} · ${esc(deal.store)}</p>
  <p class="detail-prices">
    <span class="sale big">${money(deal.sale)}</span>
    <span class="usual big">${money(deal.usual)}</span>
    <span class="pct big">−${pct}% · save ${money(saved(deal))}</span>
  </p>
  <h2>Is it really a deal?</h2>
  <p>${esc(deal.evidence)}</p>
  <h2>How it was checked</h2>
  <p>Price read on ${esc(CHECKED_LABEL)} from: ${esc(deal.source)}.</p>
  <p>${esc(deal.note)}</p>
  ${compare}
  <div class="card-actions">
    <a class="btn" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
    <a class="btn btn-ghost" href="#/">Back to all deals</a>
  </div>
</article>`;
}

export function missingPage() {
  return `<p class="back"><a href="#/">← Back to all deals</a></p><h1>Deal not found</h1><p>That deal is not in this finder. <a href="#/">See all ${''}deals</a>.</p>`;
}
