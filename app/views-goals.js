// HomeLedger goals page: savings goals with progress, monthly contributions
// and a finish date worked out from the numbers. Add a goal or top one up.

import { money, money0 } from './data.js';
import { esc, pct, progressBar } from './views.js';

export function goalsPage(state) {
  const cards = state.goals
    .map((g) => {
      const frac = g.target ? g.saved / g.target : 0;
      const left = Math.max(0, g.target - g.saved);
      const months = g.monthly > 0 ? Math.ceil(left / g.monthly) : null;
      const done = g.saved >= g.target;
      return `<article class="card">
      <h2>${esc(g.name)}</h2>
      <p class="stat"><span class="value">${money0(g.saved)}</span><span class="sub">saved of ${money0(g.target)} target</span></p>
      ${progressBar(frac, done ? '' : frac > 0.75 ? 'amber' : '')}
      <p><strong>${pct(frac)}</strong> funded · ${money0(left)} to go${months !== null ? ` · about <strong>${months} month${months === 1 ? '' : 's'}</strong> at ${money0(g.monthly)}/month` : ''}</p>
      ${done ? `<p class="callout green" style="margin:8px 0"><strong>Goal reached!</strong> Time to enjoy it — or roll the money into the next goal.</p>` : ''}
      <form class="add-to-goal" data-goal="${g.id}">
        <div class="form-row">
          <div class="field"><label for="top-${g.id}">Add to this goal ($)</label><input type="number" id="top-${g.id}" min="1" step="1" placeholder="100" required></div>
          <div class="field"><label for="mon-${g.id}">Monthly amount ($)</label><input type="number" id="mon-${g.id}" min="0" step="5" value="${g.monthly}"></div>
        </div>
        <button type="submit">Save to goal</button>
      </form>
    </article>`;
    })
    .join('');

  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalMonthly = state.goals.reduce((s, g) => s + g.monthly, 0);

  return `
<h1>Savings goals</h1>
<p class="lede">${money0(totalSaved)} saved towards ${money0(totalTarget)} of goals, at ${money0(totalMonthly)} a month. A goal with a number and a date beats a vague wish — each one here shows exactly when it lands.</p>

<div class="grid grid-2">
${cards}
</div>

<section class="card" style="margin-top:16px">
  <h2>Start a new goal</h2>
  <form id="add-goal">
    <div class="form-row">
      <div class="field"><label for="goal-name">What are you saving for?</label><input type="text" id="goal-name" placeholder="e.g. New washing machine" required maxlength="70"></div>
      <div class="field"><label for="goal-target">Target amount ($)</label><input type="number" id="goal-target" min="1" step="1" placeholder="1000" required></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="goal-saved">Already saved ($)</label><input type="number" id="goal-saved" min="0" step="1" value="0"></div>
      <div class="field"><label for="goal-monthly">Monthly amount ($)</label><input type="number" id="goal-monthly" min="0" step="5" value="100"></div>
    </div>
    <button type="submit">Add goal</button>
  </form>
  <p class="hint">Tip: pay yourself first. Move the monthly amount to each goal on payday, before the spending starts — the Rivera family does it on the 28th.</p>
</section>`;
}
