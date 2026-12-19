/**
 * Desert Run — Standalone Offline Capacitor UI, Persistence & AndroidBridge Adapter
 * Preserves 100% of game mechanics: 6 Upgrades, 25 Weapons, 6 Biomes, 10 Military Ranks,
 * LOW/MEDIUM/HIGH Graphics Modes, Live WebGL Buffer Readout, Web Audio SFX, Vibration,
 * Pause/Game Over modals, localStorage save, and Android hardware Back button handling.
 */
(function () {
  const STORAGE_KEY = "desert_run_progress_v1";

  const UPGRADES = [
    { key: "damage", field: "damageLevel", title: "Урон оружия", desc: "+6% к урону каждого выстрела", max: 20, baseCost: 40, growth: 1.38, accent: "#f5a623", stat: (l) => `+${l * 6}%` },
    { key: "fireRate", field: "fireRateLevel", title: "Скорость стрельбы", desc: "Уменьшает паузу между выстрелами", max: 15, baseCost: 45, growth: 1.42, accent: "#38bdf8", stat: (l) => `+${(Math.round(l * 0.28 * 10) / 10)} в/с` },
    { key: "health", field: "healthLevel", title: "Здоровье", desc: "+1 единица здоровья бойца", max: 10, baseCost: 60, growth: 1.5, accent: "#ef4444", stat: (l) => `${1 + l} HP` },
    { key: "shield", field: "shieldLevel", title: "Щит", desc: "Увеличивает стартовый и макс. щит", max: 10, baseCost: 55, growth: 1.48, accent: "#0ea5e9", stat: (l) => `${Math.floor((l + 1) / 2)} старт / ${Math.max(3, 3 + Math.floor(l / 2))} макс` },
    { key: "magnet", field: "magnetLevel", title: "Магнит", desc: "Расширяет радиус подбора монет и ворот", max: 10, baseCost: 35, growth: 1.42, accent: "#a855f7", stat: (l) => `${(Math.round((2.6 + l * 0.7) * 10) / 10)} м` },
    { key: "crit", field: "critLevel", title: "Критический урон", desc: "+4% к шансу критического выстрела", max: 10, baseCost: 50, growth: 1.46, accent: "#facc15", stat: (l) => `${15 + l * 4}%` },
  ];

  const RANKS = [
    { id: 0, title: "Новобранец", req: 0, color: "#94a3b8" },
    { id: 1, title: "Рядовой", req: 50, color: "#78909c" },
    { id: 2, title: "Ефрейтор", req: 150, color: "#4ade80" },
    { id: 3, title: "Сержант", req: 400, color: "#22c55e" },
    { id: 4, title: "Старший сержант", req: 800, color: "#38bdf8" },
    { id: 5, title: "Лейтенант", req: 1500, color: "#60a5fa" },
    { id: 6, title: "Капитан", req: 3000, color: "#a78bfa" },
    { id: 7, title: "Майор", req: 5000, color: "#f59e0b" },
    { id: 8, title: "Полковник", req: 10000, color: "#fb923c" },
    { id: 9, title: "Генерал", req: 25000, color: "#facc15" },
  ];

  const LOCATIONS = [
    { id: "desert", title: "Пустыня", sub: "Кактусы, военные грузовики, руины и пыльная буря", req: 0, accent: "#f5a623", bg: "#3a2a16", badge: "ПУСТЫНЯ" },
    { id: "abandoned_city", title: "Заброшенный город", sub: "Разрушенные магазины, фонари, завалы и такси", req: 75, accent: "#94a3b8", bg: "#262b31", badge: "ГОРОД" },
    { id: "military_base", title: "Военная база", sub: "Ангары, блокпосты, контейнеры и радары", req: 250, accent: "#84cc16", bg: "#232c1e", badge: "БАЗА" },
    { id: "infected_forest", title: "Заражённый лес", sub: "Высокие деревья, токсичный туман и мутанты", req: 600, accent: "#a3e635", bg: "#1a2d1e", badge: "ЛЕС" },
    { id: "frozen_zone", title: "Замёрзшая зона", sub: "Снег, ледяные шпили и обледенелые противники", req: 1200, accent: "#38bdf8", bg: "#162c3d", badge: "СЕВЕР" },
    { id: "industrial_zone", title: "Промышленная зона", sub: "Заводы, дымовые трубы, цистерны и краны", req: 2500, accent: "#f97316", bg: "#302018", badge: "ПРОМЗОНА" },
  ];

  const WEAPONS = [
    [1, "Ranger-9", 0, 29, "#8b7355"], [2, "Viper-12", 100, 44, "#38bdf8"], [3, "Falcon AR", 250, 62, "#22d3ee"],
    [4, "Cobra-21", 500, 83, "#4ade80"], [5, "Thunder-5", 900, 109, "#facc15"], [6, "Phantom-47", 1500, 140, "#f59e0b"],
    [7, "Scorpion-X", 2500, 178, "#fb923c"], [8, "Wolfstrike", 4000, 224, "#60a5fa"], [9, "Titan-762", 6000, 276, "#818cf8"],
    [10, "Reaper-9", 8500, 339, "#f43f5e"], [11, "Havoc AR", 12000, 414, "#ef4444"], [12, "Blackout", 16000, 500, "#94a3b8"],
    [13, "Predator-50", 21000, 598, "#10b981"], [14, "Ironstorm", 27000, 713, "#06b6d4"], [15, "Deathbringer", 34000, 845, "#a855f7"],
    [16, "Stormbreaker", 42000, 995, "#3b82f6"], [17, "Hellfire", 51000, 1162, "#ff6b35"], [18, "Annihilator", 61000, 1346, "#e11d48"],
    [19, "War Machine", 72000, 1553, "#84cc16"], [20, "Obliterator", 80000, 1783, "#d946ef"], [21, "Apocalypse", 86000, 2036, "#f97316"],
    [22, "Nemesis-X", 91000, 2312, "#14b8a6"], [23, "Oblivion", 95000, 2611, "#6366f1"], [24, "Doomsday", 98000, 2933, "#dc2626"],
    [25, "Extinction", 100000, 3450, "#fef08a"],
  ];

  function defaultProgress() {
    return {
      coins: 120,
      damageLevel: 0,
      fireRateLevel: 0,
      healthLevel: 0,
      shieldLevel: 0,
      magnetLevel: 0,
      critLevel: 0,
      totalKills: 0,
      bestKillsInRun: 0,
      bestCoinsInRun: 0,
      bestWeaponProgress: 0,
      totalRuns: 0,
      unlockedWeaponIds: [1],
      unlockedLocationIds: ["desert"],
      selectedLocationId: "desert",
      lastRankId: 0,
      soundEnabled: true,
      vibrationEnabled: true,
      showParticles: true,
      showDamagePopups: true,
      graphicsQuality: "high",
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      const base = Object.assign(defaultProgress(), parsed || {});
      if (!Array.isArray(base.unlockedWeaponIds) || !base.unlockedWeaponIds.length) base.unlockedWeaponIds = [1];
      if (!Array.isArray(base.unlockedLocationIds) || !base.unlockedLocationIds.length) base.unlockedLocationIds = ["desert"];
      LOCATIONS.forEach((loc) => {
        if (base.totalKills >= loc.req && !base.unlockedLocationIds.includes(loc.id)) {
          base.unlockedLocationIds.push(loc.id);
        }
      });
      if (!base.unlockedLocationIds.includes(base.selectedLocationId)) base.selectedLocationId = "desert";
      if (!["low", "medium", "high"].includes(base.graphicsQuality)) base.graphicsQuality = "high";
      return base;
    } catch (_) {
      return defaultProgress();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function fmt(n) {
    return Math.max(0, Math.floor(Number(n) || 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function costForUpgrade(u, lvl) {
    if (lvl >= u.max) return 0;
    return Math.max(u.baseCost, Math.round((u.baseCost * Math.pow(u.growth, lvl)) / 5) * 5);
  }

  function rankForKills(kills) {
    let cur = RANKS[0];
    for (const r of RANKS) if (kills >= r.req) cur = r;
    return cur;
  }

  function nextRankAfter(kills) {
    return RANKS.find((r) => r.req > kills) || null;
  }

  function locationById(id) {
    return LOCATIONS.find((l) => l.id === id) || LOCATIONS[0];
  }

  let progress = loadProgress();
  let currentScreen = "main"; // main | playing | upgrades | weapons | locations | profile | ranks | settings
  let isPaused = false;
  let isGameOver = false;
  let hasSwiped = false;
  let graphicsInfoText = "";
  let weaponToastTimer = null;
  let rankToastTimer = null;
  let lastRun = { weapon: "Ranger-9", progress: 0, damage: 29, kills: 0, coins: 0 };

  // Offline Web Audio synthesizer for crisp SFX
  let audioCtx = null;
  function beep(freq, dur, type, vol) {
    if (!progress.soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol || 0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function vibrate(ms) {
    if (!progress.vibrationEnabled) return;
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (_) {}
  }

  const $ = (id) => document.getElementById(id);

  function show(id, visible) {
    const el = $(id);
    if (el) el.classList.toggle("hidden", !visible);
  }

  function syncEngineConfig() {
    if (window.GameAPI && typeof window.GameAPI.applyConfig === "function") {
      window.GameAPI.applyConfig(JSON.stringify(progress));
    }
  }

  function updateMainMenuHeader() {
    const rank = rankForKills(progress.totalKills);
    const loc = locationById(progress.selectedLocationId);
    $("menu-rank-text").textContent = rank.title;
    $("menu-coins-text").textContent = fmt(progress.coins);
    $("submenu-coins-text").textContent = fmt(progress.coins);
    const badge = $("menu-location-badge");
    badge.textContent = loc.title.toUpperCase();
    badge.style.color = loc.accent;
    badge.style.borderColor = loc.accent;
    badge.style.background = loc.accent + "33";
  }

  function openScreen(screen) {
    currentScreen = screen;
    updateMainMenuHeader();
    show("menu-main", screen === "main");
    show("hud-overlay", screen === "playing");
    const isSub = !["main", "playing"].includes(screen);
    show("submenu-screen", isSub);
    if (screen !== "playing") {
      show("pause-overlay", false);
      show("gameover-overlay", false);
    }
    if (isSub) renderSubmenu(screen);
  }

  function renderSubmenu(screen) {
    const content = $("submenu-content");
    const titles = {
      upgrades: "ПРОКАЧКА",
      weapons: `ОРУЖИЕ (${progress.unlockedWeaponIds.length}/25)`,
      locations: "ЛОКАЦИИ",
      profile: "ПРОФИЛЬ БОЙЦА",
      ranks: "ВОИНСКИЕ ЗВАНИЯ",
      settings: "НАСТРОЙКИ",
    };
    $("submenu-title").textContent = titles[screen] || "МЕНЮ";
    $("submenu-coins-text").textContent = fmt(progress.coins);

    if (screen === "upgrades") {
      content.innerHTML = UPGRADES.map((u) => {
        const lvl = progress[u.field] || 0;
        const isMax = lvl >= u.max;
        const cost = costForUpgrade(u, lvl);
        const canBuy = !isMax && progress.coins >= cost;
        const pct = Math.min(100, (lvl / u.max) * 100);
        return `
          <div class="card" style="border-color:${u.accent}66">
            <div class="card-row">
              <div>
                <div class="card-title">${u.title}</div>
                <div class="card-sub">${u.desc}</div>
              </div>
              <div class="card-badge" style="color:${u.accent}">Ур. ${lvl} / ${u.max}</div>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${u.accent}"></div></div>
            <div class="card-row">
              <div class="card-sub" style="color:#dde5ec;font-weight:700">${isMax ? `Сейчас: ${u.stat(lvl)} (МАКС)` : `${u.stat(lvl)} → ${u.stat(lvl + 1)}`}</div>
              <button class="btn-action" data-upgrade="${u.key}" style="background:${u.accent}" ${canBuy ? "" : "disabled"}>
                ${isMax ? "МАКС" : `Улучшить • ${fmt(cost)}`}
              </button>
            </div>
          </div>`;
      }).join("");
      content.querySelectorAll("[data-upgrade]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const u = UPGRADES.find((x) => x.key === btn.dataset.upgrade);
          if (!u) return;
          const lvl = progress[u.field] || 0;
          const cost = costForUpgrade(u, lvl);
          if (lvl >= u.max || progress.coins < cost) return;
          progress.coins -= cost;
          progress[u.field] = lvl + 1;
          saveProgress();
          syncEngineConfig();
          beep(680, 0.1, "triangle", 0.06);
          vibrate(25);
          renderSubmenu("upgrades");
          updateMainMenuHeader();
        });
      });
    } else if (screen === "weapons") {
      const bonus = 1 + (progress.damageLevel || 0) * 0.06;
      content.innerHTML = WEAPONS.map(([id, name, unlockHp, baseDmg, color]) => {
        const unlocked = progress.unlockedWeaponIds.includes(id) || progress.bestWeaponProgress >= unlockHp;
        const dmg = Math.round(baseDmg * bonus);
        return `
          <div class="card" style="border-color:${unlocked ? color + "99" : "rgba(255,255,255,0.08)"};background:${unlocked ? "#1a2835" : "#131d25"}">
            <div class="card-row">
              <div>
                <div class="card-title" style="color:${unlocked ? "#fff" : "#8c9ba8"}">${id}. ${name}</div>
                <div class="card-sub" style="color:${unlocked ? "#ffe599" : "#6c7b88"}">Урон: ${dmg} (база ${baseDmg})</div>
              </div>
              <div style="text-align:right">
                <div style="color:${unlocked ? "#4ade80" : "#64748b"};font-weight:900">${unlocked ? "✓" : "🔒"}</div>
                <div class="card-sub">${unlockHp === 0 ? "Старт" : fmt(unlockHp)}</div>
              </div>
            </div>
          </div>`;
      }).join("");
    } else if (screen === "locations") {
      content.innerHTML = LOCATIONS.map((loc) => {
        const unlocked = progress.unlockedLocationIds.includes(loc.id) || progress.totalKills >= loc.req;
        const selected = progress.selectedLocationId === loc.id;
        const pct = loc.req > 0 ? Math.min(100, (progress.totalKills / loc.req) * 100) : 100;
        return `
          <div class="card" style="background:${loc.bg};border:${selected ? "2px" : "1px"} solid ${loc.accent}${selected ? "" : "66"}">
            <div class="card-row">
              <span class="card-badge" style="color:${loc.accent};background:${loc.accent}33">${loc.badge}</span>
              <span style="font-size:11px;font-weight:900;color:${selected ? "#4ade80" : unlocked ? "#dde5ec" : "#cbd5e1"}">
                ${selected ? "АКТИВНА" : unlocked ? "ДОСТУПНА" : `🔒 ${fmt(progress.totalKills)} / ${fmt(loc.req)}`}
              </span>
            </div>
            <div class="card-title" style="font-size:18px">${loc.title}</div>
            <div class="card-sub" style="color:#d6dee6">${loc.sub}</div>
            ${!unlocked ? `<div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${loc.accent}"></div></div>` : ""}
            <div style="display:flex;justify-content:flex-end">
              <button class="btn-action" data-loc="${loc.id}" style="background:${loc.accent}" ${unlocked && !selected ? "" : "disabled"}>
                ${selected ? "Выбрано" : unlocked ? "Выбрать" : "Закрыто"}
              </button>
            </div>
          </div>`;
      }).join("");
      content.querySelectorAll("[data-loc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.loc;
          if (!progress.unlockedLocationIds.includes(id)) return;
          progress.selectedLocationId = id;
          saveProgress();
          if (window.GameAPI && window.GameAPI.setLocation) window.GameAPI.setLocation(id);
          beep(520, 0.08, "sine", 0.05);
          renderSubmenu("locations");
          updateMainMenuHeader();
        });
      });
    } else if (screen === "profile") {
      const rank = rankForKills(progress.totalKills);
      const next = nextRankAfter(progress.totalKills);
      const pct = next ? Math.min(100, ((progress.totalKills - rank.req) / Math.max(1, next.req - rank.req)) * 100) : 100;
      content.innerHTML = `
        <div class="card" style="align-items:center;border-color:${rank.color}99;padding:20px">
          <div style="font-size:36px;color:${rank.color}">★</div>
          <div class="card-title" style="font-size:22px">${rank.title}</div>
          <div class="card-sub" style="color:${rank.color};font-weight:700">${next ? `До «${next.title}»: ${fmt(next.req - progress.totalKills)} убийств` : "Максимальное воинское звание!"}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${rank.color}"></div></div>
          <button id="btn-profile-ranks" class="btn-outline" style="margin-top:4px">Все звания</button>
        </div>
        <div class="card">
          <div style="color:#f5a623;font-size:12px;font-weight:900;letter-spacing:0.8px">РЕКОРДЫ И СТАТИСТИКА</div>
          <div class="stat-line"><span>Всего уничтожено зомби</span><strong>${fmt(progress.totalKills)}</strong></div>
          <div class="stat-line"><span>Лучший забег (убийств)</span><strong>${fmt(progress.bestKillsInRun)}</strong></div>
          <div class="stat-line"><span>Лучший забег (монет)</span><strong>${fmt(progress.bestCoinsInRun)}</strong></div>
          <div class="stat-line"><span>Рекорд прогресса оружия</span><strong>${fmt(progress.bestWeaponProgress)}</strong></div>
          <div class="stat-line"><span>Всего вылазок</span><strong>${fmt(progress.totalRuns)}</strong></div>
          <div class="stat-line"><span>Открыто оружия</span><strong>${progress.unlockedWeaponIds.length} / 25</strong></div>
          <div class="stat-line"><span>Открыто локаций</span><strong>${progress.unlockedLocationIds.length} / 6</strong></div>
        </div>`;
      $("btn-profile-ranks").addEventListener("click", () => openScreen("ranks"));
    } else if (screen === "ranks") {
      const cur = rankForKills(progress.totalKills);
      content.innerHTML = RANKS.map((r) => {
        const achieved = progress.totalKills >= r.req;
        const isCurrent = r.id === cur.id;
        return `
          <div class="card" style="background:${isCurrent ? "#262010" : "#16212c"};border-color:${achieved ? r.color + "99" : "rgba(255,255,255,0.08)"}">
            <div class="card-row">
              <div>
                <div class="card-title" style="color:${achieved ? "#fff" : "#8c9ba8"}">★ ${r.title}</div>
                <div class="card-sub" style="color:${achieved ? r.color : "#6b7c8a"}">${fmt(r.req)} убийств</div>
              </div>
              <div style="font-size:11px;font-weight:900;color:${isCurrent ? "#facc15" : achieved ? "#4ade80" : "#64748b"}">
                ${isCurrent ? "ТЕКУЩЕЕ" : achieved ? "✓" : "🔒"}
              </div>
            </div>
          </div>`;
      }).join("");
    } else if (screen === "settings") {
      const q = progress.graphicsQuality;
      const desc = q === "low"
        ? "1.0× разрешение, тени выкл., текстуры 256px — максимум FPS"
        : q === "medium"
        ? "До 2.0× разрешение, мягкие тени 1024px, текстуры 512px"
        : "Полное разрешение экрана, тени 2048px, AA, ACES свет, текстуры 1024px";
      content.innerHTML = `
        <div class="card" style="border-color:rgba(245,166,35,0.38)">
          <div style="color:#f5a623;font-size:12px;font-weight:900;letter-spacing:0.8px">КАЧЕСТВО ГРАФИКИ</div>
          <div class="quality-row">
            <button class="quality-btn ${q === "low" ? "active-low" : ""}" data-gfx="low">LOW</button>
            <button class="quality-btn ${q === "medium" ? "active-medium" : ""}" data-gfx="medium">MEDIUM</button>
            <button class="quality-btn ${q === "high" ? "active-high" : ""}" data-gfx="high">HIGH</button>
          </div>
          <div class="card-sub" style="color:#d6dee6">${desc}</div>
          ${graphicsInfoText ? `<div class="gfx-readout">Буфер: ${graphicsInfoText}</div>` : ""}
        </div>
        ${toggleHtml("soundEnabled", "Звуковые эффекты")}
        ${toggleHtml("vibrationEnabled", "Вибрация при ударах")}
        ${toggleHtml("showParticles", "Частицы и погода (FPS)")}
        ${toggleHtml("showDamagePopups", "Всплывающие цифры урона")}
        <button id="btn-open-reset" class="btn-outline" style="border-color:rgba(255,69,58,0.65);color:#ff8f8a;margin-top:8px">Сбросить весь прогресс</button>
      `;
      content.querySelectorAll("[data-gfx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          progress.graphicsQuality = btn.dataset.gfx;
          saveProgress();
          if (window.GameAPI && window.GameAPI.setGraphicsQuality) {
            window.GameAPI.setGraphicsQuality(progress.graphicsQuality);
          }
          renderSubmenu("settings");
        });
      });
      content.querySelectorAll("[data-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const field = btn.dataset.toggle;
          progress[field] = !progress[field];
          saveProgress();
          syncEngineConfig();
          renderSubmenu("settings");
        });
      });
      $("btn-open-reset").addEventListener("click", () => show("confirm-reset-overlay", true));
    }
  }

  function toggleHtml(field, label) {
    const on = !!progress[field];
    return `
      <div class="toggle-row">
        <span>${label}</span>
        <button class="toggle-switch ${on ? "on" : ""}" data-toggle="${field}" aria-label="${label}"></button>
      </div>`;
  }

  function showToast(id, bodyId, text, duration, isRank) {
    $(bodyId).textContent = text;
    show(id, true);
    if (isRank) {
      clearTimeout(rankToastTimer);
      rankToastTimer = setTimeout(() => show(id, false), duration);
    } else {
      clearTimeout(weaponToastTimer);
      weaponToastTimer = setTimeout(() => show(id, false), duration);
    }
  }

  function startRun() {
    progress.totalRuns += 1;
    saveProgress();
    isPaused = false;
    isGameOver = false;
    hasSwiped = false;
    show("hud-swipe-hint", true);
    syncEngineConfig();
    openScreen("playing");
    if (window.GameAPI) window.GameAPI.startGame();
  }

  function returnToMenu() {
    isPaused = false;
    isGameOver = false;
    show("pause-overlay", false);
    show("gameover-overlay", false);
    if (window.GameAPI) window.GameAPI.returnToMenu();
    openScreen("main");
  }

  function togglePause() {
    if (currentScreen !== "playing" || isGameOver) return;
    isPaused = !isPaused;
    show("pause-overlay", isPaused);
    if (window.GameAPI) window.GameAPI.setPaused(isPaused);
  }

  // Expose AndroidBridge BEFORE game.js executes!
  window.AndroidBridge = {
    onReady: () => {
      show("loading-overlay", false);
      show("error-overlay", false);
      syncEngineConfig();
      openScreen("main");
    },
    onError: (msg) => {
      show("loading-overlay", false);
      $("error-message").textContent = msg || "Ошибка инициализации WebGL.";
      show("error-overlay", true);
    },
    onGraphicsInfo: (rawJson) => {
      try {
        const obj = JSON.parse(rawJson);
        const aa = obj.antialias ? "AA" : "без AA";
        const sh = obj.shadowEnabled ? `Тени ${obj.shadowMapSize}` : "Тени выкл.";
        graphicsInfoText = `${obj.bufferWidth}×${obj.bufferHeight} • ${Number(obj.appliedPixelRatio).toFixed(2)}x • ${aa} • ${sh} • Текст. ${obj.textureSize}px / ${obj.anisotropy}x`;
        if (currentScreen === "settings") renderSubmenu("settings");
      } catch (_) {}
    },
    onStateChanged: (
      lane, barrelHp, barrelMaxHp, nextWeaponName, weaponProgress, nextWeaponUnlockHp,
      zombiesDefeated, boostsCollected, damage, damageMult, multSecondsLeft,
      shieldCharges, weaponName, bossName, bossHp, bossMaxHp,
      playerHp, playerMaxHp, runCoins
    ) => {
      lastRun = { weapon: weaponName, progress: weaponProgress, damage, kills: zombiesDefeated, coins: runCoins };
      let changed = false;
      if (weaponProgress > progress.bestWeaponProgress) { progress.bestWeaponProgress = weaponProgress; changed = true; }
      if (zombiesDefeated > progress.bestKillsInRun) { progress.bestKillsInRun = zombiesDefeated; changed = true; }
      if (runCoins > progress.bestCoinsInRun) { progress.bestCoinsInRun = runCoins; changed = true; }
      if (changed) saveProgress();

      if (currentScreen !== "playing") return;
      $("hud-hp-pill").textContent = `❤ ${playerHp}/${playerMaxHp}`;
      const shieldEl = $("hud-shield-pill");
      shieldEl.textContent = `🛡 ${shieldCharges}`;
      shieldEl.classList.toggle("hidden", shieldCharges <= 0);
      $("hud-coins-pill").textContent = `● ${fmt(runCoins)}`;
      $("hud-dmg-pill").textContent = `УРОН: ${fmt(damage)}`;
      const multEl = $("hud-mult-pill");
      multEl.textContent = `×${damageMult} • ${multSecondsLeft}с`;
      multEl.classList.toggle("hidden", damageMult <= 1);
      $("hud-kills-pill").textContent = `☠ ${fmt(zombiesDefeated)}`;
      $("hud-weapon-name").textContent = weaponName;
      $("hud-barrel-text").textContent = barrelHp > 0 ? `Бочка ${fmt(barrelHp)} → ${nextWeaponName}` : "МАКС ОРУЖИЕ";
      const pct = nextWeaponUnlockHp > 0 ? Math.min(100, (weaponProgress / nextWeaponUnlockHp) * 100) : 100;
      $("hud-barrel-fill").style.width = `${pct}%`;
      $("hud-progress-ratio").textContent = `${fmt(weaponProgress)} / ${fmt(nextWeaponUnlockHp)}`;

      const showBoss = bossName && bossMaxHp > 0;
      show("hud-boss-card", !!showBoss);
      if (showBoss) {
        $("hud-boss-name").textContent = `БОСС • ${bossName}`;
        $("hud-boss-hp").textContent = `${fmt(bossHp)} / ${fmt(bossMaxHp)}`;
        $("hud-boss-fill").style.width = `${Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100))}%`;
      }
    },
    onWeaponUnlocked: (weaponId, weaponName, dmg) => {
      if (!progress.unlockedWeaponIds.includes(weaponId)) {
        progress.unlockedWeaponIds.push(weaponId);
        saveProgress();
      }
      beep(880, 0.16, "triangle", 0.08);
      vibrate(40);
      showToast("toast-weapon", "toast-weapon-body", `${weaponName} • ${fmt(dmg)} урона`, 2400, false);
    },
    onKillScored: (isBoss) => {
      progress.totalKills += 1;
      LOCATIONS.forEach((loc) => {
        if (progress.totalKills >= loc.req && !progress.unlockedLocationIds.includes(loc.id)) {
          progress.unlockedLocationIds.push(loc.id);
        }
      });
      const r = rankForKills(progress.totalKills);
      const rankedUp = r.id > progress.lastRankId;
      if (rankedUp) progress.lastRankId = r.id;
      saveProgress();
      beep(isBoss ? 220 : 420, isBoss ? 0.2 : 0.06, isBoss ? "sawtooth" : "triangle", 0.045);
      if (rankedUp) {
        vibrate(70);
        showToast("toast-rank", "toast-rank-body", r.title, 3200, true);
      }
    },
    onCoinsEarned: (amount) => {
      progress.coins += Math.max(1, amount || 1);
      saveProgress();
      beep(1040, 0.06, "sine", 0.035);
    },
    onLaneSwitched: () => {
      if (!hasSwiped) {
        hasSwiped = true;
        show("hud-swipe-hint", false);
      }
      vibrate(12);
    },
    onGameOver: (killerName) => {
      isGameOver = true;
      isPaused = true;
      vibrate([80, 40, 120]);
      beep(160, 0.35, "sawtooth", 0.08);
      $("go-killer").textContent = `До вас добрался: ${killerName || "Зомби"}`;
      $("go-weapon").textContent = lastRun.weapon;
      $("go-progress").textContent = fmt(lastRun.progress);
      $("go-damage").textContent = fmt(lastRun.damage);
      $("go-kills").textContent = fmt(lastRun.kills);
      $("go-coins").textContent = fmt(lastRun.coins);
      show("gameover-overlay", true);
    },
  };

  // Wire buttons
  $("btn-play").addEventListener("click", startRun);
  $("btn-rank-pill").addEventListener("click", () => openScreen("ranks"));
  $("btn-settings-top").addEventListener("click", () => openScreen("settings"));
  $("btn-submenu-back").addEventListener("click", () => openScreen("main"));
  $("btn-pause").addEventListener("click", togglePause);
  $("btn-resume").addEventListener("click", togglePause);
  $("btn-restart-pause").addEventListener("click", startRun);
  $("btn-menu-pause").addEventListener("click", returnToMenu);
  $("btn-play-again").addEventListener("click", startRun);
  $("btn-menu-gameover").addEventListener("click", returnToMenu);
  $("btn-retry-load").addEventListener("click", () => location.reload());
  $("btn-confirm-reset-no").addEventListener("click", () => show("confirm-reset-overlay", false));
  $("btn-confirm-reset-yes").addEventListener("click", () => {
    progress = defaultProgress();
    saveProgress();
    syncEngineConfig();
    if (window.GameAPI && window.GameAPI.setGraphicsQuality) {
      window.GameAPI.setGraphicsQuality(progress.graphicsQuality);
    }
    if (window.GameAPI && window.GameAPI.setLocation) {
      window.GameAPI.setLocation(progress.selectedLocationId);
    }
    show("confirm-reset-overlay", false);
    openScreen("main");
  });

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => openScreen(btn.dataset.nav));
  });

  // Android hardware Back button integration (called from Capacitor MainActivity / backbutton)
  window.DesertRunBackHandler = function () {
    if (!$("confirm-reset-overlay").classList.contains("hidden")) {
      show("confirm-reset-overlay", false);
      return true;
    }
    if (currentScreen === "playing" && !isGameOver) {
      togglePause();
      return true;
    }
    if (currentScreen !== "main" && currentScreen !== "playing") {
      openScreen("main");
      return true;
    }
    return false;
  };
  document.addEventListener("backbutton", (e) => {
    if (window.DesertRunBackHandler()) e.preventDefault();
  });
})();
