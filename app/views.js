// Views: the board (search, filters, sorting, deal cards), the detail page
// for one deal with its cross-store comparison, and the small pieces both
// share. Everything renders from data.js in the browser; nothing is fetched.

import { deals, checkedAt } from "./data.js";
import { discountPct, saving, verdict, dealScore, rivalsOf, money } from "./score.js";

export const categories = [...new Set(deals.map((d) => d.category))].sort();
export const stores = [...new Set(deals.map((d) => d.store))].sort();

function esc(text) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function statsStrip() {
  const deepest = Math.max(...deals.map(discountPct));
  const biggest = Math.max(...deals.map(saving));
  return `<section class="stats" aria-label="Board summary">
    <div><strong>${deals.length}</strong><span>checked deals</span></div>
    <div><strong>${stores.length}</strong><span>stores</span></div>
    <div><strong>−${deepest}%</strong><span>deepest cut</span></div>
    <div><strong>${money(biggest)}</strong><span>biggest saving</span></div>
    <div><strong>${checkedAt}</strong><span>prices checked</span></div>
  </section>`;
}

function dealCard(deal) {
  const v = verdict(deal);
  const rivals = rivalsOf(deal, deals);
  const compare = rivals.length > 1 ? `<span class="compare">${rivals.length} stores compared</span>` : "";
  return `<article class="card">
    <div class="card-top"><span class="badge ${v.tone}">${v.label}</span><span class="score">Score ${dealScore(deal, deals)}</span></div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.product)}</a></h3>
    <p class="meta">${esc(deal.store)} · ${esc(deal.category)} ${compare}</p>
    <p class="prices"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s> <span class="off">−${discountPct(deal)}%</span></p>
    <p class="note">${esc(deal.note)}</p>
    <p class="checked">Checked ${checkedAt} · ${esc(deal.source)}</p>
    <p class="actions"><a class="buy" href="${deal.url}" target="_blank" rel="noopener">View at ${esc(deal.store)}</a> <a href="#/deal/${deal.id}">Why this verdict</a></p>
  </article>`;
}

export function boardView(state) {
  const shown = deals.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.min && discountPct(d) < state.min) return false;
    if (state.q && !`${d.product} ${d.store} ${d.category}`.toLowerCase().includes(state.q.toLowerCase())) return false;
    return true;
  });
  const sorted = [...shown].sort((a, b) => {
    if (state.sort === "discount") return discountPct(b) - discountPct(a);
    if (state.sort === "price") return a.price - b.price;
    if (state.sort === "saving") return saving(b) - saving(a);
    return dealScore(b, deals) - dealScore(a, deals);
  });
  const chip = (label, active, hash) => `<a class="chip${active ? " on" : ""}" href="${hash}">${label}</a>`;
  const catChips = [chip("All categories", !state.cat, hashFor(state, { cat: "" })), ...categories.map((c) => chip(c, state.cat === c, hashFor(state, { cat: c })))].join("");
  const storeChips = [chip("All stores", !state.store, hashFor(state, { store: "" })), ...stores.map((s) => chip(s, state.store === s, hashFor(state, { store: s })))].join("");
  const offChips = [0, 30, 50].map((n) => chip(n === 0 ? "Any discount" : `${n}%+ off`, state.min === n, hashFor(state, { min: n }))).join("");
  const cards = sorted.length ? sorted.map(dealCard).join("") : `<p class="empty">No deals match those filters. <a href="#/">Clear them</a> to see the whole board.</p>`;
  return `${statsStrip()}
  <section class="controls" aria-label="Search and filters">
    <form id="search" role="search"><label>Search deals <input name="q" type="search" value="${esc(state.q)}" placeholder="Try AirPods, OLED, Ninja…"></label><button type="submit">Search</button></form>
    <div class="row"><span>Category</span>${catChips}</div>
    <div class="row"><span>Store</span>${storeChips}</div>
    <div class="row"><span>Discount</span>${offChips}</div>
    <div class="row"><span>Sort</span>
      ${chip("Best score", state.sort === "score", hashFor(state, { sort: "score" }))}
      ${chip("Biggest % off", state.sort === "discount", hashFor(state, { sort: "discount" }))}
      ${chip("Biggest $ saving", state.sort === "saving", hashFor(state, { sort: "saving" }))}
      ${chip("Lowest price", state.sort === "price", hashFor(state, { sort: "price" }))}
    </div>
    <p class="count">Showing ${sorted.length} of ${deals.length} deals${state.cat ? ` in ${esc(state.cat)}` : ""}${state.store ? ` at ${esc(state.store)}` : ""}${state.min ? `, ${state.min}%+ off` : ""}${state.q ? ` matching “${esc(state.q)}”` : ""}.</p>
  </section>
  <section class="grid">${cards}</section>`;
}

export function hashFor(state, patch) {
  const next = { ...state, ...patch };
  const params = new URLSearchParams();
  if (next.cat) params.set("cat", next.cat);
  if (next.store) params.set("store", next.store);
  if (next.min) params.set("min", String(next.min));
  if (next.q) params.set("q", next.q);
  if (next.sort && next.sort !== "score") params.set("sort", next.sort);
  const text = params.toString();
  return text ? `#/?${text}` : "#/";
}

export function dealView(deal) {
  const v = verdict(deal);
  const rivals = rivalsOf(deal, deals);
  const rows = rivals.map((d) => `<tr${d.id === deal.id ? ' class="here"' : ""}><td>${esc(d.store)}</td><td>${money(d.price)}</td><td><s>${money(d.was)}</s></td><td>−${discountPct(d)}%</td><td><a href="${d.url}" target="_blank" rel="noopener">View at ${esc(d.store)}</a></td></tr>`).join("");
  const compareBlock = rivals.length > 1
    ? `<h2>Same product, other checked stores</h2><table><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th>Link</th></tr></thead><tbody>${rows}</tbody></table>`
    : `<h2>Cross-store check</h2><p>No other checked store lists this exact product on the board, so the verdict rests on the discount depth and the evidence below.</p>`;
  return `<p><a href="#/">← Back to the board</a></p>
  <article class="detail">
    <div class="card-top"><span class="badge ${v.tone}">${v.label}</span><span class="score">Score ${dealScore(deal, deals)}</span></div>
    <h2>${esc(deal.product)}</h2>
    <p class="meta">${esc(deal.store)} · ${esc(deal.category)}</p>
    <p class="prices big"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s> <span class="off">−${discountPct(deal)}% · save ${money(saving(deal))}</span></p>
    <h3>Is it really a deal?</h3>
    <p>${esc(deal.note)}</p>
    <p>The discount adds up: ${money(deal.was)} − ${money(deal.price)} = ${money(saving(deal))} saved, which is ${discountPct(deal)}% of the usual price.</p>
    <h3>Where the price was read</h3>
    <p>Checked ${checkedAt} in ${esc(deal.source)}. Prices move during Black Friday weekend — confirm at the store before you pay.</p>
    ${compareBlock}
    <p class="actions"><a class="buy" href="${deal.url}" target="_blank" rel="noopener">View at ${esc(deal.store)}</a></p>
  </article>`;
}
