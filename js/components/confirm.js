let _onConfirm = null;

const overlay  = document.querySelector('#overlay-confirm');
const dialog   = document.querySelector('#dialog-confirm');
const msgEl    = document.querySelector('#confirm-msg');
const btnCancel = document.querySelector('#btn-confirm-cancel');
const btnDelete = document.querySelector('#btn-confirm-delete');

function close() {
  overlay.classList.remove('active');
  dialog.classList.remove('active');
  _onConfirm = null;
}

export function openConfirm(message, onConfirm) {
  msgEl.textContent = message;
  _onConfirm = onConfirm;
  overlay.classList.add('active');
  dialog.classList.add('active');
}

btnCancel.addEventListener('click', close);
overlay.addEventListener('click', close);

btnDelete.addEventListener('click', () => {
  _onConfirm?.();
  close();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && dialog.classList.contains('active')) close();
});
