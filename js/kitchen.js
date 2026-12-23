/**
 * 暖暖小厨房 · 互动做饭系统
 * 包含：灵魂酸笋螺蛳粉、蒜蓉十三香小龙虾拌面、夜市灵魂烤冷面、浓香麻酱麻辣烫
 * 交互流程：选菜谱 → 依次下料（带入锅飞溅动画与音效）→ 手指滑锅翻炒/搅匀出锅 → 投喂宠物或摆摊卖金币
 */
(function (global) {
  const RECIPES = [
    {
      id: 'luosifen',
      name: '灵魂酸笋螺蛳粉',
      emoji: '🍜',
      tag: '爆款招牌',
      brothColor: '#E55A3C',
      brothRim: '#FF8F66',
      hunger: 46,
      mood: 26,
      xp: 24,
      sellCoins: 42,
      petLine: '吸溜吸溜～这口酸笋配脆腐竹太上头啦！香迷糊了🍜✨',
      desc: '酸辣鲜香、酸笋脆腐竹拉满！投喂超满足，摆摊秒售罄',
      ingredients: [
        { emoji: '🦴', name: '螺蛳骨汤' },
        { emoji: '🍜', name: '爽滑米粉' },
        { emoji: '🎋', name: '灵魂酸笋' },
        { emoji: '🧈', name: '酥脆腐竹' },
        { emoji: '🥜', name: '香酥花生' },
        { emoji: '🌶️', name: '秘制红油' },
      ],
      stirHint: '🔥 用手指在锅里画圈搅拌，把灵魂红油和酸笋煮出浓郁香味！',
    },
    {
      id: 'crayfish_noodle',
      name: '小龙虾拌面',
      emoji: '🦞',
      tag: '夜宵顶流',
      brothColor: '#C9382B',
      brothRim: '#F26B4E',
      hunger: 50,
      mood: 30,
      xp: 28,
      sellCoins: 50,
      petLine: '呜哇！！满满蒜蓉十三香小龙虾裹满面条，主人是米其林大厨吧🦞💛',
      desc: '红亮虾油裹满劲道拉面，一口爆汁，夜宵摊最贵招牌！',
      ingredients: [
        { emoji: '🧄', name: '爆香蒜蓉' },
        { emoji: '🌶️', name: '十三香料' },
        { emoji: '🦞', name: '鲜活龙虾' },
        { emoji: '🍜', name: '劲道拉面' },
        { emoji: '🥬', name: '翠绿小青菜' },
        { emoji: '🧅', name: '香葱点缀' },
      ],
      stirHint: '🔥 快速来回滑动颠勺翻炒，让浓郁蒜蓉虾油均匀裹住每根面条！',
    },
    {
      id: 'kaolengmian',
      name: '夜市烤冷面',
      emoji: '🌯',
      tag: '街头人气',
      brothColor: '#D98B3B',
      brothRim: '#F5B864',
      hunger: 38,
      mood: 24,
      xp: 20,
      sellCoins: 36,
      petLine: '焦香软糯还有大脆肠！甜辣酱刷得刚刚好，太幸福啦🌯💕',
      desc: '铁板打蛋卷烤肠，刷满秘制酸甜辣酱，香气飘出一条街',
      ingredients: [
        { emoji: '🫓', name: '冷面面皮' },
        { emoji: '🥚', name: '现打鸡蛋' },
        { emoji: '🌭', name: '爆汁烤肠' },
        { emoji: '🍯', name: '秘制酱料' },
        { emoji: '🧅', name: '洋葱碎' },
        { emoji: '🌿', name: '灵魂香菜' },
      ],
      stirHint: '🔥 左右滑动铁板铲翻面切块，把酱汁烤得滋滋冒香！',
    },
    {
      id: 'malatang',
      name: '浓香麻酱麻辣烫',
      emoji: '🍲',
      tag: '暖胃治愈',
      brothColor: '#D97B48',
      brothRim: '#F5AE78',
      hunger: 44,
      mood: 25,
      xp: 22,
      sellCoins: 40,
      petLine: '咕嘟咕嘟好暖和呀～肥牛卷蘸满厚厚麻酱简直绝了🍲🔥',
      desc: '肥牛鱼丸配娃娃菜，淋上三大勺浓香麻酱，暖心又暖胃',
      ingredients: [
        { emoji: '🥛', name: '浓郁骨汤' },
        { emoji: '🥩', name: '鲜嫩肥牛' },
        { emoji: '🍢', name: '爆汁鱼丸' },
        { emoji: '🥬', name: '甜脆青菜' },
        { emoji: '🍄', name: '鲜嫩金针菇' },
        { emoji: '🥜', name: '灵魂麻酱' },
      ],
      stirHint: '🔥 在锅中画圈搅匀浓郁麻酱，滚烫咕嘟马上出锅！',
    },
  ];

  class CozyKitchen {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cb = callbacks || {};

      this.active = false;
      this.recipe = null;
      this.phase = 'ingredients'; // ingredients | stir | done
      this.addedIndices = new Set();
      this.potItems = []; // { emoji, angle, dist, scale, targetScale, yOffset }
      this.flyingItems = []; // { emoji, sx, sy, ex, ey, t }
      this.steams = [];
      this.sparks = [];

      this.stirProgress = 0;
      this.stirSpeed = 0;
      this.swirlAngle = 0;
      this.time = 0;
      this.raf = null;
      this.lastTs = 0;

      this.width = 340;
      this.height = 250;
      this._dragging = false;
      this._lastPt = null;

      this._bindCanvas();
    }

    _bindCanvas() {
      const handleStir = (e) => {
        if (!this.active || this.phase !== 'stir') return;
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const dist = this._lastPt ? Math.hypot(x - this._lastPt.x, y - this._lastPt.y) : 16;
        this._lastPt = { x, y };

        if (dist > 4) {
          const gain = Math.min(5.5, dist * 0.16);
          this.stirProgress = Math.min(100, this.stirProgress + gain);
          this.stirSpeed = Math.min(10, this.stirSpeed + 1.8);
          this._spawnSpark(x, y);
          if (Math.random() < 0.35 && global.CozyAudio) {
            global.CozyAudio.playSizzle();
          }
          this.cb.onStirProgress && this.cb.onStirProgress(Math.round(this.stirProgress));
          if (this.stirProgress >= 100) {
            this.phase = 'done';
            global.CozyAudio && global.CozyAudio.playSparkle();
            for (let i = 0; i < 14; i++) {
              this._spawnSpark(this.width * 0.5 + (Math.random() - 0.5) * 140, this.height * 0.52 + (Math.random() - 0.5) * 70, true);
            }
            this.cb.onDishDone && this.cb.onDishDone(this.recipe);
          }
        }
      };

      this.canvas.addEventListener('pointerdown', (e) => {
        if (!this.active) return;
        this._dragging = true;
        this._lastPt = null;
        if (this.phase === 'stir') handleStir(e);
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!this._dragging || !this.active) return;
        if (this.phase === 'stir') handleStir(e);
      });

      window.addEventListener('pointerup', () => {
        this._dragging = false;
        this._lastPt = null;
      });
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(260, rect.width);
      this.height = Math.max(210, rect.height);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    startRecipe(recipeId) {
      this.recipe = RECIPES.find((r) => r.id === recipeId) || RECIPES[0];
      this.phase = 'ingredients';
      this.addedIndices = new Set();
      this.potItems = [];
      this.flyingItems = [];
      this.steams = [];
      this.sparks = [];
      this.stirProgress = 0;
      this.stirSpeed = 0;
      this.active = true;

      this.resize();
      this.lastTs = performance.now();
      if (!this.raf) {
        const loop = (ts) => {
          if (!this.active) return;
          const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
          this.lastTs = ts;
          this._update(dt);
          this._render();
          this.raf = requestAnimationFrame(loop);
        };
        this.raf = requestAnimationFrame(loop);
      }
    }

    stop() {
      this.active = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
    }

    addIngredient(index) {
      if (!this.active || this.phase !== 'ingredients') return false;
      if (this.addedIndices.has(index)) return false;
      const ing = this.recipe.ingredients[index];
      if (!ing) return false;

      this.addedIndices.add(index);
      const cx = this.width * 0.5;
      const cy = this.height * 0.56;
      const ang = (index / this.recipe.ingredients.length) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 16 + (index % 3) * 16;

      this.flyingItems.push({
        emoji: ing.emoji,
        sx: cx + (Math.random() - 0.5) * 140,
        sy: this.height + 20,
        ex: cx + Math.cos(ang) * dist,
        ey: cy + Math.sin(ang) * dist * 0.55,
        ang,
        dist,
        t: 0,
      });

      global.CozyAudio && global.CozyAudio.playSplash();

      if (this.addedIndices.size >= this.recipe.ingredients.length) {
        setTimeout(() => {
          if (!this.active) return;
          this.phase = 'stir';
          this.cb.onReadyToStir && this.cb.onReadyToStir(this.recipe);
        }, 380);
      }
      return true;
    }

    _spawnSpark(x, y, celebrate = false) {
      const icons = celebrate ? ['✨', '🌟', '😋', '🔥'] : ['✨', '💨', '🔥'];
      this.sparks.push({
        text: icons[Math.floor(Math.random() * icons.length)],
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * (celebrate ? 90 : 40),
        vy: -35 - Math.random() * (celebrate ? 75 : 40),
        life: 1,
        size: celebrate ? 20 : 16,
      });
    }

    _update(dt) {
      this.time += dt;
      this.stirSpeed = Math.max(0.5, this.stirSpeed - dt * 5);
      this.swirlAngle += dt * (this.phase === 'stir' ? this.stirSpeed * 1.1 : 0.45);

      // 飞入锅中的食材
      for (let i = this.flyingItems.length - 1; i >= 0; i--) {
        const f = this.flyingItems[i];
        f.t += dt * 3.4;
        if (f.t >= 1) {
          this.potItems.push({
            emoji: f.emoji,
            angle: f.ang,
            dist: f.dist,
            bounce: 1,
          });
          this._spawnSpark(f.ex, f.ey);
          this.flyingItems.splice(i, 1);
        }
      }

      for (const item of this.potItems) {
        item.bounce = Math.max(0, item.bounce - dt * 3.5);
      }

      // 锅内袅袅热气
      const steamRate = this.phase === 'stir' ? 5.5 : 2.2;
      if (Math.random() < dt * steamRate) {
        this.steams.push({
          x: this.width * 0.5 + (Math.random() - 0.5) * 120,
          y: this.height * 0.48,
          r: 10 + Math.random() * 12,
          vy: -26 - Math.random() * 20,
          life: 1,
        });
      }
      for (let i = this.steams.length - 1; i >= 0; i--) {
        const s = this.steams[i];
        s.y += s.vy * dt;
        s.x += Math.sin(this.time * 3 + i) * 10 * dt;
        s.r += dt * 8;
        s.life -= dt * 0.72;
        if (s.life <= 0) this.steams.splice(i, 1);
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 1.25;
        if (p.life <= 0) this.sparks.splice(i, 1);
      }
    }

    _render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = w * 0.5;
      const cy = h * 0.57;

      ctx.clearRect(0, 0, w, h);

      // 温馨手绘厨房瓷砖背景
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#FFF4E2');
      bg.addColorStop(1, '#FCE2C4');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 柔和方格小瓷砖线
      ctx.strokeStyle = 'rgba(220, 178, 134, 0.25)';
      ctx.lineWidth = 1.2;
      for (let gx = 0; gx < w; gx += 36) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h * 0.72); ctx.stroke();
      }
      for (let gy = 0; gy < h * 0.72; gy += 36) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      // 灶台台面
      ctx.fillStyle = '#E8C5A0';
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      ctx.strokeStyle = '#CFA376';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, h * 0.72); ctx.lineTo(w, h * 0.72); ctx.stroke();

      // 炉灶小火苗（在锅底跳动）
      const flameBoost = this.phase === 'stir' ? 1.3 : 0.9;
      for (let i = -2; i <= 2; i++) {
        const fx = cx + i * 24;
        const fy = cy + 62;
        const fh = (12 + Math.sin(this.time * 14 + i * 1.7) * 4) * flameBoost;
        ctx.fillStyle = '#FF7B42';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 7, fh * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.ellipse(fx, fy + 2, 3.5, fh * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 锅耳把手
      ctx.fillStyle = '#533B2E';
      ctx.beginPath();
      ctx.roundRect(cx - 122, cy - 12, 26, 18, 9);
      ctx.roundRect(cx + 96, cy - 12, 26, 18, 9);
      ctx.fill();

      // 锅体外壁
      ctx.fillStyle = '#6A4E42';
      ctx.strokeStyle = '#4A342B';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 16, 102, 56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 锅口外沿
      ctx.fillStyle = '#FFF9F2';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 104, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 锅内浓香汤底/酱汁
      const rec = this.recipe;
      const brothGrad = ctx.createRadialGradient(cx, cy - 4, 10, cx, cy, 94);
      brothGrad.addColorStop(0, rec.brothRim);
      brothGrad.addColorStop(1, rec.brothColor);
      ctx.fillStyle = brothGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 94, 44, 0, 0, Math.PI * 2);
      ctx.fill();

      // 咕嘟冒泡圆圈
      ctx.strokeStyle = 'rgba(255, 245, 224, 0.55)';
      ctx.lineWidth = 2;
      for (let b = 0; b < 5; b++) {
        const phase = (this.time * 1.4 + b * 0.43) % 1;
        const bx = cx + Math.cos(b * 2.1) * 52;
        const by = cy + Math.sin(b * 2.1) * 20;
        ctx.globalAlpha = 1 - phase;
        ctx.beginPath();
        ctx.arc(bx, by, 4 + phase * 11, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 锅内翻滚的食材
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const it of this.potItems) {
        const a = it.angle + this.swirlAngle;
        const ix = cx + Math.cos(a) * it.dist;
        const iy = cy + Math.sin(a) * it.dist * 0.48 - it.bounce * 14;
        ctx.font = '28px sans-serif';
        ctx.fillText(it.emoji, ix, iy);
      }

      // 飞入中的抛物线食材
      for (const f of this.flyingItems) {
        const t = Math.min(1, f.t);
        const fx = f.sx + (f.ex - f.sx) * t;
        const fy = f.sy + (f.ey - f.sy) * t - Math.sin(t * Math.PI) * 90;
        ctx.font = '32px sans-serif';
        ctx.fillText(f.emoji, fx, fy);
      }
      ctx.restore();

      // 翻炒阶段显示木勺动画
      if (this.phase === 'stir') {
        ctx.save();
        const spoonX = cx + Math.cos(this.swirlAngle * 1.4) * 34;
        const spoonY = cy + Math.sin(this.swirlAngle * 1.4) * 14;
        ctx.translate(spoonX, spoonY);
        ctx.rotate(0.45 + Math.sin(this.time * 8) * 0.14);
        ctx.fillStyle = '#D99B58';
        ctx.strokeStyle = '#533B2E';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(-5, -72, 10, 68, 5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 袅袅白气
      ctx.save();
      for (const s of this.steams) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(s.life * 0.42).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 香气火花
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const p of this.sparks) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.font = `${p.size}px sans-serif`;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }
  }

  global.CozyKitchenEngine = {
    RECIPES,
    CozyKitchen,
  };
})(window);
