/**
 * 治愈手绘风萌宠与温馨小屋渲染引擎（高分屏 Canvas 2D · 超萌软糯升级版）
 * 支持：小橘猫 (cat) / 小柯基 (dog) / 垂耳兔 (bunny)
 * 特性：日系软糯麻薯三头身比例、水润果冻星光大眼、绒毛渐变高光、粉嫩小肉垫、
 *      歪头呼吸眨眼、睡觉鼻涕泡、洗澡泡泡帽、实时昼夜窗景与可装扮小屋
 */
(function (global) {
  // 兼容旧版微信内置浏览器（补充 Canvas roundRect polyfill）
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const radius = Math.min(typeof r === 'number' ? r : (Array.isArray(r) ? r[0] : 0), Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + radius, y);
      this.arcTo(x + w, y, x + w, y + h, radius);
      this.arcTo(x + w, y + h, x, y + h, radius);
      this.arcTo(x, y + h, x, y, radius);
      this.arcTo(x, y, x + w, y, radius);
      this.closePath();
      return this;
    };
  }

  const INK = '#5C3D2E';

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  /**
   * 绘制水润果冻星光大眼
   */
  function drawKawaiiEye(ctx, x, y, opts) {
    const { mood, blink, species, time } = opts;
    ctx.save();
    ctx.translate(x, y);

    if (mood === 'sleep') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 1, 8.5, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
      // 小睫毛
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x < 0 ? -8 : 8, 5);
      ctx.lineTo(x < 0 ? -11 : 11, 7.5);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (mood === 'love' || mood === 'bath' || mood === 'excited') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 5.5, 9, 1.16 * Math.PI, 1.84 * Math.PI);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8.5, 1);
      ctx.quadraticCurveTo(0, 3.5, 8.5, 1);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const rX = 9.2;
    const rY = mood === 'sad' ? 8.2 : 10.2;

    // 1. 深可可果冻虹膜渐变
    const eyeGrad = ctx.createLinearGradient(0, -rY, 0, rY);
    if (species === 'bunny') {
      eyeGrad.addColorStop(0, '#4A2B2B');
      eyeGrad.addColorStop(0.65, '#6B3640');
      eyeGrad.addColorStop(1, '#B85D6E');
    } else if (species === 'cat') {
      eyeGrad.addColorStop(0, '#3B2318');
      eyeGrad.addColorStop(0.62, '#5C3824');
      eyeGrad.addColorStop(1, '#B5733D');
    } else {
      eyeGrad.addColorStop(0, '#362118');
      eyeGrad.addColorStop(0.68, '#593727');
      eyeGrad.addColorStop(1, '#9E6440');
    }
    ctx.fillStyle = eyeGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rX, rY, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 下半部柔和反光月牙
    ctx.fillStyle = species === 'bunny' ? 'rgba(255, 198, 214, 0.55)' : 'rgba(255, 224, 178, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, rY * 0.45, rX * 0.62, rY * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. 灵动双高光（一大一小）
    const twinkle = Math.sin(time * 4.5) * 0.35;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-3.2, -3.8, 3.6 + twinkle * 0.4, 4.1 + twinkle * 0.4, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(3.4, 3.0, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // 微小星光点
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(2.8, -4.2, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // 4. 俏皮外眼角小睫毛
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    const side = x < 0 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(side * (rX - 1), -3);
    ctx.lineTo(side * (rX + 2.8), -5.2);
    ctx.stroke();

    // 委屈小眉毛
    if (mood === 'sad') {
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(side * 9, -12.5);
      ctx.lineTo(side * -4, -15);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * 绘制带粉嫩小肉垫的圆滚滚小爪子
   */
  function drawCutePaw(ctx, x, y, rot, furColor, padColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    ctx.fillStyle = furColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 粉嫩小肉垫
    ctx.fillStyle = padColor;
    ctx.beginPath();
    ctx.ellipse(0, 2.2, 4.8, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    [-4.6, 0, 4.6].forEach((tx, idx) => {
      ctx.beginPath();
      ctx.arc(tx, idx === 1 ? -3.4 : -2.2, 1.9, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  /**
   * 绘制水蜜桃果冻腮红
   */
  function drawJellyBlush(ctx, x, y, scale, intensity = 1) {
    ctx.save();
    ctx.translate(x, y);
    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, 13 * scale);
    grad.addColorStop(0, `rgba(255, 134, 156, ${(0.72 * intensity).toFixed(2)})`);
    grad.addColorStop(0.65, `rgba(255, 162, 178, ${(0.38 * intensity).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(255, 162, 178, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13.5 * scale, 8.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 两道治愈漫画小腮红线
    ctx.strokeStyle = `rgba(255, 112, 140, ${(0.55 * intensity).toFixed(2)})`;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.5, 2.5);
    ctx.lineTo(-1, -2.5);
    ctx.moveTo(1.5, 2.5);
    ctx.lineTo(4, -2.5);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * 独立可复用的萌宠绘制函数（供主舞台、领养卡片、好友串门、微信海报共用）
   */
  function drawPetCharacter(ctx, opts) {
    const {
      species = 'cat',
      x = 0,
      y = 0,
      scale = 1,
      time = 0,
      mood = 'happy', // happy | love | eat | sleep | bath | sad | excited
      accessory = 'none',
      clean = 100,
      petRubOffset = 0,
      blink = false,
      foodEmoji = '',
    } = opts;

    ctx.save();
    ctx.translate(x, y);

    // 软糯呼吸弹性形变（Q弹麻薯感）
    const breathSpeed = mood === 'sleep' ? 1.8 : mood === 'excited' ? 7.0 : 3.1;
    const breathAmt = mood === 'sleep' ? 0.028 : 0.036;
    const breath = Math.sin(time * breathSpeed) * breathAmt;
    const scaleX = scale * (1 - breath * 0.75 + petRubOffset * 0.065);
    const scaleY = scale * (1 + breath - petRubOffset * 0.055);
    const bounceY = mood === 'excited' ? -Math.abs(Math.sin(time * 7.5)) * 13 * scale : 0;

    // 地面暖粉柔和投影
    ctx.save();
    ctx.fillStyle = 'rgba(130, 84, 58, 0.15)';
    ctx.beginPath();
    ctx.ellipse(0, 67 * scale, 58 * scale * (1 - Math.abs(bounceY) * 0.008), 14.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.translate(0, bounceY);
    ctx.scale(scaleX, scaleY);

    // 物种奶油马卡龙配色
    const palettes = {
      cat: {
        furLight: '#FFD296',
        furBase: '#FFB76B',
        furShade: '#F0984B',
        belly: '#FFF8EE',
        stripe: '#DF7A35',
        earInnerTop: '#FF9EB0',
        earInnerBot: '#FFD4DC',
        pad: '#FFA1B3',
      },
      dog: {
        furLight: '#FFC97E',
        furBase: '#F2A857',
        furShade: '#DB8735',
        belly: '#FFFBF5',
        stripe: '#CC782B',
        earInnerTop: '#FFA8B0',
        earInnerBot: '#FFDAD6',
        pad: '#FF9FA8',
      },
      bunny: {
        furLight: '#FFFFFF',
        furBase: '#FFF7F2',
        furShade: '#F7E1DB',
        belly: '#FFF0F4',
        stripe: '#F2C9C9',
        earInnerTop: '#FFA6BE',
        earInnerBot: '#FFE0E8',
        pad: '#FFA4BE',
      },
    };
    const p = palettes[species] || palettes.cat;

    // ================= 1. 灵动小尾巴 =================
    ctx.save();
    const tailWag =
      Math.sin(time * (mood === 'love' || mood === 'excited' ? 12 : 4.5)) *
      (mood === 'sleep' ? 0.08 : 0.32);

    if (species === 'cat') {
      ctx.translate(38, 42);
      ctx.rotate(tailWag);
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(26, -2, 34, -26, 20, -40);
      ctx.stroke();

      ctx.lineWidth = 10;
      ctx.strokeStyle = p.furBase;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(26, -2, 34, -26, 20, -40);
      ctx.stroke();

      // 橘猫尾环＋奶白尾尖
      ctx.strokeStyle = p.stripe;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(22, -14);
      ctx.lineTo(29, -11);
      ctx.stroke();

      ctx.fillStyle = p.belly;
      ctx.beginPath();
      ctx.arc(20, -40, 5.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (species === 'dog') {
      // 柯基毛绒绒桃心小短尾
      ctx.translate(40, 38);
      ctx.rotate(tailWag * 1.6);
      ctx.fillStyle = p.belly;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(9, -5, 13, 10, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // 垂耳兔蓬松棉花糖球球尾
      ctx.translate(41, 42);
      ctx.rotate(tailWag * 0.7);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(8, 0, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFEAF0';
      ctx.beginPath();
      ctx.arc(10, 3, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // ================= 2. 软萌矮胖小团子身体 =================
    ctx.save();
    const bodyGrad = ctx.createRadialGradient(-10, 12, 6, 0, 34, 58);
    bodyGrad.addColorStop(0, p.furLight);
    bodyGrad.addColorStop(0.65, p.furBase);
    bodyGrad.addColorStop(1, p.furShade);

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-42, 42);
    ctx.bezierCurveTo(-48, 12, -36, -6, 0, -6);
    ctx.bezierCurveTo(36, -6, 48, 12, 42, 42);
    ctx.bezierCurveTo(38, 64, -38, 64, -42, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 软乎乎奶白小肚肚
    ctx.fillStyle = p.belly;
    ctx.beginPath();
    ctx.ellipse(0, 35, 25, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // 柯基蓬松云朵大白胸毛（超萌特征）
    if (species === 'dog') {
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(-14, 15, 13, 0, Math.PI * 2);
      ctx.arc(0, 18, 15, 0, Math.PI * 2);
      ctx.arc(14, 15, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    // 下巴投影，增加立体圆润感
    ctx.fillStyle = 'rgba(130, 82, 52, 0.12)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ================= 3. 大头组（带俏皮微微歪头动画！） =================
    ctx.save();
    const headTilt =
      mood === 'sleep'
        ? 0.08
        : mood === 'love'
        ? Math.sin(time * 6) * 0.08
        : Math.sin(time * 1.7) * 0.038;
    ctx.translate(0, -24);
    ctx.rotate(headTilt);

    const earWiggle =
      Math.sin(time * 2.8 + 1) * 0.055 +
      (mood === 'excited' || mood === 'love' ? Math.sin(time * 13) * 0.1 : 0);

    // ---- 3a. 后层耳朵（小橘猫 / 小柯基） ----
    if (species === 'cat') {
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * 38, -36);
        ctx.rotate(dir * (0.28 + earWiggle));
        ctx.fillStyle = p.furBase;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(dir * -16, 16);
        ctx.quadraticCurveTo(dir * -16, -24, dir * 2, -28);
        ctx.quadraticCurveTo(dir * 20, -14, dir * 18, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 渐变粉嫩耳窝
        const earGrad = ctx.createLinearGradient(0, -18, 0, 10);
        earGrad.addColorStop(0, p.earInnerTop);
        earGrad.addColorStop(1, p.earInnerBot);
        ctx.fillStyle = earGrad;
        ctx.beginPath();
        ctx.moveTo(dir * -8, 10);
        ctx.quadraticCurveTo(dir * -8, -14, dir * 2, -17);
        ctx.quadraticCurveTo(dir * 11, -7, dir * 10, 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    } else if (species === 'dog') {
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * 40, -34);
        ctx.rotate(dir * (0.38 + earWiggle));
        const earOuterGrad = ctx.createLinearGradient(0, -40, 0, 12);
        earOuterGrad.addColorStop(0, p.furShade);
        earOuterGrad.addColorStop(1, p.furBase);
        ctx.fillStyle = earOuterGrad;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(0, -14, 18.5, 31, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const earInGrad = ctx.createLinearGradient(0, -30, 0, 6);
        earInGrad.addColorStop(0, p.earInnerTop);
        earInGrad.addColorStop(1, p.earInnerBot);
        ctx.fillStyle = earInGrad;
        ctx.beginPath();
        ctx.ellipse(0, -10, 10.5, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // ---- 3b. 软糯麻薯大脸轮廓（下颊鼓鼓超好捏！） ----
    const headGrad = ctx.createRadialGradient(-16, -24, 10, 0, 4, 68);
    headGrad.addColorStop(0, p.furLight);
    headGrad.addColorStop(0.68, p.furBase);
    headGrad.addColorStop(1, p.furShade);

    ctx.fillStyle = headGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    // 上圆下鼓的经典“麻薯糯米团”轮廓
    ctx.moveTo(0, -47);
    ctx.bezierCurveTo(36, -47, 56, -26, 59, 4);
    ctx.bezierCurveTo(61, 28, 40, 43, 0, 43);
    ctx.bezierCurveTo(-40, 43, -61, 28, -59, 4);
    ctx.bezierCurveTo(-56, -26, -36, -47, 0, -47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 头顶呆毛绒绒小卷（超萌小细节）
    ctx.fillStyle = p.furLight;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-6, -46);
    ctx.quadraticCurveTo(-2, -57, 5, -51);
    ctx.quadraticCurveTo(9, -56, 11, -46);
    ctx.fill();
    ctx.stroke();

    // 额头柔和阳光高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath();
    ctx.ellipse(-18, -28, 16, 7.5, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // ---- 3c. 物种脸部特色花纹 ----
    if (species === 'cat') {
      // 小橘猫额头焦糖虎斑（柔和圆头）
      ctx.fillStyle = p.stripe;
      [
        [0, -39, 4.2, 10, 0],
        [-13, -36, 3.6, 8.5, -0.22],
        [13, -36, 3.6, 8.5, 0.22],
      ].forEach(([tx, ty, rx, ry, rot]) => {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 脸颊小虎斑 + 奶白小嘴套
      ctx.fillStyle = p.belly;
      ctx.beginPath();
      ctx.ellipse(-9, 17, 13, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(9, 17, 13, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = p.stripe;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-55, 4); ctx.lineTo(-45, 6);
      ctx.moveTo(-54, 14); ctx.lineTo(-44, 14);
      ctx.moveTo(55, 4); ctx.lineTo(45, 6);
      ctx.moveTo(54, 14); ctx.lineTo(44, 14);
      ctx.stroke();
    } else if (species === 'dog') {
      // 柯基招牌桃心奶油白脸罩
      ctx.fillStyle = p.belly;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.bezierCurveTo(10, -24, 11, -2, 22, 4);
      ctx.bezierCurveTo(46, 6, 48, 36, 0, 40);
      ctx.bezierCurveTo(-48, 36, -46, 6, -22, 4);
      ctx.bezierCurveTo(-11, -2, -10, -24, 0, -24);
      ctx.closePath();
      ctx.fill();

      // 可爱奶油豆豆眉
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.ellipse(-22, -14, 7.5, 4.8, -0.25, 0, Math.PI * 2);
      ctx.ellipse(22, -14, 7.5, 4.8, 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 垂耳兔草莓奶昔额头柔光＋软垂大耳朵
      ctx.fillStyle = 'rgba(255, 208, 220, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, -22, 28, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * 47, -14);
        ctx.rotate(dir * (0.14 + earWiggle * 1.25));
        const earGrad = ctx.createLinearGradient(0, -10, 0, 56);
        earGrad.addColorStop(0, '#FFFFFF');
        earGrad.addColorStop(1, '#FCE8E4');
        ctx.fillStyle = earGrad;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(dir * 7, 27, 17, 37, dir * -0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const innerGrad = ctx.createLinearGradient(0, 6, 0, 52);
        innerGrad.addColorStop(0, p.earInnerTop);
        innerGrad.addColorStop(1, p.earInnerBot);
        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.ellipse(dir * 6, 30, 9.5, 23, dir * -0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // ---- 3d. 黄金萌点五官（大眼位置偏低，紧贴小鼻嘴） ----
    const eyeY = 3;
    const eyeX = 23;

    // 果冻腮红
    const blushBoost = mood === 'love' || mood === 'bath' ? 1.28 : 1;
    drawJellyBlush(ctx, -37, 16, blushBoost, mood === 'love' ? 1.15 : 0.92);
    drawJellyBlush(ctx, 37, 16, blushBoost, mood === 'love' ? 1.15 : 0.92);

    // 水润星光大眼
    drawKawaiiEye(ctx, -eyeX, eyeY, { mood, blink, species, time });
    drawKawaiiEye(ctx, eyeX, eyeY, { mood, blink, species, time });

    // 兔兔微微抽动的小鼻头
    const noseBounce = species === 'bunny' ? Math.sin(time * 8) * 0.9 : 0;

    // 粉嫩小鼻子（带白色反光高光点）
    ctx.save();
    ctx.translate(0, 11 + noseBounce);
    ctx.fillStyle = species === 'dog' ? '#4F3226' : '#FF829E';
    ctx.beginPath();
    if (species === 'dog') {
      ctx.ellipse(0, 0, 6.2, 4.6, 0, 0, Math.PI * 2);
    } else {
      // 小爱心/圆角倒三角粉鼻
      ctx.moveTo(-4.8, -2);
      ctx.quadraticCurveTo(0, -4.2, 4.8, -2);
      ctx.quadraticCurveTo(3.2, 3.2, 0, 3.8);
      ctx.quadraticCurveTo(-3.2, 3.2, -4.8, -2);
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(-1.8, -1.3, 1.8, 1.1, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 治愈系嘟嘟小嘴
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.7;
    ctx.lineCap = 'round';
    if (mood === 'eat') {
      const chew = Math.abs(Math.sin(time * 15));
      ctx.fillStyle = '#FF8AA2';
      ctx.beginPath();
      ctx.ellipse(0, 21, 7.5, 4 + chew * 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (mood === 'sad') {
      ctx.beginPath();
      ctx.arc(0, 25, 6.5, 1.18 * Math.PI, 1.82 * Math.PI);
      ctx.stroke();
    } else if (mood === 'sleep') {
      ctx.fillStyle = '#FF9EB0';
      ctx.beginPath();
      ctx.arc(0, 20, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 睡觉专属超萌透明小鼻涕泡（随呼吸一大一小）
      const bubR = 7.5 + Math.sin(time * 1.8) * 3.2;
      ctx.save();
      ctx.fillStyle = 'rgba(214, 244, 255, 0.78)';
      ctx.strokeStyle = 'rgba(130, 198, 232, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(8, 17, bubR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(8 - bubR * 0.32, 17 - bubR * 0.32, bubR * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // 经典软萌 ω 微笑嘴
      ctx.beginPath();
      ctx.moveTo(0, 15);
      ctx.lineTo(0, 18.5);
      ctx.moveTo(-9.5, 18.5);
      ctx.quadraticCurveTo(-4.8, 24.5, 0, 18.5);
      ctx.quadraticCurveTo(4.8, 24.5, 9.5, 18.5);
      ctx.stroke();

      if (mood === 'love' || mood === 'excited' || species === 'dog') {
        // 吐出粉嫩小舌头
        ctx.fillStyle = '#FF8AA2';
        ctx.beginPath();
        ctx.ellipse(0, 23, 4.8, 5.2, 0, 0, Math.PI);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 小橘猫俏皮小胡须
    if (species === 'cat') {
      ctx.strokeStyle = 'rgba(92, 61, 46, 0.55)';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-45, 11); ctx.lineTo(-62, 8);
      ctx.moveTo(-45, 18); ctx.lineTo(-61, 20);
      ctx.moveTo(45, 11); ctx.lineTo(62, 8);
      ctx.moveTo(45, 18); ctx.lineTo(61, 20);
      ctx.stroke();
    }

    // 洗澡模式：头顶一朵软绵绵香皂泡泡云！
    if (mood === 'bath') {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = '#9CD8F2';
      ctx.lineWidth = 2.4;
      [
        [-14, -46, 11],
        [0, -52, 14],
        [15, -46, 11],
        [4, -42, 10],
      ].forEach(([bx, by, br]) => {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }

    // 穿搭头饰（跟着歪头一起动，自然贴合！）
    drawAccessory(ctx, accessory, time);

    ctx.restore(); // 结束头部组

    // ================= 4. 围巾（绕在脖子处） =================
    if (accessory === 'scarf') {
      ctx.save();
      ctx.fillStyle = '#FF6F7D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      roundRectPath(ctx, -35, 11, 70, 16, 8);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 13, 19, 15, 26, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFF5E1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(15, 37);
      ctx.lineTo(26, 37);
      ctx.stroke();
      ctx.restore();
    }

    // ================= 5. 带小肉垫的圆滚滚双爪 =================
    const pawWave = mood === 'excited' || mood === 'love' ? Math.sin(time * 12) * 9 : 0;
    const pawFur = species === 'dog' ? p.belly : p.furLight;
    drawCutePaw(ctx, -25, 47 - Math.max(0, pawWave), -0.22, pawFur, p.pad);
    drawCutePaw(ctx, 25, 47 - Math.max(0, -pawWave), 0.22, pawFur, p.pad);

    // 进食中捧着热乎美食
    if (mood === 'eat' && foodEmoji) {
      ctx.save();
      ctx.font = '34px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const bob = Math.sin(time * 15) * 3.5;
      ctx.fillText(foodEmoji, 0, 29 + bob);
      ctx.restore();
    }

    // 清洁度低时的脏兮兮小灰斑
    if (clean < 35) {
      ctx.save();
      ctx.fillStyle = 'rgba(130, 108, 92, 0.32)';
      ctx.beginPath();
      ctx.ellipse(-28, -28, 9, 5, 0.4, 0, Math.PI * 2);
      ctx.ellipse(26, 22, 10, 5.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(-10, 44, 7.5, 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 心情超好 / 撒娇时头侧漂浮的小星星闪光
    if (mood === 'love' || mood === 'excited') {
      ctx.save();
      const sAlpha = 0.65 + 0.35 * Math.sin(time * 8);
      ctx.fillStyle = `rgba(255, 214, 102, ${sAlpha.toFixed(2)})`;
      [
        [-58, -50, 7],
        [60, -44, 6],
      ].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr);
        ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy + sr);
        ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
        ctx.fill();
      });
      ctx.restore();
    }

    ctx.restore();
  }

  function drawAccessory(ctx, accessory, time) {
    if (!accessory || accessory === 'none') return;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;

    if (accessory === 'beret') {
      ctx.translate(-4, -46);
      ctx.rotate(-0.14);
      ctx.fillStyle = '#EE6B73';
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(-10, -4, 11, 4, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(5, -22, 10, -20);
      ctx.stroke();
    } else if (accessory === 'bow') {
      ctx.translate(29, -37);
      ctx.rotate(0.32);
      ctx.fillStyle = '#FF82A8';
      ctx.beginPath();
      ctx.ellipse(-12, 0, 13.5, 9.5, -0.25, 0, Math.PI * 2);
      ctx.ellipse(12, 0, 13.5, 9.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFC2D6';
      ctx.beginPath();
      ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (accessory === 'glasses') {
      ctx.strokeStyle = '#D4923B';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.beginPath();
      ctx.arc(-23, 3, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(23, 3, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-9, 3);
      ctx.lineTo(9, 3);
      ctx.stroke();
    } else if (accessory === 'crown') {
      ctx.translate(0, -51);
      ctx.fillStyle = '#FFD65C';
      ctx.beginPath();
      ctx.moveTo(-20, 10);
      ctx.lineTo(-22, -10);
      ctx.lineTo(-9, -1);
      ctx.lineTo(0, -15);
      ctx.lineTo(9, -1);
      ctx.lineTo(22, -10);
      ctx.lineTo(20, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FF6F88';
      ctx.beginPath();
      ctx.arc(0, 2, 3.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (accessory === 'flower') {
      ctx.translate(-31, -36);
      ctx.rotate(-0.2 + Math.sin(time * 3) * 0.06);
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 10, Math.sin(a) * 10, 6.5, 5, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#FFD152';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * 渲染温馨房间背景（支持实时天色与软装家具）
   */
  function drawCozyRoom(ctx, w, h, opts) {
    const { time = 0, isSleeping = false, decor = {} } = opts;
    const floorY = h * 0.67;

    // 1. 墙壁底色
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    if (isSleeping) {
      wallGrad.addColorStop(0, '#3C3657');
      wallGrad.addColorStop(1, '#514468');
    } else {
      wallGrad.addColorStop(0, '#FFF6E8');
      wallGrad.addColorStop(1, '#FCE7CC');
    }
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, floorY);

    // 柔和竖条纹手绘壁纸纹理
    ctx.fillStyle = isSleeping ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.38)';
    for (let sx = 0; sx < w; sx += 34) {
      ctx.fillRect(sx, 0, 14, floorY);
    }

    // 护墙板腰线
    ctx.fillStyle = isSleeping ? '#433857' : '#F3D8B8';
    ctx.fillRect(0, floorY - 22, w, 22);
    ctx.strokeStyle = isSleeping ? '#2D243C' : '#DFBC94';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 22);
    ctx.lineTo(w, floorY - 22);
    ctx.stroke();

    // 2. 拱形窗户（略偏上方，留出宠物头部完整呼吸空间）
    const winW = Math.min(132, w * 0.34);
    const winH = winW * 1.05;
    const winX = w * 0.5 - winW / 2;
    const winY = Math.max(18, floorY - winH - 92);

    ctx.save();
    ctx.beginPath();
    ctx.arc(winX + winW / 2, winY + winW / 2, winW / 2, Math.PI, 0);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.lineTo(winX, winY + winH);
    ctx.closePath();

    const hour = new Date().getHours();
    const isNightSky = isSleeping || hour >= 19 || hour < 6;
    const isSunset = !isSleeping && hour >= 16 && hour < 19;

    const skyGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
    if (isNightSky) {
      skyGrad.addColorStop(0, '#2B3566');
      skyGrad.addColorStop(1, '#52629C');
    } else if (isSunset) {
      skyGrad.addColorStop(0, '#FFAE85');
      skyGrad.addColorStop(1, '#FFE4A3');
    } else {
      skyGrad.addColorStop(0, '#96D6FA');
      skyGrad.addColorStop(1, '#E2F5FF');
    }
    ctx.fillStyle = skyGrad;
    ctx.fill();
    ctx.clip();

    if (isNightSky) {
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(winX + winW * 0.68, winY + winH * 0.3, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#333F75';
      ctx.beginPath();
      ctx.arc(winX + winW * 0.74, winY + winH * 0.27, 11, 0, Math.PI * 2);
      ctx.fill();

      const stars = [[0.25, 0.25], [0.42, 0.18], [0.3, 0.48], [0.76, 0.55], [0.52, 0.42]];
      stars.forEach(([sx, sy], i) => {
        const a = 0.45 + 0.5 * Math.sin(time * 3 + i * 1.4);
        ctx.fillStyle = `rgba(255, 248, 198, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(winX + winW * sx, winY + winH * sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.fillStyle = isSunset ? '#FFE082' : '#FFF4A3';
      ctx.beginPath();
      ctx.arc(winX + winW * 0.72, winY + winH * 0.3, 14, 0, Math.PI * 2);
      ctx.fill();

      const cloudDrift = ((time * 8) % (winW + 50)) - 25;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.arc(winX + cloudDrift, winY + winH * 0.42, 12, 0, Math.PI * 2);
      ctx.arc(winX + cloudDrift + 12, winY + winH * 0.40, 15, 0, Math.PI * 2);
      ctx.arc(winX + cloudDrift + 25, winY + winH * 0.43, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 窗框木条
    ctx.save();
    ctx.strokeStyle = isSleeping ? '#6D5C7F' : '#CFA274';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(winX + winW / 2, winY + winW / 2, winW / 2, Math.PI, 0);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.lineTo(winX, winY + winH);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.56);
    ctx.lineTo(winX + winW, winY + winH * 0.56);
    ctx.stroke();
    ctx.fillStyle = isSleeping ? '#6D5C7F' : '#E2B888';
    roundRectPath(ctx, winX - 8, winY + winH - 2, winW + 16, 10, 5);
    ctx.fill();
    ctx.restore();

    // 3. 装饰：顶部暖光星星串灯
    if (decor.lights) {
      ctx.save();
      ctx.strokeStyle = isSleeping ? 'rgba(255,240,190,0.45)' : 'rgba(130, 96, 68, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.quadraticCurveTo(w * 0.5, 58, w, 16);
      ctx.stroke();
      for (let i = 1; i <= 7; i++) {
        const t = i / 8;
        const lx = w * t;
        const ly = (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 58 + t * t * 16;
        const glow = 0.65 + 0.35 * Math.sin(time * 4 + i);
        ctx.fillStyle = `rgba(255, 224, 120, ${(glow * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(lx, ly + 4, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 240, 168, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(lx, ly + 4, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. 装饰：墙面小画框
    if (decor.painting) {
      ctx.save();
      const px = w * 0.1;
      const py = winY + 26;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#B88454';
      ctx.lineWidth = 4;
      roundRectPath(ctx, px, py, 46, 56, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE79A';
      ctx.fillRect(px + 5, py + 5, 36, 46);
      ctx.fillStyle = '#FF9A76';
      ctx.beginPath();
      ctx.arc(px + 23, py + 24, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7DC99E';
      ctx.fillRect(px + 21, py + 33, 4, 15);
      ctx.restore();
    }

    // 5. 原木地板
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
    if (isSleeping) {
      floorGrad.addColorStop(0, '#59465C');
      floorGrad.addColorStop(1, '#3D2E42');
    } else {
      floorGrad.addColorStop(0, '#EBC496');
      floorGrad.addColorStop(1, '#DDA973');
    }
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, w, h - floorY);

    ctx.strokeStyle = isSleeping ? 'rgba(30,20,38,0.3)' : 'rgba(164, 112, 66, 0.22)';
    ctx.lineWidth = 1.5;
    for (let yLine = floorY + 22; yLine < h; yLine += 26) {
      ctx.beginPath();
      ctx.moveTo(0, yLine);
      ctx.lineTo(w, yLine);
      ctx.stroke();
    }

    // 6. 装饰：奶油编织圆地毯
    if (decor.rug) {
      ctx.save();
      ctx.fillStyle = isSleeping ? '#7A6885' : '#FFF8EE';
      ctx.strokeStyle = isSleeping ? '#594965' : '#E7C5A0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, floorY + (h - floorY) * 0.44, Math.min(138, w * 0.39), 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = '#F2AE8C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, floorY + (h - floorY) * 0.44, Math.min(116, w * 0.32), 25, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. 装饰：治愈琴叶榕盆栽
    if (decor.plant) {
      ctx.save();
      const bx = Math.max(42, w * 0.14);
      const by = floorY + 14;
      ctx.fillStyle = '#DE8B62';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bx - 16, by - 16);
      ctx.lineTo(bx + 16, by - 16);
      ctx.lineTo(bx + 12, by + 10);
      ctx.lineTo(bx - 12, by + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const leafAngles = [-0.8, -0.35, 0.1, 0.55, 0.95];
      leafAngles.forEach((ang, idx) => {
        ctx.save();
        ctx.translate(bx, by - 18);
        ctx.rotate(ang + Math.sin(time * 2 + idx) * 0.04);
        ctx.fillStyle = idx % 2 === 0 ? '#6CC48E' : '#52AD78';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, -24, 10, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }

    // 8. 装饰：软糯云朵宠物窝
    if (decor.cushion) {
      ctx.save();
      const cx = w - Math.max(54, w * 0.17);
      const cy = floorY + 26;
      ctx.fillStyle = isSleeping ? '#967AA1' : '#FFD4DF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 34, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF5F8';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. 睡眠暖灯暗角滤镜
    if (isSleeping) {
      const lampGrad = ctx.createRadialGradient(w * 0.5, floorY - 10, 30, w * 0.5, floorY - 10, Math.max(w, h) * 0.72);
      lampGrad.addColorStop(0, 'rgba(255, 226, 158, 0.12)');
      lampGrad.addColorStop(1, 'rgba(18, 14, 34, 0.45)');
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, w, h);
    }
  }

  /**
   * 主舞台画布管理器（含动画帧与粒子特效）
   */
  class PetStage {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 360;
      this.height = 420;
      this.time = 0;
      this.particles = [];
      this.blinkTimer = 2.5;
      this.isBlinking = false;
      this.rubPulse = 0;
      this.stateProvider = () => ({});
      this._raf = null;
      this._lastTs = 0;

      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    setStateProvider(fn) {
      this.stateProvider = fn;
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(260, rect.width);
      this.height = Math.max(240, rect.height);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    getPetCenter() {
      return {
        x: this.width * 0.5,
        y: this.height * 0.65,
        radius: Math.min(this.width, this.height) * 0.24,
      };
    }

    triggerRubPulse() {
      this.rubPulse = 1;
    }

    spawnParticles(type, x, y, count = 6) {
      const emojis = {
        heart: ['💛', '💖', '💕'],
        bubble: ['🫧'],
        sparkle: ['✨', '⭐'],
        crumb: ['🍪', '✨'],
        coin: ['🪙'],
        zzz: ['💤'],
      };
      const list = emojis[type] || ['✨'];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const speed = type === 'zzz' ? 22 : 42 + Math.random() * 68;
        this.particles.push({
          type,
          text: list[Math.floor(Math.random() * list.length)],
          x: x + (Math.random() - 0.5) * 44,
          y: y + (Math.random() - 0.5) * 26,
          vx: Math.cos(angle) * speed * (type === 'zzz' ? 0.4 : 0.9),
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: type === 'bubble' ? 0.55 : type === 'zzz' ? 0.45 : 0.85,
          size: type === 'bubble' ? 16 + Math.random() * 14 : 18 + Math.random() * 8,
        });
      }
    }

    start() {
      if (this._raf) return;
      this._lastTs = performance.now();
      const loop = (ts) => {
        const dt = Math.min(0.05, (ts - this._lastTs) / 1000);
        this._lastTs = ts;
        this.update(dt);
        this.render();
        this._raf = requestAnimationFrame(loop);
      };
      this._raf = requestAnimationFrame(loop);
    }

    update(dt) {
      this.time += dt;
      this.rubPulse = Math.max(0, this.rubPulse - dt * 4.5);

      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        if (!this.isBlinking) {
          this.isBlinking = true;
          this.blinkTimer = 0.13;
        } else {
          this.isBlinking = false;
          this.blinkTimer = 2.4 + Math.random() * 2.6;
        }
      }

      const st = this.stateProvider();
      if (st.isSleeping && Math.random() < dt * 1.1) {
        const c = this.getPetCenter();
        this.spawnParticles('zzz', c.x + 36, c.y - 54, 1);
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.type === 'bubble') {
          p.x += Math.sin(this.time * 5 + i) * 14 * dt;
        }
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }

    render() {
      const ctx = this.ctx;
      const st = this.stateProvider();
      ctx.clearRect(0, 0, this.width, this.height);

      drawCozyRoom(ctx, this.width, this.height, {
        time: this.time,
        isSleeping: !!st.isSleeping,
        decor: st.decor || {},
      });

      const center = this.getPetCenter();
      const petScale = Math.min(1.22, Math.max(0.9, this.width / 340));

      drawPetCharacter(ctx, {
        species: st.species || 'cat',
        x: center.x,
        y: center.y,
        scale: petScale,
        time: this.time,
        mood: st.visualMood || 'happy',
        accessory: st.accessory || 'none',
        clean: st.clean ?? 100,
        petRubOffset: this.rubPulse,
        blink: this.isBlinking,
        foodEmoji: st.activeFoodEmoji || '',
      });

      if (st.bathMode && st.scrubProgress > 0) {
        const foamCount = Math.min(14, Math.ceil((st.scrubProgress / 100) * 14));
        ctx.save();
        for (let i = 0; i < foamCount; i++) {
          const ang = (i / 14) * Math.PI * 2 + this.time * 0.5;
          const fx = center.x + Math.cos(ang) * (46 + (i % 3) * 12) * petScale;
          const fy = center.y + Math.sin(ang) * (42 + (i % 2) * 14) * petScale - 8;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.strokeStyle = 'rgba(130, 208, 240, 0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(fx, fy, (11 + (i % 4) * 3) * petScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.font = `${Math.round(p.size)}px sans-serif`;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }
  }

  global.PetRenderer = {
    PetStage,
    drawPetCharacter,
    drawCozyRoom,
  };
})(window);
