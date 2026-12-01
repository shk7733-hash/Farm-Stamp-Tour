/**
 * Farm Stamp Tour - Optional Web Audio Sound Effects (PRD F14)
 */
(function (global) {
  let muted = localStorage.getItem('farm_sound_muted') === 'true';
  let audioCtx = null;

  function getCtx() {
    if (muted) return null;
    const AudioContext = global.AudioContext || global.webkitAudioContext;
    if (!AudioContext) return null;
    if (!audioCtx) {
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, startOffset, duration, type = 'sine', volume = 0.14) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const Sound = {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      localStorage.setItem('farm_sound_muted', String(muted));
      return muted;
    },
    playStamp() {
      playTone(523.25, 0, 0.14, 'triangle', 0.16); // C5
      playTone(659.25, 0.1, 0.16, 'triangle', 0.16); // E5
      playTone(783.99, 0.2, 0.26, 'triangle', 0.18); // G5
    },
    playComplete() {
      playTone(523.25, 0, 0.14, 'triangle', 0.16);
      playTone(659.25, 0.12, 0.14, 'triangle', 0.16);
      playTone(783.99, 0.24, 0.14, 'triangle', 0.16);
      playTone(1046.5, 0.36, 0.4, 'triangle', 0.2);
    },
    playError() {
      playTone(280, 0, 0.14, 'sine', 0.12);
      playTone(220, 0.12, 0.18, 'sine', 0.12);
    },
  };

  global.FarmSound = Sound;
})(window);
