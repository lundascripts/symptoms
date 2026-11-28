if (!window._appInited) {
  window._appInited = true;

  document.addEventListener('DOMContentLoaded', () => {
    buildBristolButtons();
    buildEditBristolButtons();
    setNow('meal-dt');
    setNow('symptom-dt');
    setNow('medication-dt');
    switchTab('meal');
    renderHistory();
    renderMealFavoriteChips();
    renderMedicationChips();
    renderUsedTermsList();
    renderRecentSymptomChips();
    renderRecentSymptomsManageList();
    loadTodayNote();
    updateNotifStatus();
    scheduleReminders();
    document.querySelector('[data-filter="all"]').classList.add('active');
    initSwipe();
    autoSync();
    initBackButton();
    if (typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform()) {
      document.body.classList.add('is-native');
    }
  });
}

const TABS = ['meal', 'symptom', 'medication', 'note', 'history', 'mehr'];

function currentTabIndex() {
  return TABS.findIndex(t => document.getElementById('view-' + t)?.classList.contains('active'));
}

function initSwipe() {
  let startX = 0, startY = 0;
  const main = document.querySelector('main') || document.body;
  main.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  main.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const i = currentTabIndex();
    if (i === -1) return;
    if (dx < 0 && i < TABS.length - 1) switchTab(TABS[i + 1]);
    if (dx > 0 && i > 0) switchTab(TABS[i - 1]);
  }, { passive: true });
}

function handleBackButton() {
  // Priorität: spezifischstes Overlay zuerst schließen
  if (document.getElementById('confirm-modal').classList.contains('open')) {
    document.getElementById('confirm-modal').classList.remove('open');
    return;
  }
  if (document.getElementById('dt-picker-modal').classList.contains('open')) {
    closeDtPicker();
    return;
  }
  if (document.getElementById('edit-screen-meal').classList.contains('open') ||
      document.getElementById('edit-screen-symptom').classList.contains('open') ||
      document.getElementById('edit-screen-medication').classList.contains('open')) {
    closeEditModal();
    return;
  }
  if (document.getElementById('dish-modal').classList.contains('open')) {
    closeDishModal();
    return;
  }
  if (document.getElementById('export-modal').classList.contains('open')) {
    closeExport();
    return;
  }
  // Nichts offen: App minimieren (nur Android)
  if (typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform()) {
    Capacitor.Plugins.App?.minimizeApp?.();
  }
}

function initBackButton() {
  // Android Hardware-Zurück-Button (Capacitor)
  document.addEventListener('backbutton', e => {
    e.preventDefault();
    handleBackButton();
  });
}

function switchTab(tab) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.className = 'tab-btn');
  document.getElementById('view-' + tab).classList.add('active');
  document.querySelector('main')?.scrollTo(0, 0);
  const tabBtn = document.querySelector(`[data-tab="${tab}"]`);
  if (tabBtn) tabBtn.classList.add('active-' + tab);
  if (tab === 'meal')       { if (!document.getElementById('meal-dt').value) setNow('meal-dt'); renderMealFavoriteChips(); }
  if (tab === 'symptom')    { if (!document.getElementById('symptom-dt').value) setNow('symptom-dt'); }
  if (tab === 'medication') { if (!document.getElementById('medication-dt').value) setNow('medication-dt'); }
  if (tab === 'note')       setTimeout(loadTodayNote, 0);
  if (tab === 'history') renderHistory();
  if (tab === 'mehr')    { updateNotifStatus(); renderReminderList(); renderMealFollowupList(); renderSyncSection(); }
}

