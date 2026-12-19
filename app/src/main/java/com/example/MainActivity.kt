package com.example

import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.game.EngineStatus
import com.example.game.GameHudOverlay
import com.example.game.GameMenuOverlay
import com.example.game.GameViewModel
import com.example.game.GameWebViewSurface
import com.example.game.MenuDestination
import com.example.game.rememberGameWebView
import com.example.ui.theme.MyApplicationTheme

class MainActivity : ComponentActivity() {
  private val gameViewModel: GameViewModel by viewModels()

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT),
      navigationBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT),
    )

    val controller = WindowCompat.getInsetsController(window, window.decorView)
    controller.systemBarsBehavior =
      WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    controller.isAppearanceLightStatusBars = false
    controller.isAppearanceLightNavigationBars = false
    controller.hide(WindowInsetsCompat.Type.statusBars())

    setContent {
      MyApplicationTheme {
        val uiState by gameViewModel.uiState.collectAsStateWithLifecycle()
        var webViewGeneration by remember { mutableIntStateOf(0) }

        val (webView, webController) = rememberGameWebView(
          generation = webViewGeneration,
          onReady = gameViewModel::onEngineReady,
          onStateChanged = gameViewModel::onStateChanged,
          onWeaponUnlocked = gameViewModel::onWeaponUnlocked,
          onKillScored = gameViewModel::onKillScored,
          onCoinsEarned = gameViewModel::onCoinsEarned,
          onLaneSwitched = gameViewModel::onLaneSwitched,
          onBossStatus = gameViewModel::onBossStatus,
          onBossDefeated = gameViewModel::onBossDefeated,
          onAmmoChanged = gameViewModel::onAmmoChanged,
          onEnvEvent = gameViewModel::onEnvEvent,
          onCombatHud = gameViewModel::onCombatHud,
          onCombatEventReward = gameViewModel::onCombatEventReward,
          onGearUsed = gameViewModel::onGearUsed,
          onGameOver = gameViewModel::onGameOver,
          onGraphicsInfo = gameViewModel::onGraphicsInfo,
          onError = gameViewModel::onEngineError,
        )

        val configJson = uiState.progress.toEngineConfigJson(
          locationOverride = if (uiState.destination == MenuDestination.PLAYING) uiState.runLocationId else uiState.progress.selectedLocationId,
          gameMode = uiState.gameMode,
          activeMission = uiState.activeMission,
          forceLocation = false,
        )
        LaunchedEffect(uiState.status, configJson, webController) {
          if (uiState.status is EngineStatus.Ready) {
            webController.applyConfig(configJson)
          }
        }

        // Immediately pause 3D WebGL engine when mid-run campaign mission victory completes!
        LaunchedEffect(uiState.destination) {
          if (uiState.status is EngineStatus.Ready &&
            (uiState.destination == MenuDestination.CAMPAIGN_RESULTS || uiState.destination == MenuDestination.ENDLESS_RESULTS)
          ) {
            webController.setPaused(true)
          }
        }

        val handleStartGame = {
          gameViewModel.startRun()
          webController.applyConfig(gameViewModel.getEngineConfigJson(forceLocation = true))
          webController.startGame()
        }

        val handleStartCampaignMission: (com.example.game.CampaignMission) -> Unit = { mission ->
          gameViewModel.startCampaignMission(mission)
          webController.applyConfig(gameViewModel.getEngineConfigJson(forceLocation = true))
          webController.setLocation(mission.locationId)
          webController.startGame()
        }

        val handleStartEndlessRun = {
          gameViewModel.startEndlessRun()
          webController.applyConfig(gameViewModel.getEngineConfigJson(forceLocation = true))
          webController.setLocation(uiState.progress.selectedLocationId)
          webController.startGame()
        }

        val handleReturnToMenu = {
          gameViewModel.returnToMenu()
          webController.returnToMenu()
        }

        val handleTogglePause = {
          val nextPaused = !uiState.isPaused
          gameViewModel.setPaused(nextPaused)
          webController.setPaused(nextPaused)
        }

        val handleReset = {
          gameViewModel.onReset()
          webController.applyConfig(gameViewModel.getEngineConfigJson(forceLocation = true))
          webController.reset()
        }

        val handleSelectLocation: (String) -> Unit = { locationId ->
          if (gameViewModel.selectLocation(locationId)) {
            webController.setLocation(locationId)
          }
        }

        val handleSelectGraphicsQuality: (String) -> Unit = { quality ->
          gameViewModel.setGraphicsQuality(quality)
          webController.setGraphicsQuality(quality)
        }

        val handleRetry = {
          gameViewModel.onRetry()
          webViewGeneration += 1
        }

        BackHandler(
          enabled = uiState.status is EngineStatus.Ready && (
            (uiState.destination == MenuDestination.PLAYING && !uiState.isPaused && !uiState.isGameOver) ||
              (uiState.destination != MenuDestination.MAIN && uiState.destination != MenuDestination.PLAYING)
            ),
        ) {
          when (uiState.destination) {
            MenuDestination.PLAYING -> handleTogglePause()
            MenuDestination.CAMPAIGN_RESULTS, MenuDestination.ENDLESS_RESULTS -> handleReturnToMenu()
            else -> gameViewModel.navigateTo(MenuDestination.MAIN)
          }
        }

        Box(modifier = Modifier.fillMaxSize()) {
          GameWebViewSurface(
            webView = webView,
            modifier = Modifier.fillMaxSize(),
          )
          GameHudOverlay(
            state = uiState,
            onTogglePause = handleTogglePause,
            onReset = handleReset,
            onReturnToMenu = handleReturnToMenu,
            onRetry = handleRetry,
            onBannerDismissed = gameViewModel::dismissWeaponBanner,
            onActivateClassAbility = webController::activateClassAbility,
            onFireSecondary = webController::fireSecondary,
            onActivateTactical = webController::activateTactical,
          )
          GameMenuOverlay(
            state = uiState,
            onStartGame = handleStartGame,
            onStartCampaignMission = handleStartCampaignMission,
            onStartEndlessRun = handleStartEndlessRun,
            onNavigate = gameViewModel::navigateTo,
            onBuyUpgrade = gameViewModel::buyUpgrade,
            onResearchTech = gameViewModel::researchTech,
            onBuyOrToggleMod = gameViewModel::buyOrToggleMod,
            onSelectSkin = gameViewModel::selectSkin,
            onSelectLocation = handleSelectLocation,
            onSelectGraphicsQuality = handleSelectGraphicsQuality,
            onToggleSound = gameViewModel::toggleSound,
            onToggleVibration = gameViewModel::toggleVibration,
            onToggleParticles = gameViewModel::toggleParticles,
            onToggleDamagePopups = gameViewModel::toggleDamagePopups,
            onResetProgress = gameViewModel::resetAllProgress,
            onDismissRankBanner = gameViewModel::dismissRankUpBanner,
            onDismissTacticalToast = gameViewModel::dismissTacticalToast,
            onSelectClass = gameViewModel::selectClass,
            onUnlockClass = gameViewModel::unlockClass,
            onUpgradeClass = gameViewModel::upgradeClass,
            onSelectSecondary = gameViewModel::selectSecondary,
            onUnlockSecondary = gameViewModel::unlockSecondary,
            onSelectTactical = gameViewModel::selectTactical,
            onUnlockTactical = gameViewModel::unlockTactical,
            onSelectArmor = gameViewModel::selectArmor,
            onUnlockArmor = gameViewModel::unlockArmor,
            onSelectSpecial = gameViewModel::selectSpecial,
            onUnlockSpecial = gameViewModel::unlockSpecial,
            onReturnToMenu = handleReturnToMenu,
          )
        }
      }
    }
  }
}
