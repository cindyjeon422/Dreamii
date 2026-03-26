const screens = {
  room:       document.querySelector('#screen-room'),
  onboarding: document.querySelector('#screen-onboarding'),
  dream:      document.querySelector('#screen-dream'),
  goals:      document.querySelector('#screen-goals'),
  main:       document.querySelector('#screen-main'),
};

export function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

export function activeScreen() {
  return Object.entries(screens).find(([, el]) => el.classList.contains('active'))?.[0];
}

// Generic sheet open/close helpers
export function openSheet(name) {
  document.querySelector(`#overlay-${name}`)?.classList.add('active');
  document.querySelector(`#sheet-${name}`)?.classList.add('active');
  document.body.style.overflow = 'hidden';
}

export function closeSheet(name) {
  document.querySelector(`#overlay-${name}`)?.classList.remove('active');
  document.querySelector(`#sheet-${name}`)?.classList.remove('active');
  document.body.style.overflow = '';
}

// ESC closes any active sheet
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  ['savings', 'expense', 'goal', 'settings'].forEach(name => {
    if (document.querySelector(`#sheet-${name}`)?.classList.contains('active')) closeSheet(name);
  });
});
