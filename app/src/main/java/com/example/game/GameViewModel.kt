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

data class WeaponUnlockBanner(
  val id: Long,
  val weaponName: String,
  val damage: Int,
)

data class RankUpBanner(
  val id: Long,
  val rankTitle: String,
  val rankId: Int,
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
  val runCoins: Int = 0,
  val weaponName: String = "Ranger-9",
  val bossName: String = "",
  val bossHp: Int = 0,
  val bossMaxHp: Int = 0,
  val unlockedWeaponBanner: WeaponUnlockBanner? = null,
  val rankUpBanner: RankUpBanner? = null,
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

  private fun persistProgress(next: PlayerProgressSnapshot) {
    store.save(next)
  }

  fun onEngineReady() {
    _uiState.update { it.copy(status = EngineStatus.Ready) }
  }

  fun onEngineError(message: String) {
    _uiState.update { it.copy(status = EngineStatus.Error(message)) }
  }

  fun getEngineConfigJson(): String = _uiState.value.progress.toEngineConfigJson()

  fun navigateTo(dest: MenuDestination) {
    _uiState.update { it.copy(destination = dest) }
  }

  fun startRun() {
    _uiState.update { current ->
      val updatedProgress = current.progress.copy(totalRuns = current.progress.totalRuns + 1)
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
        playerHp = 1 + updatedProgress.healthLevel,
        playerMaxHp = 1 + updatedProgress.healthLevel,
        shieldCharges = (updatedProgress.shieldLevel + 1) / 2,
        damageMult = 1,
        multSecondsLeft = 0,
        weaponName = "Ranger-9",
        bossName = "",
        bossHp = 0,
        bossMaxHp = 0,
        unlockedWeaponBanner = null,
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
        bossHp = 0,
        bossMaxHp = 0,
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
      if (changed) persistProgress(updatedProgress)

      current.copy(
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
      )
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
      val nextProgress = current.progress.copy(
        totalKills = newTotalKills,
        unlockedLocationIds = unlockedLocs,
        lastRankId = maxOf(current.progress.lastRankId, newRank.id),
      )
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
      val nextProgress = current.progress.copy(unlockedWeaponIds = nextWeapons)
      persistProgress(nextProgress)
      current.copy(
        progress = nextProgress,
        unlockedWeaponBanner = WeaponUnlockBanner(
          id = bannerSeq,
          weaponName = safeName,
          damage = zombieDmg.coerceAtLeast(1),
        ),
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

  fun onLaneSwitched(lane: Int) {
    _uiState.update {
      it.copy(
        activeLane = lane.coerceIn(1, 3),
        hasSwipedOnce = true,
      )
    }
  }

  fun onGameOver(killerName: String) {
    _uiState.update {
      it.copy(
        isGameOver = true,
        isPaused = true,
        playerHp = 0,
        deathByZombie = killerName.ifBlank { "Зомби" },
      )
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
        isPaused = false,
        isGameOver = false,
        deathByZombie = "",
      )
    }
  }
}
