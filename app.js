/* ====================================================
   Dreamii — Application Logic v2
   Multi-goal, per-user targets, $ currency
   ==================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'dreamii_data_v2';

  // --- Default State ---
  function getDefaultState() {
    return {
      nicknameA: '',
      nicknameB: '',
      setupComplete: false,
      currentGoalId: null,
      goals: [],
      // goals[i]: { id, name, totalAmount, goalAmountA, logs[] }
      // logs[i]: { id, side:'a'|'b', type:'saving'|'expense', amount, date, memo }
    };
  }

  // --- State Management ---
  let state = loadState();

  function loadState() {
    try {
      // Try new format
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...getDefaultState(), ...JSON.parse(raw) };

      // Migrate old format
      const oldRaw = localStorage.getItem('dreamii_data');
      if (oldRaw) {
        const old = JSON.parse(oldRaw);
        const id = genId();
        const totalAmount = old.dreamAmount || 0;
        const goalAmountA = Math.round(totalAmount / 2);
        const migrated = {
          nicknameA: old.nicknameA || '',
          nicknameB: old.nicknameB || '',
          setupComplete: old.setupComplete || false,
          currentGoalId: id,
          goals: old.dreamName ? [{
            id,
            name: old.dreamName,
            totalAmount,
            goalAmountA,
            logs: old.logs || [],
          }] : [],
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch (e) { /* corrupted */ }
    return getDefaultState();
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // --- Utilities ---
  function formatDollar(amount) {
    const abs = Math.abs(amount);
    if (Number.isInteger(abs)) {
      return '$' + abs.toLocaleString('en-US');
    }
    return '$' + abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function parseAmount(str) {
    const cleaned = String(str).replace(/[^\d.]/g, '');
    return parseFloat(cleaned) || 0;
  }

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  // --- Goal Helpers ---
  function getCurrentGoal() {
    if (!state.goals.length) return null;
    return state.goals.find(g => g.id === state.currentGoalId) || state.goals[0];
  }

  function getGoalById(id) {
    return state.goals.find(g => g.id === id);
  }

  function calcSideTotal(goal, side) {
    return goal.logs.reduce((sum, log) => {
      if (log.side !== side) return sum;
      return sum + (log.type === 'saving' ? log.amount : -log.amount);
    }, 0);
  }

  function calcGrandTotal(goal) {
    return goal.logs.reduce((sum, log) => {
      return sum + (log.type === 'saving' ? log.amount : -log.amount);
    }, 0);
  }

  function calcProgress(goal) {
    if (!goal || goal.totalAmount <= 0) return 0;
    return Math.min(100, Math.max(0, (calcGrandTotal(goal) / goal.totalAmount) * 100));
  }

  function calcSideProgress(goal, side) {
    const target = side === 'a' ? goal.goalAmountA : (goal.totalAmount - goal.goalAmountA);
    if (target <= 0) return 0;
    return Math.min(100, Math.max(0, (calcSideTotal(goal, side) / target) * 100));
  }

  // --- DOM ---
  const $ = (sel) => document.querySelector(sel);

  // Screens
  const screens = {
    onboarding: $('#screen-onboarding'),
    dream: $('#screen-dream'),
    goals: $('#screen-goals'),
    main: $('#screen-main'),
  };

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
  }

  // ===================================================
  // INIT
  // ===================================================
  function initApp() {
    if (!state.setupComplete) {
      if (state.nicknameA && state.nicknameB && !state.goals.length) {
        showScreen('dream');
      } else {
        showScreen('onboarding');
      }
    } else {
      showScreen('main');
      renderDashboard();
    }
  }

  // ===================================================
  // ONBOARDING
  // ===================================================
  const inputNickA = $('#nickname-a');
  const inputNickB = $('#nickname-b');
  const btnNextDream = $('#btn-next-dream');

  function checkOnboardingValid() {
    btnNextDream.disabled = !(inputNickA.value.trim() && inputNickB.value.trim());
  }

  inputNickA.addEventListener('input', checkOnboardingValid);
  inputNickB.addEventListener('input', checkOnboardingValid);

  btnNextDream.addEventListener('click', () => {
    state.nicknameA = inputNickA.value.trim();
    state.nicknameB = inputNickB.value.trim();
    saveState();
    // Update labels in dream screen
    $('#dream-goal-a-label').textContent = `${state.nicknameA}의 목표 금액 ($)`;
    showScreen('dream');
  });

  // ===================================================
  // DREAM GOAL SETUP (first goal)
  // ===================================================
  const inputDreamName = $('#dream-name');
  const inputDreamTotal = $('#dream-total-amount');
  const inputDreamGoalA = $('#dream-goal-a');
  const dreamGoalBHint = $('#dream-goal-b-hint');
  const btnStart = $('#btn-start');

  function updateDreamGoalBHint() {
    const total = parseAmount(inputDreamTotal.value);
    const goalA = parseAmount(inputDreamGoalA.value);
    if (total > 0 && goalA > 0 && goalA < total) {
      dreamGoalBHint.textContent = `${state.nicknameB || '상대방'}의 목표: ${formatDollar(total - goalA)}`;
      dreamGoalBHint.classList.remove('hint-error');
    } else if (total > 0 && goalA >= total) {
      dreamGoalBHint.textContent = 'A의 목표는 총액보다 작아야 해요';
      dreamGoalBHint.classList.add('hint-error');
    } else {
      dreamGoalBHint.textContent = `${state.nicknameB || '상대방'}의 목표: 미정`;
      dreamGoalBHint.classList.remove('hint-error');
    }
  }

  function checkDreamValid() {
    const name = inputDreamName.value.trim();
    const total = parseAmount(inputDreamTotal.value);
    const goalA = parseAmount(inputDreamGoalA.value);
    btnStart.disabled = !(name && total > 0 && goalA > 0 && goalA < total);
    updateDreamGoalBHint();
  }

  inputDreamName.addEventListener('input', checkDreamValid);
  inputDreamTotal.addEventListener('input', checkDreamValid);
  inputDreamGoalA.addEventListener('input', checkDreamValid);

  btnStart.addEventListener('click', () => {
    const id = genId();
    const total = parseAmount(inputDreamTotal.value);
    const goalA = parseAmount(inputDreamGoalA.value);
    const goal = {
      id,
      name: inputDreamName.value.trim(),
      totalAmount: total,
      goalAmountA: goalA,
      logs: [],
    };
    state.goals.push(goal);
    state.currentGoalId = id;
    state.setupComplete = true;
    saveState();
    showScreen('main');
    renderDashboard();
  });

  // ===================================================
  // DASHBOARD RENDERING
  // ===================================================
  function renderDashboard() {
    const goal = getCurrentGoal();
    if (!goal) return;

    // Names
    $('#side-a-name').textContent = state.nicknameA;
    $('#side-b-name').textContent = state.nicknameB;
    $('#top-dream-name').textContent = goal.name;
    $('#merged-dream-name').textContent = goal.name;

    // FAB labels
    $('#fab-a').setAttribute('aria-label', `${state.nicknameA} 저축 추가`);
    $('#fab-b').setAttribute('aria-label', `${state.nicknameB} 저축 추가`);

    // Side totals + goals
    const totalA = calcSideTotal(goal, 'a');
    const totalB = calcSideTotal(goal, 'b');
    const goalAmountB = goal.totalAmount - goal.goalAmountA;

    $('#side-a-total').textContent = formatDollar(Math.max(0, totalA));
    $('#side-a-goal').textContent = `/ ${formatDollar(goal.goalAmountA)}`;
    $('#side-b-total').textContent = formatDollar(Math.max(0, totalB));
    $('#side-b-goal').textContent = `/ ${formatDollar(goalAmountB)}`;

    // Side progress bars
    const pctA = calcSideProgress(goal, 'a');
    const pctB = calcSideProgress(goal, 'b');
    $('#side-a-progress-fill').style.width = `${pctA}%`;
    $('#side-b-progress-fill').style.width = `${pctB}%`;

    // Merged totals
    const grand = calcGrandTotal(goal);
    const pct = calcProgress(goal);
    $('#merged-current').textContent = formatDollar(Math.max(0, grand));
    $('#merged-target').textContent = `/ ${formatDollar(goal.totalAmount)}`;
    $('#merged-percent').textContent = `${Math.round(pct)}%`;
    $('#progress-fill').style.width = `${pct}%`;
    $('#progress-bar').setAttribute('aria-valuenow', Math.round(pct));

    // Expense side labels
    $('#expense-side-a').textContent = state.nicknameA;
    $('#expense-side-b').textContent = state.nicknameB;

    renderLogList('a');
    renderLogList('b');
  }

  function renderLogList(side) {
    const goal = getCurrentGoal();
    const listEl = side === 'a' ? $('#log-list-a') : $('#log-list-b');
    const emptyEl = side === 'a' ? $('#empty-a') : $('#empty-b');
    const colorClass = side === 'a' ? 'pink' : 'blue';

    const logs = (goal ? goal.logs : [])
      .filter(l => l.side === side)
      .sort((a, b) => new Date(b.date) - new Date(a.date) || b.id.localeCompare(a.id));

    listEl.querySelectorAll('.log-card').forEach(c => c.remove());

    if (logs.length === 0) {
      emptyEl.classList.remove('hidden');
      return;
    }
    emptyEl.classList.add('hidden');

    logs.forEach(log => {
      const card = document.createElement('div');
      card.className = 'log-card' + (log.type === 'expense' ? ' expense' : '');
      card.setAttribute('role', 'listitem');
      card.dataset.id = log.id;

      const amountClass = log.type === 'expense' ? 'expense-amount' : colorClass;
      const amountPrefix = log.type === 'expense' ? '-' : '';

      card.innerHTML = `
        <div class="log-card-top">
          <span class="log-card-date">${formatDate(log.date)}</span>
          <span class="log-card-amount ${amountClass}">${amountPrefix}${formatDollar(log.amount)}</span>
        </div>
        ${log.memo ? `<p class="log-card-memo">${escapeHtml(log.memo)}</p>` : ''}
        <button class="log-card-delete" aria-label="삭제">삭제</button>
      `;

      // Swipe to delete
      let startX = 0;
      let swiping = false;
      card.addEventListener('touchstart', e => { startX = e.touches[0].clientX; swiping = true; }, { passive: true });
      card.addEventListener('touchmove', e => {
        if (!swiping) return;
        const diff = startX - e.touches[0].clientX;
        if (diff > 40) card.classList.add('swiped');
        else if (diff < -20) card.classList.remove('swiped');
      }, { passive: true });
      card.addEventListener('touchend', () => { swiping = false; });

      card.addEventListener('click', e => {
        if (e.target.classList.contains('log-card-delete')) {
          openConfirmDelete(log.id, 'log');
        } else if (card.classList.contains('swiped')) {
          card.classList.remove('swiped');
        }
      });

      card.querySelector('.log-card-delete').addEventListener('click', e => {
        e.stopPropagation();
        openConfirmDelete(log.id, 'log');
      });

      listEl.appendChild(card);
    });
  }

  // ===================================================
  // SAVINGS SHEET
  // ===================================================
  let activeFabTrigger = null;

  function openSavingsSheet(side) {
    activeFabTrigger = side === 'a' ? $('#fab-a') : $('#fab-b');
    $('#savings-side').value = side;
    $('#savings-amount').value = '';
    $('#savings-date').value = todayStr();
    $('#savings-memo').value = '';
    $('#savings-amount-error').textContent = '';
    $('#savings-amount').classList.remove('error');

    const name = side === 'a' ? state.nicknameA : state.nicknameB;
    $('#sheet-savings-title').textContent = `${name} 저축 추가`;
    $('#btn-save-savings').className = 'btn-primary' + (side === 'b' ? ' blue' : '');

    openSheet('savings');
    setTimeout(() => $('#savings-amount').focus(), 350);
  }

  function closeSavingsSheet() {
    closeSheet('savings');
    if (activeFabTrigger) { activeFabTrigger.focus(); activeFabTrigger = null; }
  }

  $('#fab-a').addEventListener('click', () => openSavingsSheet('a'));
  $('#fab-b').addEventListener('click', () => openSavingsSheet('b'));
  $('#overlay-savings').addEventListener('click', closeSavingsSheet);

  $('#form-savings').addEventListener('submit', e => {
    e.preventDefault();
    const amount = parseAmount($('#savings-amount').value);
    if (amount <= 0) {
      $('#savings-amount-error').textContent = '금액을 입력해주세요';
      $('#savings-amount').classList.add('error');
      return;
    }
    const goal = getCurrentGoal();
    if (!goal) return;

    const prevPct = calcProgress(goal);
    goal.logs.push({
      id: genId(),
      side: $('#savings-side').value,
      type: 'saving',
      amount,
      date: $('#savings-date').value || todayStr(),
      memo: $('#savings-memo').value.trim(),
    });
    saveState();
    closeSavingsSheet();
    renderDashboard();
    if (calcProgress(goal) >= 100 && prevPct < 100) celebrate();
  });

  // ===================================================
  // EXPENSE SHEET
  // ===================================================
  let selectedExpenseSide = 'a';

  function openExpenseSheet() {
    selectedExpenseSide = 'a';
    $('#expense-amount').value = '';
    $('#expense-date').value = todayStr();
    $('#expense-memo').value = '';
    $('#expense-amount-error').textContent = '';
    $('#expense-amount').classList.remove('error');
    $('#expense-side-a').classList.add('active');
    $('#expense-side-b').classList.remove('active');
    openSheet('expense');
    setTimeout(() => $('#expense-amount').focus(), 350);
  }

  $('#btn-expense').addEventListener('click', openExpenseSheet);
  $('#overlay-expense').addEventListener('click', () => closeSheet('expense'));

  $('#expense-side-a').addEventListener('click', () => {
    selectedExpenseSide = 'a';
    $('#expense-side-a').classList.add('active');
    $('#expense-side-b').classList.remove('active');
  });
  $('#expense-side-b').addEventListener('click', () => {
    selectedExpenseSide = 'b';
    $('#expense-side-b').classList.add('active');
    $('#expense-side-a').classList.remove('active');
  });

  $('#form-expense').addEventListener('submit', e => {
    e.preventDefault();
    const amount = parseAmount($('#expense-amount').value);
    if (amount <= 0) {
      $('#expense-amount-error').textContent = '금액을 입력해주세요';
      $('#expense-amount').classList.add('error');
      return;
    }
    const goal = getCurrentGoal();
    if (!goal) return;
    goal.logs.push({
      id: genId(),
      side: selectedExpenseSide,
      type: 'expense',
      amount,
      date: $('#expense-date').value || todayStr(),
      memo: $('#expense-memo').value.trim(),
    });
    saveState();
    closeSheet('expense');
    renderDashboard();
  });

  // ===================================================
  // GOALS MENU
  // ===================================================
  $('#btn-goto-goals').addEventListener('click', () => {
    renderGoalsList();
    showScreen('goals');
  });

  $('#btn-goals-back').addEventListener('click', () => {
    showScreen('main');
  });

  $('#btn-add-goal').addEventListener('click', () => openGoalSheet(null));

  function renderGoalsList() {
    const listEl = $('#goals-list');
    listEl.innerHTML = '';

    state.goals.forEach(goal => {
      const pct = calcProgress(goal);
      const totalA = Math.max(0, calcSideTotal(goal, 'a'));
      const totalB = Math.max(0, calcSideTotal(goal, 'b'));
      const grand = Math.max(0, calcGrandTotal(goal));
      const isActive = goal.id === state.currentGoalId;
      const goalAmountB = goal.totalAmount - goal.goalAmountA;

      const card = document.createElement('div');
      card.className = 'goal-card' + (isActive ? ' goal-card-active' : '');
      card.innerHTML = `
        <div class="goal-card-header">
          <div class="goal-card-title-row">
            <h3 class="goal-card-name">${escapeHtml(goal.name)}</h3>
            ${isActive ? '<span class="goal-card-badge">현재</span>' : ''}
          </div>
          <button class="goal-card-edit-btn" data-id="${goal.id}" aria-label="편집">✏️</button>
        </div>
        <div class="goal-card-amounts">
          <span class="goal-card-saved">${formatDollar(grand)}</span>
          <span class="goal-card-target"> / ${formatDollar(goal.totalAmount)}</span>
          <span class="goal-card-pct">${Math.round(pct)}%</span>
        </div>
        <div class="goal-card-progress-track">
          <div class="goal-card-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="goal-card-users">
          <div class="goal-card-user">
            <span class="goal-card-user-dot pink-dot"></span>
            <span class="goal-card-user-name">${escapeHtml(state.nicknameA)}</span>
            <span class="goal-card-user-amount pink-amount">${formatDollar(totalA)}</span>
            <span class="goal-card-user-goal"> / ${formatDollar(goal.goalAmountA)}</span>
          </div>
          <div class="goal-card-user">
            <span class="goal-card-user-dot blue-dot"></span>
            <span class="goal-card-user-name">${escapeHtml(state.nicknameB)}</span>
            <span class="goal-card-user-amount blue-amount">${formatDollar(totalB)}</span>
            <span class="goal-card-user-goal"> / ${formatDollar(goalAmountB)}</span>
          </div>
        </div>
      `;

      card.addEventListener('click', e => {
        if (e.target.closest('.goal-card-edit-btn')) return;
        state.currentGoalId = goal.id;
        saveState();
        showScreen('main');
        renderDashboard();
      });

      card.querySelector('.goal-card-edit-btn').addEventListener('click', e => {
        e.stopPropagation();
        openGoalSheet(goal.id);
      });

      listEl.appendChild(card);
    });
  }

  // ===================================================
  // ADD / EDIT GOAL SHEET
  // ===================================================
  function openGoalSheet(editId) {
    const goalNameInput = $('#goal-name');
    const goalTotalInput = $('#goal-total');
    const goalAmountAInput = $('#goal-amount-a');
    const goalAmountBHint = $('#goal-amount-b-hint');
    const goalAmountALabel = $('#goal-amount-a-label');
    const btnDeleteGoal = $('#btn-delete-goal');
    const sheetGoalTitle = $('#sheet-goal-title');

    $('#goal-edit-id').value = editId || '';

    if (editId) {
      const goal = getGoalById(editId);
      if (!goal) return;
      sheetGoalTitle.textContent = '꿈 수정';
      goalNameInput.value = goal.name;
      goalTotalInput.value = goal.totalAmount;
      goalAmountAInput.value = goal.goalAmountA;
      goalAmountALabel.textContent = `${state.nicknameA}의 목표 금액 ($)`;
      updateGoalBHint();
      btnDeleteGoal.classList.remove('hidden');
    } else {
      sheetGoalTitle.textContent = '새 꿈 추가';
      goalNameInput.value = '';
      goalTotalInput.value = '';
      goalAmountAInput.value = '';
      goalAmountALabel.textContent = `${state.nicknameA}의 목표 금액 ($)`;
      goalAmountBHint.textContent = `${state.nicknameB}의 목표: 미정`;
      goalAmountBHint.classList.remove('hint-error');
      btnDeleteGoal.classList.add('hidden');
    }

    openSheet('goal');
    setTimeout(() => goalNameInput.focus(), 350);
  }

  function updateGoalBHint() {
    const total = parseAmount($('#goal-total').value);
    const goalA = parseAmount($('#goal-amount-a').value);
    const hint = $('#goal-amount-b-hint');
    if (total > 0 && goalA > 0 && goalA < total) {
      hint.textContent = `${state.nicknameB}의 목표: ${formatDollar(total - goalA)}`;
      hint.classList.remove('hint-error');
    } else if (total > 0 && goalA >= total) {
      hint.textContent = `${state.nicknameA}의 목표는 총액보다 작아야 해요`;
      hint.classList.add('hint-error');
    } else {
      hint.textContent = `${state.nicknameB}의 목표: 미정`;
      hint.classList.remove('hint-error');
    }
  }

  $('#goal-total').addEventListener('input', updateGoalBHint);
  $('#goal-amount-a').addEventListener('input', updateGoalBHint);
  $('#overlay-goal').addEventListener('click', () => closeSheet('goal'));

  $('#form-goal').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#goal-name').value.trim();
    const total = parseAmount($('#goal-total').value);
    const goalA = parseAmount($('#goal-amount-a').value);
    if (!name || total <= 0 || goalA <= 0 || goalA >= total) return;

    const editId = $('#goal-edit-id').value;
    if (editId) {
      const goal = getGoalById(editId);
      if (goal) {
        goal.name = name;
        goal.totalAmount = total;
        goal.goalAmountA = goalA;
      }
    } else {
      const newGoal = { id: genId(), name, totalAmount: total, goalAmountA: goalA, logs: [] };
      state.goals.push(newGoal);
      state.currentGoalId = newGoal.id;
    }

    saveState();
    closeSheet('goal');

    // Refresh current view
    if ($('#screen-goals').classList.contains('active')) {
      renderGoalsList();
    } else {
      showScreen('main');
      renderDashboard();
    }
  });

  $('#btn-delete-goal').addEventListener('click', () => {
    const editId = $('#goal-edit-id').value;
    if (!editId) return;
    if (state.goals.length <= 1) {
      alert('마지막 꿈은 삭제할 수 없어요');
      return;
    }
    openConfirmDelete(editId, 'goal');
  });

  // ===================================================
  // DELETE CONFIRMATION
  // ===================================================
  let pendingDeleteId = null;
  let pendingDeleteType = null; // 'log' | 'goal'

  function openConfirmDelete(id, type) {
    pendingDeleteId = id;
    pendingDeleteType = type;
    $('#confirm-msg').textContent = type === 'goal' ? '이 꿈을 삭제할까요? 모든 기록이 사라져요.' : '이 기록을 삭제할까요?';
    $('#overlay-confirm').classList.add('active');
    $('#dialog-confirm').classList.add('active');
  }

  function closeConfirmDialog() {
    $('#overlay-confirm').classList.remove('active');
    $('#dialog-confirm').classList.remove('active');
    pendingDeleteId = null;
    pendingDeleteType = null;
  }

  $('#btn-confirm-cancel').addEventListener('click', closeConfirmDialog);
  $('#overlay-confirm').addEventListener('click', closeConfirmDialog);

  $('#btn-confirm-delete').addEventListener('click', () => {
    if (!pendingDeleteId) { closeConfirmDialog(); return; }

    if (pendingDeleteType === 'log') {
      const goal = getCurrentGoal();
      if (goal) {
        goal.logs = goal.logs.filter(l => l.id !== pendingDeleteId);
        saveState();
        renderDashboard();
      }
    } else if (pendingDeleteType === 'goal') {
      state.goals = state.goals.filter(g => g.id !== pendingDeleteId);
      if (state.currentGoalId === pendingDeleteId) {
        state.currentGoalId = state.goals[0]?.id || null;
      }
      saveState();
      closeSheet('goal');
      if ($('#screen-goals').classList.contains('active')) {
        renderGoalsList();
      } else {
        showScreen('main');
        renderDashboard();
      }
    }

    closeConfirmDialog();
  });

  // ===================================================
  // SETTINGS
  // ===================================================
  $('#btn-settings').addEventListener('click', () => {
    $('#edit-nickname-a').value = state.nicknameA;
    $('#edit-nickname-b').value = state.nicknameB;
    openSheet('settings');
  });

  $('#overlay-settings').addEventListener('click', () => closeSheet('settings'));

  $('#form-settings').addEventListener('submit', e => {
    e.preventDefault();
    const a = $('#edit-nickname-a').value.trim();
    const b = $('#edit-nickname-b').value.trim();
    if (a) state.nicknameA = a;
    if (b) state.nicknameB = b;
    saveState();
    closeSheet('settings');
    renderDashboard();
  });

  $('#btn-reset').addEventListener('click', () => {
    if (confirm('모든 데이터를 초기화할까요? 이 작업은 되돌릴 수 없습니다.')) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('dreamii_data');
      state = getDefaultState();
      closeSheet('settings');
      showScreen('onboarding');
    }
  });

  // ===================================================
  // SHEET HELPERS
  // ===================================================
  function openSheet(name) {
    $(`#overlay-${name}`).classList.add('active');
    $(`#sheet-${name}`).classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeSheet(name) {
    $(`#overlay-${name}`).classList.remove('active');
    $(`#sheet-${name}`).classList.remove('active');
    document.body.style.overflow = '';
  }

  // ESC to close
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    ['savings', 'expense', 'goal', 'settings'].forEach(name => {
      if ($(`#sheet-${name}`)?.classList.contains('active')) closeSheet(name);
    });
    if ($('#dialog-confirm').classList.contains('active')) closeConfirmDialog();
  });

  // ===================================================
  // CELEBRATION
  // ===================================================
  function celebrate() {
    const container = document.createElement('div');
    container.className = 'celebration';
    document.body.appendChild(container);
    const emojis = ['✨', '🌙', '☁️', '⭐', '🎉', '💫', '🌟'];
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      p.style.left = Math.random() * 100 + '%';
      p.style.top = 50 + Math.random() * 40 + '%';
      p.style.animationDelay = Math.random() * 0.5 + 's';
      p.style.fontSize = 16 + Math.random() * 16 + 'px';
      container.appendChild(p);
    }
    setTimeout(() => container.remove(), 2500);
  }

  // ===================================================
  // START
  // ===================================================
  initApp();
})();
