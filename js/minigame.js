/**
 * 打工玩耍小游戏：接零食大作战（25秒触屏快节奏赚金币）
 */
(function (global) {
  class SnackCatchGame {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cb = callbacks || {};
      this.running = false;
      this.raf = null;
      this.lastTs = 0;

      this.width = 360;
      this.height = 540;
      this.petX = 180;
      this.targetX = 180;
      this.species = 'cat';
      this.accessory = 'none';

      this.timeLeft = 25;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.caughtCount = 0;
      this.items = [];
      this.floats = [];
      this.spawnAcc = 0;
      this.elapsed = 0;
      this.pointerActive = false;

      this._bindControls();
    }

    _bindControls() {
      const updatePointer = (clientX) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        this.targetX = Math.max(44, Math.min(this.width - 44, x));
      };

      this.canvas.addEventListener('pointerdown', (e) => {
        if (!this.running) return;
        this.pointerActive = true;
        updatePointer(e.clientX);
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.running || !this.pointerActive) return;
        updatePointer(e.clientX);
      });

      window.addEventListener('pointerup', () => {
        this.pointerActive = false;
      });

      // 桌面端键盘左右方向键支持
      window.addEventListener('keydown', (e) => {
        if (!this.running) return;
        if (e.key === 'ArrowLeft' || e.key === 'a') {
          this.targetX = Math.max(44, this.targetX - 38);
        } else if (e.key === 'ArrowRight' || e.key === 'd') {
          this.targetX = Math.min(this.width - 44, this.targetX + 38);
        }
      });
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(280, rect.width);
      this.height = Math.max(360, rect.height);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    start(species, accessory) {
      this.species = species || 'cat';
      this.accessory = accessory || 'none';
      this.resize();
      this.petX = this.width * 0.5;
      this.targetX = this.petX;
      this.timeLeft = 25;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.caughtCount = 0;
      this.items = [];
      this.floats = [];
      this.spawnAcc = 0;
      this.elapsed = 0;
      this.running = true;

      this.cb.onHud && this.cb.onHud({ timeLeft: 25, score: 0, combo: 0 });
      this.lastTs = performance.now();
      const loop = (ts) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
        this.lastTs = ts;
        this._update(dt);
        this._render();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
    }

    _spawnItem() {
      const r = Math.random();
      let item;
      if (r < 0.16) {
        // 躲避物：臭袜子/乌云
        item = { emoji: Math.random() < 0.6 ? '🧦' : '🌧️', good: false, pts: -6, speed: 190 + Math.random() * 70, size: 32 };
      } else if (r < 0.32) {
        // 金色大奖金币
        item = { emoji: '🪙', good: true, pts: 8, speed: 210 + Math.random() * 80, size: 30 };
      } else if (r < 0.44) {
        // 豪华蛋糕
        item = { emoji: '🍰', good: true, pts: 10, speed: 220 + Math.random() * 65, size: 34 };
      } else {
        const treats = this.species === 'cat' ? ['🐟', '🍤', '🍪'] : this.species === 'dog' ? ['🦴', '🍗', '🍪'] : ['🥕', '🍓', '🧁'];
        item = {
          emoji: treats[Math.floor(Math.random() * treats.length)],
          good: true,
          pts: 5,
          speed: 165 + Math.random() * 65,
          size: 32,
        };
      }
      item.x = 34 + Math.random() * (this.width - 68);
      item.y = -24;
      item.rot = (Math.random() - 0.5) * 0.5;
      this.items.push(item);
    }

    _update(dt) {
      this.elapsed += dt;
      this.timeLeft = Math.max(0, this.timeLeft - dt);

      // 宠物平滑跟随手指
      this.petX += (this.targetX - this.petX) * Math.min(1, dt * 15);

      // 随时间略微加快掉落节奏
      const interval = Math.max(0.36, 0.62 - this.elapsed * 0.01);
      this.spawnAcc += dt;
      if (this.spawnAcc >= interval) {
        this.spawnAcc = 0;
        this._spawnItem();
      }

      const petY = this.height - 96;
      const catchRadius = 48;

      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        it.y += it.speed * dt;
        const dx = it.x - this.petX;
        const dy = it.y - (petY - 12);

        if (Math.hypot(dx, dy) < catchRadius) {
          if (it.good) {
            this.combo += 1;
            this.maxCombo = Math.max(this.maxCombo, this.combo);
            this.caughtCount += 1;
            const bonus = this.combo >= 5 ? 2 : 0;
            const gain = it.pts + bonus;
            this.score += gain;
            this.floats.push({ text: `+${gain}`, x: it.x, y: it.y, color: '#E0701E', life: 1 });
            global.CozyAudio && global.CozyAudio.playCoin();
          } else {
            this.combo = 0;
            this.score = Math.max(0, this.score + it.pts);
            this.floats.push({ text: `${it.pts} 哎呀!`, x: it.x, y: it.y, color: '#D64550', life: 1 });
            global.CozyAudio && global.CozyAudio.playBad();
          }
          this.items.splice(i, 1);
          continue;
        }

        if (it.y > this.height + 30) {
          this.items.splice(i, 1);
        }
      }

      for (let i = this.floats.length - 1; i >= 0; i--) {
        const f = this.floats[i];
        f.y -= 48 * dt;
        f.life -= dt * 1.3;
        if (f.life <= 0) this.floats.splice(i, 1);
      }

      this.cb.onHud &&
        this.cb.onHud({
          timeLeft: Math.ceil(this.timeLeft),
          score: this.score,
          combo: this.combo,
        });

      if (this.timeLeft <= 0) {
        this.stop();
        const earnedCoins = Math.max(12, Math.round(this.score * 0.75) + 10);
        const earnedXp = Math.max(10, Math.round(this.caughtCount * 1.8) + 8);
        global.CozyAudio && global.CozyAudio.playSparkle();
        this.cb.onFinish &&
          this.cb.onFinish({
            score: this.score,
            caughtCount: this.caughtCount,
            maxCombo: this.maxCombo,
            earnedCoins,
            earnedXp,
          });
      }
    }

    _render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      // 温暖野餐草地天空背景
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#D4F0FF');
      bg.addColorStop(0.68, '#FFF5E1');
      bg.addColorStop(1, '#C5E8A8');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 蓬松白云
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      [
        [w * 0.22, 90, 22],
        [w * 0.74, 130, 26],
      ].forEach(([cx, cy, r]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.9, cy - 4, r * 1.1, 0, Math.PI * 2);
        ctx.arc(cx + r * 1.8, cy + 2, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });

      // 草地弧线
      ctx.fillStyle = '#A9DF88';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h + 14, w * 0.78, 108, 0, 0, Math.PI * 2);
      ctx.fill();

      // 掉落物
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const it of this.items) {
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot + Math.sin(this.elapsed * 4) * 0.1);
        ctx.font = `${it.size}px sans-serif`;
        ctx.fillText(it.emoji, 0, 0);
        ctx.restore();
      }
      ctx.restore();

      // 主角萌宠
      global.PetRenderer.drawPetCharacter(ctx, {
        species: this.species,
        x: this.petX,
        y: h - 94,
        scale: 0.68,
        time: this.elapsed,
        mood: this.combo >= 3 ? 'excited' : 'happy',
        accessory: this.accessory,
        clean: 100,
      });

      // 飘字反馈
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold 18px sans-serif';
      for (const f of this.floats) {
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.restore();
    }
  }

  global.SnackCatchGame = SnackCatchGame;
})(window);
