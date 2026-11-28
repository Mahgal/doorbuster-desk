// Deal scoring: discount depth, absolute saving and whether another checked
// store sells the same product. The verdict is honest about soft list prices:
// a big percentage on a house brand earns less trust than the same cut on a
// price-controlled brand, which the note on each card explains.

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return deal.was - deal.price;
}

export function verdict(deal) {
  const pct = discountPct(deal);
  if (pct >= 50) return { label: "Strong deal", tone: "strong" };
  if (pct >= 30) return { label: "Good price", tone: "good" };
  if (pct >= 15) return { label: "Routine sale", tone: "routine" };
  return { label: "Small cut", tone: "small" };
}

export function dealScore(deal, all) {
  const pct = discountPct(deal);
  const dollars = Math.min(saving(deal) / 20, 25);
  const rivals = all.filter((d) => d.product === deal.product && d.id !== deal.id);
  const cheapest = rivals.length > 0 && rivals.every((d) => deal.price <= d.price);
  return Math.round(pct * 0.7 + dollars + (cheapest ? 8 : 0));
}

export function rivalsOf(deal, all) {
  return all
    .filter((d) => d.product === deal.product)
    .sort((a, b) => a.price - b.price);
}

export function money(value) {
  const cents = Math.round(value * 100);
  const whole = Math.floor(cents / 100).toLocaleString("en-US");
  const rest = cents % 100;
  return rest === 0 ? `$${whole}` : `$${whole}.${String(rest).padStart(2, "0")}`;
}
