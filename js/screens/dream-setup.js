import { state, saveState } from '../state.js';
import { formatDollar, parseAmount, genId } from '../utils.js';
import { showScreen } from '../router.js';
import { upsertGoal } from '../db.js';

const inputName    = document.querySelector('#dream-name');
const inputTotal   = document.querySelector('#dream-total-amount');
const inputGoalA   = document.querySelector('#dream-goal-a');
const hintB        = document.querySelector('#dream-goal-b-hint');
const btnStart     = document.querySelector('#btn-start');

function updateHint() {
  const total = parseAmount(inputTotal.value);
  const goalA = parseAmount(inputGoalA.value);
  const nameB = state.nicknameB || 'Partner';

  if (total > 0 && goalA > 0 && goalA < total) {
    hintB.textContent = `${nameB}'s target: ${formatDollar(total - goalA)}`;
    hintB.classList.remove('hint-error');
  } else if (total > 0 && goalA >= total) {
    hintB.textContent = 'Must be less than total target';
    hintB.classList.add('hint-error');
  } else {
    hintB.textContent = `${nameB}'s target: TBD`;
    hintB.classList.remove('hint-error');
  }
}

function checkValid() {
  const name  = inputName.value.trim();
  const total = parseAmount(inputTotal.value);
  const goalA = parseAmount(inputGoalA.value);
  btnStart.disabled = !(name && total > 0 && goalA > 0 && goalA < total);
  updateHint();
}

export function init() {
  inputName.addEventListener('input', checkValid);
  inputTotal.addEventListener('input', checkValid);
  inputGoalA.addEventListener('input', checkValid);

  // Back button on dream setup screen
  document.querySelector('#btn-back-dream')?.addEventListener('click', () => {
    import('../router.js').then(m => m.showScreen('onboarding'));
  });

  btnStart.addEventListener('click', () => {
    const id    = genId();
    const total = parseAmount(inputTotal.value);
    const goalA = parseAmount(inputGoalA.value);

    const newGoal = { id, name: inputName.value.trim(), totalAmount: total, goalAmountA: goalA, logs: [] };
    state.goals.push(newGoal);
    state.currentGoalId = id;
    state.setupComplete = true;
    saveState();
    upsertGoal(state.roomId, newGoal, true).catch(console.error);

    showScreen('main');
    document.dispatchEvent(new CustomEvent('dreamii:refresh'));
  });
}
