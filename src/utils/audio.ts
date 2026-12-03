/**
 * Web Audio API synthesizer for tactile retro Digivice & dice roll sound effects
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playDiceRollSound(enabled: boolean = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Multiple clattering clicks
  for (let i = 0; i < 7; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = i % 2 === 0 ? 'triangle' : 'square';
    osc.frequency.setValueAtTime(320 + Math.random() * 480, now + i * 0.05);
    osc.frequency.exponentialRampToValueAtTime(120 + Math.random() * 80, now + i * 0.05 + 0.04);

    gain.gain.setValueAtTime(0.12, now + i * 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + i * 0.05);
    osc.stop(now + i * 0.05 + 0.05);
  }
}

export function playDiceHitSound(enabled: boolean = true, isCritical: boolean = false, isFailure: boolean = false) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (isCritical) {
    // High digital celebration chime (Digivice evolution sound)
    const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + idx * 0.07);

      gain.gain.setValueAtTime(0.15, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.25);
    });
  } else if (isFailure) {
    // Low glitch fail tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.3);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  } else {
    // Solid digital landing thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.12);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.13);
  }
}

export function playTactileClick(enabled: boolean = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(440, now + 0.03);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.04);
}

export function playTimerTick(enabled: boolean = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(740, now);
  osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.05);
}

export function playTimerAlarmSound(enabled: boolean = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // 3 sharp urgent alarm pulses (Digivice turn timeout alert)
  const pulses = [
    { start: 0.0, freq: 880, duration: 0.12 },
    { start: 0.16, freq: 1174.66, duration: 0.14 },
    { start: 0.34, freq: 1760, duration: 0.28 },
    { start: 0.68, freq: 880, duration: 0.12 },
    { start: 0.84, freq: 1174.66, duration: 0.14 },
    { start: 1.02, freq: 1760, duration: 0.35 },
  ];

  pulses.forEach(({ start, freq, duration }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + start);

    gain.gain.setValueAtTime(0.22, now + start);
    gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + start);
    osc.stop(now + start + duration + 0.02);
  });
}

export function playExplodingDiceSound(enabled: boolean = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Crackling energetic burst of ascending tones for exploding D6
  const burstFreqs = [520, 659.25, 783.99, 1046.5, 1318.51];
  burstFreqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + idx * 0.04);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.3, now + idx * 0.04 + 0.12);

    gain.gain.setValueAtTime(0.12, now + idx * 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * 0.04);
    osc.stop(now + idx * 0.04 + 0.15);
  });
}

export function playDamageSound(enabled: boolean = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(70, now + 0.18);

  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.19);
}

export function playHealSound(enabled: boolean = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [440, 554.37, 659.25].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.06);

    gain.gain.setValueAtTime(0.12, now + idx * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * 0.06);
    osc.stop(now + idx * 0.06 + 0.16);
  });
}

export function playTypewriterBlip(enabled: boolean = true, index: number = 0) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // Ascending frequency as the word is typed
  const baseFreq = 520 + (index * 45);
  osc.type = 'square';
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.04);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.05);
}

export function playDigievolveFanfare(enabled: boolean = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Triumphant anime brass / synthesizer arpeggio
  const fanfareNotes = [
    { freq: 440, time: 0.0, dur: 0.15 },    // A4
    { freq: 554.37, time: 0.12, dur: 0.15 }, // C#5
    { freq: 659.25, time: 0.24, dur: 0.18 }, // E5
    { freq: 880, time: 0.38, dur: 0.45 },    // A5
    { freq: 1108.73, time: 0.65, dur: 0.6 }, // C#6 (held high triumphant chord)
  ];

  fanfareNotes.forEach(({ freq, time, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + time);

    gain.gain.setValueAtTime(0.18, now + time);
    gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + time);
    osc.stop(now + time + dur + 0.02);
  });
}

/**
 * Original 100% Web Audio API synthesized heroic retro-digital evolution theme.
 * Works fully offline without any third-party iframes or external streaming APIs.
 */
export interface SynthThemeController {
  stop: () => void;
  getElapsedMs: () => number;
  durationMs: number;
}

export function startDigitalEvolutionTheme(
  onComplete?: () => void
): SynthThemeController {
  const ctx = getAudioContext();
  const tempo = 152; // Energetic anime rock BPM
  const stepSec = 60 / tempo / 2; // 8th-note steps

  // Original heroic synth progression in E minor / G major (64 eighth-note steps ≈ 12.6s × 2 = ~25s)
  const leadNotes: (number | null)[] = [
    // Bar 1-2: Rising digital signal
    329.63, 392.0, 493.88, 659.25, 587.33, 659.25, 783.99, 659.25,
    587.33, 493.88, 523.25, 587.33, 659.25, null, 493.88, 587.33,
    // Bar 3-4: Driving heroic riff
    659.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 493.88,
    523.25, 587.33, 659.25, 783.99, 880.0, null, 783.99, 880.0,
    // Bar 5-6: Climax leap
    987.77, 987.77, 880.0, 783.99, 659.25, 783.99, 880.0, 987.77,
    1046.5, 987.77, 880.0, 783.99, 659.25, 587.33, 659.25, 783.99,
    // Bar 7-8: Triumphant finale
    880.0, 783.99, 659.25, 783.99, 987.77, 880.0, 987.77, 1174.66,
    1318.51, null, 1318.51, 1318.51, 1318.51, null, null, null,
  ];

  const bassNotes: number[] = [
    // Em - Em - C - D progression
    164.81, 164.81, 164.81, 164.81, 164.81, 164.81, 164.81, 164.81,
    130.81, 130.81, 130.81, 130.81, 146.83, 146.83, 146.83, 146.83,
    164.81, 164.81, 164.81, 164.81, 196.0, 196.0, 196.0, 196.0,
    130.81, 130.81, 130.81, 130.81, 146.83, 146.83, 146.83, 146.83,
    196.0, 196.0, 196.0, 196.0, 146.83, 146.83, 146.83, 146.83,
    130.81, 130.81, 130.81, 130.81, 164.81, 164.81, 164.81, 164.81,
    130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 196.0, 196.0,
    164.81, 164.81, 164.81, 164.81, 164.81, 164.81, 164.81, 164.81,
  ];

  const totalSteps = leadNotes.length;
  const durationMs = Math.round(totalSteps * stepSec * 1000);
  const startedAt = Date.now();
  let stopped = false;
  let currentStep = 0;
  let timerId: ReturnType<typeof setInterval> | null = null;
  let activeMasterGain: GainNode | null = null;

  if (ctx) {
    activeMasterGain = ctx.createGain();
    activeMasterGain.gain.setValueAtTime(0.32, ctx.currentTime);
    activeMasterGain.connect(ctx.destination);
  }

  const playStep = () => {
    if (stopped) return;
    if (currentStep >= totalSteps) {
      cleanup();
      if (onComplete) onComplete();
      return;
    }

    if (ctx && activeMasterGain) {
      const now = ctx.currentTime;
      const leadFreq = leadNotes[currentStep];
      const bassFreq = bassNotes[currentStep % bassNotes.length];

      // 1. Lead synth voice
      if (leadFreq) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(leadFreq, now);

        const noteDur = currentStep >= totalSteps - 6 ? stepSec * 2.2 : stepSec * 0.92;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + noteDur);

        osc.connect(gain);
        gain.connect(activeMasterGain);
        osc.start(now);
        osc.stop(now + noteDur + 0.02);
      }

      // 2. Driving pulse bassline
      if (currentStep < totalSteps - 3) {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(bassFreq, now);

        bassGain.gain.setValueAtTime(0.22, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepSec * 0.85);

        bassOsc.connect(bassGain);
        bassGain.connect(activeMasterGain);
        bassOsc.start(now);
        bassOsc.stop(now + stepSec * 0.88);
      }

      // 3. Rhythmic digital kick/hi-hat accent
      if (currentStep % 2 === 0 && currentStep < totalSteps - 4) {
        const percOsc = ctx.createOscillator();
        const percGain = ctx.createGain();
        const isKick = currentStep % 4 === 0;
        percOsc.type = isKick ? 'sine' : 'square';
        percOsc.frequency.setValueAtTime(isKick ? 140 : 1200, now);
        percOsc.frequency.exponentialRampToValueAtTime(isKick ? 42 : 400, now + 0.06);

        percGain.gain.setValueAtTime(isKick ? 0.24 : 0.04, now);
        percGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

        percOsc.connect(percGain);
        percGain.connect(activeMasterGain);
        percOsc.start(now);
        percOsc.stop(now + 0.08);
      }
    }

    currentStep++;
  };

  const cleanup = () => {
    stopped = true;
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    if (activeMasterGain && ctx) {
      try {
        activeMasterGain.gain.cancelScheduledValues(ctx.currentTime);
        activeMasterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
      } catch {
        // Safe cleanup
      }
    }
  };

  playStep();
  timerId = setInterval(playStep, Math.round(stepSec * 1000));

  return {
    stop: cleanup,
    getElapsedMs: () => Math.min(durationMs, Date.now() - startedAt),
    durationMs,
  };
}



