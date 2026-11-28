// HomeLedger views: shared HTML helpers and the dashboard page. Each page
// module exports one function that returns an HTML string for #app.

import { CATEGORIES, categoryColor, categoryLabel, money, money0, totalDebt, totalIncome, totalPlanned, totalSaved, totalSpent } from './data.js';
import { donut, hbars, trend } from './charts.js';

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function pct(n) {
  return `${Math.round(n * 100)}%`;
}

export function progressBar(frac, tone = '') {
  const clamped = Math.max(0, Math.min(1, frac));
  return `<div class="bar ${tone}" role="progressbar" aria-valuenow="${Math.round(clamped * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${(clamped * 100).toFixed(1)}%"></i></div>`;
}

// Spending for the last six months (the household's own record, kept in the
// sample data so the trend chart has real figures to draw).
export const SIX_MONTHS = [
  { label: 'Jun', value: 4380 },
  { label: 'Jul', value: 4625 },
  { label: 'Aug', value: 4490 },
  { label: 'Sep', value: 4710 },
  { label: 'Oct', value: 4585 },
  { label: 'Nov', value: 0 }, // filled in from this month's transactions
];

export function dashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const planned = totalPlanned(state);
  const left = income - spent;
  const saved = totalSaved(state);
  const debt = totalDebt(state);
  const spentByCat = {};
  for (const c of CATEGORIES) spentByCat[c.key] = 0;
  for (const t of state.transactions) spentByCat[t.category] = (spentByCat[t.category] || 0) + t.amount;
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: spentByCat[c.key], color: c.color })).filter((s) => s.value > 0);
  const months = SIX_MONTHS.map((m) => (m.label === 'Nov' ? { ...m, value: spent } : m));
  const topCats = [...CATEGORIES]
    .map((c) => ({ label: c.label, value: spentByCat[c.key], color: c.color, planned: (state.budget.find((b) => b.category === c.key) || { planned: 0 }).planned }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const over = state.budget.filter((b) => spentByCat[b.category] > b.planned);
  const nextGoal = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);

  return `
<h1>November budget at a glance</h1>
<p class="lede">The Rivera family — take-home pay ${money0(income)} a month. ${money0(spent)} spent so far, ${money0(left)} still in the pot, and ${money0(planned)} planned for the month.</p>

${over.length ? `<div class="callout red"><strong>Over budget:</strong> ${over.map((b) => `${categoryLabel(b.category)} (${money0(spentByCat[b.category])} of ${money0(b.planned)} planned)`).join(', ')}. <a href="#/budget">Review the budget</a>.</div>` : `<div class="callout green"><strong>On track.</strong> Every category is inside its planned amount so far this month.</div>`}

<div class="grid grid-3">
  <div class="card stat"><span class="label">Take-home pay</span><span class="value">${money0(income)}</span><span class="sub">3 income sources · <a href="#/budget">edit income</a></span></div>
  <div class="card stat"><span class="label">Spent so far</span><span class="value">${money0(spent)}</span><span class="sub">${pct(spent / planned)} of ${money0(planned)} planned</span></div>
  <div class="card stat"><span class="label">Left to spend</span><span class="value ${left < 0 ? 'neg' : 'pos'}">${money0(left)}</span><span class="sub">${left < 0 ? 'Over the month’s income — see the budget' : 'Free to save or spend'}</span></div>
  <div class="card stat"><span class="label">Saved in goals</span><span class="value">${money0(saved)}</span><span class="sub">${state.goals.length} goals · <a href="#/goals">see goals</a></span></div>
  <div class="card stat"><span class="label">Debt outstanding</span><span class="value">${money0(debt)}</span><span class="sub">${state.debts.length} debts · <a href="#/debt">payoff plan</a></span></div>
  <div class="card stat"><span class="label">Closest goal</span><span class="value" style="font-size:1.35rem">${esc(nextGoal.name.split('—')[0].trim())}</span><span class="sub">${money0(nextGoal.saved)} of ${money0(nextGoal.target)} · ${pct(nextGoal.saved / nextGoal.target)}</span></div>
</div>

<div class="grid grid-2" style="margin-top:16px">
  <section class="card">
    <h2>Where the money went</h2>
    <div class="chart-wrap">
      ${donut(slices)}
      <ul class="legend">
        ${slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)}<span class="amt">${money0(s.value)}</span></li>`).join('')}
      </ul>
    </div>
  </section>
  <section class="card">
    <h2>Biggest categories</h2>
    ${hbars(topCats.map((c) => ({ label: c.label, value: c.value, max: c.planned, color: c.color })))}
    <p class="hint">Bars run to the planned amount for each category. Housing dominates, as it should — the 50/30/20 rule aims for needs under half of take-home pay.</p>
    <p><a href="#/budget">Open the full budget &rarr;</a></p>
  </section>
  <section class="card">
    <h2>Spending trend — last 6 months</h2>
    ${trend(months)}
    <p class="hint">November is still running: ${money0(spent)} so far against October’s ${money0(4585)}. Groceries and transport are the two lines that move most month to month.</p>
  </section>
  <section class="card">
    <h2>Latest spending</h2>
    <table>
      <thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead>
      <tbody>
        ${recent.map((t) => `<tr><td class="nowrap">${esc(t.date.slice(5))}</td><td>${esc(t.description)}</td><td class="num">${money(t.amount)}</td></tr>`).join('')}
      </tbody>
    </table>
    <p><a href="#/transactions">All ${state.transactions.length} transactions &rarr;</a></p>
  </section>
</div>

<section class="card card-wide" style="margin-top:16px">
  <h2>Three things to do this week</h2>
  <ol class="steps">
    <li><strong>Move ${money0(400)} to the emergency fund</strong> — the monthly transfer is due on the 28th, and the fund is at ${pct(6250 / 10000)} of its $10,000 target. <a href="#/goals">See goals</a>.</li>
    <li><strong>Check the grocery run.</strong> Groceries are already ${money0(spentByCat.groceries - 720)} over the ${money0(720)} plan with a week left — make the last shop a cupboard-clearing one and skip the top-up trips. <a href="#/transactions">Filter by groceries</a>.</li>
    <li><strong>Pay the credit card.</strong> $2,340 at 24.99% APR costs about $49 a month in interest alone. <a href="#/debt">See the payoff plan</a>.</li>
  </ol>
</section>`;
}
