package com.example.game

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import org.json.JSONObject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

sealed interface EngineStatus {
  data object Loading : EngineStatus
  data object Ready : EngineStatus
  data class Error(val message: String) : EngineStatus
}

data class CampaignMissionResult(
  val missionId: String,
  val missionTitle: String,
  val success: Boolean,
  val kills: Int,
  val coinsEarned: Int,
  val rpEarned: Int,
  val nextMissionId: String?,
)

data class EndlessRunResult(
  val wave: Int,
  val durationSec: Int,
  val kills: Int,
  val bossesDefeated: Int,
  val coinsEarned: Int,
  val rpEarned: Int,
  val isNewRecord: Boolean,
)

data class GameUiState(
  val status: EngineStatus = EngineStatus.Loading,
  val destination: MenuDestination = MenuDestination.MAIN,
  val progress: PlayerProgressSnapshot = PlayerProgressSnapshot(),
  val activeLane: Int = 2,
  val barrelHp: Int = 100,
  val barrelMaxHp: Int = 100,
  val nextWeaponName: String = "Viper-12",
  val weaponProgress: Int = 0,
  val nextWeaponUnlockHp: Int = 100,
  val zombiesDefeated: Int = 0,
  val boostsCollected: Int = 0,
  val damage: Int = 29,
  val damageMult: Int = 1,
  val multSecondsLeft: Int = 0,
  val shieldCharges: Int = 0,
  val playerHp: Int = 1,
  val playerMaxHp: Int = 1,
  val ammo: Int = 28,
  val maxAmmo: Int = 28,
  val isReloading: Boolean = false,
  val streak: Int = 0,
  val runCoins: Int = 0,
  val weaponName: String = "Ranger-9",
  val bossName: String = "",
  val bossKind: String = "",
  val bossHp: Int = 0,
  val bossMaxHp: Int = 0,
  val bossArmor: Int = 0,
  val bossMaxArmor: Int = 0,
  val bossStatusText: String = "",
  val envEventTitle: String = "",
  val envEventIsHazard: Boolean = false,
  val envEventSub: String = "",
  val unlockedWeaponBanner: WeaponUnlockBanner? = null,
  val rankUpBanner: RankUpBanner? = null,
  val tacticalToast: TacticalToastBanner? = null,
  val gameMode: String = "campaign",
  val runLocationId: String = "desert",
  val activeMission: CampaignMission? = null,
  val runStartTime: Long = 0L,
  val distanceMeters: Int = 0,
  val runElapsedSec: Int = 0,
  val runBossesDefeatedCount: Int = 0,
  val runArmoredKills: Int = 0,
  val runKingKills: Int = 0,
  val abilityName: String = "Боевой раж",
  val abilityCooldownSec: Int = 0,
  val abilityMaxCooldownSec: Int = 18,
  val abilityActiveSec: Int = 0,
  val secondaryId: String = "none",
  val secondaryAmmo: Int = 0,
  val secondaryMaxAmmo: Int = 0,
  val secondaryCooldownSec: Int = 0,
  val tacticalId: String = "none",
  val tacticalUses: Int = 0,
  val tacticalMaxUses: Int = 0,
  val tacticalCooldownSec: Int = 0,
  val activeEventId: String = "",
  val activeEventTitle: String = "",
  val activeEventDesc: String = "",
  val activeEventIsHazard: Boolean = false,
  val activeEventSecLeft: Int = 0,
  val campaignMissionResult: CampaignMissionResult? = null,
  val endlessRunResult: EndlessRunResult? = null,
  val isPaused: Boolean = false,
  val isGameOver: Boolean = false,
  val deathByZombie: String = "",
  val hasSwipedOnce: Boolean = false,
  val graphicsInfoText: String = "",
)

class GameViewModel(application: Application) : AndroidViewModel(application) {
  private val store = PlayerProgressStore(application)
  private val _uiState = MutableStateFlow(GameUiState(progress = store.load()))
  val uiState: StateFlow<GameUiState> = _uiState.asStateFlow()

  private var bannerSeq = 0L
  private var rankBannerSeq = 0L
  private var toastSeq = 0L

  private fun persistProgress(next: PlayerProgressSnapshot) {
    store.save(next)
  }

  private fun evaluateAchievements(
    snapshot: PlayerProgressSnapshot,
  ): Pair<PlayerProgressSnapshot, TacticalToastBanner?> {
    var updated = snapshot
    var unlockedToast: TacticalToastBanner? = null
    for (ach in TacticsCatalog.ACHIEVEMENTS) {
      if (ach.id in updated.claimedAchievements) continue
      val currentVal = TacticsCatalog.getAchievementMetric(ach.metric, updated)
      if (currentVal >= ach.target) {
        val nextSkins = if (ach.skinId != null) {
          updated.unlockedSkins + ach.skinId
        } else {
          updated.unlockedSkins
        }
        updated = updated.copy(
          claimedAchievements = updated.claimedAchievements + ach.id,
          coins = updated.coins + ach.coins,
          researchPoints = updated.researchPoints + ach.rp,
          unlockedSkins = nextSkins,
        )
        toastSeq += 1L
        val skinNote = ach.skinId?.let { " • +Облик!" } ?: ""
        unlockedToast = TacticalToastBanner(
          id = toastSeq,
          title = "ДОСТИЖЕНИЕ: ${ach.title}",
          subtitle = "+${ach.coins} монет • +${ach.rp} ОИ$skinNote",
          accentColorHex = 0xFF4ADE80,
        )
      }
    }
    return updated to unlockedToast
  }

  fun onEngineReady() {
    _uiState.update { it.copy(status = EngineStatus.Ready) }
  }

  fun onEngineError(message: String) {
    _uiState.update { it.copy(status = EngineStatus.Error(message)) }
  }

  fun getEngineConfigJson(forceLocation: Boolean = false): String {
    val s = _uiState.value
    return s.progress.toEngineConfigJson(
      locationOverride = s.runLocationId,
      gameMode = s.gameMode,
      activeMission = s.activeMission,
      forceLocation = forceLocation,
    )
  }

  fun navigateTo(dest: MenuDestination) {
    _uiState.update { it.copy(destination = dest) }
  }

  private fun checkCampaignObjectiveMet(s: GameUiState): Boolean {
    if (s.gameMode != "campaign" || s.isGameOver) return false
    val mission = s.activeMission ?: return false
    val elapsed = maxOf(s.runElapsedSec, ((System.currentTimeMillis() - s.runStartTime) / 1000L).toInt())
    return when (mission.objectiveType) {
      MissionObjectiveType.KILLS -> s.zombiesDefeated >= mission.targetValue
      MissionObjectiveType.SURVIVE_SEC -> elapsed >= mission.targetValue
      MissionObjectiveType.DISTANCE -> s.distanceMeters >= mission.targetValue
      MissionObjectiveType.DEFEAT_ARMORED -> s.runArmoredKills >= mission.targetValue
      MissionObjectiveType.DEFEAT_KING -> s.runKingKills >= mission.targetValue
    }
  }

  private fun completeCampaignVictory(current: GameUiState): GameUiState {
    val mission = current.activeMission ?: return current
    val coinsEarned = mission.rewardCoins
    val rpEarned = mission.rewardRp
    val rawNext = current.progress.copy(
      coins = current.progress.coins + coinsEarned,
      researchPoints = current.progress.researchPoints + rpEarned,
      completedCampaignMissions = current.progress.completedCampaignMissions + mission.id,
    )
    val (withAch, toast) = evaluateAchievements(rawNext)
    persistProgress(withAch)
    val nextMissionId = CampaignCatalog.nextMissionId(mission.id)
    return current.copy(
      destination = MenuDestination.CAMPAIGN_RESULTS,
      isGameOver = true,
      isPaused = true,
      progress = withAch,
      tacticalToast = toast ?: current.tacticalToast,
      campaignMissionResult = CampaignMissionResult(
        missionId = mission.id,
        missionTitle = mission.title,
        success = true,
        kills = current.zombiesDefeated,
        coinsEarned = coinsEarned,
        rpEarned = rpEarned,
        nextMissionId = nextMissionId,
      ),
    )
  }

  fun startRun() {
    _uiState.update { current ->
      val incremented = current.progress.copy(totalRuns = current.progress.totalRuns + 1)
      val (updatedProgress, achToast) = evaluateAchievements(incremented)
      val stats = TacticsCatalog.computePlayerStats(updatedProgress, 1)
      val cls = CombatOperationsCatalog.classById(updatedProgress.selectedClassId)
      val clsLvl = updatedProgress.classLevelOf(cls.id)
      val sec = CombatOperationsCatalog.secondaryById(updatedProgress.selectedSecondaryId)
      val tac = CombatOperationsCatalog.tacticalById(updatedProgress.selectedTacticalId)
      persistProgress(updatedProgress)
      current.copy(
        destination = MenuDestination.PLAYING,
        progress = updatedProgress,
        activeLane = 2,
        barrelHp = 100,
        barrelMaxHp = 100,
        nextWeaponName = "Viper-12",
        weaponProgress = 0,
        nextWeaponUnlockHp = 100,
        zombiesDefeated = 0,
        boostsCollected = 0,
        runCoins = 0,
        distanceMeters = 0,
        runElapsedSec = 0,
        runBossesDefeatedCount = 0,
        runArmoredKills = 0,
        runKingKills = 0,
        playerHp = stats.maxHp,
        playerMaxHp = stats.maxHp,
        shieldCharges = stats.startingShield,
        ammo = stats.magSize,
        maxAmmo = stats.magSize,
        isReloading = false,
        streak = 0,
        damageMult = 1,
        multSecondsLeft = 0,
        weaponName = "Ranger-9",
        bossName = "",
        bossKind = "",
        bossHp = 0,
        bossMaxHp = 0,
        bossArmor = 0,
        bossMaxArmor = 0,
        bossStatusText = "",
        envEventTitle = "",
        envEventIsHazard = false,
        envEventSub = "",
        abilityName = cls.abilityName,
        abilityCooldownSec = 0,
        abilityMaxCooldownSec = cls.effectiveCooldownSec(clsLvl).toInt(),
        abilityActiveSec = 0,
        secondaryId = sec.id,
        secondaryAmmo = sec.maxAmmo,
        secondaryMaxAmmo = sec.maxAmmo,
        secondaryCooldownSec = 0,
        tacticalId = tac.id,
        tacticalUses = tac.maxUses,
        tacticalMaxUses = tac.maxUses,
        tacticalCooldownSec = 0,
        activeEventId = "",
        activeEventTitle = "",
        activeEventDesc = "",
        activeEventIsHazard = false,
        activeEventSecLeft = 0,
        campaignMissionResult = null,
        endlessRunResult = null,
        unlockedWeaponBanner = null,
        tacticalToast = achToast ?: current.tacticalToast,
        isPaused = false,
        isGameOver = false,
        deathByZombie = "",
      )
    }
  }

  fun returnToMenu() {
    _uiState.update {
      it.copy(
        destination = MenuDestination.MAIN,
        isPaused = false,
        isGameOver = false,
        bossName = "",
        bossKind = "",
        bossHp = 0,
        bossMaxHp = 0,
        bossArmor = 0,
        bossMaxArmor = 0,
        bossStatusText = "",
        envEventTitle = "",
      )
    }
  }

  fun buyUpgrade(type: UpgradeType): Boolean {
    var bought = false
    _uiState.update { current ->
      val level = current.progress.levelOf(type)
      val cost = type.costForNextLevel(level)
      if (level >= type.maxLevel || current.progress.coins < cost) {
        current
      } else {
        bought = true
        val nextProgress = current.progress
          .copy(coins = current.progress.coins - cost)
          .withUpgradeLevel(type, level + 1)
        persistProgress(nextProgress)
        current.copy(progress = nextProgress)
      }
    }
    return bought
  }

  fun selectClass(classId: String) {
    _uiState.update { current ->
      if (classId in current.progress.unlockedClassIds) {
        val nextProg = current.progress.copy(selectedClassId = classId)
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun unlockClass(classId: String, cost: Int) {
    _uiState.update { current ->
      if (current.progress.coins >= cost && classId !in current.progress.unlockedClassIds) {
        val nextLevels = current.progress.classLevels.toMutableMap().apply {
          if ((this[classId] ?: 0) < 1) put(classId, 1)
        }
        val nextProg = current.progress.copy(
          coins = current.progress.coins - cost,
          unlockedClassIds = current.progress.unlockedClassIds + classId,
          selectedClassId = classId,
          classLevels = nextLevels,
        )
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun upgradeClass(classId: String) {
    val cls = CombatOperationsCatalog.classById(classId)
    _uiState.update { current ->
      if (classId !in current.progress.unlockedClassIds) return@update current
      val curLvl = current.progress.classLevelOf(classId)
      val cost = cls.upgradeCostForNextLevel(curLvl)
      if (curLvl >= cls.maxLevel || current.progress.coins < cost) return@update current
      val nextLevels = current.progress.classLevels.toMutableMap().apply { put(classId, curLvl + 1) }
      val nextProg = current.progress.copy(
        coins = current.progress.coins - cost,
        classLevels = nextLevels,
      )
      persistProgress(nextProg)
      current.copy(progress = nextProg)
    }
  }

  fun selectSecondary(id: String) {
    _uiState.update { current ->
      if (id in current.progress.unlockedSecondaryIds) {
        val nextProg = current.progress.copy(selectedSecondaryId = id)
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun unlockSecondary(id: String, cost: Int) {
    _uiState.update { current ->
      if (current.progress.coins >= cost && id !in current.progress.unlockedSecondaryIds) {
        val nextProg = current.progress.copy(
          coins = current.progress.coins - cost,
          unlockedSecondaryIds = current.progress.unlockedSecondaryIds + id,
          selectedSecondaryId = id,
        )
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun selectTactical(id: String) {
    _uiState.update { current ->
      if (id in current.progress.unlockedTacticalIds) {
        val nextProg = current.progress.copy(selectedTacticalId = id)
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun unlockTactical(id: String, cost: Int) {
    _uiState.update { current ->
      if (current.progress.coins >= cost && id !in current.progress.unlockedTacticalIds) {
        val nextProg = current.progress.copy(
          coins = current.progress.coins - cost,
          unlockedTacticalIds = current.progress.unlockedTacticalIds + id,
          selectedTacticalId = id,
        )
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun selectArmor(id: String) {
    _uiState.update { current ->
      if (id in current.progress.unlockedArmorIds) {
        val nextProg = current.progress.copy(selectedArmorId = id)
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun unlockArmor(id: String, cost: Int) {
    _uiState.update { current ->
      if (current.progress.coins >= cost && id !in current.progress.unlockedArmorIds) {
        val nextProg = current.progress.copy(
          coins = current.progress.coins - cost,
          unlockedArmorIds = current.progress.unlockedArmorIds + id,
          selectedArmorId = id,
        )
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun selectSpecial(id: String) {
    _uiState.update { current ->
      if (id in current.progress.unlockedSpecialIds) {
        val nextProg = current.progress.copy(selectedSpecialId = id)
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun unlockSpecial(id: String, cost: Int) {
    _uiState.update { current ->
      if (current.progress.coins >= cost && id !in current.progress.unlockedSpecialIds) {
        val nextProg = current.progress.copy(
          coins = current.progress.coins - cost,
          unlockedSpecialIds = current.progress.unlockedSpecialIds + id,
          selectedSpecialId = id,
        )
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      } else current
    }
  }

  fun researchTech(nodeId: String): Boolean {
    val node = TacticsCatalog.techNodeById(nodeId) ?: return false
    var researched = false
    _uiState.update { current ->
      val state = TacticsCatalog.getTechState(node, current.progress)
      val lvl = current.progress.techLevels[node.id] ?: 0
      val cost = node.costForNextLevel(lvl)
      if (
        (state != TechNodeState.AVAILABLE && state != TechNodeState.RESEARCHING) ||
        current.progress.researchPoints < cost
      ) {
        current
      } else {
        researched = true
        val nextTechLevels = current.progress.techLevels.toMutableMap().apply {
          put(node.id, lvl + 1)
        }
        val nextForks = current.progress.forkChoices.toMutableMap().apply {
          if (node.exclusiveGroup != null) put(node.exclusiveGroup, node.id)
        }
        val rawNext = current.progress.copy(
          researchPoints = current.progress.researchPoints - cost,
          techLevels = nextTechLevels,
          forkChoices = nextForks,
        )
        val (withAch, toast) = evaluateAchievements(rawNext)
        persistProgress(withAch)
        current.copy(progress = withAch, tacticalToast = toast ?: current.tacticalToast)
      }
    }
    return researched
  }

  fun buyOrToggleMod(weaponId: Int, modId: String): Boolean {
    val mod = TacticsCatalog.modById(modId) ?: return false
    var changed = false
    _uiState.update { current ->
      val prog = current.progress
      val isUnlocked = modId in prog.unlockedModIds
      val currentMap = prog.equippedModsByWeapon[weaponId].orEmpty()
      val isEquipped = currentMap[mod.slot] == modId

      if (!isUnlocked) {
        if (prog.coins < mod.coins || prog.researchPoints < mod.rp) {
          current
        } else {
          changed = true
          val nextWeaponMap = currentMap.toMutableMap().apply { put(mod.slot, modId) }
          val nextAllEquipped = prog.equippedModsByWeapon.toMutableMap().apply { put(weaponId, nextWeaponMap) }
          val rawNext = prog.copy(
            coins = prog.coins - mod.coins,
            researchPoints = prog.researchPoints - mod.rp,
            unlockedModIds = prog.unlockedModIds + modId,
            equippedModsByWeapon = nextAllEquipped,
          )
          val (withAch, toast) = evaluateAchievements(rawNext)
          persistProgress(withAch)
          current.copy(progress = withAch, tacticalToast = toast ?: current.tacticalToast)
        }
      } else {
        changed = true
        val nextWeaponMap = currentMap.toMutableMap()
        if (isEquipped) {
          nextWeaponMap.remove(mod.slot)
        } else {
          nextWeaponMap[mod.slot] = modId
        }
        val nextAllEquipped = prog.equippedModsByWeapon.toMutableMap().apply {
          if (nextWeaponMap.isEmpty()) remove(weaponId) else put(weaponId, nextWeaponMap)
        }
        val nextProg = prog.copy(equippedModsByWeapon = nextAllEquipped)
        persistProgress(nextProg)
        current.copy(progress = nextProg)
      }
    }
    return changed
  }

  fun selectSkin(skinId: String): Boolean {
    var selected = false
    _uiState.update { current ->
      if (skinId !in current.progress.unlockedSkins) {
        current
      } else {
        selected = true
        val next = current.progress.copy(selectedSkinId = skinId)
        persistProgress(next)
        current.copy(progress = next)
      }
    }
    return selected
  }

  fun selectLocation(locationId: String): Boolean {
    var selected = false
    _uiState.update { current ->
      if (locationId !in current.progress.unlockedLocationIds) {
        current
      } else {
        selected = true
        val nextProgress = current.progress.copy(selectedLocationId = locationId)
        persistProgress(nextProgress)
        current.copy(progress = nextProgress)
      }
    }
    return selected
  }

  fun toggleSound(enabled: Boolean) {
    _uiState.update { current ->
      val next = current.progress.copy(soundEnabled = enabled)
      persistProgress(next)
      current.copy(progress = next)
    }
  }

  fun toggleVibration(enabled: Boolean) {
    _uiState.update { current ->
      val next = current.progress.copy(vibrationEnabled = enabled)
      persistProgress(next)
      current.copy(progress = next)
    }
  }

  fun toggleParticles(enabled: Boolean) {
    _uiState.update { current ->
      val next = current.progress.copy(showParticles = enabled)
      persistProgress(next)
      current.copy(progress = next)
    }
  }

  fun toggleDamagePopups(enabled: Boolean) {
    _uiState.update { current ->
      val next = current.progress.copy(showDamagePopups = enabled)
      persistProgress(next)
      current.copy(progress = next)
    }
  }

  fun setGraphicsQuality(quality: String) {
    val safe = normalizeGraphicsQuality(quality)
    _uiState.update { current ->
      val next = current.progress.copy(graphicsQuality = safe)
      persistProgress(next)
      current.copy(progress = next)
    }
  }

  fun onGraphicsInfo(rawJson: String) {
    val formatted = try {
      val obj = JSONObject(rawJson)
      val bw = obj.optInt("bufferWidth", 0)
      val bh = obj.optInt("bufferHeight", 0)
      val ratio = obj.optDouble("appliedPixelRatio", 1.0)
      val aa = if (obj.optBoolean("antialias", false)) "AA" else "без AA"
      val shadows = if (obj.optBoolean("shadowEnabled", false)) {
        "Тени ${obj.optInt("shadowMapSize", 0)}"
      } else {
        "Тени выкл."
      }
      val tex = obj.optInt("textureSize", 256)
      val aniso = obj.optInt("anisotropy", 1)
      "${bw}×${bh} • ${String.format(java.util.Locale.US, "%.2f", ratio)}x • $aa • $shadows • Текст. ${tex}px / ${aniso}x"
    } catch (_: Throwable) {
      ""
    }
    if (formatted.isNotEmpty()) {
      _uiState.update { it.copy(graphicsInfoText = formatted) }
    }
  }

  fun resetAllProgress() {
    val fresh = store.clearAll()
    _uiState.update {
      it.copy(
        progress = fresh,
        destination = MenuDestination.MAIN,
        rankUpBanner = null,
        unlockedWeaponBanner = null,
        tacticalToast = null,
      )
    }
  }

  fun onStateChanged(
    lane: Int,
    barrelHp: Int,
    barrelMaxHp: Int,
    nextWeaponName: String,
    weaponProgress: Int,
    nextWeaponUnlockHp: Int,
    zombiesDefeated: Int,
    boostsCollected: Int,
    damage: Int,
    damageMult: Int,
    multSecondsLeft: Int,
    shieldCharges: Int,
    weaponName: String,
    bossName: String,
    bossHp: Int,
    bossMaxHp: Int,
    playerHp: Int,
    playerMaxHp: Int,
    runCoins: Int,
  ) {
    _uiState.update { current ->
      val safeWeaponProg = weaponProgress.coerceAtLeast(0)
      var updatedProgress = current.progress
      var changed = false
      if (safeWeaponProg > updatedProgress.bestWeaponProgress) {
        updatedProgress = updatedProgress.copy(bestWeaponProgress = safeWeaponProg)
        changed = true
      }
      if (zombiesDefeated > updatedProgress.bestKillsInRun) {
        updatedProgress = updatedProgress.copy(bestKillsInRun = zombiesDefeated)
        changed = true
      }
      if (runCoins > updatedProgress.bestCoinsInRun) {
        updatedProgress = updatedProgress.copy(bestCoinsInRun = runCoins)
        changed = true
      }
      var toast: TacticalToastBanner? = null
      if (changed) {
        val res = evaluateAchievements(updatedProgress)
        updatedProgress = res.first
        toast = res.second
        persistProgress(updatedProgress)
      }

      val nextState = current.copy(
        progress = updatedProgress,
        activeLane = lane.coerceIn(1, 3),
        barrelHp = barrelHp.coerceAtLeast(0),
        barrelMaxHp = barrelMaxHp.coerceAtLeast(0),
        nextWeaponName = nextWeaponName.ifBlank { "МАКС" },
        weaponProgress = safeWeaponProg,
        nextWeaponUnlockHp = nextWeaponUnlockHp.coerceAtLeast(100),
        zombiesDefeated = zombiesDefeated.coerceAtLeast(0),
        boostsCollected = boostsCollected.coerceAtLeast(0),
        damage = damage.coerceAtLeast(1),
        damageMult = damageMult.coerceAtLeast(1),
        multSecondsLeft = multSecondsLeft.coerceAtLeast(0),
        shieldCharges = shieldCharges.coerceAtLeast(0),
        weaponName = weaponName.ifBlank { "Ranger-9" },
        bossName = bossName,
        bossHp = bossHp.coerceAtLeast(0),
        bossMaxHp = bossMaxHp.coerceAtLeast(0),
        playerHp = playerHp.coerceAtLeast(0),
        playerMaxHp = playerMaxHp.coerceAtLeast(1),
        runCoins = runCoins.coerceAtLeast(0),
        tacticalToast = toast ?: current.tacticalToast,
      )
      if (checkCampaignObjectiveMet(nextState)) completeCampaignVictory(nextState) else nextState
    }
  }

  fun onBossStatus(bossJson: String) {
    if (bossJson.isBlank() || bossJson == "null") {
      _uiState.update {
        if (it.bossMaxHp == 0 && it.bossArmor == 0) it
        else it.copy(
          bossName = "",
          bossKind = "",
          bossHp = 0,
          bossMaxHp = 0,
          bossArmor = 0,
          bossMaxArmor = 0,
          bossStatusText = "",
        )
      }
      return
    }
    try {
      val obj = JSONObject(bossJson)
      val name = obj.optString("name", "")
      val kind = obj.optString("kind", "")
      val hp = obj.optInt("hp", 0).coerceAtLeast(0)
      val maxHp = obj.optInt("maxHp", 0).coerceAtLeast(0)
      val armor = obj.optInt("armor", 0).coerceAtLeast(0)
      val maxArmor = obj.optInt("maxArmor", 0).coerceAtLeast(0)
      val statusText = obj.optString("statusText", "")
      _uiState.update {
        it.copy(
          bossName = name,
          bossKind = kind,
          bossHp = hp,
          bossMaxHp = maxHp,
          bossArmor = armor,
          bossMaxArmor = maxArmor,
          bossStatusText = statusText,
        )
      }
    } catch (_: Throwable) {
      // Ignore malformed status frame
    }
  }

  fun onBossDefeated(bossKind: String, bossName: String, rpReward: Int, coinReward: Int) {
    val safeRp = rpReward.coerceAtLeast(1)
    _uiState.update { current ->
      val updatedBossCount = current.runBossesDefeatedCount + 1
      val nextArmoredKills = current.runArmoredKills + if (bossKind == "armored") 1 else 0
      val nextKingKills = current.runKingKills + if (bossKind == "king") 1 else 0
      val rawNext = current.progress.copy(
        researchPoints = current.progress.researchPoints + safeRp,
        bossKills = current.progress.bossKills + 1,
        kingKills = current.progress.kingKills + if (bossKind == "king") 1 else 0,
        armoredKills = current.progress.armoredKills + if (bossKind == "armored") 1 else 0,
      )
      val (withAch, achToast) = evaluateAchievements(rawNext)
      persistProgress(withAch)
      toastSeq += 1L
      val bossToast = TacticalToastBanner(
        id = toastSeq,
        title = "БОСС ПОБЕЖДЁН: $bossName",
        subtitle = "+$safeRp ОИ • +$coinReward монет",
        accentColorHex = 0xFF38BDF8,
      )
      val nextState = current.copy(
        progress = withAch,
        runBossesDefeatedCount = updatedBossCount,
        runArmoredKills = nextArmoredKills,
        runKingKills = nextKingKills,
        tacticalToast = achToast ?: bossToast,
      )
      if (checkCampaignObjectiveMet(nextState)) completeCampaignVictory(nextState) else nextState
    }
  }

  fun startCampaignMission(mission: CampaignMission) {
    _uiState.update {
      it.copy(
        gameMode = "campaign",
        runLocationId = mission.locationId,
        activeMission = mission,
        runStartTime = System.currentTimeMillis(),
        runBossesDefeatedCount = 0,
        runArmoredKills = 0,
        runKingKills = 0,
      )
    }
    startRun()
  }

  fun startEndlessRun() {
    _uiState.update {
      it.copy(
        gameMode = "endless",
        runLocationId = it.progress.selectedLocationId,
        activeMission = null,
        runStartTime = System.currentTimeMillis(),
        runBossesDefeatedCount = 0,
        runArmoredKills = 0,
        runKingKills = 0,
      )
    }
    startRun()
  }

  fun onAmmoChanged(ammo: Int, maxAmmo: Int, reloading: Boolean, streak: Int) {
    _uiState.update {
      it.copy(
        ammo = ammo.coerceAtLeast(0),
        maxAmmo = maxAmmo.coerceAtLeast(1),
        isReloading = reloading,
        streak = streak.coerceAtLeast(0),
      )
    }
  }

  fun onEnvEvent(title: String, isHazard: Boolean, sub: String) {
    _uiState.update {
      it.copy(
        envEventTitle = title,
        envEventIsHazard = isHazard,
        envEventSub = sub,
      )
    }
  }

  fun onCombatHud(hudJson: String) {
    try {
      val obj = JSONObject(hudJson)
      _uiState.update { current ->
        val next = current.copy(
          distanceMeters = obj.optInt("distanceMeters", current.distanceMeters).coerceAtLeast(0),
          runElapsedSec = obj.optInt("runElapsedSec", current.runElapsedSec).coerceAtLeast(0),
          abilityCooldownSec = obj.optInt("abilityCd", current.abilityCooldownSec).coerceAtLeast(0),
          abilityMaxCooldownSec = obj.optInt("abilityMaxCd", current.abilityMaxCooldownSec).coerceAtLeast(1),
          abilityActiveSec = obj.optInt("abilityActiveSec", 0).coerceAtLeast(0),
          abilityName = obj.optString("abilityName", current.abilityName).ifBlank { current.abilityName },
          secondaryId = obj.optString("secId", current.secondaryId),
          secondaryAmmo = obj.optInt("secAmmo", current.secondaryAmmo).coerceAtLeast(0),
          secondaryMaxAmmo = obj.optInt("secMaxAmmo", current.secondaryMaxAmmo).coerceAtLeast(0),
          secondaryCooldownSec = obj.optInt("secCd", 0).coerceAtLeast(0),
          tacticalId = obj.optString("tacId", current.tacticalId),
          tacticalUses = obj.optInt("tacUses", current.tacticalUses).coerceAtLeast(0),
          tacticalMaxUses = obj.optInt("tacMaxUses", current.tacticalMaxUses).coerceAtLeast(0),
          tacticalCooldownSec = obj.optInt("tacCd", 0).coerceAtLeast(0),
          activeEventId = obj.optString("eventId", ""),
          activeEventTitle = obj.optString("eventTitle", ""),
          activeEventDesc = obj.optString("eventDesc", ""),
          activeEventIsHazard = obj.optBoolean("eventIsHazard", false),
          activeEventSecLeft = obj.optInt("eventSecLeft", 0).coerceAtLeast(0),
        )
        if (checkCampaignObjectiveMet(next)) completeCampaignVictory(next) else next
      }
    } catch (_: Throwable) {
      // Ignore malformed combat HUD frame
    }
  }

  fun onCombatEventReward(eventId: String, title: String, coins: Int, rp: Int) {
    val safeCoins = coins.coerceAtLeast(0)
    val safeRp = rp.coerceAtLeast(0)
    _uiState.update { current ->
      val rawNext = current.progress.copy(
        coins = current.progress.coins + safeCoins,
        researchPoints = current.progress.researchPoints + safeRp,
        totalEventsCompleted = current.progress.totalEventsCompleted + 1,
        eventRewardsEarned = current.progress.eventRewardsEarned + safeCoins,
      )
      val (withAch, achToast) = evaluateAchievements(rawNext)
      persistProgress(withAch)
      toastSeq += 1L
      val evToast = TacticalToastBanner(
        id = toastSeq,
        title = title.ifBlank { "СОБЫТИЕ ЗАВЕРШЕНО" },
        subtitle = "+$safeCoins монет • +$safeRp ОИ",
        accentColorHex = 0xFFFACC15,
      )
      current.copy(
        progress = withAch,
        tacticalToast = achToast ?: evToast,
      )
    }
  }

  fun onGearUsed() {
    _uiState.update { current ->
      val nextProg = current.progress.copy(gearUsesCount = current.progress.gearUsesCount + 1)
      persistProgress(nextProg)
      current.copy(progress = nextProg)
    }
  }

  fun onKillScored() {
    _uiState.update { current ->
      val newTotalKills = current.progress.totalKills + 1
      val newRank = GameCatalog.rankForKills(newTotalKills)
      val unlockedLocs = current.progress.unlockedLocationIds.toMutableSet()
      GameCatalog.LOCATIONS.forEach { loc ->
        if (newTotalKills >= loc.requiredKills) unlockedLocs.add(loc.id)
      }

      val didRankUp = newRank.id > current.progress.lastRankId
      val rawNext = current.progress.copy(
        totalKills = newTotalKills,
        unlockedLocationIds = unlockedLocs,
        lastRankId = maxOf(current.progress.lastRankId, newRank.id),
      )
      val (nextProgress, achToast) = evaluateAchievements(rawNext)
      persistProgress(nextProgress)

      val banner = if (didRankUp) {
        rankBannerSeq += 1L
        RankUpBanner(rankBannerSeq, newRank.title, newRank.id)
      } else {
        current.rankUpBanner
      }

      current.copy(
        progress = nextProgress,
        rankUpBanner = banner,
        tacticalToast = achToast ?: current.tacticalToast,
      )
    }
  }

  fun onCoinsEarned(amount: Int) {
    if (amount <= 0) return
    _uiState.update { current ->
      val nextProgress = current.progress.copy(coins = current.progress.coins + amount)
      persistProgress(nextProgress)
      current.copy(progress = nextProgress)
    }
  }

  fun onWeaponUnlocked(weaponId: Int, weaponName: String, zombieDmg: Int) {
    bannerSeq += 1L
    val safeName = weaponName.ifBlank { "Ranger-9" }
    _uiState.update { current ->
      val nextWeapons = current.progress.unlockedWeaponIds + weaponId
      val rawNext = current.progress.copy(unlockedWeaponIds = nextWeapons)
      val (nextProgress, achToast) = evaluateAchievements(rawNext)
      persistProgress(nextProgress)
      current.copy(
        progress = nextProgress,
        unlockedWeaponBanner = WeaponUnlockBanner(
          id = bannerSeq,
          weaponName = safeName,
          damage = zombieDmg.coerceAtLeast(1),
        ),
        tacticalToast = achToast ?: current.tacticalToast,
      )
    }
  }

  fun dismissWeaponBanner(bannerId: Long) {
    _uiState.update { current ->
      if (current.unlockedWeaponBanner?.id == bannerId) current.copy(unlockedWeaponBanner = null) else current
    }
  }

  fun dismissRankUpBanner(bannerId: Long) {
    _uiState.update { current ->
      if (current.rankUpBanner?.id == bannerId) current.copy(rankUpBanner = null) else current
    }
  }

  fun dismissTacticalToast(toastId: Long) {
    _uiState.update { current ->
      if (current.tacticalToast?.id == toastId) current.copy(tacticalToast = null) else current
    }
  }

  fun onLaneSwitched(lane: Int) {
    _uiState.update {
      it.copy(
        activeLane = lane.coerceIn(1, 3),
        hasSwipedOnce = true,
      )
    }
  }

  fun onGameOver(killerName: String) {
    _uiState.update { current ->
      if (current.isGameOver) return@update current
      val durationSec = maxOf(current.runElapsedSec, ((System.currentTimeMillis() - current.runStartTime) / 1000).toInt()).coerceAtLeast(1)
      if (current.gameMode == "campaign" && current.activeMission != null) {
        val mission = current.activeMission
        val success = when (mission.objectiveType) {
          MissionObjectiveType.KILLS -> current.zombiesDefeated >= mission.targetValue
          MissionObjectiveType.SURVIVE_SEC -> durationSec >= mission.targetValue
          MissionObjectiveType.DISTANCE -> current.distanceMeters >= mission.targetValue
          MissionObjectiveType.DEFEAT_ARMORED -> current.runArmoredKills >= mission.targetValue
          MissionObjectiveType.DEFEAT_KING -> current.runKingKills >= mission.targetValue
        }
        var nextProg = current.progress
        var coinsEarned = 0
        var rpEarned = 0
        if (success) {
          coinsEarned = mission.rewardCoins
          rpEarned = mission.rewardRp
          val newCompleted = current.progress.completedCampaignMissions + mission.id
          nextProg = current.progress.copy(
            coins = current.progress.coins + coinsEarned,
            researchPoints = current.progress.researchPoints + rpEarned,
            completedCampaignMissions = newCompleted,
          )
          persistProgress(nextProg)
        }
        val nextMissionId = CampaignCatalog.nextMissionId(mission.id)
        current.copy(
          destination = MenuDestination.CAMPAIGN_RESULTS,
          isGameOver = true,
          isPaused = true,
          progress = nextProg,
          campaignMissionResult = CampaignMissionResult(
            missionId = mission.id,
            missionTitle = mission.title,
            success = success,
            kills = current.zombiesDefeated,
            coinsEarned = coinsEarned,
            rpEarned = rpEarned,
            nextMissionId = nextMissionId,
          ),
        )
      } else {
        val wave = current.zombiesDefeated / 12 + 1
        val coinsEarned = current.zombiesDefeated * 3 + wave * 12
        val rpEarned = wave / 2 + 1
        val isNewRecord = wave > current.progress.endlessBestWave ||
          (wave == current.progress.endlessBestWave && durationSec > current.progress.endlessBestDurationSec)

        val nextProg = current.progress.copy(
          coins = current.progress.coins + coinsEarned,
          researchPoints = current.progress.researchPoints + rpEarned,
          endlessBestWave = maxOf(current.progress.endlessBestWave, wave),
          endlessBestDurationSec = maxOf(current.progress.endlessBestDurationSec, durationSec),
          endlessBestKills = maxOf(current.progress.endlessBestKills, current.zombiesDefeated),
          endlessBestBosses = maxOf(current.progress.endlessBestBosses, current.runBossesDefeatedCount),
        )
        persistProgress(nextProg)

        current.copy(
          destination = MenuDestination.ENDLESS_RESULTS,
          isGameOver = true,
          isPaused = true,
          progress = nextProg,
          endlessRunResult = EndlessRunResult(
            wave = wave,
            durationSec = durationSec,
            kills = current.zombiesDefeated,
            bossesDefeated = current.runBossesDefeatedCount,
            coinsEarned = coinsEarned,
            rpEarned = rpEarned,
            isNewRecord = isNewRecord,
          ),
        )
      }
    }
  }

  fun setPaused(paused: Boolean) {
    _uiState.update { current ->
      if (current.isGameOver || current.destination != MenuDestination.PLAYING) current
      else current.copy(isPaused = paused)
    }
  }

  fun onReset() {
    startRun()
  }

  fun onRetry() {
    _uiState.update {
      it.copy(
        status = EngineStatus.Loading,
        unlockedWeaponBanner = null,
        tacticalToast = null,
        isPaused = false,
        isGameOver = false,
        deathByZombie = "",
      )
    }
  }
}
