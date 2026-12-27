/* ============================================================================
 * 《檐上飞花》离线轻量音效引擎（纯 Web Audio API 合成，零外部音频依赖）
 * 支持：五声轻柔拨弦背景音 / 敲瓷三阶清脆声 / 碎瓷迸溅 / 铁剪咔嚓 / 贴瓷落位 / 朱印轻响
 * ============================================================================ */
(function () {
  "use strict";

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]; // C大调五声
      this.melody = [0, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 5, 4, 3, 2, 0];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.ensureContext();
        this.startBgm();
        this.playChime(523.25, 0.08, 0.35);
      } else {
        this.stopBgm();
      }
      return this.enabled;
    }

    autoUnlock() {
      if (!this.ctx) {
        this.ensureContext();
      }
    }

    startBgm() {
      this.stopBgm();
      if (!this.enabled) return;
      this.bgmTimer = window.setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
        const noteIdx = this.melody[this.bgmStep % this.melody.length];
        const freq = this.scale[noteIdx];
        this.playPluck(freq, 0.028, 1.35);
        if (this.bgmStep % 4 === 0) {
          this.playPluck(freq * 0.5, 0.02, 1.9);
        }
        this.bgmStep++;
      }, 920);
    }

    stopBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    playPluck(freq, vol = 0.05, dur = 0.9) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "triangle";
      osc2.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + dur);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + dur + 0.02);
      osc2.stop(now + dur + 0.02);
    }

    playChime(freq = 880, vol = 0.08, dur = 0.45) {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    // 清脆敲瓷声（step 1 -> 2 -> 3 音高与脆度递进）
    playPorcelainTap(step = 1) {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const base = step === 1 ? 1560 : step === 2 ? 1920 : 2360;
      [1, 1.48, 2.71].forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(base * ratio, now);
        osc.frequency.exponentialRampToValueAtTime(base * ratio * 0.96, now + 0.25);
        const amp = (idx === 0 ? 0.11 : idx === 1 ? 0.055 : 0.03);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(amp, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22 - idx * 0.04);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.28);
      });
    }

    // 碎瓷迸溅声
    playShatter() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Short filtered noise burst
      const bufSize = Math.floor(ctx.sampleRate * 0.22);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(2200, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.18, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      noise.connect(hp);
      hp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);

      // Sparkling falling porcelain shards
      const freqs = [2450, 3120, 2080, 3580, 2760, 1890, 3340];
      freqs.forEach((f, i) => {
        const delay = 0.02 + i * 0.032 + Math.random() * 0.02;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + delay);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(0.055, now + delay + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.2);
      });
    }

    // 弯口铁剪咔嚓声
    playSnip() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bufSize = Math.floor(ctx.sampleRate * 0.07);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.18));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(3400, now);
      bp.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      this.playChime(2180, 0.04, 0.12);
    }

    // 瓷片落位轻叩
    playPlaceTile() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.playPorcelainTap(2);
    }

    // 盖印与完成和弦
    playSealComplete() {
      if (!this.enabled) return;
      [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
        setTimeout(() => this.playPluck(f, 0.06, 1.15), i * 85);
      });
    }
  }

  window.soundEngine = new SoundEngine();
})();
