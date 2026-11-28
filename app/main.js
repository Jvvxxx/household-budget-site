// HomeLedger router and wiring: hash routes for each page, and every form and
// button on the site. State lives in data.js; this file only renders it and
// saves edits back. window.__shotReady is false while a page renders and true
// once it is on screen, so a screenshot script knows when to capture.
//
//   #/                dashboard
//   #/budget          monthly budget planner
//   #/transactions    spending log
//   #/goals           savings goals
//   #/debt            debt payoff plan
//   #/tools           calculators
//   #/guide           budgeting guide

import { loadState, money, money0, resetState, saveState, uid } from './data.js';
import { dashboard } from './views.js';
import { budgetPage } from './views-budget.js';
import { transactionsPage } from './views-transactions.js';
import { goalsPage } from './views-goals.js';
import { debtPage } from './views-debt.js';
import { toolsPage } from './views-tools.js';
import { guidePage } from './views-guide.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('[data-nav]')];

// Page-local state that does not belong in the saved household data.
let txFilter = 'all';
let txQuery = '';
let debtExtra = 150;

const ROUTES = {
  '': dashboard,
  budget: budgetPage,
  transactions: () => transactionsPage(loadState(), txFilter, txQuery),
  goals: goalsPage,
  debt: () => debtPage(loadState(), debtExtra),
  tools: toolsPage,
  guide: guidePage,
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const [path] = hash.split('?');
  return ROUTES[path] ? path : '';
}

function render(scroll = true) {
  window.__shotReady = false;
  const route = currentRoute();
  const state = loadState();
  const page = ROUTES[route];
  app.innerHTML = page(state);
  document.title = `${route === '' ? 'Dashboard' : route[0].toUpperCase() + route.slice(1)} | HomeLedger — Household Budget Planner`;
  for (const link of navLinks) {
    const key = link.dataset.nav === 'dashboard' ? '' : link.dataset.nav;
    if (key === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (scroll) window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerenderKeepFocus(selector) {
  render(false);
  if (selector) {
    const el = document.querySelector(selector);
    if (el) {
      el.focus();
      if (el.setSelectionRange && el.value) el.setSelectionRange(el.value.length, el.value.length);
    }
  }
}

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

// ---- forms and buttons, wired once on #app by delegation ----

app.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  const state = loadState();

  if (form.id === 'add-income') {
    const source = form.querySelector('#inc-source').value.trim();
    const amount = num(form.querySelector('#inc-amount').value);
    if (!source || amount <= 0) return;
    state.income.push({ id: uid('inc'), source, amount });
    saveState(state);
    render(false);
  }

  if (form.id === 'add-tx') {
    const description = form.querySelector('#tx-desc').value.trim();
    const amount = num(form.querySelector('#tx-amount').value);
    const date = form.querySelector('#tx-date').value || '2026-11-28';
    const category = form.querySelector('#tx-cat').value;
    if (!description || amount <= 0) return;
    state.transactions.push({ id: uid('t'), date, description, category, amount });
    saveState(state);
    render(false);
  }

  if (form.id === 'add-goal') {
    const name = form.querySelector('#goal-name').value.trim();
    const target = num(form.querySelector('#goal-target').value);
    if (!name || target <= 0) return;
    state.goals.push({
      id: uid('g'),
      name,
      target,
      saved: num(form.querySelector('#goal-saved').value),
      monthly: num(form.querySelector('#goal-monthly').value),
    });
    saveState(state);
    render(false);
  }

  if (form.classList.contains('add-to-goal')) {
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    if (!goal) return;
    const add = num(form.querySelector(`#top-${goal.id}`).value);
    const monthly = form.querySelector(`#mon-${goal.id}`).value;
    if (add > 0) goal.saved = Math.round((goal.saved + add) * 100) / 100;
    if (monthly !== '') goal.monthly = num(monthly);
    saveState(state);
    render(false);
  }

  if (form.id === 'add-debt') {
    const name = form.querySelector('#debt-name').value.trim();
    const balance = num(form.querySelector('#debt-balance').value);
    if (!name || balance <= 0) return;
    state.debts.push({
      id: uid('d'),
      name,
      balance,
      apr: num(form.querySelector('#debt-apr').value),
      minimum: num(form.querySelector('#debt-min').value),
    });
    saveState(state);
    render(false);
  }

  if (form.id === 'extra-form') {
    debtExtra = num(form.querySelector('#extra-amount').value, 150);
    render(false);
  }
});

app.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-remove-income], button[data-remove-tx], button[data-remove-debt]');
  if (!btn) return;
  const state = loadState();
  if (btn.dataset.removeIncome) state.income = state.income.filter((r) => r.id !== btn.dataset.removeIncome);
  if (btn.dataset.removeTx) state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.removeTx);
  if (btn.dataset.removeDebt) state.debts = state.debts.filter((d) => d.id !== btn.dataset.removeDebt);
  saveState(state);
  render(false);
});

// Planned amounts on the budget page save as soon as the field changes.
app.addEventListener('change', (event) => {
  const input = event.target;
  if (input.matches('input[data-plan]')) {
    const state = loadState();
    const row = state.budget.find((b) => b.category === input.dataset.plan);
    if (row) {
      row.planned = num(input.value);
      saveState(state);
      render(false);
    }
    return;
  }
  if (input.id === 'filter-cat') {
    txFilter = input.value;
    render(false);
  }
  if (input.id === 'fund-months') {
    render(false);
  }
});

// Search box on the transactions page filters as you type.
app.addEventListener('input', (event) => {
  const input = event.target;
  if (input.id === 'filter-q') {
    txQuery = input.value;
    rerenderKeepFocus('#filter-q');
    return;
  }
  // Calculators recompute live: update just the answers in their section.
  if (input.closest('#calc-split')) {
    const income = num(input.value, 0);
    const values = input.closest('section').querySelectorAll('.stat .value');
    if (values.length === 3) {
      values[0].textContent = money0(income * 0.5);
      values[1].textContent = money0(income * 0.3);
      values[2].textContent = money0(income * 0.2);
    }
    return;
  }
  if (input.closest('#calc-fund')) {
    const section = input.closest('section');
    const essentials = num(section.querySelector('#fund-essentials').value, 0);
    const months = num(section.querySelector('#fund-months').value, 3);
    const perMonth = num(section.querySelector('#fund-save').value, 0);
    const target = essentials * months;
    const values = section.querySelectorAll('.stat .value');
    if (values.length === 3) {
      values[0].textContent = money0(target);
      values[1].textContent = `${perMonth > 0 ? Math.ceil(target / perMonth) : 0} months`;
      values[1].nextElementSibling.textContent = `at ${money0(perMonth)}/month`;
    }
    return;
  }
  if (input.closest('#calc-loan')) {
    const section = input.closest('section');
    const amount = num(section.querySelector('#loan-amount').value, 0);
    const apr = num(section.querySelector('#loan-apr').value, 0);
    const years = num(section.querySelector('#loan-years').value, 1) || 1;
    const r = apr / 100 / 12;
    const n = years * 12;
    const monthlyPay = r > 0 ? (amount * r) / (1 - Math.pow(1 + r, -n)) : amount / n;
    const total = monthlyPay * n;
    const interest = total - amount;
    const values = section.querySelectorAll('.stat .value');
    if (values.length === 3) {
      values[0].textContent = money(monthlyPay);
      values[1].textContent = money0(interest);
      values[1].nextElementSibling.textContent = interest > 0 ? `${Math.round((interest / amount) * 100)}% on top of what you borrow` : 'no interest';
      values[2].textContent = money0(total);
    }
  }
});

// Reset buttons live in the footer and the guide.
document.addEventListener('click', (event) => {
  if (event.target.id === 'reset-demo' || event.target.id === 'reset-demo-2') {
    resetState();
    txFilter = 'all';
    txQuery = '';
    debtExtra = 150;
    render(false);
  }
});

window.addEventListener('hashchange', () => render(true));
render(true);
