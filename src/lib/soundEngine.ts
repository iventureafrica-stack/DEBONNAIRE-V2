// Restrained cinematic ambient score + subtle African pentatonic pulse + measured voice-over narration.

class DebonnaireSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private kalimbaTimer: number | null = null;
  private isAudioRunning = false;
  private isMuted = true;
  private voiceEnabled = true;
  private stepIdx = 0;

  // Warm D-minor pentatonic frequencies (low-mid register for understated luxury)
  private readonly pentatonic = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33];

  public startAmbient(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.isAudioRunning) {
      this.setMuted(false);
      return;
    }

    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Warm low-pass filter so pad feels silky, orchestral, and restrained
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(340, ctx.currentTime);
    padFilter.Q.setValueAtTime(0.8, ctx.currentTime);
    padFilter.connect(master);

    // Subtle slow breathing modulation on filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    lfoGain.gain.setValueAtTime(95, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();

    // Warm cello-like D minor 9 harmonic bed (D2, A2, F3, E3)
    const freqs = [
      { f: 73.42, type: 'triangle' as OscillatorType, g: 0.22 },
      { f: 110.0, type: 'sine' as OscillatorType, g: 0.16 },
      { f: 174.61, type: 'triangle' as OscillatorType, g: 0.08 },
      { f: 220.0, type: 'sine' as OscillatorType, g: 0.07 },
    ];

    this.padOscs = [lfo];
    freqs.forEach(({ f, type, g }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      gain.gain.setValueAtTime(g, ctx.currentTime);
      osc.connect(gain);
      gain.connect(padFilter);
      osc.start();
      this.padOscs.push(osc);
    });

    // Subtle wooden kalimba / mbira-inspired ambient pulse
    const schedulePulse = () => {
      if (!this.ctx || !this.masterGain || this.isMuted) return;
      const pattern = [0, 3, 2, 4, 1, 3, 5, 2];
      const noteFreq = this.pentatonic[pattern[this.stepIdx % pattern.length]];
      this.stepIdx += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const noteGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteFreq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(noteFreq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.08, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.055, now + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

      osc.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 2.0);
      overtone.stop(now + 2.0);
    };

    this.isAudioRunning = true;
    this.isMuted = false;
    master.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 1.4);

    if (this.kalimbaTimer !== null) window.clearInterval(this.kalimbaTimer);
    schedulePulse();
    this.kalimbaTimer = window.setInterval(schedulePulse, 2100);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      if (muted) {
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.18);
      } else {
        if (this.ctx.state === 'suspended') void this.ctx.resume();
        this.masterGain.gain.setTargetAtTime(0.28, now, 0.35);
      }
    }
    if (muted) {
      this.stopSpeech();
    }
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stopSpeech();
    }
  }

  public speakChapter(text: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (this.isMuted || !this.voiceEnabled) return;

    this.stopSpeech();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.88;
    utterance.pitch = 0.92;
    utterance.volume = 0.88;

    const voices = window.speechSynthesis.getVoices();
    const preferredNames = [
      'Daniel',
      'Arthur',
      'Oliver',
      'George',
      'Google UK English Male',
      'Microsoft George',
      'Serena',
      'Kate',
      'Google UK English Female',
    ];
    let selected = voices.find((v) =>
      preferredNames.some((name) => v.name.toLowerCase().includes(name.toLowerCase()))
    );
    if (!selected) {
      selected = voices.find((v) => v.lang.startsWith('en-GB')) || voices.find((v) => v.lang.startsWith('en'));
    }
    if (selected) {
      utterance.voice = selected;
    }

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      // Gracefully ignore blocked autoplay speech errors
    }
  }

  public stopSpeech(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  public dispose(): void {
    this.stopSpeech();
    if (this.kalimbaTimer !== null) {
      window.clearInterval(this.kalimbaTimer);
      this.kalimbaTimer = null;
    }
    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // Already stopped
      }
    });
    this.padOscs = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.masterGain = null;
    this.isAudioRunning = false;
  }
}

export const soundEngine = new DebonnaireSoundEngine();
