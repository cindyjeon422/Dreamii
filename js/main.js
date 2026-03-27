import { state, populateFromRoom, getSavedRoomCode } from './state.js';
import { showScreen } from './router.js';
import { fetchRoom, subscribeToRoom, isOwnWrite } from './db.js';

import './components/confirm.js';
import './components/celebrate.js';
import { initSparkles } from './components/sparkles.js';

import { init as initRoom }                                   from './screens/room.js';
import { init as initOnboarding }                             from './screens/onboarding.js';
import { init as initDream }                                  from './screens/dream-setup.js';
import { init as initGoals }                                  from './screens/goals-menu.js';
import { init as initDashboard, render as renderDashboard }  from './screens/dashboard.js';
import { init as initSavings }                                from './sheets/savings.js';
import { init as initExpense }                                from './sheets/expense.js';
import { init as initGoalEditor }                             from './sheets/goal-editor.js';
import { init as initSettings }                               from './sheets/settings.js';

initRoom(); initDashboard(); initGoals(); initOnboarding(); initDream();
initSparkles();

// How to Use modal
const howtoModal  = document.getElementById('modal-howto');
const howtoOverlay = document.getElementById('overlay-howto');
const openHowto = () => { howtoModal.classList.add('active'); howtoOverlay.classList.add('active'); };
const closeHowto = () => { howtoModal.classList.remove('active'); howtoOverlay.classList.remove('active'); };
document.getElementById('btn-how-to').addEventListener('click', openHowto);
document.getElementById('btn-howto-close').addEventListener('click', closeHowto);
howtoOverlay.addEventListener('click', closeHowto);
initSavings(); initExpense(); initGoalEditor(); initSettings();

const savedCode = getSavedRoomCode();
if (savedCode) {
  try {
    const roomData = await fetchRoom(savedCode);
    populateFromRoom(roomData);
    setupRealtime();
    boot();
  } catch {
    showScreen('room');
  }
} else {
  showScreen('room');
}

function boot() {
  if (!state.nicknameA || !state.nicknameB) showScreen('onboarding');
  else if (!state.goals.length) showScreen('dream');
  else { showScreen('main'); renderDashboard(); }
}

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .catch(err => console.warn('SW registration failed:', err));
  });
}

function setupRealtime() {
  if (!state.roomId) return;
  subscribeToRoom(state.roomId, async () => {
    if (isOwnWrite()) return;
    try {
      const roomData = await fetchRoom(state.roomCode);
      populateFromRoom(roomData);
      document.dispatchEvent(new CustomEvent('dreamii:refresh'));
    } catch (e) { console.error('Realtime refresh failed:', e); }
  });
}
