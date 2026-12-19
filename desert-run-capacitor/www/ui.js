/**
 * Desert Run 3.0 — Standalone Offline Capacitor UI, Persistence & AndroidBridge Adapter
 * Preserves 100% of existing mechanics + adds:
 *  - Safe schema v3 migration on storage key "desert_run_progress_v1"
 *  - Research Points (ОИ) currency
 *  - HOI4-style connected SVG Technology Tree (5 branches, forks, levels, detail panel)
 *  - Weapon Modification System (5 slots, 15 modules, Before->After diff, live 3D attachments)
 *  - Boss Codex (Король заражённых & Бронированный) with personal kill counters
 *  - Location Environmental Conditions cards & live weather warning banner
 *  - Achievements (6 categories, progress bars, unlock toasts, cosmetic soldier skins)
 *  - Enhanced Combat HUD (Ammo/Reload bar, Kill Streak, Boss Phase & blue Armor bar)
 */
(function () {
  const STORAGE_KEY = "desert_run_progress_v1";
  const T = window.DesertTactics;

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
    if (T && typeof T.defaultProgress === "function") return T.defaultProgress();
    return {
      schemaVersion: 3, coins: 120, researchPoints: 3, damageLevel: 0, fireRateLevel: 0,
      healthLevel: 0, shieldLevel: 0, magnetLevel: 0, critLevel: 0, totalKills: 0,
      bossKills: 0, kingKills: 0, armoredKills: 0, bestKillsInRun: 0, bestCoinsInRun: 0,
      bestWeaponProgress: 0, totalRuns: 0, unlockedWeaponIds: [1], unlockedLocationIds: ["desert"],
      selectedLocationId: "desert", lastRankId: 0, soundEnabled: true, vibrationEnabled: true,
      showParticles: true, showDamagePopups: true, graphicsQuality: "high",
      techLevels: {}, forkChoices: {}, unlockedModIds: [], equippedModsByWeapon: {},
      claimedAchievements: [], unlockedSkins: ["default"], selectedSkinId: "default",
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      const base = T && typeof T.migrateProgress === "function"
        ? T.migrateProgress(parsed)
        : Object.assign(defaultProgress(), parsed || {});
      LOCATIONS.forEach((loc) => {
        if (base.totalKills >= loc.req && !base.unlockedLocationIds.includes(loc.id)) {
          base.unlockedLocationIds.push(loc.id);
        }
      });
      if (!base.unlockedLocationIds.includes(base.selectedLocationId)) base.selectedLocationId = "desert";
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

  function pctTxt(v) {
    return `${Math.round((Number(v) || 0) * 100)}%`;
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
  let currentScreen = "main";
  let isPaused = false;
  let isGameOver = false;
  let hasSwiped = false;
  let graphicsInfoText = "";
  let weaponToastTimer = null;
  let rankToastTimer = null;
  let achToastTimer = null;
  let lastRun = { weapon: "Ranger-9", progress: 0, damage: 29, kills: 0, coins: 0 };

  // UI view state for 3.0 tactical screens
  let selectedTechId = "fp_base";
  let selectedModWeaponId = 1;
  let selectedModSlot = "scope";
  let selectedAchCat = "all";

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

  function showToast(id, bodyId, text, duration, kind) {
    const body = $(bodyId);
    if (body) body.textContent = text;
    show(id, true);
    if (kind === "rank") {
      clearTimeout(rankToastTimer);
      rankToastTimer = setTimeout(() => show(id, false), duration);
    } else if (kind === "ach") {
      clearTimeout(achToastTimer);
      achToastTimer = setTimeout(() => show(id, false), duration);
    } else {
      clearTimeout(weaponToastTimer);
      weaponToastTimer = setTimeout(() => show(id, false), duration);
    }
  }

  function showAchToast(kicker, body, duration) {
    const kEl = $("toast-achievement-kicker");
    if (kEl) kEl.textContent = kicker;
    showToast("toast-achievement", "toast-achievement-body", body, duration || 3000, "ach");
  }

  function checkAchievements(silent) {
    if (!T || !Array.isArray(T.ACHIEVEMENTS)) return false;
    let newlyUnlocked = 0;
    for (const ach of T.ACHIEVEMENTS) {
      if (progress.claimedAchievements.includes(ach.id)) continue;
      const curVal = T.getAchievementMetric(ach.metric, progress);
      if (curVal >= ach.target) {
        progress.claimedAchievements.push(ach.id);
        progress.coins += ach.coins || 0;
        progress.researchPoints += ach.rp || 0;
        if (ach.skin && !progress.unlockedSkins.includes(ach.skin)) {
          progress.unlockedSkins.push(ach.skin);
        }
        newlyUnlocked++;
        if (!silent) {
          const skinNote = ach.skin ? " + Скин!" : "";
          showAchToast("ДОСТИЖЕНИЕ!", `${ach.title} (+${ach.coins}● +${ach.rp}◆${skinNote})`, 3400);
          beep(940, 0.14, "triangle", 0.07);
          vibrate(50);
        }
      }
    }
    if (newlyUnlocked > 0) {
      saveProgress();
      updateMainMenuHeader();
      return true;
    }
    return false;
  }

  function updateMainMenuHeader() {
    const rank = rankForKills(progress.totalKills);
    const loc = locationById(progress.selectedLocationId);
    $("menu-rank-text").textContent = rank.title;
    $("menu-coins-text").textContent = fmt(progress.coins);
    $("submenu-coins-text").textContent = fmt(progress.coins);
    if ($("menu-rp-text")) $("menu-rp-text").textContent = fmt(progress.researchPoints);
    if ($("submenu-rp-text")) $("submenu-rp-text").textContent = fmt(progress.researchPoints);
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
      show("hud-env-banner", false);
    }
    if (isSub) renderSubmenu(screen);
  }

  // Exact HOI4 node coordinates (no overlap on the Defense fork!)
  const NODE_W = 146;
  const NODE_H = 76;
  const ROW_Y = [46, 148, 250, 352, 454];
  function getNodePos(node) {
    let x = 16;
    if (node.col === 0) x = 16;
    else if (node.col === 1) x = 182;
    else if (node.col === 2) {
      if (node.id === "df_fork_armor") x = 348;
      else if (node.id === "df_fork_regen") x = 512;
      else x = 430;
    } else if (node.col === 3) x = 678;
    else if (node.col === 4) x = 844;
    return { x, y: ROW_Y[node.row] || 46 };
  }

  function branchHeaderX(branchId) {
    if (branchId === "firepower") return 16;
    if (branchId === "weaponry") return 182;
    if (branchId === "defense") return 430;
    if (branchId === "tactics") return 678;
    return 844;
  }

  function renderTechScreen(content) {
    if (!T) {
      content.innerHTML = `<div class="card"><div class="card-sub">Модуль технологий недоступен.</div></div>`;
      return;
    }
    const selNode = T.getTechNode(selectedTechId) || T.TECH_NODES[0];
    const selState = T.getTechState(selNode, progress);
    const selLvl = (progress.techLevels && progress.techLevels[selNode.id]) || 0;
    const isMax = selLvl >= selNode.maxLevel;
    const cost = isMax ? 0 : T.getTechCost(selNode, selLvl);
    const canBuy = (selState === "available" || selState === "researching") && !isMax && progress.researchPoints >= cost;

    const canvasW = 1008;
    const canvasH = 556;

    // SVG connecting lines
    const lines = [];
    for (const node of T.TECH_NODES) {
      const to = getNodePos(node);
      const st = T.getTechState(node, progress);
      for (const reqId of node.requires || []) {
        const reqNode = T.getTechNode(reqId);
        if (!reqNode) continue;
        const from = getNodePos(reqNode);
        const x1 = from.x + NODE_W / 2;
        const y1 = from.y + NODE_H;
        const x2 = to.x + NODE_W / 2;
        const y2 = to.y;
        const midY = (y1 + y2) / 2;
        const stroke =
          st === "unlocked" ? "#4ade80"
          : st === "researching" ? "#38bdf8"
          : st === "available" ? "#facc15"
          : st === "fork_locked" ? "#ef4444"
          : "#334155";
        const dash = st === "fork_locked" ? "6,4" : st === "available" ? "5,3" : "";
        const opacity = st === "locked" ? 0.45 : 0.9;
        lines.push(
          `<path d="M${x1},${y1} L${x1},${midY} L${x2},${midY} L${x2},${y2}" fill="none" stroke="${stroke}" stroke-width="${st === "unlocked" ? 3 : 2.2}" ${dash ? `stroke-dasharray="${dash}"` : ""} opacity="${opacity}"/>`
        );
      }
    }

    const stateLabels = {
      unlocked: "ИЗУЧЕНА",
      researching: "В ПРОЦЕССЕ",
      available: "ДОСТУПНА",
      fork_locked: "БЛОК РАЗВИЛКИ",
      locked: "ЗАКРЫТА",
    };

    const headersHtml = T.TECH_BRANCHES.map((b) =>
      `<div class="tech-col-header" style="left:${branchHeaderX(b.id)}px;color:${b.color};border-color:${b.color}66">${b.title.toUpperCase()}</div>`
    ).join("");

    const nodesHtml = T.TECH_NODES.map((n) => {
      const pos = getNodePos(n);
      const st = T.getTechState(n, progress);
      const lvl = (progress.techLevels && progress.techLevels[n.id]) || 0;
      const c = lvl >= n.maxLevel ? "МАКС" : `◆ ${T.getTechCost(n, lvl)}`;
      const forkTag = n.exclusiveGroup ? `<span class="tn-fork">РАЗВИЛКА</span>` : "";
      return `
        <button class="tech-node state-${st} ${n.id === selNode.id ? "selected" : ""}" data-tech="${n.id}" style="left:${pos.x}px;top:${pos.y}px">
          <div class="tn-top"><span>${n.icon} ${lvl}/${n.maxLevel}</span><span>${c}</span></div>
          <div class="tn-title">${n.title}</div>
          <div class="tn-meta"><span>${stateLabels[st]}</span>${forkTag}</div>
        </button>`;
    }).join("");

    const reqText = (selNode.requires || []).length
      ? selNode.requires.map((id) => {
          const rn = T.getTechNode(id);
          return rn ? rn.title : id;
        }).join(selNode.requireAny ? " ИЛИ " : " + ")
      : "Нет (стартовая технология)";

    const branchChips = T.TECH_BRANCHES.map((b) =>
      `<button class="filter-chip" data-jump-branch="${b.id}" style="border-color:${b.color}66;color:${b.color}">${b.title}</button>`
    ).join("");

    content.innerHTML = `
      <div class="chip-strip">${branchChips}</div>
      <div id="tech-graph-wrap" class="tech-graph-wrap">
        <div class="tech-canvas" style="width:${canvasW}px;height:${canvasH}px">
          <svg class="tech-svg" width="${canvasW}" height="${canvasH}">${lines.join("")}</svg>
          ${headersHtml}
          ${nodesHtml}
        </div>
      </div>
      <div class="tech-detail-card">
        <div class="card-row">
          <div>
            <div class="card-title">${selNode.icon} ${selNode.title}</div>
            <div class="card-sub" style="color:#c4b5fd;font-weight:800">${stateLabels[selState]} • Ур. ${selLvl}/${selNode.maxLevel}</div>
          </div>
          <button id="btn-research-tech" class="btn-action" style="background:${canBuy ? "#a78bfa" : "#334155"};color:${canBuy ? "#110a24" : "#94a3b8"}" ${canBuy ? "" : "disabled"}>
            ${isMax ? "МАКС" : selState === "fork_locked" ? "ЗАБЛОК." : `ИЗУЧИТЬ • ◆${cost}`}
          </button>
        </div>
        <div class="card-sub" style="color:#e2e8f0">${selNode.desc}</div>
        <div class="card-sub" style="font-size:10px;color:#94a3b8">Требуется: ${reqText}</div>
      </div>`;

    const wrap = $("tech-graph-wrap");
    content.querySelectorAll("[data-jump-branch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (wrap) wrap.scrollTo({ left: Math.max(0, branchHeaderX(btn.dataset.jumpBranch) - 24), behavior: "smooth" });
      });
    });
    content.querySelectorAll("[data-tech]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const scrollL = wrap ? wrap.scrollLeft : 0;
        const scrollT = wrap ? wrap.scrollTop : 0;
        selectedTechId = btn.dataset.tech;
        renderTechScreen(content);
        const newWrap = $("tech-graph-wrap");
        if (newWrap) {
          newWrap.scrollLeft = scrollL;
          newWrap.scrollTop = scrollT;
        }
      });
    });
    const resBtn = $("btn-research-tech");
    if (resBtn) {
      resBtn.addEventListener("click", () => {
        const scrollL = wrap ? wrap.scrollLeft : 0;
        const scrollT = wrap ? wrap.scrollTop : 0;
        const node = T.getTechNode(selectedTechId);
        if (!node) return;
        const st = T.getTechState(node, progress);
        const lvl = (progress.techLevels && progress.techLevels[node.id]) || 0;
        const c = T.getTechCost(node, lvl);
        if ((st !== "available" && st !== "researching") || lvl >= node.maxLevel || progress.researchPoints < c) return;
        progress.researchPoints -= c;
        progress.techLevels[node.id] = lvl + 1;
        if (node.exclusiveGroup && !progress.forkChoices[node.exclusiveGroup]) {
          progress.forkChoices[node.exclusiveGroup] = node.id;
        }
        checkAchievements(false);
        saveProgress();
        syncEngineConfig();
        updateMainMenuHeader();
        beep(760, 0.12, "triangle", 0.07);
        vibrate(30);
        renderTechScreen(content);
        const newWrap = $("tech-graph-wrap");
        if (newWrap) {
          newWrap.scrollLeft = scrollL;
          newWrap.scrollTop = scrollT;
        }
      });
    }
  }

  function renderModsScreen(content) {
    if (!T) return;
    if (!progress.unlockedWeaponIds.includes(selectedModWeaponId)) {
      selectedModWeaponId = progress.unlockedWeaponIds[0] || 1;
    }
    const weaponRow = WEAPONS.find((w) => w[0] === selectedModWeaponId) || WEAPONS[0];
    const baseDmg = weaponRow[3];
    const equipped = T.getEquippedModsForWeapon(progress, selectedModWeaponId);
    const curStats = T.computePlayerStats(progress, selectedModWeaponId);
    const curShotDmg = Math.round(baseDmg * (1 + curStats.dmgPct));

    const weaponChips = progress.unlockedWeaponIds.slice().sort((a, b) => a - b).map((id) => {
      const w = WEAPONS.find((x) => x[0] === id);
      if (!w) return "";
      return `<button class="filter-chip ${id === selectedModWeaponId ? "active" : ""}" data-mod-w="${id}">${w[1]}</button>`;
    }).join("");

    const slotTabs = T.MOD_SLOTS.map((sl) => {
      const hasEq = !!equipped[sl.id];
      return `<button class="filter-chip ${sl.id === selectedModSlot ? "active" : ""}" data-mod-slot="${sl.id}">${sl.icon} ${sl.title}${hasEq ? " •" : ""}</button>`;
    }).join("");

    const modsInSlot = T.WEAPON_MODS.filter((m) => m.slot === selectedModSlot);
    const modsHtml = modsInSlot.map((m) => {
      const unlocked = progress.unlockedModIds.includes(m.id);
      const isEq = equipped[m.slot] === m.id;
      const canBuy = !unlocked && progress.coins >= m.coins && progress.researchPoints >= m.rp;

      // Live Before -> After stat preview!
      const previewEq = Object.assign({}, equipped, { [m.slot]: isEq ? null : m.id });
      const nextStats = T.computePlayerStats(progress, selectedModWeaponId, previewEq);
      const nextDmg = Math.round(baseDmg * (1 + nextStats.dmgPct));
      const dmgDiffCls = nextDmg > curShotDmg ? "mod-diff-up" : "";
      const apDiffCls = nextStats.armorPierce > curStats.armorPierce ? "mod-diff-up" : "";
      const magDiffCls = nextStats.magSize > curStats.magSize ? "mod-diff-up" : "";
      const critDiffCls = nextStats.critChance > curStats.critChance ? "mod-diff-up" : "";

      const costLabel = m.rp > 0 ? `${fmt(m.coins)}● + ${m.rp}◆` : `${fmt(m.coins)}●`;
      const btnText = isEq ? "СНЯТЬ" : unlocked ? "УСТАНОВИТЬ" : `КУПИТЬ • ${costLabel}`;
      const btnColor = isEq ? "#475569" : unlocked ? "#4ade80" : "#f5a623";

      return `
        <div class="card" style="border-color:${isEq ? "#4ade80" : unlocked ? "rgba(56,189,248,0.45)" : "rgba(255,255,255,0.12)"}">
          <div class="card-row">
            <div>
              <div class="card-title">${m.title} ${isEq ? "✓" : ""}</div>
              <div class="card-sub">${m.desc}</div>
            </div>
            <button class="btn-action" data-mod-action="${m.id}" style="background:${btnColor};color:${isEq ? "#fff" : "#10161c"}" ${unlocked || canBuy ? "" : "disabled"}>
              ${btnText}
            </button>
          </div>
          <div class="mod-diff-grid">
            <div class="mod-diff-item"><span>Урон</span><strong class="${dmgDiffCls}">${curShotDmg} → ${nextDmg}</strong></div>
            <div class="mod-diff-item"><span>Пробитие</span><strong class="${apDiffCls}">${pctTxt(curStats.armorPierce)} → ${pctTxt(nextStats.armorPierce)}</strong></div>
            <div class="mod-diff-item"><span>Магазин</span><strong class="${magDiffCls}">${curStats.magSize} → ${nextStats.magSize}</strong></div>
            <div class="mod-diff-item"><span>Крит</span><strong class="${critDiffCls}">${pctTxt(curStats.critChance)} → ${pctTxt(nextStats.critChance)}</strong></div>
          </div>
        </div>`;
    }).join("");

    content.innerHTML = `
      <div class="card" style="padding:10px 12px;border-color:rgba(245,166,35,0.45)">
        <div class="card-sub" style="font-weight:800;color:#fde68a">ТЕКУЩИЕ ХАРАКТЕРИСТИКИ • ${weaponRow[1]}</div>
        <div class="mod-diff-grid">
          <div class="mod-diff-item"><span>Урон выстр.</span><strong>${fmt(curShotDmg)}</strong></div>
          <div class="mod-diff-item"><span>Пробитие брони</span><strong>${pctTxt(curStats.armorPierce)}</strong></div>
          <div class="mod-diff-item"><span>Урон боссам</span><strong>+${pctTxt(curStats.bossDmgPct)}</strong></div>
          <div class="mod-diff-item"><span>Перезарядка</span><strong>${curStats.reloadSec.toFixed(2)}с</strong></div>
        </div>
      </div>
      <div class="chip-strip">${weaponChips}</div>
      <div class="chip-strip">${slotTabs}</div>
      ${modsHtml}`;

    content.querySelectorAll("[data-mod-w]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedModWeaponId = Number(btn.dataset.modW);
        renderModsScreen(content);
      });
    });
    content.querySelectorAll("[data-mod-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedModSlot = btn.dataset.modSlot;
        renderModsScreen(content);
      });
    });
    content.querySelectorAll("[data-mod-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mod = T.getModById(btn.dataset.modAction);
        if (!mod) return;
        const wKey = String(selectedModWeaponId);
        if (!progress.equippedModsByWeapon[wKey]) progress.equippedModsByWeapon[wKey] = {};
        const eq = progress.equippedModsByWeapon[wKey];

        if (progress.unlockedModIds.includes(mod.id)) {
          eq[mod.slot] = eq[mod.slot] === mod.id ? null : mod.id;
          beep(600, 0.08, "triangle", 0.05);
        } else {
          if (progress.coins < mod.coins || progress.researchPoints < mod.rp) return;
          progress.coins -= mod.coins;
          progress.researchPoints -= mod.rp;
          progress.unlockedModIds.push(mod.id);
          eq[mod.slot] = mod.id;
          beep(820, 0.12, "triangle", 0.07);
          vibrate(30);
          checkAchievements(false);
        }
        saveProgress();
        syncEngineConfig();
        updateMainMenuHeader();
        renderModsScreen(content);
      });
    });
  }

  function renderBossesScreen(content) {
    if (!T) return;
    content.innerHTML = T.BOSS_CODEX.map((b) => {
      const kills = b.id === "king" ? progress.kingKills : progress.armoredKills;
      return `
        <div class="card" style="border-color:${b.accent}88">
          <div class="card-row">
            <span class="card-badge" style="color:${b.accent};background:${b.accent}26">${b.badge}</span>
            <span class="card-badge" style="color:#fef08a">Побеждено: ${fmt(kills)}</span>
          </div>
          <div class="card-title" style="font-size:19px">${b.name}</div>
          <div class="card-sub" style="color:${b.accent};font-weight:800">${b.hpLabel}</div>
          <div class="boss-ability-list">
            ${b.abilities.map((a) => `<div class="boss-ability">• ${a}</div>`).join("")}
          </div>
          <div class="cond-box">
            <div><strong style="color:#fde68a">Награда:</strong> ${b.reward}</div>
            <div><strong style="color:#7dd3fc">Тактика:</strong> ${b.tip}</div>
          </div>
        </div>`;
    }).join("") + `
      <div class="card">
        <div class="card-title">Общая статистика боссов</div>
        <div class="stat-line"><span>Всего побеждено боссов</span><strong>${fmt(progress.bossKills)}</strong></div>
        <div class="stat-line"><span>Король заражённых</span><strong>${fmt(progress.kingKills)}</strong></div>
        <div class="stat-line"><span>Бронированный</span><strong>${fmt(progress.armoredKills)}</strong></div>
      </div>`;
  }

  function renderAchievementsScreen(content) {
    if (!T) return;
    const skinsHtml = T.SKINS.map((sk) => {
      const unlocked = progress.unlockedSkins.includes(sk.id);
      const active = progress.selectedSkinId === sk.id;
      return `
        <button class="skin-chip ${active ? "active" : ""}" data-skin="${sk.id}" ${unlocked ? "" : "disabled"}>
          <span class="skin-dot" style="background:${sk.accent}"></span>
          <span>${unlocked ? sk.title : "🔒 " + sk.title}</span>
        </button>`;
    }).join("");

    const catChips = T.ACH_CATEGORIES.map((c) =>
      `<button class="filter-chip ${c.id === selectedAchCat ? "active" : ""}" data-ach-cat="${c.id}">${c.title}</button>`
    ).join("");

    const list = selectedAchCat === "all"
      ? T.ACHIEVEMENTS
      : T.ACHIEVEMENTS.filter((a) => a.cat === selectedAchCat);

    const achHtml = list.map((a) => {
      const done = progress.claimedAchievements.includes(a.id);
      const cur = Math.min(a.target, T.getAchievementMetric(a.metric, progress));
      const pct = Math.min(100, (cur / Math.max(1, a.target)) * 100);
      const skinInfo = a.skin ? ` • +Скин` : "";
      return `
        <div class="card" style="border-color:${done ? "#4ade8099" : "rgba(255,255,255,0.12)"};background:${done ? "#13261d" : "#17232e"}">
          <div class="card-row">
            <div>
              <div class="card-title">${done ? "🏆 " : ""}${a.title}</div>
              <div class="card-sub">${a.desc}</div>
            </div>
            <div class="card-badge" style="color:${done ? "#4ade80" : "#fde68a"}">${done ? "ПОЛУЧЕНО" : `+${a.coins}● +${a.rp}◆${skinInfo}`}</div>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${done ? "#4ade80" : "#a78bfa"}"></div></div>
          <div class="card-sub" style="text-align:right;font-weight:700">${fmt(cur)} / ${fmt(a.target)}</div>
        </div>`;
    }).join("");

    content.innerHTML = `
      <div class="card" style="padding:10px 12px;border-color:rgba(250,204,21,0.45)">
        <div class="card-sub" style="color:#fde68a;font-weight:800">СКИН БОЙЦА (открываются за достижения)</div>
        <div class="chip-strip">${skinsHtml}</div>
      </div>
      <div class="chip-strip">${catChips}</div>
      ${achHtml}`;

    content.querySelectorAll("[data-skin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.skin;
        if (!progress.unlockedSkins.includes(id)) return;
        progress.selectedSkinId = id;
        saveProgress();
        syncEngineConfig();
        beep(640, 0.08, "sine", 0.05);
        renderAchievementsScreen(content);
      });
    });
    content.querySelectorAll("[data-ach-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedAchCat = btn.dataset.achCat;
        renderAchievementsScreen(content);
      });
    });
  }

  function renderSubmenu(screen) {
    const content = $("submenu-content");
    const titles = {
      upgrades: "ПРОКАЧКА",
      weapons: `ОРУЖИЕ (${progress.unlockedWeaponIds.length}/25)`,
      locations: "ЛОКАЦИИ",
      bosses: "БОССЫ",
      tech: "ТЕХНОЛОГИИ (HOI4)",
      mods: "МОДИФИКАЦИИ",
      achievements: `НАГРАДЫ (${progress.claimedAchievements.length}/${T ? T.ACHIEVEMENTS.length : 18})`,
      profile: "ПРОФИЛЬ БОЙЦА",
      ranks: "ВОИНСКИЕ ЗВАНИЯ",
      settings: "НАСТРОЙКИ",
    };
    $("submenu-title").textContent = titles[screen] || "МЕНЮ";
    $("submenu-coins-text").textContent = fmt(progress.coins);
    if ($("submenu-rp-text")) $("submenu-rp-text").textContent = fmt(progress.researchPoints);

    if (screen === "tech") { renderTechScreen(content); return; }
    if (screen === "mods") { renderModsScreen(content); return; }
    if (screen === "bosses") { renderBossesScreen(content); return; }
    if (screen === "achievements") { renderAchievementsScreen(content); return; }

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
      content.innerHTML = WEAPONS.map(([id, name, unlockHp, baseDmg, color]) => {
        const unlocked = progress.unlockedWeaponIds.includes(id) || progress.bestWeaponProgress >= unlockHp;
        const st = T ? T.computePlayerStats(progress, id) : { dmgPct: (progress.damageLevel || 0) * 0.06 };
        const dmg = Math.round(baseDmg * (1 + st.dmgPct));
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
        const cond = T && T.LOCATION_CONDITIONS ? T.LOCATION_CONDITIONS[loc.id] : null;
        const condHtml = cond
          ? `<div class="cond-box">
              <div><strong style="color:#fca5a5">Условия:</strong> ${cond.hazards.join(", ")}</div>
              <div><strong style="color:#86efac">Бонус:</strong> ${cond.buff}</div>
            </div>`
          : "";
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
            ${condHtml}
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
          <div class="stat-line"><span>Побеждено боссов</span><strong>${fmt(progress.bossKills)}</strong></div>
          <div class="stat-line"><span>Очки исследований (ОИ)</span><strong style="color:#c4b5fd">◆ ${fmt(progress.researchPoints)}</strong></div>
          <div class="stat-line"><span>Изучено технологий</span><strong>${T ? T.countTechLevels(progress) : 0}</strong></div>
          <div class="stat-line"><span>Открыто модификаций</span><strong>${progress.unlockedModIds.length} / ${T ? T.WEAPON_MODS.length : 15}</strong></div>
          <div class="stat-line"><span>Достижения</span><strong>${progress.claimedAchievements.length} / ${T ? T.ACHIEVEMENTS.length : 18}</strong></div>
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

  function startRun() {
    progress.totalRuns += 1;
    checkAchievements(true);
    saveProgress();
    isPaused = false;
    isGameOver = false;
    hasSwiped = false;
    show("hud-swipe-hint", true);
    show("hud-env-banner", false);
    syncEngineConfig();
    openScreen("playing");
    if (window.GameAPI) window.GameAPI.startGame();
  }

  function returnToMenu() {
    isPaused = false;
    isGameOver = false;
    show("pause-overlay", false);
    show("gameover-overlay", false);
    show("hud-env-banner", false);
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
        $("hud-boss-name").textContent = bossName;
        $("hud-boss-hp").textContent = `${fmt(bossHp)} / ${fmt(bossMaxHp)}`;
        $("hud-boss-fill").style.width = `${Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100))}%`;
      }
    },
    onBossStatus: (rawJson) => {
      if (currentScreen !== "playing") return;
      try {
        const b = rawJson ? JSON.parse(rawJson) : null;
        if (!b) return;
        const phaseEl = $("hud-boss-phase");
        if (phaseEl) phaseEl.textContent = b.statusText || `ФАЗА ${b.phase || 1}`;
        const armorWrap = $("hud-boss-armor-wrap");
        const hasArmor = b.maxArmor > 0 && b.armor > 0;
        if (armorWrap) armorWrap.classList.toggle("hidden", !hasArmor);
        if (hasArmor) {
          $("hud-boss-armor-fill").style.width = `${Math.max(0, Math.min(100, (b.armor / b.maxArmor) * 100))}%`;
          $("hud-boss-armor-text").textContent = `БРОНЯ ${fmt(b.armor)}/${fmt(b.maxArmor)}`;
        }
      } catch (_) {}
    },
    onBossDefeated: (kind, name, rpReward, coinReward) => {
      progress.bossKills += 1;
      if (kind === "king") progress.kingKills += 1;
      else if (kind === "armored") progress.armoredKills += 1;
      progress.researchPoints += Math.max(1, Number(rpReward) || 2);
      saveProgress();
      updateMainMenuHeader();
      beep(520, 0.22, "triangle", 0.08);
      vibrate([45, 30, 60]);
      showAchToast("БОСС ПОВЕРЖЕН!", `${name} • +${rpReward}◆ +${fmt(coinReward)}●`, 3400);
      checkAchievements(false);
    },
    onAmmoChanged: (ammo, maxAmmo, reloading, streak) => {
      if (currentScreen !== "playing") return;
      const aEl = $("hud-ammo-text");
      const fEl = $("hud-ammo-fill");
      if (aEl && fEl) {
        if (reloading) {
          aEl.textContent = "ПЕРЕЗАРЯДКА...";
          fEl.style.width = "100%";
        } else {
          aEl.textContent = `${ammo} / ${maxAmmo}`;
          fEl.style.width = `${maxAmmo > 0 ? Math.max(0, Math.min(100, (ammo / maxAmmo) * 100)) : 100}%`;
        }
      }
      const sEl = $("hud-streak-pill");
      if (sEl) {
        sEl.textContent = `🔥 ×${streak}`;
        sEl.classList.toggle("hidden", (streak || 0) < 5);
      }
    },
    onEnvEvent: (title, isHazard, sub) => {
      if (currentScreen !== "playing") return;
      const banner = $("hud-env-banner");
      if (!banner) return;
      if (!title) {
        banner.classList.add("hidden");
        return;
      }
      banner.classList.remove("hidden", "hazard", "buff");
      banner.classList.add(isHazard ? "hazard" : "buff");
      $("hud-env-text").textContent = title;
      $("hud-env-sub").textContent = sub || "";
    },
    onWeaponUnlocked: (weaponId, weaponName, dmg) => {
      if (!progress.unlockedWeaponIds.includes(weaponId)) {
        progress.unlockedWeaponIds.push(weaponId);
        saveProgress();
        checkAchievements(false);
      }
      beep(880, 0.16, "triangle", 0.08);
      vibrate(40);
      showToast("toast-weapon", "toast-weapon-body", `${weaponName} • ${fmt(dmg)} урона`, 2400, "weapon");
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
        showToast("toast-rank", "toast-rank-body", r.title, 3200, "rank");
      }
      if (progress.totalKills % 5 === 0 || progress.totalKills === 1) {
        checkAchievements(false);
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
      checkAchievements(false);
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
