import { state, getCurrentGoal, saveState } from '../state.js';
import { parseAmount, todayStr, genId } from '../utils.js';
import { openSheet, closeSheet } from '../router.js';
import { insertLog } from '../db.js';

let selectedSide = 'a';

function open() {
  selectedSide = 'a';
  document.querySelector('#expense-amount').value = '';
  document.querySelector('#expense-date').value = todayStr();
  document.querySelector('#expense-memo').value = '';
  document.querySelector('#expense-amount-error').textContent = '';
  document.querySelector('#expense-amount').classList.remove('error');
  document.querySelector('#expense-side-a').classList.add('active');
  document.querySelector('#expense-side-b').classList.remove('active');

  openSheet('expense');
  setTimeout(() => document.querySelector('#expense-amount').focus(), 350);
}

export function init() {
  document.querySelector('#btn-expense').addEventListener('click', open);
  document.querySelector('#overlay-expense').addEventListener('click', () => closeSheet('expense'));

  document.querySelector('#expense-side-a').addEventListener('click', () => {
    selectedSide = 'a';
    document.querySelector('#expense-side-a').classList.add('active');
    document.querySelector('#expense-side-b').classList.remove('active');
  });

  document.querySelector('#expense-side-b').addEventListener('click', () => {
    selectedSide = 'b';
    document.querySelector('#expense-side-b').classList.add('active');
    document.querySelector('#expense-side-a').classList.remove('active');
  });

  document.querySelector('#form-expense').addEventListener('submit', e => {
    e.preventDefault();
    const amount = parseAmount(document.querySelector('#expense-amount').value);
    if (amount <= 0) {
      document.querySelector('#expense-amount-error').textContent = 'Please enter an amount';
      document.querySelector('#expense-amount').classList.add('error');
      return;
    }
    const goal = getCurrentGoal();
    if (!goal) return;

    const newLog = {
      id: genId(),
      side: selectedSide,
      type: 'expense', amount,
      date: document.querySelector('#expense-date').value || todayStr(),
      memo: document.querySelector('#expense-memo').value.trim(),
    };
    goal.logs.push(newLog);
    saveState();
    insertLog(state.roomId, goal.id, newLog).catch(console.error);
    closeSheet('expense');
    document.dispatchEvent(new CustomEvent('dreamii:refresh'));
  });
}
