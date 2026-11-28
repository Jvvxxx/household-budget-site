// HomeLedger transactions page: the full spending log for the month, with a
// category filter, a search box, add and delete. Every row is real sample
// data the household can edit.

import { CATEGORIES, categoryLabel, money, money0, totalSpent } from './data.js';
import { esc } from './views.js';

export function transactionsPage(state, filter = 'all', query = '') {
  const spent = totalSpent(state);
  const q = query.trim().toLowerCase();
  const shown = state.transactions
    .filter((t) => (filter === 'all' || t.category === filter) && (!q || t.description.toLowerCase().includes(q)))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const shownTotal = shown.reduce((s, t) => s + t.amount, 0);

  return `
<h1>Transactions — ${esc(state.month)}</h1>
<p class="lede">${state.transactions.length} purchases logged, ${money0(spent)} in total. Add what you spend as you go, and the budget page and dashboard update with it.</p>

<section class="card">
  <h2>Add a transaction</h2>
  <form id="add-tx">
    <div class="form-row">
      <div class="field"><label for="tx-date">Date</label><input type="date" id="tx-date" value="2026-11-28" required></div>
      <div class="field"><label for="tx-amount">Amount ($)</label><input type="number" id="tx-amount" min="0.01" step="0.01" placeholder="0.00" required></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="tx-desc">What was it?</label><input type="text" id="tx-desc" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80"></div>
      <div class="field"><label for="tx-cat">Category</label><select id="tx-cat">${CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join('')}</select></div>
    </div>
    <button type="submit">Add transaction</button>
  </form>
</section>

<section class="card" style="margin-top:16px">
  <h2>All spending</h2>
  <form id="filter-form" class="form-row" style="margin-bottom:12px">
    <div class="field"><label for="filter-cat">Category</label>
      <select id="filter-cat">
        <option value="all"${filter === 'all' ? ' selected' : ''}>All categories</option>
        ${CATEGORIES.map((c) => `<option value="${c.key}"${filter === c.key ? ' selected' : ''}>${c.label}</option>`).join('')}
      </select>
    </div>
    <div class="field"><label for="filter-q">Search</label><input type="text" id="filter-q" value="${esc(query)}" placeholder="e.g. GreenMart"></div>
  </form>
  <p class="small muted">Showing ${shown.length} of ${state.transactions.length} transactions — ${money(shownTotal)}.</p>
  <div class="table-scroll"><table>
    <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>
      ${shown.length ? shown.map((t) => `<tr>
        <td class="nowrap">${esc(t.date)}</td>
        <td>${esc(t.description)}</td>
        <td><span class="chip">${categoryLabel(t.category)}</span></td>
        <td class="num">${money(t.amount)}</td>
        <td class="num"><button type="button" class="small-btn danger-btn" data-remove-tx="${t.id}">Delete</button></td>
      </tr>`).join('') : `<tr><td colspan="5" class="empty">Nothing matches that filter. Try another category or clear the search.</td></tr>`}
    </tbody>
  </table></div>
</section>`;
}
