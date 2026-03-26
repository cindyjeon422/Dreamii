import { state, saveState, resetState } from '../state.js';
import { openSheet, closeSheet, showScreen } from '../router.js';
import { updateRoomNicknames } from '../db.js';

export function init() {
  document.querySelector('#btn-settings').addEventListener('click', () => {
    document.querySelector('#edit-nickname-a').value = state.nicknameA;
    document.querySelector('#edit-nickname-b').value = state.nicknameB;
    openSheet('settings');
  });

  document.querySelector('#overlay-settings').addEventListener('click', () => closeSheet('settings'));

  document.querySelector('#form-settings').addEventListener('submit', e => {
    e.preventDefault();
    const a = document.querySelector('#edit-nickname-a').value.trim();
    const b = document.querySelector('#edit-nickname-b').value.trim();
    if (a) state.nicknameA = a;
    if (b) state.nicknameB = b;
    saveState();
    updateRoomNicknames(state.roomId, state.nicknameA, state.nicknameB).catch(console.error);
    closeSheet('settings');
    document.dispatchEvent(new CustomEvent('dreamii:refresh'));
  });

  document.querySelector('#btn-reset').addEventListener('click', () => {
    if (!confirm('Reset all data? This cannot be undone.')) return;
    resetState();
    closeSheet('settings');
    showScreen('room');
  });
}
