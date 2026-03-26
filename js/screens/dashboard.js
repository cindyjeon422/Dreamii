import {
  state, getCurrentGoal,
  calcSideTotal, calcGrandTotal, calcProgress, calcSideProgress,
  calcGrossSavings, calcTotalExpenses, saveState,
} from '../state.js';
import { formatDollar, formatDate, escapeHtml } from '../utils.js';
import { celebrate } from '../components/celebrate.js';
import { openConfirm } from '../components/confirm.js';
import { removeLog } from '../db.js';

const CIRCUMFERENCE = 2 * Math.PI * 20; // r=20 → ≈125.66

export function render() {
  const goal = getCurrentGoal();
  if (!goal) return;

  const totalA   = calcSideTotal(goal, 'a');
  const totalB   = calcSideTotal(goal, 'b');
  const goalAmtB = goal.totalAmount - goal.goalAmountA;
  const grand    = calcGrandTotal(goal);
  const gross    = calcGrossSavings(goal);
  const expenses = calcTotalExpenses(goal);
  const pct      = calcProgress(goal);
  const pctA     = calcSideProgress(goal, 'a');
  const pctB     = calcSideProgress(goal, 'b');

  // --- Top bar ---
  document.querySelector('#top-dream-name').textContent   = goal.name;
  document.querySelector('#top-dream-target').textContent = `Target: ${formatDollar(goal.totalAmount)}`;

  // --- Side A ---
  document.querySelector('#side-a-name').textContent  = state.nicknameA;
  document.querySelector('#side-a-total').textContent = formatDollar(Math.max(0, totalA));
  document.querySelector('#side-a-goal').textContent  = `/ ${formatDollar(goal.goalAmountA)}`;
  document.querySelector('#side-a-progress-fill').style.width = `${pctA}%`;

  // --- Side B ---
  document.querySelector('#side-b-name').textContent  = state.nicknameB;
  document.querySelector('#side-b-total').textContent = formatDollar(Math.max(0, totalB));
  document.querySelector('#side-b-goal').textContent  = `/ ${formatDollar(goalAmtB)}`;
  document.querySelector('#side-b-progress-fill').style.width = `${pctB}%`;

  // --- Expense sheet labels ---
  document.querySelector('#expense-side-a').textContent = state.nicknameA;
  document.querySelector('#expense-side-b').textContent = state.nicknameB;

  // --- Combined Progress ---
  // Circular SVG
  const circle = document.querySelector('#cprogress-circle');
  if (circle) {
    circle.style.strokeDashoffset = CIRCUMFERENCE * (1 - pct / 100);
  }
  document.querySelector('#merged-percent').textContent = `${Math.round(pct)}%`;

  // Linear bar
  document.querySelector('#progress-fill').style.width = `${pct}%`;
  document.querySelector('#progress-bar').setAttribute('aria-valuenow', Math.round(pct));

  // Progress hint
  const remaining = Math.max(0, goal.totalAmount - Math.max(0, grand));
  document.querySelector('#progress-hint').textContent =
    pct >= 100 ? '🎉 Goal reached!' : `Only ${formatDollar(remaining)} more to go!`;

  // Stat cards
  document.querySelector('#stat-total-saved').textContent = formatDollar(Math.max(0, gross));
  document.querySelector('#stat-expenses').textContent    = `-${formatDollar(expenses)}`;
  document.querySelector('#stat-net').textContent         = formatDollar(Math.max(0, grand));

  // --- Log lists ---
  renderLogList('a');
  renderLogList('b');
}

function renderLogList(side) {
  const goal      = getCurrentGoal();
  const listEl    = document.querySelector(`#log-list-${side}`);
  const emptyEl   = document.querySelector(`#empty-${side}`);
  const colorClass = side === 'a' ? 'pink' : 'blue';

  const logs = (goal?.logs ?? [])
    .filter(l => l.side === side)
    .sort((a, b) => new Date(b.date) - new Date(a.date) || b.id.localeCompare(a.id));

  listEl.querySelectorAll('.log-card').forEach(c => c.remove());

  if (logs.length === 0) { emptyEl.classList.remove('hidden'); return; }
  emptyEl.classList.add('hidden');

  logs.forEach(log => {
    const card = document.createElement('div');
    card.className = 'log-card' + (log.type === 'expense' ? ' expense' : '');
    card.setAttribute('role', 'listitem');
    card.dataset.id = log.id;

    const amountClass  = log.type === 'expense' ? 'expense-amount' : colorClass;
    const amountPrefix = log.type === 'expense' ? '-' : '';

    card.innerHTML = `
      <div class="log-card-top">
        <span class="log-card-date">${formatDate(log.date)}</span>
        <span class="log-card-amount ${amountClass}">${amountPrefix}${formatDollar(log.amount)}</span>
      </div>
      ${log.memo ? `<p class="log-card-memo">${escapeHtml(log.memo)}</p>` : ''}
      <button class="log-card-delete" aria-label="Delete">Delete</button>
    `;

    // Swipe to delete
    let startX = 0;
    card.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchmove', e => {
      const diff = startX - e.touches[0].clientX;
      if (diff > 40) card.classList.add('swiped');
      else if (diff < -20) card.classList.remove('swiped');
    }, { passive: true });

    card.addEventListener('click', e => {
      if (e.target.classList.contains('log-card-delete')) confirmDeleteLog(log.id);
      else if (card.classList.contains('swiped')) card.classList.remove('swiped');
    });

    card.querySelector('.log-card-delete').addEventListener('click', e => {
      e.stopPropagation();
      confirmDeleteLog(log.id);
    });

    listEl.appendChild(card);
  });
}

function confirmDeleteLog(logId) {
  openConfirm('Delete this entry?', () => {
    const goal = getCurrentGoal();
    if (!goal) return;
    goal.logs = goal.logs.filter(l => l.id !== logId);
    saveState();
    removeLog(logId).catch(console.error);
    document.dispatchEvent(new CustomEvent('dreamii:refresh'));
  });
}

export function init() {
  document.addEventListener('dreamii:refresh', () => {
    if (document.querySelector('#screen-main').classList.contains('active')) render();
  });
}

export function getPrevProgress() {
  return calcProgress(getCurrentGoal());
}

export function checkAndCelebrate(prevPct) {
  if (calcProgress(getCurrentGoal()) >= 100 && prevPct < 100) celebrate();
}
