import { showScreen } from '../router.js';
import { createRoom, fetchRoom } from '../db.js';
import { state, populateFromRoom } from '../state.js';

export function init() {
  const codeInput     = document.querySelector('#room-code-input');
  const btnJoin       = document.querySelector('#btn-join-room');
  const btnCreate     = document.querySelector('#btn-create-room');
  const errorEl       = document.querySelector('#room-error');
  const joinSection   = document.querySelector('#room-join-section');
  const codeDisplay   = document.querySelector('#room-code-display');
  const generatedCode = document.querySelector('#generated-code');
  const btnCopy       = document.querySelector('#btn-copy-code');
  const btnContinue   = document.querySelector('#btn-room-continue');

  codeInput.addEventListener('input', () => {
    btnJoin.disabled = codeInput.value.trim().length < 4;
    errorEl.classList.add('hidden');
  });

  btnJoin.addEventListener('click', async () => {
    btnJoin.disabled = true;
    btnJoin.textContent = 'Joining...';
    errorEl.classList.add('hidden');
    try {
      const roomData = await fetchRoom(codeInput.value.trim());
      populateFromRoom(roomData);
      routeAfterRoom();
    } catch {
      errorEl.classList.remove('hidden');
      btnJoin.disabled = false;
      btnJoin.textContent = 'Join Room';
    }
  });

  btnCreate.addEventListener('click', async () => {
    btnCreate.disabled = true;
    btnCreate.textContent = 'Creating...';
    try {
      const roomData = await createRoom();
      populateFromRoom(roomData);
      generatedCode.textContent = roomData.code;
      joinSection.classList.add('hidden');
      codeDisplay.classList.remove('hidden');
    } catch (e) {
      console.error(e);
      btnCreate.disabled = false;
      btnCreate.textContent = 'Create New Room';
    }
  });

  btnCopy.addEventListener('click', () => {
    navigator.clipboard.writeText(generatedCode.textContent).catch(() => {});
    btnCopy.textContent = 'Copied!';
    setTimeout(() => { btnCopy.textContent = 'Copy'; }, 2000);
  });

  btnContinue.addEventListener('click', () => showScreen('onboarding'));
}

export function routeAfterRoom() {
  if (!state.nicknameA || !state.nicknameB) showScreen('onboarding');
  else if (!state.goals.length) showScreen('dream');
  else {
    showScreen('main');
    document.dispatchEvent(new CustomEvent('dreamii:refresh'));
  }
}
