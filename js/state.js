import { genId } from './utils.js';

const STORAGE_KEY = 'dreamii_data_v2';

function getDefaultState() {
  return { roomId: null, roomCode: null, nicknameA: '', nicknameB: '', setupComplete: false, currentGoalId: null, goals: [] };
}

function migrate() {
  try {
    const oldRaw = localStorage.getItem('dreamii_data');
    if (!oldRaw) return null;
    const old = JSON.parse(oldRaw);
    const id = genId();
    const totalAmount = old.dreamAmount || 0;
    return {
      nicknameA: old.nicknameA || '',
      nicknameB: old.nicknameB || '',
      setupComplete: old.setupComplete || false,
      currentGoalId: id,
      goals: old.dreamName ? [{ id, name: old.dreamName, totalAmount, goalAmountA: Math.round(totalAmount / 2), logs: old.logs || [] }] : [],
    };
  } catch { return null; }
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...getDefaultState(), ...JSON.parse(raw) };
    const migrated = migrate();
    if (migrated) { localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated)); return migrated; }
  } catch { /* corrupted */ }
  return getDefaultState();
}

export const state = loadInitialState();

export function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const defaults = getDefaultState();
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, defaults);
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('dreamii_data');
  localStorage.removeItem('dreamii_room_code');
}

export function populateFromRoom(roomData) {
  state.roomId = roomData.id;
  state.roomCode = roomData.code;
  state.nicknameA = roomData.nickname_a || '';
  state.nicknameB = roomData.nickname_b || '';
  state.goals = (roomData.goals || []).map(g => ({
    id: g.id,
    name: g.name,
    totalAmount: Number(g.total_amount),
    goalAmountA: Number(g.goal_amount_a),
    logs: (g.logs || []).map(l => ({
      id: l.id, side: l.side, type: l.type,
      amount: Number(l.amount), date: l.date, memo: l.memo || '',
    })),
  }));
  const currentGoal = (roomData.goals || []).find(g => g.is_current);
  state.currentGoalId = currentGoal?.id || state.goals[0]?.id || null;
  state.setupComplete = !!state.nicknameA && state.goals.length > 0;
  localStorage.setItem('dreamii_room_code', roomData.code);
  saveState();
}

export function getSavedRoomCode() {
  return localStorage.getItem('dreamii_room_code');
}

// --- Goal helpers ---
export function getCurrentGoal() {
  if (!state.goals.length) return null;
  return state.goals.find(g => g.id === state.currentGoalId) || state.goals[0];
}

export function getGoalById(id) {
  return state.goals.find(g => g.id === id);
}

// --- Calculations ---
export function calcSideTotal(goal, side) {
  return goal.logs.reduce((sum, log) => {
    if (log.side !== side) return sum;
    return sum + (log.type === 'saving' ? log.amount : -log.amount);
  }, 0);
}

export function calcGrandTotal(goal) {
  return goal.logs.reduce((sum, log) => sum + (log.type === 'saving' ? log.amount : -log.amount), 0);
}

export function calcProgress(goal) {
  if (!goal || goal.totalAmount <= 0) return 0;
  return Math.min(100, Math.max(0, (calcGrandTotal(goal) / goal.totalAmount) * 100));
}

export function calcGrossSavings(goal) {
  return goal.logs.reduce((sum, log) => sum + (log.type === 'saving' ? log.amount : 0), 0);
}

export function calcTotalExpenses(goal) {
  return goal.logs.reduce((sum, log) => sum + (log.type === 'expense' ? log.amount : 0), 0);
}

export function calcSideProgress(goal, side) {
  const target = side === 'a' ? goal.goalAmountA : (goal.totalAmount - goal.goalAmountA);
  if (target <= 0) return 0;
  return Math.min(100, Math.max(0, (calcSideTotal(goal, side) / target) * 100));
}
