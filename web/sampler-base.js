/**
 * PONY84 Tab Sampler - Base Sheet Controller (PHASE 1)
 * Handles sampler sheet open/close, tab switching, and UI state
 * 
 * Features:
 * - Open/close sampler sheet via data-act="sampler"
 * - Tab navigation (MIC, TAB, URL, FILE)
 * - Destination track selector
 * - Preview metadata display
 */

const SamplerUI = (() => {
  const sheet = document.getElementById('samplerSheet');
  const tabs = Array.from(document.querySelectorAll('[data-act="samplerTab"]'));
  const tabPanels = document.querySelectorAll('.sampler-tab-panel');
  const waveBox = document.getElementById('samplerWaveBox');
  const metaDisplay = document.getElementById('samplerMeta');
  const importSection = document.getElementById('samplerImportSection');

  let currentTab = 'mic';
  let previewAudioBuffer = null;

  // ============ Public API ============

  function openSheet() {
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    setTab('mic'); // Default to MIC tab
  }

  function closeSheet() {
    sheet.hidden = true;
    document.body.style.overflow = '';
    clearPreview();
  }

  function setTab(tabName) {
    if (!['mic', 'tab', 'url', 'file'].includes(tabName)) return;

    // Update button states
    tabs.forEach(btn => {
      const isSelected = btn.dataset.tab === tabName;
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.classList.toggle('active', isSelected);
    });

    // Show/hide panels
    tabPanels.forEach(panel => {
      const panelName = panel.id.replace('samplerTab-', '');
      panel.hidden = panelName !== tabName;
    });

    currentTab = tabName;
  }

  function showPreview(audioBuffer, durationSeconds) {
    previewAudioBuffer = audioBuffer;

    // Show waveform (placeholder - will be implemented in later phases)
    waveBox.hidden = false;
    metaDisplay.hidden = false;
    importSection.hidden = false;

    // Update metadata
    document.getElementById('samplerDuration').textContent = durationSeconds.toFixed(2) + ' s';
    document.getElementById('samplerSampleRate').textContent = 
      audioBuffer.sampleRate === 48000 ? '48 kHz' : (audioBuffer.sampleRate / 1000) + ' kHz';

    // Auto-select destination if on SAMPLE track
    const trackSelect = document.getElementById('samplerTrackSelect');
    if (trackSelect && currentTrack !== undefined) {
      trackSelect.value = currentTrack;
    }
  }

  function clearPreview() {
    previewAudioBuffer = null;
    waveBox.hidden = true;
    metaDisplay.hidden = true;
    importSection.hidden = true;
  }

  function getDestinationTrack() {
    const trackSelect = document.getElementById('samplerTrackSelect');
    return parseInt(trackSelect?.value || '0', 10);
  }

  function showMessage(tabName, message, isError = false) {
    const msgEl = document.getElementById(`sampler${tabName.charAt(0).toUpperCase() + tabName.slice(1)}Msg`);
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.style.color = isError ? 'var(--red, #e9473b)' : 'var(--green, #4ade80)';
    }
  }

  // ============ Event Handlers ============

  function handleTabChange(evt) {
    const tabName = evt.target.dataset.tab;
    setTab(tabName);
  }

  function handleClose() {
    closeSheet();
  }

  // ============ Initialization ============

  function init() {
    // Wire up tab buttons
    tabs.forEach(btn => {
      btn.addEventListener('click', handleTabChange);
    });

    // Wire up close button
    document.querySelector('[data-act="samplerClose"]')?.addEventListener('click', handleClose);

    // Global action handlers (will be connected to main app dispatcher)
    window.samplerActions = {
      sampler: openSheet,
      samplerClose: closeSheet,
      samplerTab: handleTabChange,
    };

    console.log('✓ Sampler UI initialized (PHASE 1: Sheet & Tabs)');
  }

  // Auto-init when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    openSheet,
    closeSheet,
    setTab,
    showPreview,
    clearPreview,
    getDestinationTrack,
    showMessage,
    getCurrentTab: () => currentTab,
    getPreviewBuffer: () => previewAudioBuffer,
  };
})();
