import { state, saveState } from '../state.js';
import { showScreen } from '../router.js';
import { updateRoomNicknames } from '../db.js';

const inputNickA  = document.querySelector('#nickname-a');
const inputNickB  = document.querySelector('#nickname-b');
const btnNext     = document.querySelector('#btn-next-dream');

function checkValid() {
  btnNext.disabled = !(inputNickA.value.trim() && inputNickB.value.trim());
}

export function init() {
  inputNickA.addEventListener('input', checkValid);
  inputNickB.addEventListener('input', checkValid);
  inputNickA.addEventListener('change', checkValid);
  inputNickB.addEventListener('change', checkValid);
  checkValid(); // sync button state on init

  btnNext.addEventListener('click', () => {
    state.nicknameA = inputNickA.value.trim();
    state.nicknameB = inputNickB.value.trim();
    saveState();
    updateRoomNicknames(state.roomId, state.nicknameA, state.nicknameB).catch(console.error);

    // Update dream-setup labels with actual nicknames
    document.querySelector('#dream-goal-a-label').textContent = `${state.nicknameA}'s Target ($)`;
    showScreen('dream');
  });
}
