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
          onGameOver = gameViewModel::onGameOver,
          onGraphicsInfo = gameViewModel::onGraphicsInfo,
          onError = gameViewModel::onEngineError,
        )

        val configJson = uiState.progress.toEngineConfigJson()
        LaunchedEffect(uiState.status, configJson, webController) {
          if (uiState.status is EngineStatus.Ready) {
            webController.applyConfig(configJson)
          }
        }

        val handleStartGame = {
          webController.applyConfig(gameViewModel.getEngineConfigJson())
          gameViewModel.startRun()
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
          webController.applyConfig(gameViewModel.getEngineConfigJson())
          gameViewModel.onReset()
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
          if (uiState.destination == MenuDestination.PLAYING) {
            handleTogglePause()
          } else {
            gameViewModel.navigateTo(MenuDestination.MAIN)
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
          )
          GameMenuOverlay(
            state = uiState,
            onStartGame = handleStartGame,
            onNavigate = gameViewModel::navigateTo,
            onBuyUpgrade = gameViewModel::buyUpgrade,
            onSelectLocation = handleSelectLocation,
            onSelectGraphicsQuality = handleSelectGraphicsQuality,
            onToggleSound = gameViewModel::toggleSound,
            onToggleVibration = gameViewModel::toggleVibration,
            onToggleParticles = gameViewModel::toggleParticles,
            onToggleDamagePopups = gameViewModel::toggleDamagePopups,
            onResetProgress = gameViewModel::resetAllProgress,
            onDismissRankBanner = gameViewModel::dismissRankUpBanner,
          )
        }
      }
    }
  }
}
