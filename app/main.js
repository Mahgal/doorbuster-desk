// Router: #/ shows the board with filters in the hash, #/deal/<id> shows one
// deal. Filter state lives in the hash so every view is linkable and the
// screenshots show real states of the site.

import { deals } from "./data.js";
import { boardView, dealView, hashFor } from "./views.js";

const root = document.getElementById("app");

function parseHash() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query ?? "");
  return { path, params };
}

function render() {
  const { path, params } = parseHash();
  if (path.startsWith("/deal/")) {
    const deal = deals.find((d) => d.id === path.slice("/deal/".length));
    root.innerHTML = deal ? dealView(deal) : `<p>That deal is not on the board. <a href="#/">Back to all deals</a>.</p>`;
    return;
  }
  const state = {
    cat: params.get("cat") ?? "",
    store: params.get("store") ?? "",
    min: Number(params.get("min") ?? 0),
    q: params.get("q") ?? "",
    sort: params.get("sort") ?? "score",
  };
  root.innerHTML = boardView(state);
  const form = document.getElementById("search");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = new FormData(form).get("q").toString().trim();
    location.hash = hashFor(state, { q });
  });
}

window.addEventListener("hashchange", render);
render();
