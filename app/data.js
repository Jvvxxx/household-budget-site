// HomeLedger data: the sample household and the store that keeps the user's
// edits. Everything lives in this file: no network, no server. The store
// persists to localStorage when the browser allows it and falls back to
// memory when it does not (private mode, or the hosted preview).

export const CATEGORIES = [
  { key: 'housing', label: 'Housing', color: '#0e7a5f' },
  { key: 'groceries', label: 'Groceries', color: '#2e8b6a' },
  { key: 'transport', label: 'Transport', color: '#3d8fa3' },
  { key: 'utilities', label: 'Utilities', color: '#7a6fb0' },
  { key: 'dining', label: 'Eating out', color: '#c98a2e' },
  { key: 'health', label: 'Health', color: '#b0557a' },
  { key: 'kids', label: 'Kids & school', color: '#5b7bc0' },
  { key: 'fun', label: 'Fun & streaming', color: '#8a6d3b' },
  { key: 'personal', label: 'Personal', color: '#6b8e23' },
  { key: 'other', label: 'Other', color: '#8a94a0' },
];

export function categoryLabel(key) {
  return (CATEGORIES.find((c) => c.key === key) || { label: key }).label;
}

export function categoryColor(key) {
  return (CATEGORIES.find((c) => c.key === key) || { color: '#8a94a0' }).color;
}

// The sample household: the Rivera family of four, November 2026. Figures are
// realistic for a two-income household and are the starting point — every
// number on the site is editable.
export function sampleState() {
  return {
    household: 'The Rivera family',
    month: 'November 2026',
    income: [
      { id: 'inc-1', source: 'Maya — salary (after tax)', amount: 3850 },
      { id: 'inc-2', source: 'Jordan — salary (after tax)', amount: 2740 },
      { id: 'inc-3', source: 'Weekend tutoring', amount: 260 },
    ],
    budget: [
      { id: 'b-housing', category: 'housing', planned: 1950 },
      { id: 'b-groceries', category: 'groceries', planned: 720 },
      { id: 'b-transport', category: 'transport', planned: 480 },
      { id: 'b-utilities', category: 'utilities', planned: 310 },
      { id: 'b-dining', category: 'dining', planned: 260 },
      { id: 'b-health', category: 'health', planned: 240 },
      { id: 'b-kids', category: 'kids', planned: 380 },
      { id: 'b-fun', category: 'fun', planned: 180 },
      { id: 'b-personal', category: 'personal', planned: 220 },
      { id: 'b-other', category: 'other', planned: 150 },
    ],
    transactions: [
      { id: 't-01', date: '2026-11-01', description: 'Rent — Maple Court apartment', category: 'housing', amount: 1950 },
      { id: 't-02', date: '2026-11-02', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 148.20 },
      { id: 't-03', date: '2026-11-03', description: 'Bus passes (2)', category: 'transport', amount: 96 },
      { id: 't-04', date: '2026-11-04', description: 'Electricity bill', category: 'utilities', amount: 132.40 },
      { id: 't-05', date: '2026-11-05', description: 'Pizza night — Tony’s', category: 'dining', amount: 38.50 },
      { id: 't-06', date: '2026-11-07', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 162.75 },
      { id: 't-07', date: '2026-11-08', description: 'Fuel — Shell', category: 'transport', amount: 54.10 },
      { id: 't-08', date: '2026-11-09', description: 'Dentist — check-up (Maya)', category: 'health', amount: 85 },
      { id: 't-09', date: '2026-11-10', description: 'School lunches — November', category: 'kids', amount: 120 },
      { id: 't-10', date: '2026-11-11', description: 'Internet + mobile', category: 'utilities', amount: 118 },
      { id: 't-11', date: '2026-11-12', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 141.30 },
      { id: 't-12', date: '2026-11-13', description: 'Cinema — family film', category: 'fun', amount: 46 },
      { id: 't-13', date: '2026-11-14', description: 'Haircut (Jordan)', category: 'personal', amount: 32 },
      { id: 't-14', date: '2026-11-15', description: 'Pharmacy — prescriptions', category: 'health', amount: 27.60 },
      { id: 't-15', date: '2026-11-16', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 155.90 },
      { id: 't-16', date: '2026-11-17', description: 'Takeaway — Thai', category: 'dining', amount: 42.75 },
      { id: 't-17', date: '2026-11-18', description: 'Kids’ football fees', category: 'kids', amount: 65 },
      { id: 't-18', date: '2026-11-19', description: 'Fuel — Shell', category: 'transport', amount: 48.30 },
      { id: 't-19', date: '2026-11-20', description: 'Streaming — Nov (2 services)', category: 'fun', amount: 27.98 },
      { id: 't-20', date: '2026-11-21', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 149.85 },
      { id: 't-21', date: '2026-11-22', description: 'Water bill', category: 'utilities', amount: 58.20 },
      { id: 't-22', date: '2026-11-23', description: 'Birthday gift — Grandma', category: 'other', amount: 40 },
      { id: 't-23', date: '2026-11-24', description: 'School trip deposit', category: 'kids', amount: 90 },
      { id: 't-24', date: '2026-11-25', description: 'Lunch out — work', category: 'dining', amount: 18.40 },
      { id: 't-25', date: '2026-11-26', description: 'Weekly shop — GreenMart', category: 'groceries', amount: 151.40 },
      { id: 't-26', date: '2026-11-27', description: 'New shoes (Leo)', category: 'personal', amount: 58 },
    ],
    goals: [
      { id: 'g-1', name: 'Emergency fund — 3 months of essentials', target: 10000, saved: 6250, monthly: 400 },
      { id: 'g-2', name: 'Summer holiday — Cornwall', target: 2400, saved: 980, monthly: 200 },
      { id: 'g-3', name: 'New car deposit', target: 5000, saved: 1350, monthly: 250 },
      { id: 'g-4', name: 'Christmas fund', target: 900, saved: 720, monthly: 150 },
    ],
    debts: [
      { id: 'd-1', name: 'Credit card — Everyday Visa', balance: 2340, apr: 24.99, minimum: 70 },
      { id: 'd-2', name: 'Car loan — 2021 hatchback', balance: 8400, apr: 6.9, minimum: 210 },
      { id: 'd-3', name: 'Student loan — Jordan', balance: 5100, apr: 4.5, minimum: 95 },
    ],
  };
}

const KEY = 'homeledger-state-v1';

let memoryState = null;

function readStored() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.income)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function loadState() {
  if (memoryState) return memoryState;
  memoryState = readStored() || sampleState();
  return memoryState;
}

export function saveState(state) {
  memoryState = state;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: keep the in-memory copy.
  }
}

export function resetState() {
  memoryState = sampleState();
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  return memoryState;
}

export function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

// ---- derived figures, used by every page so the numbers always agree ----

export function totalIncome(state) {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function spentByCategory(state) {
  const spent = {};
  for (const c of CATEGORIES) spent[c.key] = 0;
  for (const t of state.transactions) {
    if (spent[t.category] === undefined) spent[t.category] = 0;
    spent[t.category] += t.amount;
  }
  return spent;
}

export function totalSpent(state) {
  return state.transactions.reduce((sum, t) => sum + t.amount, 0);
}

export function totalPlanned(state) {
  return state.budget.reduce((sum, row) => sum + row.planned, 0);
}

export function totalSaved(state) {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function totalDebt(state) {
  return state.debts.reduce((sum, d) => sum + d.balance, 0);
}

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}
