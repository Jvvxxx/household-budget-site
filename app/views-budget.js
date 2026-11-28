// HomeLedger budget page: the monthly plan — income, planned amounts per
// category against what has actually been spent, and the 50/30/20 split.
// Planned amounts are editable in place and saved immediately.

import { CATEGORIES, categoryLabel, money, money0, spentByCategory, totalIncome, totalPlanned, totalSpent } from './data.js';
import { esc, pct, progressBar } from './views.js';

const NEEDS = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
const WANTS = ['dining', 'fun', 'personal'];

export function budgetPage(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const planned = totalPlanned(state);
  const byCat = spentByCategory(state);
  const needs = state.budget.filter((b) => NEEDS.includes(b.category)).reduce((s, b) => s + b.planned, 0);
  const wants = state.budget.filter((b) => WANTS.includes(b.category)).reduce((s, b) => s + b.planned, 0);
  const saving = Math.max(0, income - needs - wants);
  const rows = state.budget
    .map((b) => {
      const actual = byCat[b.category] || 0;
      const over = actual > b.planned;
      return `<tr>
        <td><strong>${categoryLabel(b.category)}</strong></td>
        <td class="num"><input type="number" id="plan-${b.category}" data-plan="${b.category}" value="${b.planned}" min="0" step="5" style="width:110px;text-align:right" aria-label="Planned amount for ${categoryLabel(b.category)}"></td>
        <td class="num">${money(actual)}</td>
        <td class="num ${over ? 'neg' : 'pos'}">${over ? '+' : ''}${money(actual - b.planned)}</td>
        <td style="min-width:150px">${progressBar(b.planned ? actual / b.planned : 0, over ? 'over' : '')}<span class="small muted">${pct(b.planned ? actual / b.planned : 0)} used</span></td>
      </tr>`;
    })
    .join('');

  return `
<h1>Monthly budget — ${esc(state.month)}</h1>
<p class="lede">Plan the month before it starts, then watch the actual spending catch up with the plan. Change any planned amount and it saves straight away.</p>

<div class="grid grid-3">
  <div class="card stat"><span class="label">Take-home pay</span><span class="value">${money0(income)}</span><span class="sub">${state.income.length} sources</span></div>
  <div class="card stat"><span class="label">Planned spending</span><span class="value">${money0(planned)}</span><span class="sub">${pct(planned / income)} of take-home pay</span></div>
  <div class="card stat"><span class="label">Actually spent</span><span class="value">${money0(spent)}</span><span class="sub">${money0(income - spent)} left of income</span></div>
</div>

<section class="card card-wide" style="margin-top:16px">
  <h2>Income</h2>
  <table>
    <thead><tr><th>Source</th><th class="num">Per month</th><th></th></tr></thead>
    <tbody>
      ${state.income.map((row) => `<tr><td>${esc(row.source)}</td><td class="num">${money(row.amount)}</td><td class="num"><button type="button" class="small-btn danger-btn" data-remove-income="${row.id}">Remove</button></td></tr>`).join('')}
      <tr><td><strong>Total take-home pay</strong></td><td class="num"><strong>${money(income)}</strong></td><td></td></tr>
    </tbody>
  </table>
  <form id="add-income" style="margin-top:14px">
    <div class="form-row">
      <div class="field"><label for="inc-source">New income source</label><input type="text" id="inc-source" placeholder="e.g. Evening shifts" required maxlength="60"></div>
      <div class="field"><label for="inc-amount">Amount per month ($)</label><input type="number" id="inc-amount" min="0" step="1" placeholder="0" required></div>
    </div>
    <button type="submit">Add income</button>
  </form>
</section>

<section class="card card-wide" style="margin-top:16px">
  <h2>Planned vs actual by category</h2>
  <div class="table-scroll"><table>
    <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Difference</th><th>Progress</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>
  <p class="hint">Edit a planned amount in the table — it saves as soon as you leave the field. “Difference” is spent minus planned: red means over.</p>
</section>

<section class="card card-wide" style="margin-top:16px">
  <h2>The 50/30/20 split</h2>
  <p>Needs ${money0(needs)} (${pct(needs / income)}) · Wants ${money0(wants)} (${pct(wants / income)}) · Saving &amp; extra debt payments ${money0(saving)} (${pct(saving / income)}).</p>
  <div class="bar-row"><span>Needs — housing, groceries, transport, utilities, health, kids</span><span>${pct(needs / income)}</span>${progressBar(needs / income)}</div>
  <div class="bar-row" style="margin-top:10px"><span>Wants — eating out, fun, personal</span><span>${pct(wants / income)}</span>${progressBar(wants / income, 'amber')}</div>
  <div class="bar-row" style="margin-top:10px"><span>Saving &amp; debt — whatever is left</span><span>${pct(saving / income)}</span>${progressBar(saving / income)}</div>
  <p class="hint">The classic 50/30/20 rule aims for needs at 50%, wants at 30% and saving at 20%. This household sits at ${pct(needs / income)} / ${pct(wants / income)} / ${pct(saving / income)} — needs are a little heavy because of the rent, so the saving share does the work. <a href="#/tools">Try the 50/30/20 calculator with your own pay</a>.</p>
</section>`;
}
