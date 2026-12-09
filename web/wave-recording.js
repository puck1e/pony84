/**
 * WAVE Editor Recording Module — Inline Mic Recording
 * Integrates directly into existing WAVE editor modal
 *
 * Features:
 * - Live waveform rendering (red on canvas)
 * - Stereo VU meter with RMS/dB display
 * - Timer (MM:SS / 30.0)
 * - Auto-stop at 30s
 * - Preview after recording
 */

const WaveRecording = (() => {
  let mediaRecorder = null;
  let analyser = null;
  let recordingBuffer = [];
  let isRecording = false;
  let isPaused = false;
  let recordingStart = 0;
  let pausedTime = 0;
  let animationId = null;
  let currentAudioBuffer = null;

  const MAX_DURATION = 30; // seconds
  const SAMPLE_RATE = 48000;
  const WAVEFORM_COLOR = '#e9473b'; // red

  // DOM references
  const getElements = () => ({
    canvas: document.getElementById('waveCanvas'),
    recUI: document.getElementById('waveRecording'),
    timer: document.querySelector('.wave-rec-timer'),
    vuFill: document.querySelector('.wave-rec-vu-fill'),
    vuDb: document.querySelector('.wave-rec-db'),
    recMsg: document.getElementById('waveRecMsg'),
    buttons: document.getElementById('waveButtons'),
    recControls: document.getElementById('waveRecControls'),
    previewControls: document.getElementById('wavePreviewControls'),
    waveRead: document.querySelector('.wave-read'),
  });

  /**
   * Initialize recording module & attach event listeners
   */
  const init = () => {
    document.addEventListener('click', (e) => {
      if (e.target.dataset.act === 'waveRecStart') {
        startRecording();
      } else if (e.target.dataset.act === 'waveRecStop') {
        stopRecording();
      } else if (e.target.dataset.act === 'waveRecPause') {
        pauseRecording();
      } else if (e.target.dataset.act === 'waveRecCancel') {
        cancelRecording();
      } else if (e.target.dataset.act === 'waveRecImport') {
        importRecording();
      } else if (e.target.dataset.act === 'waveRecDiscard') {
        discardRecording();
      } else if (e.target.dataset.act === 'waveRecRetry') {
        retryRecording();
      }
    });
  };

  /**
   * Start recording from microphone
   */
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: SAMPLE_RATE
        }
      });

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: SAMPLE_RATE
      });

      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;

      const sourceNode = audioCtx.createMediaStreamSource(stream);
      sourceNode.connect(analyser);

      mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000
      });

      recordingBuffer = [];
      mediaRecorder.ondataavailable = (e) => {
        recordingBuffer.push(e.data);
      };

      mediaRecorder.onerror = (e) => {
        showRecMessage(`❌ Errore: ${e.error}`, true);
      };

      isRecording = true;
      isPaused = false;
      recordingStart = Date.now();
      pausedTime = 0;

      // Update UI
      showElements(true);
      startAnimationLoop(audioCtx);

      mediaRecorder.start();
    } catch (err) {
      showRecMessage(`❌ Permesso microfono rifiutato`, true);
    }
  };

  /**
   * Stop recording & show preview
   */
  const stopRecording = () => {
    if (!mediaRecorder || !isRecording) return;

    isRecording = false;
    mediaRecorder.stop();
    cancelAnimationFrame(animationId);

    mediaRecorder.onstop = async () => {
      const blob = new Blob(recordingBuffer, { type: 'audio/webm' });
      const arrayBuffer = await blob.arrayBuffer();

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: SAMPLE_RATE
      });

      try {
        currentAudioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

        // Truncate if > 30s
        if (currentAudioBuffer.duration > MAX_DURATION) {
          const truncated = audioCtx.createBuffer(
            currentAudioBuffer.numberOfChannels,
            Math.floor(SAMPLE_RATE * MAX_DURATION),
            SAMPLE_RATE
          );
          for (let i = 0; i < currentAudioBuffer.numberOfChannels; i++) {
            truncated.getChannelData(i).set(
              currentAudioBuffer.getChannelData(i).slice(0, Math.floor(SAMPLE_RATE * MAX_DURATION))
            );
          }
          currentAudioBuffer = truncated;
        }

        showPreview();
      } catch (err) {
        showRecMessage(`❌ Errore decodifica audio`, true);
      }

      // Cleanup stream
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    };
  };

  /**
   * Pause/Resume recording
   */
  const pauseRecording = () => {
    if (!mediaRecorder) return;

    if (isPaused) {
      mediaRecorder.resume();
      isPaused = false;
      recordingStart = Date.now() - pausedTime;
    } else {
      mediaRecorder.pause();
      isPaused = true;
      pausedTime = Date.now() - recordingStart;
    }
  };

  /**
   * Cancel recording & reset
   */
  const cancelRecording = () => {
    if (mediaRecorder && isRecording) {
      isRecording = false;
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
    cancelAnimationFrame(animationId);
    recordingBuffer = [];
    currentAudioBuffer = null;
    showElements(false);
  };

  /**
   * Import recording into current track sample
   */
  const importRecording = async () => {
    if (!currentAudioBuffer) return;

    // Store in app state (integrate with existing track.sample)
    if (window.ponyApp?.track?.sample) {
      window.ponyApp.track.sample.buffer = currentAudioBuffer;
      window.ponyApp.track.sample.duration = currentAudioBuffer.duration;
    }

    showRecMessage('✓ Registrazione importata', false);
    setTimeout(() => closeRecording(), 1000);
  };

  /**
   * Discard preview & go back to recording
   */
  const discardRecording = () => {
    currentAudioBuffer = null;
    showElements(false, 'preview');
  };

  /**
   * Retry recording
   */
  const retryRecording = () => {
    discardRecording();
    startRecording();
  };

  /**
   * Animation loop: update waveform, timer, VU meter
   */
  const startAnimationLoop = (audioCtx) => {
    const els = getElements();
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const timeDomain = new Uint8Array(analyser.fftSize);

    const animate = () => {
      analyser.getByteFrequencyData(dataArray);
      analyser.getByteTimeDomainData(timeDomain);

      // Draw waveform
      drawLiveWaveform(els.canvas, timeDomain);

      // Update VU meter
      const rms = calculateRMS(timeDomain);
      const db = 20 * Math.log10(Math.max(rms / 128, 1e-5));
      updateVUMeter(db, els.vuFill, els.vuDb);

      // Update timer
      const elapsed = isPaused ? pausedTime : (Date.now() - recordingStart);
      const seconds = elapsed / 1000;
      updateTimer(seconds, els.timer);

      // Auto-stop at 30s
      if (seconds >= MAX_DURATION) {
        stopRecording();
        return;
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();
  };

  /**
   * Draw live waveform on canvas (red)
   */
  const drawLiveWaveform = (canvas, timeDomain) => {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const mid = h / 2;

    // Clear
    ctx.fillStyle = '#1a1a1e';
    ctx.fillRect(0, 0, w, h);

    // Red waveform
    ctx.strokeStyle = WAVEFORM_COLOR;
    ctx.lineWidth = 2;
    ctx.beginPath();

    const step = Math.ceil(timeDomain.length / w);
    for (let i = 0; i < w; i++) {
      const sample = (timeDomain[i * step] - 128) / 128;
      const y = mid - sample * mid;
      if (i === 0) ctx.moveTo(i, y);
      else ctx.lineTo(i, y);
    }
    ctx.stroke();

    // Baseline
    ctx.strokeStyle = '#4a453e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(w, mid);
    ctx.stroke();
  };

  /**
   * Calculate RMS (Root Mean Square) for VU
   */
  const calculateRMS = (data) => {
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const sample = (data[i] - 128) / 128;
      sum += sample * sample;
    }
    return Math.sqrt(sum / data.length);
  };

  /**
   * Update VU meter display
   */
  const updateVUMeter = (db, fill, dbLabel) => {
    const normalized = Math.max(0, Math.min(1, (db + 60) / 60)); // -60dB to 0dB
    fill.style.width = (normalized * 100) + '%';
    dbLabel.textContent = db.toFixed(1) + ' dB';
  };

  /**
   * Update timer display
   */
  const updateTimer = (seconds, timerEl) => {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(1);
    timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(4, '0')} / ${MAX_DURATION}.0`;
  };

  /**
   * Show preview UI after recording stops
   */
  const showPreview = () => {
    const els = getElements();
    els.recUI.hidden = true;
    els.buttons.hidden = true;
    els.recControls.hidden = true;
    els.previewControls.hidden = false;
    els.waveRead.hidden = false;

    // Draw preview waveform (orange)
    drawPreviewWaveform(els.canvas, currentAudioBuffer);
    updateWaveReadDisplay(currentAudioBuffer);
  };

  /**
   * Draw preview waveform on canvas (orange)
   */
  const drawPreviewWaveform = (canvas, buffer) => {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const mid = h / 2;

    ctx.fillStyle = '#1a1a1e';
    ctx.fillRect(0, 0, w, h);

    if (!buffer) return;

    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / w);

    ctx.strokeStyle = '#e07b26'; // orange preview
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (let i = 0; i < w; i++) {
      const sample = data[i * step] || 0;
      const y = mid - sample * mid;
      if (i === 0) ctx.moveTo(i, y);
      else ctx.lineTo(i, y);
    }
    ctx.stroke();

    // Baseline
    ctx.strokeStyle = '#4a453e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(w, mid);
    ctx.stroke();
  };

  /**
   * Update wave-read display with preview metadata
   */
  const updateWaveReadDisplay = (buffer) => {
    const duration = buffer ? buffer.duration : 0;
    const sampleRate = SAMPLE_RATE;

    // Update DOM displays if they exist
    const durationEl = document.getElementById('wLen');
    if (durationEl) durationEl.textContent = duration.toFixed(3) + ' s';

    const endEl = document.getElementById('wEnd');
    if (endEl) endEl.textContent = duration.toFixed(3) + ' s';
  };

  /**
   * Show/hide recording UI sections
   */
  const showElements = (recording, mode = 'recording') => {
    const els = getElements();
    if (recording) {
      els.recUI.hidden = false;
      els.buttons.hidden = true;
      els.recControls.hidden = false;
      els.previewControls.hidden = true;
      els.waveRead.hidden = true;
    } else {
      els.recUI.hidden = true;
      els.buttons.hidden = false;
      els.recControls.hidden = true;
      els.previewControls.hidden = true;
      els.waveRead.hidden = false;
    }
  };

  /**
   * Close recording UI & reset
   */
  const closeRecording = () => {
    const waveEd = document.getElementById('waveEd');
    if (waveEd) waveEd.hidden = true;
    recordingBuffer = [];
    currentAudioBuffer = null;
  };

  /**
   * Show message in recording UI
   */
  const showRecMessage = (msg, isError = false) => {
    const els = getElements();
    if (els.recMsg) {
      els.recMsg.textContent = msg;
      els.recMsg.style.color = isError ? '#c9372c' : '#2a7f2f';
    }
  };

  return {
    init,
    isRecording: () => isRecording,
  };
})();

// Auto-init on DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => WaveRecording.init());
} else {
  WaveRecording.init();
}
