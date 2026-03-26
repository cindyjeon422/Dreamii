import { state, getCurrentGoal, saveState } from '../state.js';
import { parseAmount, todayStr, genId } from '../utils.js';
import { openSheet, closeSheet } from '../router.js';
import { getPrevProgress, checkAndCelebrate } from '../screens/dashboard.js';
import { insertLog } from '../db.js';

let activeFabTrigger = null;

function open(side) {
  activeFabTrigger = document.querySelector(side === 'a' ? '#fab-a' : '#fab-b');

  const name = side === 'a' ? state.nicknameA : state.nicknameB;
  document.querySelector('#sheet-savings-title').textContent = `${name}'s Savings`;
  document.querySelector('#savings-side').value = side;
  document.querySelector('#savings-amount').value = '';
  document.querySelector('#savings-date').value = todayStr();
  document.querySelector('#savings-memo').value = '';
  document.querySelector('#savings-amount-error').textContent = '';
  document.querySelector('#savings-amount').classList.remove('error');

  openSheet('savings');
  setTimeout(() => document.querySelector('#savings-amount').focus(), 350);
}

function close() {
  closeSheet('savings');
  activeFabTrigger?.focus();
  activeFabTrigger = null;
}

export function init() {
  document.querySelector('#fab-a').addEventListener('click', () => open('a'));
  document.querySelector('#fab-b').addEventListener('click', () => open('b'));
  document.querySelector('#overlay-savings').addEventListener('click', close);

  document.querySelector('#form-savings').addEventListener('submit', e => {
    e.preventDefault();
    const amount = parseAmount(document.querySelector('#savings-amount').value);
    if (amount <= 0) {
      document.querySelector('#savings-amount-error').textContent = 'Please enter an amount';
      document.querySelector('#savings-amount').classList.add('error');
      return;
    }
    const goal = getCurrentGoal();
    if (!goal) return;

    const prevPct = getPrevProgress();
    const newLog = {
      id: genId(),
      side: document.querySelector('#savings-side').value,
      type: 'saving', amount,
      date: document.querySelector('#savings-date').value || todayStr(),
      memo: document.querySelector('#savings-memo').value.trim(),
    };
    goal.logs.push(newLog);
    saveState();
    insertLog(state.roomId, goal.id, newLog).catch(console.error);
    close();
    document.dispatchEvent(new CustomEvent('dreamii:refresh'));
    checkAndCelebrate(prevPct);
  });
}
