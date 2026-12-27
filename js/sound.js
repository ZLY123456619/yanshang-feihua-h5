/* 《檐上飞花》背景音乐控制（仅保留古箫循环配乐） */
(function () {
  "use strict";

  const bgm = new Audio("assets/audio/bgm_xiao.mp3");
  bgm.loop = true;
  bgm.preload = "auto";
  bgm.volume = 0;

  let playing = false;
  let userMuted = false;
  let autoTried = false;
  let fadeTimer = null;

  function fadeTo(target, ms) {
    if (fadeTimer) clearInterval(fadeTimer);
    const start = bgm.volume;
    const steps = Math.max(1, Math.round(ms / 35));
    let n = 0;
    fadeTimer = setInterval(() => {
      n++;
      const p = Math.min(1, n / steps);
      bgm.volume = start + (target - start) * p;
      if (p >= 1) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, 35);
  }

  function playMusic(cb) {
    const p = bgm.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        playing = true;
        fadeTo(0.5, 700);
        if (cb) cb(true);
      }).catch(() => {
        playing = false;
        if (cb) cb(false);
      });
    } else {
      playing = true;
      fadeTo(0.5, 700);
      if (cb) cb(true);
    }
  }

  function pauseMusic() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    bgm.pause();
    bgm.volume = 0;
    playing = false;
  }

  window.bgmPlayer = {
    toggle() {
      autoTried = true;
      if (playing) {
        userMuted = true;
        pauseMusic();
        return false;
      } else {
        userMuted = false;
        playMusic();
        return true;
      }
    },
    autoStart(cb) {
      if (autoTried || userMuted || playing) return;
      autoTried = true;
      playMusic(cb);
    },
  };
})();
