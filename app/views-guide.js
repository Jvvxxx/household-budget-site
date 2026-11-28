// HomeLedger guide: the budgeting methods and habits, written for a household
// starting from scratch. Plain advice, no jargon, with the Rivera household's
// real numbers as the worked example.

import { money0 } from './data.js';

export function guidePage() {
  return `
<h1>How to budget — a household guide</h1>
<p class="lede">A budget is not a diet for your money. It is a plan you write before the month starts, so every dollar has a job and nothing leaks away unnoticed.</p>

<section class="card">
  <h2>Start here: the five-step setup</h2>
  <ol class="steps">
    <li><strong>Add up take-home pay.</strong> What actually lands in the account, after tax — not the salary on the contract. The Rivera family takes home ${money0(6850)} a month between two salaries and a bit of tutoring.</li>
    <li><strong>List the fixed costs first.</strong> Rent, bills, insurance, minimum debt payments — the money that leaves whether you think about it or not.</li>
    <li><strong>Give the flexible costs a number.</strong> Groceries, transport, fun. Look at last month's bank statement and be honest; a plan built on wishes fails in week two.</li>
    <li><strong>Pay yourself first.</strong> Move savings and extra debt payments on payday, before spending starts. What is left is what you can spend — not the other way round.</li>
    <li><strong>Check in weekly, not monthly.</strong> Ten minutes on a Sunday with the <a href="#/transactions">transactions list</a> beats an hour of regret on the 30th.</li>
  </ol>
</section>

<section class="card" style="margin-top:16px">
  <h2>Three methods that work — pick one</h2>
  <h3>50/30/20 — the simple split</h3>
  <p>Needs 50%, wants 30%, saving 20% of take-home pay. Best for: households that want a quick sense-check without tracking every coffee. Try it with your pay in the <a href="#/tools">50/30/20 calculator</a>.</p>
  <h3>Zero-based — every dollar has a job</h3>
  <p>Income minus every planned outgoing equals zero: nothing is left unassigned, so “leftover” money never quietly becomes takeaway. Best for: households that overspend by accident. This site's <a href="#/budget">budget page</a> is built this way.</p>
  <h3>Envelope — cash in jars, physical or digital</h3>
  <p>Split the month's money into envelopes — one per category — and when an envelope is empty, spending in that category stops. Best for: categories that always run over, usually groceries and eating out. In this site, each category's progress bar is its envelope.</p>
</section>

<section class="card" style="margin-top:16px">
  <h2>Where households usually leak money</h2>
  <ul class="tips">
    <li><strong>Subscriptions you forgot.</strong> Audit them twice a year. The Riveras pay $27.98 a month for two streaming services — worth it, because they use both weekly.</li>
    <li><strong>Food waste.</strong> A weekly shop with a list beats three top-up shops. The Riveras spend about $150 a week at GreenMart.</li>
    <li><strong>The minimum-payment trap.</strong> A $2,340 card balance at 24.99% APR takes over 9 years on minimums alone. See the <a href="#/debt">debt payoff plan</a>.</li>
    <li><strong>No buffer.</strong> Without a small cushion, every surprise goes on a card. A $1,000 starter emergency fund comes before extra debt payments.</li>
    <li><strong>Lifestyle creep.</strong> When pay rises, raise the savings transfer the same week — before the new amount feels normal.</li>
  </ul>
</section>

<section class="card" style="margin-top:16px">
  <h2>Common questions</h2>
  <dl class="kv">
    <dt>How much should we save?</dt><dd>20% of take-home pay is the classic target; 10% is a strong start, and 5% beats 0%. The Riveras save about $1,000 a month across goals and extra debt payments.</dd>
    <dt>Should we pay debt or save first?</dt><dd>Build a $1,000 starter emergency fund first, then attack the highest-APR debt, then build the full 3–6 month fund. The fund stops new debt from forming.</dd>
    <dt>What if the month goes wrong?</dt><dd>Move money between categories — that is the budget working, not failing. Only the total matters: spending must stay inside income.</dd>
    <dt>Do we need to track every penny?</dt><dd>For the first month, yes — it shows where the money actually goes. After that, track the categories that move, and let the fixed ones run.</dd>
    <dt>Is our data private?</dt><dd>Yes. HomeLedger saves everything in this browser only, in local storage. There is no account, no server and nothing is sent anywhere. Use <button type="button" class="linklike" id="reset-demo-2">Reset sample data</button> any time to start over.</dd>
  </dl>
</section>`;
}
