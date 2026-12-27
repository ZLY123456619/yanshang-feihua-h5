/* ============================================================================
 * 《檐上飞花》音频引擎
 * 背景音乐：高保真古箫循环 MP3（assets/audio/bgm_xiao.mp3）
 * 工艺音效：纯 Web Audio API 实时合成（敲瓷 / 碎瓷 / 铁剪 / 贴瓷 / 盖印）
 * ============================================================================ */
(function () {
  "use strict";

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.userMuted = false;
      this.autoStarted = false;
      this.targetVol = 0.55;
      this.fadeTimer = null;

      this.bgm = new Audio("assets/audio/bgm_xiao.mp3");
      this.bgm.loop = true;
      this.bgm.preload = "auto";
      this.bgm.volume = 0;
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

    fadeTo(target, durationMs = 600, onDone) {
      if (this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      const start = this.bgm.volume;
      const steps = Math.max(1, Math.round(durationMs / 30));
      let count = 0;
      this.fadeTimer = setInterval(() => {
        count++;
        const p = Math.min(1, count / steps);
        this.bgm.volume = Math.max(0, Math.min(1, start + (target - start) * p));
        if (p >= 1) {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
          if (onDone) onDone();
        }
      }, 30);
    }

    startBgm() {
      try {
        const playPromise = this.bgm.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              this.fadeTo(this.targetVol, 650);
            })
            .catch(() => {});
        } else {
          this.fadeTo(this.targetVol, 650);
        }
      } catch (e) {}
    }

    stopBgm() {
      if (this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      this.bgm.pause();
      this.bgm.volume = 0;
    }

    toggle() {
      this.enabled = !this.enabled;
      this.autoStarted = true;
      if (this.enabled) {
        this.userMuted = false;
        this.ensureContext();
        this.startBgm();
        this.playChime(523.25, 0.06, 0.28);
      } else {
        this.userMuted = true;
        this.stopBgm();
      }
      return this.enabled;
    }

    autoUnlock() {
      if (!this.ctx) {
        this.ensureContext();
      }
    }

    autoStartOnce(onStateChange) {
      if (this.autoStarted || this.userMuted) return;
      this.autoStarted = true;
      this.enabled = true;
      this.ensureContext();
      const playPromise = this.bgm.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            this.fadeTo(this.targetVol, 800);
            if (onStateChange) onStateChange(true);
          })
          .catch(() => {
            this.enabled = false;
            this.autoStarted = false;
            if (onStateChange) onStateChange(false);
          });
      } else {
        this.fadeTo(this.targetVol, 800);
        if (onStateChange) onStateChange(true);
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

    playChime(freq = 880, vol = 0.07, dur = 0.42) {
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
        const amp = idx === 0 ? 0.1 : idx === 1 ? 0.05 : 0.026;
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
      ng.gain.setValueAtTime(0.16, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      noise.connect(hp);
      hp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);

      const freqs = [2450, 3120, 2080, 3580, 2760, 1890, 3340];
      freqs.forEach((f, i) => {
        const delay = 0.02 + i * 0.032 + Math.random() * 0.02;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + delay);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(0.05, now + delay + 0.003);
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
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      this.playChime(2180, 0.036, 0.12);
    }

    // 瓷片落位轻叩
    playPlaceTile() {
      if (!this.enabled) return;
      this.playPorcelainTap(2);
    }

    // 盖印与完成和弦
    playSealComplete() {
      if (!this.enabled) return;
      [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
        setTimeout(() => this.playPluck(f, 0.055, 1.05), i * 85);
      });
    }
  }

  window.soundEngine = new SoundEngine();
})();
