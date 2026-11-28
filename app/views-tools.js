// HomeLedger calculators: three tools that run entirely in the browser —
// the 50/30/20 split, an emergency-fund planner and a loan-cost checker.
// Each recomputes live as its inputs change.

import { money, money0 } from './data.js';
import { esc } from './views.js';

function split503020(income) {
  return { needs: income * 0.5, wants: income * 0.3, saving: income * 0.2 };
}

export function toolsPage(state, q = {}) {
  const income = Number(q.income) || 6850;
  const split = split503020(income);
  const essentials = Number(q.essentials) || 3800;
  const months = Number(q.months) || 3;
  const target = essentials * months;
  const perMonth = Number(q.save) || 400;
  const fundMonths = perMonth > 0 ? Math.ceil(target / perMonth) : 0;
  const loanAmount = Number(q.loan) || 10000;
  const loanApr = Number(q.apr) || 9.9;
  const loanYears = Number(q.years) || 4;
  const r = loanApr / 100 / 12;
  const n = loanYears * 12;
  const monthlyPay = r > 0 ? (loanAmount * r) / (1 - Math.pow(1 + r, -n)) : loanAmount / n;
  const loanTotal = monthlyPay * n;
  const loanInterest = loanTotal - loanAmount;

  return `
<h1>Budget calculators</h1>
<p class="lede">Three quick tools for the questions every household asks. Type your own numbers — every answer updates as you type, and nothing leaves your browser.</p>

<section class="card">
  <h2>1 · The 50/30/20 split</h2>
  <p>Split your take-home pay into needs (50%), wants (30%) and saving (20%).</p>
  <form id="calc-split" class="form-row" style="max-width:520px">
    <div class="field"><label for="split-income">Take-home pay per month ($)</label><input type="number" id="split-income" name="income" min="0" step="50" value="${income}"></div>
    <div class="field" style="align-self:end"><span class="small muted">The Rivera household: ${money0(6850)}/month.</span></div>
  </form>
  <div class="grid grid-3">
    <div class="card stat"><span class="label">Needs · 50%</span><span class="value">${money0(split.needs)}</span><span class="sub">rent, food, transport, bills</span></div>
    <div class="card stat"><span class="label">Wants · 30%</span><span class="value">${money0(split.wants)}</span><span class="sub">eating out, fun, treats</span></div>
    <div class="card stat"><span class="label">Saving · 20%</span><span class="value">${money0(split.saving)}</span><span class="sub">goals + extra debt payments</span></div>
  </div>
  <p class="hint">If needs eat more than 50% — common when rent is high — shrink wants first and protect the saving share, even if it is 10% to start with.</p>
</section>

<section class="card" style="margin-top:16px">
  <h2>2 · Emergency fund planner</h2>
  <p>How big should the safety net be, and how fast can you build it?</p>
  <form id="calc-fund">
    <div class="form-row">
      <div class="field"><label for="fund-essentials">Essential spending per month ($)</label><input type="number" id="fund-essentials" name="essentials" min="0" step="50" value="${essentials}"></div>
      <div class="field"><label for="fund-months">Months to cover</label><select id="fund-months" name="months">
        ${[1, 2, 3, 6].map((m) => `<option value="${m}"${m === months ? ' selected' : ''}>${m} month${m === 1 ? '' : 's'}</option>`).join('')}
      </select></div>
      <div class="field"><label for="fund-save">Saving per month ($)</label><input type="number" id="fund-save" name="save" min="0" step="25" value="${perMonth}"></div>
    </div>
  </form>
  <div class="grid grid-3">
    <div class="card stat"><span class="label">Fund target</span><span class="value">${money0(target)}</span><span class="sub">${months} months × ${money0(essentials)}</span></div>
    <div class="card stat"><span class="label">Time to build it</span><span class="value">${fundMonths} months</span><span class="sub">at ${money0(perMonth)}/month</span></div>
    <div class="card stat"><span class="label">Where to keep it</span><span class="value" style="font-size:1.3rem">Easy-access savings</span><span class="sub">separate from spending money</span></div>
  </div>
  <p class="hint">Start with a $1,000 starter fund if the full target feels far away — it covers most broken boilers and car repairs. The Riveras’ fund stands at $6,250 of a $10,000 target. <a href="#/goals">See it in Goals</a>.</p>
</section>

<section class="card" style="margin-top:16px">
  <h2>3 · What does that loan really cost?</h2>
  <p>Monthly payment and total interest for a fixed-rate loan.</p>
  <form id="calc-loan">
    <div class="form-row">
      <div class="field"><label for="loan-amount">Borrowing ($)</label><input type="number" id="loan-amount" name="loan" min="0" step="100" value="${loanAmount}"></div>
      <div class="field"><label for="loan-apr">APR (%)</label><input type="number" id="loan-apr" name="apr" min="0" step="0.1" value="${loanApr}"></div>
      <div class="field"><label for="loan-years">Over (years)</label><input type="number" id="loan-years" name="years" min="1" max="30" step="1" value="${loanYears}"></div>
    </div>
  </form>
  <div class="grid grid-3">
    <div class="card stat"><span class="label">Monthly payment</span><span class="value">${money(monthlyPay)}</span><span class="sub">for ${loanYears} years</span></div>
    <div class="card stat"><span class="label">Total interest</span><span class="value">${money0(loanInterest)}</span><span class="sub">${loanInterest > 0 ? Math.round((loanInterest / loanAmount) * 100) + '% on top of what you borrow' : 'no interest'}</span></div>
    <div class="card stat"><span class="label">Total repaid</span><span class="value">${money0(loanTotal)}</span><span class="sub">principal + interest</span></div>
  </div>
  <p class="hint">Stretching a loan longer cuts the monthly payment but raises the total interest — on this loan, one extra year adds roughly ${money0(monthlyPay * 12 * 0.5)} of interest. Check the same maths on the <a href="#/debt">debt page</a> before borrowing.</p>
</section>`;
}
