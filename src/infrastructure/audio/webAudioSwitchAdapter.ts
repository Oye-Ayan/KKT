import type { SwitchAudioPort } from '../../application/ports';

/**
 * Synthesizes a restrained, tactile mechanical switch click/thock using Web Audio API.
 * Zero external audio files; initializes lazily on first playback.
 */
export function createWebAudioSwitchAdapter(): SwitchAudioPort {
  let ctx: AudioContext | null = null;
  let noiseBuffer: AudioBuffer | null = null;

  function ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (!noiseBuffer) {
      const length = Math.floor(ctx.sampleRate * 0.025);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.28));
      }
      noiseBuffer = buffer;
    }
    return ctx;
  }

  return {
    playDown(isModifier: boolean) {
      const audio = ensureContext();
      if (!audio || !noiseBuffer) return;

      const now = audio.currentTime;

      // Short filtered transient click
      const noise = audio.createBufferSource();
      noise.buffer = noiseBuffer;

      const bandpass = audio.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(isModifier ? 1450 : 2100, now);
      bandpass.Q.setValueAtTime(1.8, now);

      const clickGain = audio.createGain();
      clickGain.gain.setValueAtTime(0.14, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

      noise.connect(bandpass);
      bandpass.connect(clickGain);
      clickGain.connect(audio.destination);
      noise.start(now);

      // Subtle low housing resonance ("thock")
      const osc = audio.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isModifier ? 135 : 185, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.03);

      const bodyGain = audio.createGain();
      bodyGain.gain.setValueAtTime(0.09, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

      osc.connect(bodyGain);
      bodyGain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    },

    playUp() {
      const audio = ensureContext();
      if (!audio || !noiseBuffer) return;

      const now = audio.currentTime;
      const noise = audio.createBufferSource();
      noise.buffer = noiseBuffer;

      const highpass = audio.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(2600, now);

      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

      noise.connect(highpass);
      highpass.connect(gain);
      gain.connect(audio.destination);
      noise.start(now);
    },

    dispose() {
      if (ctx && ctx.state !== 'closed') {
        void ctx.close();
      }
      ctx = null;
      noiseBuffer = null;
    },
  };
}
