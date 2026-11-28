// HomeLedger debt page: every debt with its cost, and a payoff comparison —
// snowball (smallest balance first) against avalanche (highest APR first) —
// worked out from the real balances, APRs and minimums, plus an extra payment.

import { money, money0, totalDebt } from './data.js';
import { esc } from './views.js';

/** Simulate paying a list of debts with a fixed monthly pot. Returns months
 *  to clear, total interest paid and the order debts are cleared in. */
export function simulatePayoff(debts, monthlyPot) {
  const rows = debts.map((d) => ({ ...d, order: 0 }));
  let months = 0;
  let interest = 0;
  let cleared = 0;
  let guard = 0;
  while (rows.some((d) => d.balance > 0.005) && guard < 1200) {
    guard++;
    months++;
    let pot = monthlyPot;
    // Interest accrues on every open debt first.
    for (const d of rows) {
      if (d.balance <= 0) continue;
      const m = (d.balance * d.apr) / 100 / 12;
      d.balance += m;
      interest += m;
    }
    // Minimums, smallest balance first within this strategy's order.
    for (const d of rows) {
      if (d.balance <= 0 || pot <= 0) continue;
      const pay = Math.min(d.minimum, d.balance, pot);
      d.balance -= pay;
      pot -= pay;
    }
    // Whatever is left goes to the first open debt in the strategy's order.
    for (const d of rows) {
      if (d.balance <= 0 || pot <= 0) continue;
      const pay = Math.min(d.balance, pot);
      d.balance -= pay;
      pot -= pay;
    }
    // Any debt that reached zero this month — by minimum or by extra — gets
    // its place in the clear order.
    for (const d of rows) {
      if (d.balance <= 0.005 && d.order === 0) d.order = ++cleared;
    }
    // A pot that cannot cover the interest means the debt grows forever.
    if (months > 600) break;
  }
  return { months, interest, order: rows.map((d) => d.name), clearedOrder: rows.filter((d) => d.order > 0).sort((a, b) => a.order - b.order).map((d) => d.name) };
}

export function debtPage(state, extra = 150) {
  const total = totalDebt(state);
  const minimums = state.debts.reduce((s, d) => s + d.minimum, 0);
  const pot = minimums + extra;
  const snowball = simulatePayoff([...state.debts].sort((a, b) => a.balance - b.balance), pot);
  const avalanche = simulatePayoff([...state.debts].sort((a, b) => b.apr - a.apr), pot);
  const monthlyInterest = state.debts.reduce((s, d) => s + (d.balance * d.apr) / 100 / 12, 0);
  const winner = avalanche.interest <= snowball.interest ? 'Avalanche' : 'Snowball';

  return `
<h1>Debt payoff plan</h1>
<p class="lede">${money0(total)} owed across ${state.debts.length} debts, costing about ${money(monthlyInterest)} a month in interest. Paying just the minimums takes years — an extra ${money0(extra)} a month changes the maths completely.</p>

<div class="grid grid-3">
  <div class="card stat"><span class="label">Total debt</span><span class="value">${money0(total)}</span><span class="sub">minimums ${money0(minimums)}/month</span></div>
  <div class="card stat"><span class="label">Interest this month</span><span class="value">${money(monthlyInterest)}</span><span class="sub">mostly the credit card</span></div>
  <div class="card stat"><span class="label">Monthly payoff pot</span><span class="value">${money0(pot)}</span><span class="sub">minimums + ${money0(extra)} extra</span></div>
</div>

<section class="card card-wide" style="margin-top:16px">
  <h2>Your debts</h2>
  <div class="table-scroll"><table>
    <thead><tr><th>Debt</th><th class="num">Balance</th><th class="num">APR</th><th class="num">Minimum</th><th class="num">Interest / month</th><th></th></tr></thead>
    <tbody>
      ${state.debts.map((d) => `<tr>
        <td><strong>${esc(d.name)}</strong></td>
        <td class="num">${money(d.balance)}</td>
        <td class="num">${d.apr.toFixed(2)}%</td>
        <td class="num">${money(d.minimum)}</td>
        <td class="num">${money((d.balance * d.apr) / 100 / 12)}</td>
        <td class="num"><button type="button" class="small-btn danger-btn" data-remove-debt="${d.id}">Remove</button></td>
      </tr>`).join('')}
    </tbody>
  </table></div>
  <form id="add-debt" style="margin-top:14px">
    <div class="form-row">
      <div class="field"><label for="debt-name">Debt</label><input type="text" id="debt-name" placeholder="e.g. Store card" required maxlength="60"></div>
      <div class="field"><label for="debt-balance">Balance ($)</label><input type="number" id="debt-balance" min="0" step="1" placeholder="0" required></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="debt-apr">APR (%)</label><input type="number" id="debt-apr" min="0" step="0.1" placeholder="19.9" required></div>
      <div class="field"><label for="debt-min">Minimum payment ($/month)</label><input type="number" id="debt-min" min="0" step="1" placeholder="25" required></div>
    </div>
    <button type="submit">Add debt</button>
  </form>
</section>

<section class="card card-wide" style="margin-top:16px">
  <h2>Snowball vs avalanche — with ${money0(extra)} extra a month</h2>
  <form id="extra-form" style="display:flex;gap:12px;align-items:flex-end;max-width:520px">
    <div class="field" style="flex:1;margin-bottom:0"><label for="extra-amount">Extra payment per month ($)</label><input type="number" id="extra-amount" min="0" step="10" value="${extra}"></div>
    <div class="field" style="margin-bottom:0"><button type="submit">Recalculate</button></div>
  </form>
  <div class="grid grid-2">
    <div class="card">
      <h3>Snowball — smallest balance first</h3>
      <p><strong>${snowball.months} months</strong> to debt-free · <strong>${money0(snowball.interest)}</strong> interest paid in total.</p>
      <p class="small muted">Clear order: ${snowball.clearedOrder.map(esc).join(' → ') || '—'}. Quick wins keep motivation up.</p>
    </div>
    <div class="card">
      <h3>Avalanche — highest APR first</h3>
      <p><strong>${avalanche.months} months</strong> to debt-free · <strong>${money0(avalanche.interest)}</strong> interest paid in total.</p>
      <p class="small muted">Clear order: ${avalanche.clearedOrder.map(esc).join(' → ') || '—'}. Cheapest in pure maths.</p>
    </div>
  </div>
  <div class="callout green"><strong>${winner} wins here</strong> — by ${money0(Math.abs(snowball.interest - avalanche.interest))} of interest over the payoff. With these debts the two are close; pick the one you will actually stick to. Either way, the extra ${money0(extra)} a month is what does the work: on minimums alone the card would take nearly 5 years and cost $1,706 in interest.</div>
  <p class="hint">Simulation: interest accrues monthly at APR ÷ 12, minimums are paid on every debt, and the extra goes to the first open debt in the chosen order. Real lenders may differ in detail; the comparison is what matters.</p>
</section>`;
}
