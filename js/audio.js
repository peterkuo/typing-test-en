/* TypingTest Web Audio API Mechanical Keyboard Synthesizer (Zero Audio Files!) */
(function (global) {
  'use strict';
  global.TypingTest = global.TypingTest || {};

  let ctx = null;
  let noiseBuffer = null;
  let profile = 'thocky'; // 'thocky' | 'creamy' | 'clicky' | 'typewriter' | 'off'

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const len = Math.floor(ctx.sampleRate * 0.06);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
      }
    }
    return ctx;
  }

  function playKey(isSpace, isError) {
    if (profile === 'off') return;
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    // Slight natural pitch variation per keystroke so it feels organic, never robotic
    const jitter = 0.94 + Math.random() * 0.12;

    if (isError) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.075);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.085);
      return;
    }

    if (profile === 'thocky') {
      // Deep resonant PBT keycap "thock"
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const baseFreq = isSpace ? 118 : 165;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.048);
      gain.gain.setValueAtTime(isSpace ? 0.24 : 0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.06);

      // Filtered keycap impact transient
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime((isSpace ? 520 : 880) * jitter, now);
      filter.Q.setValueAtTime(1.4, now);
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.14, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ac.destination);
      src.start(now);
    } else if (profile === 'creamy') {
      // Smooth, poppy lubricated linear switch
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime((isSpace ? 190 : 280) * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.035);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.045);

      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1500 * jitter, now);
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.09, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ac.destination);
      src.start(now);
    } else if (profile === 'clicky') {
      // Crisp blue-switch tactile click
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2200 * jitter, now);
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.18, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ac.destination);
      src.start(now);

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime((isSpace ? 420 : 620) * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.016);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.022);
    } else if (profile === 'typewriter') {
      // Vintage mechanical hammer strike
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime((isSpace ? 950 : 1850) * jitter, now);
      filter.Q.setValueAtTime(2.6, now);
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.26, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ac.destination);
      src.start(now);
    }
  }

  function playMilestone() {
    if (profile === 'off') return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5 E5 G5 soft chime
    notes.forEach((freq, idx) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.06, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.22);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.24);
    });
  }

  global.TypingTest.audio = {
    setProfile(p) {
      profile = p;
    },
    getProfile() {
      return profile;
    },
    playKey,
    playMilestone
  };
})(window);
