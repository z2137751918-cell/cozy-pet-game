/**
 * 暖暖萌宠屋 · 核心游戏状态、养成逻辑、小店装扮、微信炫耀海报与好友串门系统
 */
(function (global) {
  const SAVE_KEY = 'cozy_wechat_pet_save_v1';

  const SPECIES_META = {
    cat: {
      label: '小橘猫',
      emoji: '🐱',
      basicFood: { id: 'basic_fish', name: '每日小鱼干', emoji: '🐟', hunger: 20, mood: 6, xp: 6 },
      lines: [
        '喵呜～主人今天也要记得多摸摸我哦！',
        '呼噜呼噜…靠在主人手边最舒服啦～',
        '听说吃饱饱才会长成最圆润的小橘座！',
        '偷偷告诉你，我刚才在窗边数云朵呢☁️',
      ],
    },
    dog: {
      label: '小柯基',
      emoji: '🐶',
      basicFood: { id: 'basic_bone', name: '香脆肉骨头', emoji: '🦴', hunger: 20, mood: 6, xp: 6 },
      lines: [
        '汪呜！主人回来啦，我的小尾巴快摇成螺旋桨啦！',
        '今天也要一起出去玩嘛？我超乖的！',
        '只要有主人在，每天都是大晴天☀️',
        '摸摸我的大耳朵，给你充满今日份元气⚡',
      ],
    },
    bunny: {
      label: '垂耳兔',
      emoji: '🐰',
      basicFood: { id: 'basic_carrot', name: '脆甜小胡萝卜', emoji: '🥕', hunger: 20, mood: 6, xp: 6 },
      lines: [
        '啾啾～把软绵绵的耳朵借给你捏一下下哦💗',
        '主人的手暖暖的，比阳光还舒服呢～',
        '今天也想和主人一起发呆晒太阳呀✨',
        '偷偷藏了一颗甜甜草莓想分给你🍓',
      ],
    },
  };

  const RANDOM_NAMES = ['小汤圆', '年糕', '布丁', '麻薯', '奶糖', '泡芙', '橘座', '肉松', '团子', '豆包', '芋泥', '奶盖'];

  const LEVEL_TITLES = ['奶团幼崽', '黏人萌宝', '元气小甜心', '治愈招牌星', '软萌大明星', '终身治愈大师'];

  const POSTER_QUOTES = [
    '每天被这只小可爱治愈一万遍 💛',
    '今日份电子养宠打卡成功，心情满分！',
    '别卷了，快来跟我一起云吸小可爱吧 🐾',
    '它说今天也在小屋里乖乖等你来串门哦～',
    '小小一只，装满了我一整天的温柔 ✨',
  ];

  // 商城食品
  const SHOP_FOODS = [
    { id: 'cake', name: '草莓奶油蛋糕', emoji: '🍰', price: 25, hunger: 32, mood: 18, xp: 14, desc: '饱食+32 · 心情+18 · 经验+14' },
    { id: 'salmon', name: '豪华三文鱼罐头', emoji: '🍣', price: 38, hunger: 48, mood: 20, xp: 18, desc: '饱食+48 · 心情+20 · 经验+18' },
    { id: 'pancake', name: '蜂蜜舒芙蕾', emoji: '🥞', price: 20, hunger: 26, mood: 16, xp: 12, desc: '饱食+26 · 心情+16 · 经验+12' },
    { id: 'milk', name: '温热羊奶瓶', emoji: '🍼', price: 18, hunger: 22, mood: 12, energy: 16, xp: 10, desc: '饱食+22 · 精力+16 · 经验+10' },
  ];

  // 头饰穿搭
  const SHOP_ACCESSORIES = [
    { id: 'none', name: '原生态萌颜', emoji: '✨', price: 0, desc: '自然软萌，怎么看都可爱' },
    { id: 'flower', name: '春日小雏菊', emoji: '🌼', price: 35, desc: '戴在耳边，瞬间变身森系小甜豆' },
    { id: 'bow', name: '蜜桃蝴蝶结', emoji: '🎀', price: 45, desc: '粉嫩甜心标配，拍照超上镜' },
    { id: 'beret', name: '法式红贝雷帽', emoji: '🎨', price: 60, desc: '文艺小画家气质拿捏住了' },
    { id: 'glasses', name: '复古圆框眼镜', emoji: '👓', price: 65, desc: '戴上就是学霸小可爱' },
    { id: 'scarf', name: '暖冬小红围巾', emoji: '🧣', price: 75, desc: '软乎乎针织围巾，温暖整个季节' },
    { id: 'crown', name: '闪耀小皇冠', emoji: '👑', price: 120, desc: '小屋里最尊贵的治愈小明星' },
  ];

  // 小屋软装
  const SHOP_DECOR = [
    { id: 'rug', name: '奶油编织圆地毯', emoji: '🧶', price: 40, desc: '踩上去软绵绵，客厅瞬间温馨升级' },
    { id: 'plant', name: '治愈琴叶榕盆栽', emoji: '🪴', price: 50, desc: '一抹清新生机绿，每天好心情' },
    { id: 'cushion', name: '云朵毛绒宠物窝', emoji: '🛋️', price: 65, desc: '粉糯小窝，睡觉精力恢复更快' },
    { id: 'painting', name: '向日葵手绘挂画', emoji: '🖼️', price: 70, desc: '墙面艺术氛围拉满' },
    { id: 'lights', name: '暖光星星串灯', emoji: '💡', price: 85, desc: '夜晚开灯超浪漫，拍照绝美！' },
  ];

  // 散步奇遇事件
  const WALK_EVENTS = [
    { text: '在樱花树下捡到一枚亮晶晶的幸运金币！', coins: 22, mood: 15, xp: 14, emoji: '🌸' },
    { text: '帮隔壁老奶奶找回毛线球，收到热情打赏！', coins: 28, mood: 18, xp: 16, emoji: '🧶' },
    { text: '在街角面包店门口闻香卖萌，老板送了小零食！', coins: 16, mood: 20, xp: 15, emoji: '🥐', snack: 'pancake' },
    { text: '在草坪上追蝴蝶跑得超开心，偶遇夸它可爱的路人！', coins: 18, mood: 24, xp: 14, emoji: '🦋' },
    { text: '去夜市摆摊当招财吉祥物，人气爆棚大丰收！', coins: 35, mood: 14, xp: 20, emoji: '🏮' },
  ];

  // UTF-8 安全 Base64URL 编解码（支持微信链接带中文昵称）
  function encodeVisitPayload(obj) {
    try {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      let bin = '';
      bytes.forEach((b) => (bin += String.fromCharCode(b)));
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) {
      return '';
    }
  }

  function decodeVisitPayload(str) {
    try {
      const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
      const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      return null;
    }
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function nowTimeLabel() {
    const d = new Date();
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function clamp(v, min = 0, max = 100) {
    return Math.max(min, Math.min(max, v));
  }

  function createDefaultState(species = 'cat', petName = '小汤圆', ownerName = '暖暖铲屎官') {
    return {
      adopted: true,
      species,
      petName,
      ownerName,
      createdAt: Date.now(),
      lastTickAt: Date.now(),
      coins: 120,
      xp: 0,
      level: 1,
      hunger: 84,
      mood: 88,
      clean: 92,
      energy: 86,
      isSleeping: false,
      totalPets: 0,
      totalFeeds: 0,
      totalCooked: 0,
      lastCheckinDate: '',
      accessory: 'none',
      ownedAccessories: ['none'],
      decor: { rug: true, plant: false, cushion: false, painting: false, lights: false },
      ownedDecor: ['rug'],
      foodBag: { pancake: 1 },
      cookedBag: {},
      diary: [
        { time: nowTimeLabel(), text: `🏡 来到${ownerName}的暖暖小屋啦，请多多关照呀！` },
      ],
    };
  }

  class CozyPetGame {
    constructor() {
      this.state = null;
      this.stage = null;
      this.minigame = null;

      // 临时互动状态
      this.bathMode = false;
      this.scrubProgress = 0;
      this.tempMood = null;
      this.tempMoodTimer = null;
      this.activeFoodEmoji = '';
      this.speechTimer = null;
      this.posterQuoteIdx = 0;
      this.pendingVisitGift = false;
      this.visitorData = null;

      this._cacheDom();
      this._initStage();
      this._bindEvents();
      this._boot();
    }

    _cacheDom() {
      const $ = (id) => document.getElementById(id);
      this.dom = {
        hudAvatar: $('hudAvatar'),
        hudPetName: $('hudPetName'),
        hudLevel: $('hudLevel'),
        hudXpBar: $('hudXpBar'),
        hudCoins: $('hudCoins'),
        btnSound: $('btnSound'),
        btnShare: $('btnShare'),
        btnProfile: $('btnProfile'),

        valHunger: $('valHunger'), barHunger: $('barHunger'), statHungerCard: $('statHungerCard'),
        valMood: $('valMood'), barMood: $('barMood'), statMoodCard: $('statMoodCard'),
        valClean: $('valClean'), barClean: $('barClean'), statCleanCard: $('statCleanCard'),
        valEnergy: $('valEnergy'), barEnergy: $('barEnergy'), statEnergyCard: $('statEnergyCard'),

        petCanvas: $('petCanvas'),
        speechBubble: $('speechBubble'),
        speechText: $('speechText'),
        modeBanner: $('modeBanner'),
        modeBannerText: $('modeBannerText'),
        scrubProgressWrap: $('scrubProgressWrap'),
        scrubProgressFill: $('scrubProgressFill'),
        btnModeExit: $('btnModeExit'),
        petHintChip: $('petHintChip'),
        toastContainer: $('toastContainer'),

        btnCheckin: $('btnCheckin'),
        checkinDot: $('checkinDot'),
        btnWardrobe: $('btnWardrobe'),
        btnDiary: $('btnDiary'),

        btnFeed: $('btnFeed'),
        btnCook: $('btnCook'),
        btnBath: $('btnBath'),
        btnPlay: $('btnPlay'),
        btnSleep: $('btnSleep'),
        sleepEmoji: $('sleepEmoji'),
        sleepLabel: $('sleepLabel'),
        btnShop: $('btnShop'),

        kitchenOverlay: $('kitchenOverlay'),
        kitchenTitle: $('kitchenTitle'),
        btnKitchenClose: $('btnKitchenClose'),
        kitchenMenuView: $('kitchenMenuView'),
        recipeGrid: $('recipeGrid'),
        kitchenCookView: $('kitchenCookView'),
        kitchenCanvas: $('kitchenCanvas'),
        kitchenStepHint: $('kitchenStepHint'),
        stirBarBox: $('stirBarBox'),
        stirPctText: $('stirPctText'),
        stirFill: $('stirFill'),
        ingredientTray: $('ingredientTray'),
        kitchenDoneBox: $('kitchenDoneBox'),
        doneDishEmoji: $('doneDishEmoji'),
        doneDishTitle: $('doneDishTitle'),
        doneDishSub: $('doneDishSub'),
        btnDishFeedNow: $('btnDishFeedNow'),
        btnDishSell: $('btnDishSell'),
        btnDishStore: $('btnDishStore'),

        adoptOverlay: $('adoptOverlay'),
        petChoices: $('petChoices'),
        inputPetName: $('inputPetName'),
        inputOwnerName: $('inputOwnerName'),
        btnRandomName: $('btnRandomName'),
        btnConfirmAdopt: $('btnConfirmAdopt'),

        sheetBackdrop: $('sheetBackdrop'),
        sheetTitle: $('sheetTitle'),
        sheetTabs: $('sheetTabs'),
        sheetBody: $('sheetBody'),
        btnSheetClose: $('btnSheetClose'),

        minigameOverlay: $('minigameOverlay'),
        minigameCanvas: $('minigameCanvas'),
        mgTimer: $('mgTimer'),
        mgScore: $('mgScore'),
        mgComboPill: $('mgComboPill'),
        mgCombo: $('mgCombo'),
        btnMgQuit: $('btnMgQuit'),
        mgResult: $('mgResult'),
        mgResultSub: $('mgResultSub'),
        mgEarnedCoins: $('mgEarnedCoins'),
        mgEarnedXp: $('mgEarnedXp'),
        btnMgReplay: $('btnMgReplay'),
        btnMgDone: $('btnMgDone'),

        shareOverlay: $('shareOverlay'),
        btnShareClose: $('btnShareClose'),
        sharePanePoster: $('sharePanePoster'),
        sharePaneInvite: $('sharePaneInvite'),
        posterCanvas: $('posterCanvas'),
        posterImg: $('posterImg'),
        btnRefreshPoster: $('btnRefreshPoster'),
        btnDownloadPoster: $('btnDownloadPoster'),
        inviteTextArea: $('inviteTextArea'),
        btnCopyInvite: $('btnCopyInvite'),

        visitOverlay: $('visitOverlay'),
        visitCanvas: $('visitCanvas'),
        visitTitle: $('visitTitle'),
        visitDesc: $('visitDesc'),
        btnPetVisitor: $('btnPetVisitor'),
        btnClaimVisit: $('btnClaimVisit'),

        profileOverlay: $('profileOverlay'),
        btnProfileClose: $('btnProfileClose'),
        profileSummary: $('profileSummary'),
        diaryList: $('diaryList'),
        btnRenamePet: $('btnRenamePet'),
        btnResetPet: $('btnResetPet'),
      };
    }

    _initStage() {
      this.stage = new global.PetRenderer.PetStage(this.dom.petCanvas);
      this.stage.setStateProvider(() => {
        if (!this.state) return {};
        return {
          species: this.state.species,
          accessory: this.state.accessory,
          decor: this.state.decor,
          clean: this.state.clean,
          isSleeping: this.state.isSleeping,
          bathMode: this.bathMode,
          scrubProgress: this.scrubProgress,
          activeFoodEmoji: this.activeFoodEmoji,
          visualMood: this._computeVisualMood(),
        };
      });
      this.stage.start();

      this.minigame = new global.SnackCatchGame(this.dom.minigameCanvas, {
        onHud: ({ timeLeft, score, combo }) => {
          this.dom.mgTimer.textContent = timeLeft;
          this.dom.mgScore.textContent = score;
          if (combo >= 3) {
            this.dom.mgComboPill.classList.remove('hidden');
            this.dom.mgCombo.textContent = combo;
          } else {
            this.dom.mgComboPill.classList.add('hidden');
          }
        },
        onFinish: (res) => {
          this._finishMinigame(res);
        },
      });

      this.kitchen = new global.CozyKitchenEngine.CozyKitchen(this.dom.kitchenCanvas, {
        onReadyToStir: (recipe) => {
          this.dom.kitchenStepHint.textContent = recipe.stirHint;
          this.dom.stirBarBox.classList.remove('hidden');
          this.dom.stirPctText.textContent = '0%';
          this.dom.stirFill.style.width = '0%';
          this.dom.ingredientTray.classList.add('hidden');
        },
        onStirProgress: (pct) => {
          this.dom.stirPctText.textContent = `${pct}%`;
          this.dom.stirFill.style.width = `${pct}%`;
        },
        onDishDone: (recipe) => {
          this._onKitchenDishDone(recipe);
        },
      });
    }

    _computeVisualMood() {
      if (!this.state) return 'happy';
      if (this.state.isSleeping) return 'sleep';
      if (this.bathMode) return 'bath';
      if (this.tempMood) return this.tempMood;
      if (this.state.hunger < 28 || this.state.mood < 28 || this.state.clean < 25) return 'sad';
      return 'happy';
    }

    _boot() {
      const saved = this._loadSave();
      if (saved && saved.adopted) {
        this.state = saved;
        this._applyOfflineDecay();
        this._renderUI();
        this._greetOnReturn();
      } else {
        this._openAdoptModal();
      }

      // 检查是否来自微信好友的串门链接 ?visit=...
      this._checkVisitParam();

      // 实时状态衰减/睡眠恢复循环（每 6 秒一次）
      setInterval(() => this._tickLive(), 6000);
    }

    _loadSave() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
      } catch (e) {
        return null;
      }
    }

    _save() {
      if (!this.state) return;
      this.state.lastTickAt = Date.now();
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
      } catch (e) {}
    }

    _applyOfflineDecay() {
      const now = Date.now();
      const elapsedMin = Math.max(0, (now - (this.state.lastTickAt || now)) / 60000);
      if (elapsedMin < 2) return;

      const hours = Math.min(24, elapsedMin / 60);
      this.state.hunger = clamp(Math.round(this.state.hunger - hours * 5), 18, 100);
      this.state.clean = clamp(Math.round(this.state.clean - hours * 3.5), 20, 100);
      this.state.mood = clamp(Math.round(this.state.mood - hours * 4), 22, 100);

      if (this.state.isSleeping) {
        this.state.energy = clamp(Math.round(this.state.energy + hours * 26), 15, 100);
      } else {
        this.state.energy = clamp(Math.round(this.state.energy - hours * 3), 20, 100);
      }
      this.state.lastTickAt = now;
      this._save();
    }

    _tickLive() {
      if (!this.state || !this.state.adopted) return;
      if (this.state.isSleeping) {
        const boost = this.state.decor.cushion ? 3.5 : 2.5;
        this.state.energy = clamp(this.state.energy + boost);
        this.state.hunger = clamp(this.state.hunger - 0.35);
        if (this.state.energy >= 100) {
          this.state.isSleeping = false;
          this.showSpeech('睡饱啦！精力满满 100% ☀️');
          this.toast('⚡ 精力已完全充满！');
        }
      } else {
        this.state.hunger = clamp(this.state.hunger - 0.45);
        this.state.clean = clamp(this.state.clean - 0.25);
        this.state.mood = clamp(this.state.mood - 0.3);
        this.state.energy = clamp(this.state.energy - 0.2);
      }
      this._save();
      this._renderUI();
    }

    _greetOnReturn() {
      const meta = SPECIES_META[this.state.species] || SPECIES_META.cat;
      if (this.state.isSleeping) {
        this.showSpeech('呼呼…正在做香甜的美梦呢 💤');
      } else if (this.state.hunger < 35) {
        this.showSpeech('肚子咕噜噜叫啦，想吃小零食～ 🍗');
      } else if (this.state.clean < 35) {
        this.showSpeech('身上沾了小灰尘，帮我搓个泡泡澡吧 🫧');
      } else {
        const line = meta.lines[Math.floor(Math.random() * meta.lines.length)];
        this.showSpeech(line);
      }
    }

    /* ================= 领养流程 ================= */
    _openAdoptModal() {
      this.selectedAdoptSpecies = 'cat';
      this.dom.adoptOverlay.classList.remove('hidden');
      this._renderAdoptPreviews();
    }

    _renderAdoptPreviews() {
      const canvases = this.dom.petChoices.querySelectorAll('.choice-canvas');
      canvases.forEach((cv) => {
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, cv.width, cv.height);
        global.PetRenderer.drawPetCharacter(ctx, {
          species: cv.dataset.species,
          x: 80,
          y: 92,
          scale: 0.92,
          time: 0.4,
          mood: 'happy',
          clean: 100,
        });
      });
    }

    /* ================= 好友串门 ?visit= 解析 ================= */
    _checkVisitParam() {
      const params = new URLSearchParams(window.location.search);
      const token = params.get('visit');
      if (!token) return;
      const data = decodeVisitPayload(token);
      if (!data || !data.p) return;

      this.visitorData = {
        species: SPECIES_META[data.s] ? data.s : 'cat',
        petName: String(data.p).slice(0, 10),
        ownerName: String(data.o || '微信好友').slice(0, 12),
        level: Number(data.l) || 1,
        accessory: data.a || 'none',
      };

      const titleIdx = Math.min(LEVEL_TITLES.length - 1, Math.floor((this.visitorData.level - 1) / 2));
      this.dom.visitTitle.textContent = `${this.visitorData.ownerName} 的 ${this.visitorData.petName}`;
      this.dom.visitDesc.textContent = `Lv.${this.visitorData.level} ${LEVEL_TITLES[titleIdx]} · 专程跑来给你送见面礼啦！`;

      // 绘制串门宠物
      const vctx = this.dom.visitCanvas.getContext('2d');
      vctx.clearRect(0, 0, 240, 220);
      global.PetRenderer.drawPetCharacter(vctx, {
        species: this.visitorData.species,
        x: 120,
        y: 126,
        scale: 1.15,
        time: 0.6,
        mood: 'love',
        accessory: this.visitorData.accessory,
        clean: 100,
      });

      this.dom.visitOverlay.classList.remove('hidden');

      // 清理地址栏避免刷新重复领礼
      try {
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      } catch (e) {}
    }

    /* ================= 事件绑定 ================= */
    _bindEvents() {
      // 1. 领养选宠
      this.dom.petChoices.addEventListener('click', (e) => {
        const btn = e.target.closest('.pet-choice');
        if (!btn) return;
        this.dom.petChoices.querySelectorAll('.pet-choice').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedAdoptSpecies = btn.dataset.species;
        global.CozyAudio.playPet(this.selectedAdoptSpecies);
      });

      this.dom.btnRandomName.addEventListener('click', () => {
        const name = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
        this.dom.inputPetName.value = name;
        global.CozyAudio.playPop();
      });

      this.dom.btnConfirmAdopt.addEventListener('click', () => {
        const petName = (this.dom.inputPetName.value || '').trim() || '小汤圆';
        const ownerName = (this.dom.inputOwnerName.value || '').trim() || '暖暖铲屎官';
        this.state = createDefaultState(this.selectedAdoptSpecies || 'cat', petName, ownerName);
        if (this.pendingVisitGift) {
          this.state.coins += 50;
          this.pendingVisitGift = false;
          this._addDiary(`🎁 收到了好友串门送来的 50 金币见面礼！`);
        }
        this._save();
        this.dom.adoptOverlay.classList.add('hidden');
        this._renderUI();
        global.CozyAudio.playLevelUp();
        const c = this.stage.getPetCenter();
        this.stage.spawnParticles('heart', c.x, c.y - 30, 10);
        this.showSpeech(`你好呀${ownerName}！以后我就是你的${petName}啦 💛`);
      });

      // 2. 好友串门弹窗按钮
      this.dom.btnPetVisitor.addEventListener('click', () => {
        global.CozyAudio.playPet(this.visitorData ? this.visitorData.species : 'cat');
        this.dom.btnPetVisitor.textContent = '💖 已送出红心！';
        this.dom.btnPetVisitor.disabled = true;
      });

      this.dom.btnClaimVisit.addEventListener('click', () => {
        this.dom.visitOverlay.classList.add('hidden');
        global.CozyAudio.playCoin();
        if (this.state && this.state.adopted) {
          this.state.coins += 50;
          this._addDiary(`🐾 ${this.visitorData.ownerName} 带着 ${this.visitorData.petName} 来串门，送了 50 金币！`);
          this._save();
          this._renderUI();
          this.toast('🎁 收到好友串门见面礼 +50 金币！');
        } else {
          this.pendingVisitGift = true;
          this.toast('🎁 50 金币已存好，领养小可爱后自动到账！');
        }
      });

      // 3. 主画布直接触摸：摸头撒娇 / 搓澡泡泡
      let dragging = false;
      let lastRubTime = 0;
      let lastPt = null;

      const handleStageTouch = (e, isTap) => {
        if (!this.state || !this.state.adopted) return;
        const rect = this.dom.petCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const c = this.stage.getPetCenter();
        const dist = Math.hypot(x - c.x, y - c.y);

        if (dist > c.radius * 1.45) return;

        // 如果正在睡觉，轻触叫醒提示
        if (this.state.isSleeping) {
          if (isTap) {
            this.showSpeech('唔…好困呀，再让我眯一会儿嘛 💤（点下方开灯叫醒）');
            global.CozyAudio.playSleep();
          }
          return;
        }

        // 洗澡模式：揉搓产生绵密泡泡
        if (this.bathMode) {
          const moveDist = lastPt ? Math.hypot(x - lastPt.x, y - lastPt.y) : 14;
          lastPt = { x, y };
          if (moveDist > 6 || isTap) {
            this.scrubProgress = Math.min(100, this.scrubProgress + (isTap ? 10 : Math.min(8, moveDist * 0.25)));
            this.dom.scrubProgressFill.style.width = `${Math.round(this.scrubProgress)}%`;
            this.stage.triggerRubPulse();
            if (Math.random() < 0.55) {
              this.stage.spawnParticles('bubble', x, y, 2);
              global.CozyAudio.playBubble();
            }
            if (this.scrubProgress >= 100) {
              this._completeBath();
            }
          }
          return;
        }

        // 平时互动：摸摸头/揉肚皮
        const now = Date.now();
        if (now - lastRubTime < (isTap ? 180 : 320)) return;
        lastRubTime = now;

        this.stage.triggerRubPulse();
        this.stage.spawnParticles('heart', x, y - 16, isTap ? 4 : 3);
        global.CozyAudio.playPet(this.state.species);
        this._setTempMood('love', 1800);

        this.state.mood = clamp(this.state.mood + 3);
        this.state.totalPets = (this.state.totalPets || 0) + 1;
        this._gainXp(2);
        if (Math.random() < 0.25) {
          this.state.coins += 2;
          this.stage.spawnParticles('coin', c.x + 24, c.y - 46, 1);
          this.toast('💛 撒娇掉落了 +2 金币！');
        }
        if (isTap || Math.random() < 0.35) {
          const meta = SPECIES_META[this.state.species] || SPECIES_META.cat;
          this.showSpeech(meta.lines[Math.floor(Math.random() * meta.lines.length)]);
        }
        this._save();
        this._renderUI();
      };

      this.dom.petCanvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastPt = null;
        handleStageTouch(e, true);
      });

      this.dom.petCanvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        handleStageTouch(e, false);
      });

      window.addEventListener('pointerup', () => {
        dragging = false;
        lastPt = null;
      });

      // 4. 顶部按钮
      this.dom.btnSound.addEventListener('click', () => {
        const next = !global.CozyAudio.enabled;
        global.CozyAudio.setEnabled(next);
        this.dom.btnSound.textContent = next ? '🔊' : '🔇';
        if (next) global.CozyAudio.playPop();
      });

      this.dom.btnShare.addEventListener('click', () => this._openShareModal());
      this.dom.btnProfile.addEventListener('click', () => this._openProfileModal());
      this.dom.btnDiary.addEventListener('click', () => this._openProfileModal());

      // 右侧快捷按钮
      this.dom.btnCheckin.addEventListener('click', () => this._doDailyCheckin());
      this.dom.btnWardrobe.addEventListener('click', () => this._openShopSheet('accessories'));

      // 5. 底部五大功能按钮
      this.dom.btnFeed.addEventListener('click', () => {
        if (this._blockIfSleeping()) return;
        this._exitBathMode();
        this._openFeedSheet();
      });

      this.dom.btnCook.addEventListener('click', () => {
        if (this._blockIfSleeping()) return;
        this._exitBathMode();
        this._openKitchenModal();
      });

      this.dom.btnKitchenClose.addEventListener('click', () => this._closeKitchenModal());
      this.dom.btnDishFeedNow.addEventListener('click', () => this._handleDishAction('feed'));
      this.dom.btnDishSell.addEventListener('click', () => this._handleDishAction('sell'));
      this.dom.btnDishStore.addEventListener('click', () => this._handleDishAction('store'));

      this.dom.btnBath.addEventListener('click', () => {
        if (this._blockIfSleeping()) return;
        if (this.bathMode) {
          this._exitBathMode();
        } else {
          this._enterBathMode();
        }
      });

      this.dom.btnModeExit.addEventListener('click', () => {
        if (this.bathMode) this._exitBathMode();
        else if (this.state && this.state.isSleeping) this._toggleSleep();
      });

      this.dom.btnPlay.addEventListener('click', () => {
        if (this._blockIfSleeping()) return;
        this._exitBathMode();
        this._openPlaySheet();
      });

      this.dom.btnSleep.addEventListener('click', () => {
        this._exitBathMode();
        this._toggleSleep();
      });

      this.dom.btnShop.addEventListener('click', () => {
        this._exitBathMode();
        this._openShopSheet('foods');
      });

      // 6. 抽屉关闭
      this.dom.btnSheetClose.addEventListener('click', () => this._closeSheet());
      this.dom.sheetBackdrop.addEventListener('click', (e) => {
        if (e.target === this.dom.sheetBackdrop) this._closeSheet();
      });

      // 7. 打工小游戏控制
      this.dom.btnMgQuit.addEventListener('click', () => {
        this.minigame.stop();
        this.dom.minigameOverlay.classList.add('hidden');
      });
      this.dom.btnMgReplay.addEventListener('click', () => this._startMinigame());
      this.dom.btnMgDone.addEventListener('click', () => {
        this.dom.minigameOverlay.classList.add('hidden');
      });

      // 8. 微信分享弹窗控制
      this.dom.btnShareClose.addEventListener('click', () => {
        this.dom.shareOverlay.classList.add('hidden');
      });
      this.dom.shareOverlay.querySelectorAll('.share-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          this.dom.shareOverlay.querySelectorAll('.share-tab').forEach((t) => t.classList.remove('active'));
          tab.classList.add('active');
          const key = tab.dataset.tab;
          this.dom.sharePanePoster.classList.toggle('hidden', key !== 'poster');
          this.dom.sharePaneInvite.classList.toggle('hidden', key !== 'invite');
          global.CozyAudio.playPop();
        });
      });
      this.dom.btnRefreshPoster.addEventListener('click', () => {
        this.posterQuoteIdx = (this.posterQuoteIdx + 1) % POSTER_QUOTES.length;
        this._generateWechatPoster();
        global.CozyAudio.playPop();
      });
      this.dom.btnDownloadPoster.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = `${this.state.petName}-暖暖萌宠屋海报.png`;
        link.href = this.dom.posterImg.src;
        link.click();
        this.toast('🖼️ 已触发下载（微信内请直接长按海报保存/转发）');
      });
      this.dom.btnCopyInvite.addEventListener('click', () => this._copyInviteText());

      // 9. 档案弹窗控制
      this.dom.btnProfileClose.addEventListener('click', () => {
        this.dom.profileOverlay.classList.add('hidden');
      });
      this.dom.btnRenamePet.addEventListener('click', () => {
        const nextName = window.prompt('给宝贝换个新名字（最多8个字）：', this.state.petName);
        if (nextName && nextName.trim()) {
          this.state.petName = nextName.trim().slice(0, 8);
          this._addDiary(`✏️ 主人给我起了新名字「${this.state.petName}」！`);
          this._save();
          this._renderUI();
          this._openProfileModal();
          this.toast(`✨ 已改名为 ${this.state.petName}`);
        }
      });
      this.dom.btnResetPet.addEventListener('click', () => {
        if (window.confirm('确定要重新领养一只新萌宠吗？当前养成记录会被清空哦。')) {
          localStorage.removeItem(SAVE_KEY);
          this.dom.profileOverlay.classList.add('hidden');
          this.state = null;
          this._openAdoptModal();
        }
      });
    }

    /* ================= 养成动作逻辑 ================= */
    _blockIfSleeping() {
      if (this.state && this.state.isSleeping) {
        this.toast('🌙 宝贝正在香甜睡觉，先点击下方「叫醒」吧～');
        return true;
      }
      return false;
    }

    _setTempMood(mood, ms = 2000) {
      this.tempMood = mood;
      if (this.tempMoodTimer) clearTimeout(this.tempMoodTimer);
      this.tempMoodTimer = setTimeout(() => {
        this.tempMood = null;
        this.activeFoodEmoji = '';
      }, ms);
    }

    _gainXp(amount) {
      this.state.xp += amount;
      let need = this.state.level * 50;
      let leveled = false;
      while (this.state.xp >= need) {
        this.state.xp -= need;
        this.state.level += 1;
        this.state.coins += 30;
        leveled = true;
        need = this.state.level * 50;
      }
      if (leveled) {
        global.CozyAudio.playLevelUp();
        const c = this.stage.getPetCenter();
        this.stage.spawnParticles('sparkle', c.x, c.y - 40, 12);
        const title = this._getLevelTitle();
        this._addDiary(`🎉 升级到 Lv.${this.state.level}「${title}」，获赠 30 金币！`);
        this.toast(`🎉 恭喜升级 Lv.${this.state.level}！奖励 +30 🪙`);
        this.showSpeech(`耶！我升到 Lv.${this.state.level} 啦，更爱你了主人！✨`);
      }
    }

    _getLevelTitle() {
      const idx = Math.min(LEVEL_TITLES.length - 1, Math.floor((this.state.level - 1) / 2));
      return LEVEL_TITLES[idx];
    }

    _addDiary(text) {
      if (!this.state.diary) this.state.diary = [];
      this.state.diary.unshift({ time: nowTimeLabel(), text });
      if (this.state.diary.length > 30) this.state.diary.length = 30;
    }

    _doDailyCheckin() {
      if (!this.state) return;
      const today = todayStr();
      if (this.state.lastCheckinDate === today) {
        this.toast('🎁 今天已经领过签到礼包啦，明天再来哦～');
        return;
      }
      this.state.lastCheckinDate = today;
      this.state.coins += 50;
      this.state.foodBag.pancake = (this.state.foodBag.pancake || 0) + 1;
      this._addDiary('🎁 完成每日签到，领取 50 金币 + 蜂蜜舒芙蕾！');
      this._save();
      this._renderUI();
      global.CozyAudio.playSparkle();
      const c = this.stage.getPetCenter();
      this.stage.spawnParticles('coin', c.x, c.y - 30, 8);
      this.toast('🎁 每日签到成功！+50 金币 & 🥞蜂蜜舒芙蕾 x1');
    }

    // 喂食抽屉
    _openFeedSheet() {
      const meta = SPECIES_META[this.state.species] || SPECIES_META.cat;
      const basic = meta.basicFood;
      this.dom.sheetTitle.textContent = '🍗 喂点什么好吃的？';
      this.dom.sheetTabs.classList.add('hidden');

      const cards = [];

      // 优先展示亲手做的热乎招牌菜（螺蛳粉 / 小龙虾拌面等）
      const cookedBag = this.state.cookedBag || {};
      global.CozyKitchenEngine.RECIPES.forEach((rec) => {
        const cnt = cookedBag[rec.id] || 0;
        if (cnt > 0) {
          cards.push(`
            <div class="item-card equipped">
              <div class="item-top">
                <div class="item-emoji">${rec.emoji}</div>
                <div>
                  <div class="item-title">自制${rec.name} <small>(x${cnt})</small></div>
                  <div class="item-sub">饱食+${rec.hunger} · 心情+${rec.mood} · 经验+${rec.xp}</div>
                </div>
              </div>
              <button class="item-action-btn btn-use" data-feed-cooked="${rec.id}">趁热投喂</button>
            </div>
          `);
        }
      });

      cards.push(`
        <div class="item-card">
          <div class="item-top">
            <div class="item-emoji">${basic.emoji}</div>
            <div>
              <div class="item-title">${basic.name}</div>
              <div class="item-sub">饱食+${basic.hunger} · 心情+${basic.mood}</div>
            </div>
          </div>
          <button class="item-action-btn btn-use" data-feed-basic="1">免费无限投喂</button>
        </div>
      `);

      SHOP_FOODS.forEach((f) => {
        const count = this.state.foodBag[f.id] || 0;
        cards.push(`
          <div class="item-card">
            <div class="item-top">
              <div class="item-emoji">${f.emoji}</div>
              <div>
                <div class="item-title">${f.name} <small>(x${count})</small></div>
                <div class="item-sub">${f.desc}</div>
              </div>
            </div>
            ${
              count > 0
                ? `<button class="item-action-btn btn-use" data-feed-id="${f.id}">投喂一个</button>`
                : `<button class="item-action-btn" data-buy-food="${f.id}">🪙 ${f.price} 购买并投喂</button>`
            }
          </div>
        `);
      });

      this.dom.sheetBody.innerHTML = `
        <button class="cook-shortcut-banner" id="btnFeedGoCook" type="button">
          <div>
            <strong>🍳 想亲手做螺蛳粉 / 小龙虾拌面？</strong>
            <span>进入暖暖小厨房下料翻炒，投喂超加分或摆摊赚大钱！</span>
          </div>
          <span class="cook-shortcut-pill">去下厨</span>
        </button>
        <div class="item-grid">${cards.join('')}</div>
      `;

      document.getElementById('btnFeedGoCook').addEventListener('click', () => {
        this._closeSheet();
        this._openKitchenModal();
      });

      this.dom.sheetBody.querySelectorAll('[data-feed-cooked]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rec = global.CozyKitchenEngine.RECIPES.find((r) => r.id === btn.dataset.feedCooked);
          if (!rec) return;
          this.state.cookedBag[rec.id] = Math.max(0, (this.state.cookedBag[rec.id] || 1) - 1);
          this._feedPet(rec, rec.petLine);
          this._closeSheet();
        });
      });

      this.dom.sheetBody.querySelectorAll('[data-feed-basic]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this._feedPet(basic);
          this._closeSheet();
        });
      });
      this.dom.sheetBody.querySelectorAll('[data-feed-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = SHOP_FOODS.find((x) => x.id === btn.dataset.feedId);
          if (!item) return;
          this.state.foodBag[item.id] = Math.max(0, (this.state.foodBag[item.id] || 1) - 1);
          this._feedPet(item);
          this._closeSheet();
        });
      });
      this.dom.sheetBody.querySelectorAll('[data-buy-food]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = SHOP_FOODS.find((x) => x.id === btn.dataset.buyFood);
          if (!item) return;
          if (this.state.coins < item.price) {
            this.toast('🪙 金币不够啦，去「打工」或「做饭摆摊」赚一点吧！');
            return;
          }
          this.state.coins -= item.price;
          this._feedPet(item);
          this._closeSheet();
        });
      });

      this.dom.sheetBackdrop.classList.remove('hidden');
      global.CozyAudio.playPop();
    }

    _feedPet(food, customLine) {
      this.state.hunger = clamp(this.state.hunger + (food.hunger || 20));
      this.state.mood = clamp(this.state.mood + (food.mood || 8));
      if (food.energy) this.state.energy = clamp(this.state.energy + food.energy);
      this.state.totalFeeds = (this.state.totalFeeds || 0) + 1;
      this.activeFoodEmoji = food.emoji;
      this._setTempMood('eat', 2400);
      this._gainXp(food.xp || 8);

      const c = this.stage.getPetCenter();
      this.stage.spawnParticles('crumb', c.x, c.y - 10, 7);
      this.stage.spawnParticles('heart', c.x, c.y - 44, 5);
      global.CozyAudio.playEat();
      this.showSpeech(customLine || `啊呜啊呜～${food.name}好好吃呀！幸福感爆棚 ${food.emoji}`);
      this._save();
      this._renderUI();
    }

    /* ================= 暖暖小厨房（螺蛳粉 / 小龙虾拌面等） ================= */
    _openKitchenModal() {
      this.activeRecipe = null;
      this.dom.kitchenTitle.textContent = '🍳 暖暖小厨房 · 今天做什么？';
      this.dom.kitchenMenuView.classList.remove('hidden');
      this.dom.kitchenCookView.classList.add('hidden');

      this.dom.recipeGrid.innerHTML = global.CozyKitchenEngine.RECIPES.map(
        (r) => `
          <button class="recipe-card" data-recipe-id="${r.id}" type="button">
            <div class="recipe-emoji-box">${r.emoji}</div>
            <div class="recipe-info">
              <div class="recipe-name-row">
                <span class="recipe-name">${r.name}</span>
                <span class="recipe-tag">${r.tag}</span>
              </div>
              <div class="recipe-desc">${r.desc}</div>
            </div>
            <span class="recipe-go-btn">开煮</span>
          </button>
        `
      ).join('');

      this.dom.recipeGrid.querySelectorAll('[data-recipe-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this._startCookingRecipe(btn.dataset.recipeId);
        });
      });

      this.dom.kitchenOverlay.classList.remove('hidden');
      global.CozyAudio.playPop();
    }

    _startCookingRecipe(recipeId) {
      const rec = global.CozyKitchenEngine.RECIPES.find((r) => r.id === recipeId);
      if (!rec) return;
      this.activeRecipe = rec;
      this.dom.kitchenTitle.textContent = `${rec.emoji} 正在制作：${rec.name}`;
      this.dom.kitchenMenuView.classList.add('hidden');
      this.dom.kitchenCookView.classList.remove('hidden');
      this.dom.stirBarBox.classList.add('hidden');
      this.dom.kitchenDoneBox.classList.add('hidden');
      this.dom.ingredientTray.classList.remove('hidden');
      this.dom.kitchenStepHint.textContent = '👇 依次点击下方食材丢进锅里，煮出灵魂香味！';

      this.dom.ingredientTray.innerHTML = rec.ingredients
        .map(
          (ing, idx) => `
            <button class="ing-btn" data-ing-idx="${idx}" type="button">
              <span class="ing-emoji">${ing.emoji}</span>
              <span class="ing-name">${ing.name}</span>
            </button>
          `
        )
        .join('');

      this.dom.ingredientTray.querySelectorAll('[data-ing-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.ingIdx);
          if (this.kitchen.addIngredient(idx)) {
            btn.classList.add('added');
            btn.querySelector('.ing-name').textContent = `✓ ${rec.ingredients[idx].name}`;
          }
        });
      });

      this.kitchen.startRecipe(recipeId);
    }

    _onKitchenDishDone(recipe) {
      this.dom.kitchenStepHint.textContent = `✨ ${recipe.name} 满屋飘香，完美出锅！`;
      this.dom.stirBarBox.classList.add('hidden');
      this.dom.doneDishEmoji.textContent = recipe.emoji;
      this.dom.doneDishTitle.textContent = `${recipe.name} · 香喷喷出锅啦！`;
      this.dom.doneDishSub.textContent = `🌟 厨神评级：S+ 绝绝子（投喂饱食+${recipe.hunger} / 摆摊赚 ${recipe.sellCoins} 🪙）`;
      this.dom.btnDishFeedNow.textContent = `🍽️ 立刻喂给 ${this.state.petName} 吃！`;
      this.dom.btnDishSell.textContent = `🏪 摆摊卖掉 (+${recipe.sellCoins}🪙)`;
      this.dom.kitchenDoneBox.classList.remove('hidden');
    }

    _handleDishAction(action) {
      const rec = this.activeRecipe;
      if (!rec) return;
      this.state.totalCooked = (this.state.totalCooked || 0) + 1;

      if (action === 'feed') {
        this._closeKitchenModal();
        this._addDiary(`${rec.emoji} 主人亲手给我做了「${rec.name}」，一口炫光太满足啦！`);
        this._feedPet(rec, rec.petLine);
        this.toast(`🍽️ ${this.state.petName} 吃光了你做的 ${rec.name}！`);
      } else if (action === 'sell') {
        this.state.coins += rec.sellCoins;
        this._gainXp(18);
        this._addDiary(`🏪 在萌宠夜宵摊卖出一份「${rec.name}」，大赚 ${rec.sellCoins} 金币！`);
        this._save();
        this._renderUI();
        this._closeKitchenModal();
        const c = this.stage.getPetCenter();
        this.stage.spawnParticles('coin', c.x, c.y - 30, 9);
        global.CozyAudio.playCoin();
        this.showSpeech(`哇！你做的${rec.name}瞬间被抢光啦，赚了 ${rec.sellCoins} 金币 🪙✨`);
        this.toast(`🏪 摆摊大卖！获得 +${rec.sellCoins} 🪙 +18 XP`);
      } else {
        if (!this.state.cookedBag) this.state.cookedBag = {};
        this.state.cookedBag[rec.id] = (this.state.cookedBag[rec.id] || 0) + 1;
        this._gainXp(12);
        this._addDiary(`${rec.emoji} 亲手做好一份「${rec.name}」放进保温食盒啦！`);
        this._save();
        this._renderUI();
        this._closeKitchenModal();
        global.CozyAudio.playSparkle();
        this.toast(`🎒 已装进食盒！点「喂食」随时热乎投喂`);
      }
    }

    _closeKitchenModal() {
      this.kitchen.stop();
      this.dom.kitchenOverlay.classList.add('hidden');
    }

    // 洗澡模式
    _enterBathMode() {
      this.bathMode = true;
      this.scrubProgress = 0;
      this.dom.btnBath.classList.add('active');
      this.dom.modeBanner.classList.remove('hidden');
      this.dom.modeBannerText.textContent = '🫧 用手指在宝宝身上来回搓泡泡吧！';
      this.dom.scrubProgressWrap.classList.remove('hidden');
      this.dom.scrubProgressFill.style.width = '0%';
      this.dom.btnModeExit.textContent = '退出';
      this.dom.petHintChip.textContent = '🫧 来回摩擦小可爱搓出香香泡沫～';
      this.showSpeech('要洗香香澡啦！轻点搓哦～ 🫧');
      global.CozyAudio.playBubble();
    }

    _exitBathMode() {
      if (!this.bathMode) return;
      this.bathMode = false;
      this.scrubProgress = 0;
      this.dom.btnBath.classList.remove('active');
      this.dom.modeBanner.classList.add('hidden');
      this.dom.scrubProgressWrap.classList.add('hidden');
      this.dom.petHintChip.textContent = '👆 轻触或揉搓小可爱，会撒娇冒泡哦';
    }

    _completeBath() {
      this._exitBathMode();
      this.state.clean = 100;
      this.state.mood = clamp(this.state.mood + 14);
      this._gainXp(12);
      this.state.coins += 10;
      this._setTempMood('excited', 2400);
      this._addDiary('🫧 洗了个香喷喷的泡泡浴，毛毛亮晶晶的！');
      this._save();
      this._renderUI();
      const c = this.stage.getPetCenter();
      this.stage.spawnParticles('sparkle', c.x, c.y - 20, 12);
      global.CozyAudio.playSparkle();
      this.showSpeech('洗完香香啦！毛茸茸超清爽 ✨');
      this.toast('🫧 清洁度 100%！奖励 +10 🪙 +12 XP');
    }

    // 睡觉开关
    _toggleSleep() {
      if (!this.state) return;
      this.state.isSleeping = !this.state.isSleeping;
      if (this.state.isSleeping) {
        global.CozyAudio.playSleep();
        this.showSpeech('晚安主人…我要钻进被窝补觉啦 🌙');
      } else {
        global.CozyAudio.playPet(this.state.species);
        this.showSpeech('伸个大懒腰～主人我们一起玩吧！☀️');
      }
      this._save();
      this._renderUI();
    }

    // 打工玩耍抽屉
    _openPlaySheet() {
      this.dom.sheetTitle.textContent = '🎮 打工玩耍赚金币';
      this.dom.sheetTabs.classList.add('hidden');
      this.dom.sheetBody.innerHTML = `
        <div class="work-cards">
          <button class="work-card" id="actStartCatch" type="button">
            <div class="work-icon">🌟</div>
            <div class="work-info">
              <h3>接零食大作战（25秒小游戏）</h3>
              <p>左右滑动接住掉落的零食与金币，躲开臭袜子！每次消耗 12 精力</p>
            </div>
            <span class="work-tag">高额金币</span>
          </button>
          <button class="work-card" id="actWalkTreasure" type="button">
            <div class="work-icon">🧭</div>
            <div class="work-info">
              <h3>出门散步寻宝（趣味奇遇）</h3>
              <p>带宝贝去小镇溜达一圈，触发治愈小故事赢金币！消耗 15 精力</p>
            </div>
            <span class="work-tag">快速赚钱</span>
          </button>
        </div>
      `;

      document.getElementById('actStartCatch').addEventListener('click', () => {
        if (this.state.energy < 12) {
          this.toast('⚡ 精力不足啦，先让宝贝睡一会儿恢复精力吧～');
          return;
        }
        this._closeSheet();
        this._startMinigame();
      });

      document.getElementById('actWalkTreasure').addEventListener('click', () => {
        if (this.state.energy < 15) {
          this.toast('⚡ 精力不足啦，先关灯睡一觉再出门吧～');
          return;
        }
        this._closeSheet();
        this._doWalkAdventure();
      });

      this.dom.sheetBackdrop.classList.remove('hidden');
      global.CozyAudio.playPop();
    }

    _startMinigame() {
      this.state.energy = clamp(this.state.energy - 12);
      this._save();
      this._renderUI();
      this.dom.mgResult.classList.add('hidden');
      this.dom.minigameOverlay.classList.remove('hidden');
      this.minigame.start(this.state.species, this.state.accessory);
    }

    _finishMinigame(res) {
      this.state.coins += res.earnedCoins;
      this.state.mood = clamp(this.state.mood + 16);
      this.state.clean = clamp(this.state.clean - 6);
      this._gainXp(res.earnedXp);
      this._addDiary(`🎮 玩接零食大作战接住 ${res.caughtCount} 个零食，赚回 ${res.earnedCoins} 金币！`);
      this._save();
      this._renderUI();

      this.dom.mgResultSub.textContent = `接住 ${res.caughtCount} 个美味零食 · 最高连击 x${res.maxCombo}`;
      this.dom.mgEarnedCoins.textContent = `+${res.earnedCoins} 🪙`;
      this.dom.mgEarnedXp.textContent = `+${res.earnedXp} XP`;
      this.dom.mgResult.classList.remove('hidden');
    }

    _doWalkAdventure() {
      const ev = WALK_EVENTS[Math.floor(Math.random() * WALK_EVENTS.length)];
      this.state.energy = clamp(this.state.energy - 15);
      this.state.coins += ev.coins;
      this.state.mood = clamp(this.state.mood + ev.mood);
      this.state.clean = clamp(this.state.clean - 8);
      if (ev.snack) {
        this.state.foodBag[ev.snack] = (this.state.foodBag[ev.snack] || 0) + 1;
      }
      this._gainXp(ev.xp);
      this._addDiary(`${ev.emoji} 出门散步：${ev.text}（+${ev.coins} 金币）`);
      this._setTempMood('excited', 2400);
      this._save();
      this._renderUI();

      const c = this.stage.getPetCenter();
      this.stage.spawnParticles('coin', c.x, c.y - 30, 8);
      global.CozyAudio.playSparkle();
      this.showSpeech(`${ev.emoji} ${ev.text}`);
      this.toast(`🧭 散步收获 +${ev.coins} 🪙 +${ev.xp} XP`);
    }

    // 商城 & 装扮抽屉
    _openShopSheet(initialTab = 'foods') {
      this.dom.sheetTitle.textContent = '🛍️ 暖暖杂货铺与装扮间';
      this.dom.sheetTabs.classList.remove('hidden');
      this.dom.sheetTabs.innerHTML = `
        <button class="sheet-tab-btn ${initialTab === 'foods' ? 'active' : ''}" data-shop-tab="foods">🍰 零食铺</button>
        <button class="sheet-tab-btn ${initialTab === 'accessories' ? 'active' : ''}" data-shop-tab="accessories">🎀 穿搭间</button>
        <button class="sheet-tab-btn ${initialTab === 'decor' ? 'active' : ''}" data-shop-tab="decor">🏡 小屋软装</button>
      `;

      const renderTab = (tabKey) => {
        this.dom.sheetTabs.querySelectorAll('.sheet-tab-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.shopTab === tabKey);
        });

        if (tabKey === 'foods') {
          this.dom.sheetBody.innerHTML = `<div class="item-grid">${SHOP_FOODS.map((f) => {
            const owned = this.state.foodBag[f.id] || 0;
            return `
              <div class="item-card">
                <div class="item-top">
                  <div class="item-emoji">${f.emoji}</div>
                  <div>
                    <div class="item-title">${f.name}</div>
                    <div class="item-sub">${f.desc}<br/>背包现有：${owned}</div>
                  </div>
                </div>
                <button class="item-action-btn" data-shop-buy-food="${f.id}">🪙 ${f.price} 购买</button>
              </div>
            `;
          }).join('')}</div>`;

          this.dom.sheetBody.querySelectorAll('[data-shop-buy-food]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const item = SHOP_FOODS.find((x) => x.id === btn.dataset.shopBuyFood);
              if (!item) return;
              if (this.state.coins < item.price) {
                this.toast('🪙 金币不够啦，快去打工玩耍赚一点吧！');
                return;
              }
              this.state.coins -= item.price;
              this.state.foodBag[item.id] = (this.state.foodBag[item.id] || 0) + 1;
              this._save();
              this._renderUI();
              global.CozyAudio.playCoin();
              this.toast(`🛍️ 已购入 ${item.name}！`);
              renderTab('foods');
            });
          });
        } else if (tabKey === 'accessories') {
          this.dom.sheetBody.innerHTML = `<div class="item-grid">${SHOP_ACCESSORIES.map((acc) => {
            const owned = this.state.ownedAccessories.includes(acc.id);
            const equipped = this.state.accessory === acc.id;
            return `
              <div class="item-card ${equipped ? 'equipped' : ''}">
                <div class="item-top">
                  <div class="item-emoji">${acc.emoji}</div>
                  <div>
                    <div class="item-title">${acc.name}</div>
                    <div class="item-sub">${acc.desc}</div>
                  </div>
                </div>
                ${
                  equipped
                    ? `<button class="item-action-btn btn-equipped" disabled>✓ 正在佩戴</button>`
                    : owned
                    ? `<button class="item-action-btn btn-use" data-equip-acc="${acc.id}">换上穿搭</button>`
                    : `<button class="item-action-btn" data-buy-acc="${acc.id}">🪙 ${acc.price} 解锁</button>`
                }
              </div>
            `;
          }).join('')}</div>`;

          this.dom.sheetBody.querySelectorAll('[data-equip-acc]').forEach((btn) => {
            btn.addEventListener('click', () => {
              this.state.accessory = btn.dataset.equipAcc;
              this._save();
              this._renderUI();
              global.CozyAudio.playSparkle();
              this.showSpeech('新造型好看吗？快帮我拍张微信海报呀 📸');
              renderTab('accessories');
            });
          });

          this.dom.sheetBody.querySelectorAll('[data-buy-acc]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const acc = SHOP_ACCESSORIES.find((x) => x.id === btn.dataset.buyAcc);
              if (!acc) return;
              if (this.state.coins < acc.price) {
                this.toast('🪙 金币不够啦，先去打工玩耍攒金币吧～');
                return;
              }
              this.state.coins -= acc.price;
              this.state.ownedAccessories.push(acc.id);
              this.state.accessory = acc.id;
              this._addDiary(`🎀 喜提新装扮「${acc.name}」，美滋滋！`);
              this._save();
              this._renderUI();
              global.CozyAudio.playSparkle();
              this.toast(`✨ 已解锁并戴上 ${acc.name}！`);
              renderTab('accessories');
            });
          });
        } else {
          this.dom.sheetBody.innerHTML = `<div class="item-grid">${SHOP_DECOR.map((d) => {
            const owned = this.state.ownedDecor.includes(d.id);
            const on = !!this.state.decor[d.id];
            return `
              <div class="item-card ${on ? 'equipped' : ''}">
                <div class="item-top">
                  <div class="item-emoji">${d.emoji}</div>
                  <div>
                    <div class="item-title">${d.name}</div>
                    <div class="item-sub">${d.desc}</div>
                  </div>
                </div>
                ${
                  owned
                    ? `<button class="item-action-btn ${on ? 'btn-equipped' : 'btn-use'}" data-toggle-decor="${d.id}">${on ? '✓ 已摆出（点此收起）' : '摆放到小屋'}</button>`
                    : `<button class="item-action-btn" data-buy-decor="${d.id}">🪙 ${d.price} 添置</button>`
                }
              </div>
            `;
          }).join('')}</div>`;

          this.dom.sheetBody.querySelectorAll('[data-toggle-decor]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = btn.dataset.toggleDecor;
              this.state.decor[id] = !this.state.decor[id];
              this._save();
              global.CozyAudio.playPop();
              renderTab('decor');
            });
          });

          this.dom.sheetBody.querySelectorAll('[data-buy-decor]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const d = SHOP_DECOR.find((x) => x.id === btn.dataset.buyDecor);
              if (!d) return;
              if (this.state.coins < d.price) {
                this.toast('🪙 金币不够啦，去打工赚一局吧！');
                return;
              }
              this.state.coins -= d.price;
              this.state.ownedDecor.push(d.id);
              this.state.decor[d.id] = true;
              this._addDiary(`🏡 给小屋添置了「${d.name}」，越来越温馨啦！`);
              this._save();
              this._renderUI();
              global.CozyAudio.playSparkle();
              this.toast(`🏡 小屋已换上 ${d.name}！`);
              renderTab('decor');
            });
          });
        }
      };

      this.dom.sheetTabs.querySelectorAll('.sheet-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.CozyAudio.playPop();
          renderTab(btn.dataset.shopTab);
        });
      });

      renderTab(initialTab);
      this.dom.sheetBackdrop.classList.remove('hidden');
      global.CozyAudio.playPop();
    }

    _closeSheet() {
      this.dom.sheetBackdrop.classList.add('hidden');
    }

    /* ================= 微信炫耀海报 & 串门链接 ================= */
    _openShareModal() {
      if (!this.state) return;
      this.dom.shareOverlay.classList.remove('hidden');
      this._generateWechatPoster();
      this._updateInviteText();
      global.CozyAudio.playPop();
    }

    _generateWechatPoster() {
      const cv = this.dom.posterCanvas;
      const ctx = cv.getContext('2d');
      const W = cv.width; // 750
      const H = cv.height; // 1140

      // 1. 温暖手绘明信片纸底
      ctx.fillStyle = '#FFF7EA';
      ctx.fillRect(0, 0, W, H);

      // 外边框虚线装饰
      ctx.save();
      ctx.strokeStyle = '#E6CCA9';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(24, 24, W - 48, H - 48);
      ctx.restore();

      // 2. 顶部标题区
      ctx.fillStyle = '#533B2E';
      ctx.textAlign = 'center';
      ctx.font = 'bold 34px "PingFang SC", sans-serif';
      ctx.fillText('🐾 暖暖萌宠屋 · 云养宠日记', W / 2, 88);

      ctx.fillStyle = '#8F705D';
      ctx.font = '24px "PingFang SC", sans-serif';
      const days = Math.max(1, Math.floor((Date.now() - (this.state.createdAt || Date.now())) / 86400000) + 1);
      ctx.fillText(`${this.state.ownerName} 与 ${this.state.petName} 相伴第 ${days} 天`, W / 2, 130);

      // 3. 中间手绘房间＋萌宠实景照片框
      const frameX = 56;
      const frameY = 166;
      const frameW = W - 112;
      const frameH = 540;

      ctx.save();
      // 阴影
      ctx.shadowColor = 'rgba(90, 60, 40, 0.16)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(frameX - 12, frameY - 12, frameW + 24, frameH + 24);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(frameX, frameY, frameW, frameH);
      ctx.clip();
      ctx.translate(frameX, frameY);

      global.PetRenderer.drawCozyRoom(ctx, frameW, frameH, {
        time: 1.2,
        isSleeping: false,
        decor: this.state.decor,
      });

      global.PetRenderer.drawPetCharacter(ctx, {
        species: this.state.species,
        x: frameW * 0.5,
        y: frameH * 0.65,
        scale: 1.65,
        time: 0.6,
        mood: 'love',
        accessory: this.state.accessory,
        clean: 100,
      });
      ctx.restore();

      // 4. 宠物名牌与等级徽章
      const meta = SPECIES_META[this.state.species] || SPECIES_META.cat;
      ctx.fillStyle = '#4E382C';
      ctx.textAlign = 'center';
      ctx.font = 'bold 44px "PingFang SC", sans-serif';
      ctx.fillText(`${meta.emoji} ${this.state.petName}`, W / 2, 782);

      // 等级胶囊
      const badgeTxt = `Lv.${this.state.level} ${this._getLevelTitle()}  ·  亲密抚摸 ${this.state.totalPets || 0} 次`;
      ctx.font = 'bold 24px "PingFang SC", sans-serif';
      const bw = ctx.measureText(badgeTxt).width + 52;
      ctx.fillStyle = '#FFE5B4';
      ctx.beginPath();
      ctx.roundRect(W / 2 - bw / 2, 804, bw, 46, 23);
      ctx.fill();
      ctx.fillStyle = '#854B12';
      ctx.fillText(badgeTxt, W / 2, 836);

      // 5. 治愈手账语录卡片
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#EAD4B9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(64, 876, W - 128, 112, 22);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#5B4336';
      ctx.font = 'bold 26px "PingFang SC", sans-serif';
      ctx.fillText(`“ ${POSTER_QUOTES[this.posterQuoteIdx]} ”`, W / 2, 942);

      // 6. 底部微信邀约落款
      ctx.fillStyle = '#9C7E6B';
      ctx.font = '22px "PingFang SC", sans-serif';
      ctx.fillText('✨ 点开微信链接，领养你的专属小可爱，还能互相串门领金币哦 ✨', W / 2, 1054);

      this.dom.posterImg.src = cv.toDataURL('image/png');
    }

    _updateInviteText() {
      const payload = encodeVisitPayload({
        s: this.state.species,
        p: this.state.petName,
        o: this.state.ownerName,
        l: this.state.level,
        a: this.state.accessory,
      });
      const base = window.location.href.split('?')[0].split('#')[0];
      const shareUrl = `${base}?visit=${payload}`;
      const meta = SPECIES_META[this.state.species] || SPECIES_META.cat;
      this.dom.inviteTextArea.value = `我家${meta.label}【${this.state.petName}】已经 Lv.${this.state.level} 啦！它带了 50 金币见面礼来你家串门，快点开摸摸它，也可以领养一只陪你玩 🐾👉 ${shareUrl}`;
    }

    _copyInviteText() {
      const txt = this.dom.inviteTextArea.value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(txt)
          .then(() => this.toast('📋 已复制！快去微信粘贴发给好友吧'))
          .catch(() => this._fallbackCopy());
      } else {
        this._fallbackCopy();
      }
      global.CozyAudio.playCoin();
    }

    _fallbackCopy() {
      this.dom.inviteTextArea.select();
      try {
        document.execCommand('copy');
        this.toast('📋 已复制！快去微信粘贴发给好友吧');
      } catch (e) {
        this.toast('请长按上方文字全选复制发给微信好友～');
      }
    }

    /* ================= 档案与日记 ================= */
    _openProfileModal() {
      if (!this.state) return;
      const days = Math.max(1, Math.floor((Date.now() - (this.state.createdAt || Date.now())) / 86400000) + 1);
      this.dom.profileSummary.innerHTML = `
        <div class="prof-stat"><span>相伴天数</span><strong>${days} 天</strong></div>
        <div class="prof-stat"><span>当前称号</span><strong>${this._getLevelTitle()}</strong></div>
        <div class="prof-stat"><span>摸摸 / 下厨</span><strong>${this.state.totalPets || 0} / ${this.state.totalCooked || 0}</strong></div>
      `;

      const list = this.state.diary || [];
      this.dom.diaryList.innerHTML = list
        .map(
          (item) => `
          <div class="diary-entry">
            <div class="diary-time">${item.time}</div>
            <div>${item.text}</div>
          </div>
        `
        )
        .join('');

      this.dom.profileOverlay.classList.remove('hidden');
      global.CozyAudio.playPop();
    }

    /* ================= UI 刷新 & 提示 ================= */
    _renderUI() {
      if (!this.state) return;
      const st = this.state;
      const meta = SPECIES_META[st.species] || SPECIES_META.cat;

      this.dom.hudAvatar.textContent = meta.emoji;
      this.dom.hudPetName.textContent = st.petName;
      this.dom.hudLevel.textContent = `Lv.${st.level}`;
      const xpPct = Math.min(100, Math.round((st.xp / (st.level * 50)) * 100));
      this.dom.hudXpBar.style.width = `${xpPct}%`;
      this.dom.hudCoins.textContent = Math.floor(st.coins);

      const syncBar = (val, valEl, barEl, cardEl) => {
        const n = Math.round(val);
        valEl.textContent = n;
        barEl.style.width = `${n}%`;
        cardEl.classList.toggle('low-warn', n < 28);
      };
      syncBar(st.hunger, this.dom.valHunger, this.dom.barHunger, this.dom.statHungerCard);
      syncBar(st.mood, this.dom.valMood, this.dom.barMood, this.dom.statMoodCard);
      syncBar(st.clean, this.dom.valClean, this.dom.barClean, this.dom.statCleanCard);
      syncBar(st.energy, this.dom.valEnergy, this.dom.barEnergy, this.dom.statEnergyCard);

      // 每日签到红点
      this.dom.checkinDot.classList.toggle('hidden', st.lastCheckinDate === todayStr());

      // 睡觉状态联动
      this.dom.sleepEmoji.textContent = st.isSleeping ? '☀️' : '🌙';
      this.dom.sleepLabel.textContent = st.isSleeping ? '叫醒' : '睡觉';
      this.dom.btnSleep.classList.toggle('active', !!st.isSleeping);

      if (st.isSleeping && !this.bathMode) {
        this.dom.modeBanner.classList.remove('hidden');
        this.dom.modeBannerText.textContent = '🌙 嘘…宝贝正在香甜补觉，精力稳步恢复中';
        this.dom.scrubProgressWrap.classList.add('hidden');
        this.dom.btnModeExit.textContent = '开灯叫醒';
      } else if (!this.bathMode) {
        this.dom.modeBanner.classList.add('hidden');
      }
    }

    showSpeech(text, ms = 3600) {
      this.dom.speechText.textContent = text;
      const bannerVisible = this.bathMode || (this.state && this.state.isSleeping);
      this.dom.speechBubble.classList.toggle('below-banner', !!bannerVisible);
      this.dom.speechBubble.classList.remove('hidden');
      if (this.speechTimer) clearTimeout(this.speechTimer);
      this.speechTimer = setTimeout(() => {
        this.dom.speechBubble.classList.add('hidden');
      }, ms);
    }

    toast(text) {
      const el = document.createElement('div');
      el.className = 'toast-item';
      el.textContent = text;
      this.dom.toastContainer.appendChild(el);
      setTimeout(() => el.remove(), 2250);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    global.cozyPetGame = new CozyPetGame();
  });
})(window);
