import { state, getGoalById, saveState } from '../state.js';
import { formatDollar, parseAmount, genId } from '../utils.js';
import { openSheet, closeSheet, showScreen } from '../router.js';
import { openConfirm } from '../components/confirm.js';
import { upsertGoal, removeGoal } from '../db.js';

function updateHint() {
  const total = parseAmount(document.querySelector('#goal-total').value);
  const goalA = parseAmount(document.querySelector('#goal-amount-a').value);
  const hint  = document.querySelector('#goal-amount-b-hint');
  const nameB = state.nicknameB || 'B';

  if (total > 0 && goalA > 0 && goalA < total) {
    hint.textContent = `${nameB}'s target: ${formatDollar(total - goalA)}`;
    hint.classList.remove('hint-error');
  } else if (total > 0 && goalA >= total) {
    hint.textContent = 'Must be less than total target';
    hint.classList.add('hint-error');
  } else {
    hint.textContent = `${nameB}'s target: TBD`;
    hint.classList.remove('hint-error');
  }
}

function open(goalId) {
  const editGoal = goalId ? getGoalById(goalId) : null;
  const isEdit   = !!editGoal;

  document.querySelector('#goal-edit-id').value    = goalId || '';
  document.querySelector('#sheet-goal-title').textContent = isEdit ? 'Edit Dream' : 'Add New Dream';
  document.querySelector('#goal-amount-a-label').textContent = `${state.nicknameA}'s Target ($)`;
  document.querySelector('#btn-delete-goal').classList.toggle('hidden', !isEdit);

  if (isEdit) {
    document.querySelector('#goal-name').value     = editGoal.name;
    document.querySelector('#goal-total').value    = editGoal.totalAmount;
    document.querySelector('#goal-amount-a').value = editGoal.goalAmountA;
    updateHint();
  } else {
    document.querySelector('#goal-name').value     = '';
    document.querySelector('#goal-total').value    = '';
    document.querySelector('#goal-amount-a').value = '';
    document.querySelector('#goal-amount-b-hint').textContent = `${state.nicknameB || 'B'}'s target: TBD`;
    document.querySelector('#goal-amount-b-hint').classList.remove('hint-error');
  }

  openSheet('goal');
  setTimeout(() => document.querySelector('#goal-name').focus(), 350);
}

export function init() {
  document.querySelector('#goal-total').addEventListener('input', updateHint);
  document.querySelector('#goal-amount-a').addEventListener('input', updateHint);
  document.querySelector('#overlay-goal').addEventListener('click', () => closeSheet('goal'));

  // Listen for open-goal-editor events from goals-menu and any other source
  document.addEventListener('dreamii:open-goal-editor', e => open(e.detail.goalId));

  document.querySelector('#form-goal').addEventListener('submit', e => {
    e.preventDefault();
    const name  = document.querySelector('#goal-name').value.trim();
    const total = parseAmount(document.querySelector('#goal-total').value);
    const goalA = parseAmount(document.querySelector('#goal-amount-a').value);
    if (!name || total <= 0 || goalA <= 0 || goalA >= total) return;

    const editId = document.querySelector('#goal-edit-id').value;

    if (editId) {
      const goal = getGoalById(editId);
      if (goal) { goal.name = name; goal.totalAmount = total; goal.goalAmountA = goalA; }
      saveState();
      if (goal) upsertGoal(state.roomId, goal, goal.id === state.currentGoalId).catch(console.error);
    } else {
      const newGoal = { id: genId(), name, totalAmount: total, goalAmountA: goalA, logs: [] };
      state.goals.push(newGoal);
      state.currentGoalId = newGoal.id;
      saveState();
      upsertGoal(state.roomId, newGoal, true).catch(console.error);
    }

    closeSheet('goal');
    document.dispatchEvent(new CustomEvent('dreamii:refresh'));

    // Navigate: if goals screen active, stay; otherwise go to main
    if (!document.querySelector('#screen-goals').classList.contains('active')) {
      showScreen('main');
    }
  });

  document.querySelector('#btn-delete-goal').addEventListener('click', () => {
    const editId = document.querySelector('#goal-edit-id').value;
    if (!editId) return;

    if (state.goals.length <= 1) {
      alert('Cannot delete the last dream');
      return;
    }

    openConfirm('Delete this dream? All records will be lost.', () => {
      state.goals = state.goals.filter(g => g.id !== editId);
      if (state.currentGoalId === editId) state.currentGoalId = state.goals[0]?.id || null;
      saveState();
      removeGoal(editId).catch(console.error);
      closeSheet('goal');
      document.dispatchEvent(new CustomEvent('dreamii:refresh'));
      showScreen('goals');
    });
  });
}
