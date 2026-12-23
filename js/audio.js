/**
 * 治愈系合成音效引擎（Web Audio API）
 * 零外部音频文件依赖，兼容微信 iOS / Android 首次触碰自动解锁
 */
(function (global) {
  class CozyAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this._bindUnlock();
    }

    _bindUnlock() {
      const unlock = () => {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      };
      window.addEventListener('touchstart', unlock, { passive: true });
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('click', unlock, { passive: true });
    }

    setEnabled(val) {
      this.enabled = !!val;
    }

    _ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _tone(freqStart, freqEnd, duration, type = 'sine', gainPeak = 0.12, delay = 0) {
      const ctx = this._ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playPop() {
      this._tone(420, 680, 0.09, 'sine', 0.11);
    }

    playPet(species = 'cat') {
      if (species === 'cat') {
        // 软萌喵呜滑音
        this._tone(580, 820, 0.11, 'triangle', 0.1);
        this._tone(820, 640, 0.14, 'sine', 0.09, 0.09);
      } else if (species === 'dog') {
        // 轻快汪汪双音
        this._tone(340, 520, 0.08, 'triangle', 0.11);
        this._tone(380, 580, 0.09, 'triangle', 0.11, 0.11);
      } else {
        // 软糯兔兔啾啾
        this._tone(740, 1020, 0.09, 'sine', 0.09);
        this._tone(880, 1180, 0.08, 'sine', 0.08, 0.08);
      }
    }

    playEat() {
      this._tone(300, 180, 0.07, 'triangle', 0.11, 0);
      this._tone(340, 200, 0.07, 'triangle', 0.11, 0.12);
      this._tone(380, 240, 0.08, 'triangle', 0.11, 0.24);
    }

    playBubble() {
      const base = 480 + Math.random() * 260;
      this._tone(base, base * 1.45, 0.07, 'sine', 0.08);
    }

    playCoin() {
      this._tone(880, 880, 0.08, 'sine', 0.11, 0);
      this._tone(1318, 1318, 0.18, 'sine', 0.12, 0.07);
    }

    playBad() {
      this._tone(240, 140, 0.16, 'sawtooth', 0.07);
    }

    playSparkle() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, idx) => {
        this._tone(n, n * 1.02, 0.14, 'triangle', 0.09, idx * 0.065);
      });
    }

    playLevelUp() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((n, idx) => {
        this._tone(n, n, 0.16, 'triangle', 0.11, idx * 0.08);
      });
    }

    playSleep() {
      this._tone(440, 330, 0.22, 'sine', 0.08, 0);
      this._tone(330, 262, 0.28, 'sine', 0.07, 0.18);
    }

    playSplash() {
      this._tone(320, 620, 0.09, 'sine', 0.1, 0);
      this._tone(540, 280, 0.1, 'triangle', 0.08, 0.05);
    }

    playSizzle() {
      const ctx = this._ensure();
      if (!ctx) return;
      const bufSize = Math.floor(ctx.sampleRate * 0.06);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1800;
      const gain = ctx.createGain();
      gain.gain.value = 0.055;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    }
  }

  global.CozyAudio = new CozyAudio();
})(window);
