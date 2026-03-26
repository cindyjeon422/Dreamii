import { supabase } from './supabase.js';

let _ownWriteTs = 0;
export function markOwnWrite() { _ownWriteTs = Date.now(); }
export function isOwnWrite() { return Date.now() - _ownWriteTs < 2000; }

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function createRoom() {
  for (let i = 0; i < 5; i++) {
    const code = generateCode();
    const { data, error } = await supabase
      .from('rooms').insert({ code, nickname_a: '', nickname_b: '' }).select().single();
    if (!error) return data;
    if (error.code !== '23505') throw error;
  }
  throw new Error('Could not generate unique room code');
}

export async function fetchRoom(code) {
  const { data, error } = await supabase
    .from('rooms').select('*, goals(*, logs(*))').eq('code', code.toUpperCase().trim()).single();
  if (error) throw error;
  return data;
}

export async function updateRoomNicknames(roomId, nicknameA, nicknameB) {
  markOwnWrite();
  const { error } = await supabase.from('rooms')
    .update({ nickname_a: nicknameA, nickname_b: nicknameB }).eq('id', roomId);
  if (error) throw error;
}

export async function upsertGoal(roomId, goal, isCurrent = false) {
  markOwnWrite();
  const { error } = await supabase.from('goals').upsert({
    id: goal.id, room_id: roomId, name: goal.name,
    total_amount: goal.totalAmount, goal_amount_a: goal.goalAmountA, is_current: isCurrent,
  });
  if (error) throw error;
}

export async function setCurrentGoal(roomId, goalId) {
  markOwnWrite();
  await supabase.from('goals').update({ is_current: false }).eq('room_id', roomId);
  if (goalId) {
    const { error } = await supabase.from('goals').update({ is_current: true }).eq('id', goalId);
    if (error) throw error;
  }
}

export async function removeGoal(goalId) {
  markOwnWrite();
  const { error } = await supabase.from('goals').delete().eq('id', goalId);
  if (error) throw error;
}

export async function insertLog(roomId, goalId, log) {
  markOwnWrite();
  const { error } = await supabase.from('logs').insert({
    id: log.id, goal_id: goalId, room_id: roomId,
    side: log.side, type: log.type, amount: log.amount,
    date: log.date, memo: log.memo || '',
  });
  if (error) throw error;
}

export async function removeLog(logId) {
  markOwnWrite();
  const { error } = await supabase.from('logs').delete().eq('id', logId);
  if (error) throw error;
}

export function subscribeToRoom(roomId, onChange) {
  return supabase
    .channel(`room-${roomId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'goals', filter: `room_id=eq.${roomId}` }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'logs', filter: `room_id=eq.${roomId}` }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, onChange)
    .subscribe();
}
