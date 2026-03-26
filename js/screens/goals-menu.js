import { state, saveState, calcSideTotal, calcGrandTotal, calcProgress } from '../state.js';
import { formatDollar, escapeHtml } from '../utils.js';
import { showScreen } from '../router.js';
import { setCurrentGoal } from '../db.js';

const goalsList = document.querySelector('#goals-list');

export function render() {
  goalsList.innerHTML = '';

  state.goals.forEach(goal => {
    const pct    = calcProgress(goal);
    const totalA = Math.max(0, calcSideTotal(goal, 'a'));
    const totalB = Math.max(0, calcSideTotal(goal, 'b'));
    const grand  = Math.max(0, calcGrandTotal(goal));
    const goalB  = goal.totalAmount - goal.goalAmountA;
    const isActive = goal.id === state.currentGoalId;

    const card = document.createElement('div');
    card.className = 'goal-card' + (isActive ? ' goal-card-active' : '');
    card.innerHTML = `
      <div class="goal-card-header">
        <div class="goal-card-title-row">
          <h3 class="goal-card-name">${escapeHtml(goal.name)}</h3>
          ${isActive ? '<span class="goal-card-badge">현재</span>' : ''}
        </div>
        <button class="goal-card-edit-btn" data-id="${goal.id}" aria-label="편집">✏️</button>
      </div>
      <div class="goal-card-amounts">
        <span class="goal-card-saved">${formatDollar(grand)}</span>
        <span class="goal-card-target"> / ${formatDollar(goal.totalAmount)}</span>
        <span class="goal-card-pct">${Math.round(pct)}%</span>
      </div>
      <div class="goal-card-progress-track">
        <div class="goal-card-progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="goal-card-users">
        <div class="goal-card-user">
          <span class="goal-card-user-dot pink-dot"></span>
          <span class="goal-card-user-name">${escapeHtml(state.nicknameA)}</span>
          <span class="goal-card-user-amount pink-amount">${formatDollar(totalA)}</span>
          <span class="goal-card-user-goal"> / ${formatDollar(goal.goalAmountA)}</span>
        </div>
        <div class="goal-card-user">
          <span class="goal-card-user-dot blue-dot"></span>
          <span class="goal-card-user-name">${escapeHtml(state.nicknameB)}</span>
          <span class="goal-card-user-amount blue-amount">${formatDollar(totalB)}</span>
          <span class="goal-card-user-goal"> / ${formatDollar(goalB)}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', e => {
      if (e.target.closest('.goal-card-edit-btn')) return;
      state.currentGoalId = goal.id;
      saveState();
      setCurrentGoal(state.roomId, goal.id).catch(console.error);
      showScreen('main');
      document.dispatchEvent(new CustomEvent('dreamii:refresh'));
    });

    card.querySelector('.goal-card-edit-btn').addEventListener('click', e => {
      e.stopPropagation();
      document.dispatchEvent(new CustomEvent('dreamii:open-goal-editor', { detail: { goalId: goal.id } }));
    });

    goalsList.appendChild(card);
  });
}

export function init() {
  document.querySelector('#btn-goto-goals').addEventListener('click', () => {
    render();
    showScreen('goals');
  });

  document.querySelector('#btn-goals-back').addEventListener('click', () => showScreen('main'));

  document.querySelector('#btn-add-goal').addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('dreamii:open-goal-editor', { detail: { goalId: null } }));
  });

  // Re-render when goals data changes (if this screen is active)
  document.addEventListener('dreamii:refresh', () => {
    if (document.querySelector('#screen-goals').classList.contains('active')) render();
  });
}
