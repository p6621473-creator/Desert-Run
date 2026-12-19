package com.example.game

import android.annotation.SuppressLint
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.annotation.Keep
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.R
import org.json.JSONObject

private const val LOCAL_GAME_URL = "file:///android_asset/index.html"
private const val TAG = "DesertRunWebGL"

@Stable
class GameWebController internal constructor(private var webView: WebView?) {
  private var isDestroyed = false

  fun setPaused(paused: Boolean) {
    if (isDestroyed) return
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.setPaused($paused);", null)
  }

  fun startGame() {
    if (isDestroyed) return
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.startGame();", null)
  }

  fun returnToMenu() {
    if (isDestroyed) return
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.returnToMenu();", null)
  }

  fun reset() {
    if (isDestroyed) return
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.reset();", null)
  }

  fun setLocation(locationId: String) {
    if (isDestroyed) return
    val quoted = JSONObject.quote(locationId)
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.setLocation($quoted);", null)
  }

  fun setGraphicsQuality(quality: String) {
    if (isDestroyed) return
    val quoted = JSONObject.quote(normalizeGraphicsQuality(quality))
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.setGraphicsQuality($quoted);", null)
  }

  fun applyConfig(configJson: String) {
    if (isDestroyed) return
    val quoted = JSONObject.quote(configJson)
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.applyConfig($quoted);", null)
  }

  fun activateClassAbility() {
    if (isDestroyed) return
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.activateClassAbility();", null)
  }

  fun fireSecondary() {
    if (isDestroyed) return
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.fireSecondary();", null)
  }

  fun activateTactical() {
    if (isDestroyed) return
    webView?.evaluateJavascript("window.GameAPI && window.GameAPI.activateTactical();", null)
  }

  internal fun detach() {
    isDestroyed = true
    webView = null
  }
}

private class GameJsBridge(
  private val onReadyCallback: () -> Unit,
  private val onStateCallback: (
    lane: Int,
    barrelHp: Int,
    barrelMaxHp: Int,
    nextWeaponName: String,
    weaponProgress: Int,
    nextWeaponUnlockHp: Int,
    kills: Int,
    boosts: Int,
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
  ) -> Unit,
  private val onWeaponUnlockedCallback: (weaponId: Int, weaponName: String, zombieDmg: Int) -> Unit,
  private val onKillScoredCallback: () -> Unit,
  private val onCoinsEarnedCallback: (amount: Int) -> Unit,
  private val onLaneCallback: (lane: Int) -> Unit,
  private val onBossStatusCallback: (bossJson: String) -> Unit,
  private val onBossDefeatedCallback: (bossKind: String, bossName: String, rpReward: Int, coinReward: Int) -> Unit,
  private val onAmmoChangedCallback: (ammo: Int, maxAmmo: Int, reloading: Boolean, streak: Int) -> Unit,
  private val onEnvEventCallback: (title: String, isHazard: Boolean, sub: String) -> Unit,
  private val onCombatHudCallback: (hudJson: String) -> Unit,
  private val onCombatEventRewardCallback: (eventId: String, title: String, coins: Int, rp: Int) -> Unit,
  private val onGearUsedCallback: () -> Unit,
  private val onGameOverCallback: (killerName: String) -> Unit,
  private val onGraphicsInfoCallback: (infoJson: String) -> Unit,
  private val onErrorCallback: (message: String) -> Unit,
) {
  private val mainHandler = Handler(Looper.getMainLooper())

  @Keep
  @JavascriptInterface
  fun onReady() {
    mainHandler.post { onReadyCallback() }
  }

  @Keep
  @JavascriptInterface
  fun onStateChanged(
    lane: Int,
    barrelHp: Int,
    barrelMaxHp: Int,
    nextWeaponName: String?,
    weaponProgress: Int,
    nextWeaponUnlockHp: Int,
    zombiesDefeated: Int,
    boostsCollected: Int,
    damage: Int,
    damageMult: Int,
    multSecondsLeft: Int,
    shieldCharges: Int,
    weaponName: String?,
    bossName: String?,
    bossHp: Int,
    bossMaxHp: Int,
    playerHp: Int,
    playerMaxHp: Int,
    runCoins: Int,
  ) {
    val safeName = weaponName?.takeIf { it.isNotBlank() } ?: "Ranger-9"
    val safeNext = nextWeaponName?.takeIf { it.isNotBlank() } ?: "МАКС"
    val safeBoss = bossName.orEmpty()
    mainHandler.post {
      onStateCallback(
        lane,
        barrelHp,
        barrelMaxHp,
        safeNext,
        weaponProgress,
        nextWeaponUnlockHp,
        zombiesDefeated,
        boostsCollected,
        damage,
        damageMult,
        multSecondsLeft,
        shieldCharges,
        safeName,
        safeBoss,
        bossHp,
        bossMaxHp,
        playerHp,
        playerMaxHp,
        runCoins,
      )
    }
  }

  @Keep
  @JavascriptInterface
  fun onWeaponUnlocked(weaponId: Int, weaponName: String?, zombieDmg: Int) {
    val safeName = weaponName?.takeIf { it.isNotBlank() } ?: "Ranger-9"
    mainHandler.post { onWeaponUnlockedCallback(weaponId, safeName, zombieDmg) }
  }

  @Keep
  @JavascriptInterface
  fun onKillScored(isBoss: Int) {
    mainHandler.post { onKillScoredCallback() }
  }

  @Keep
  @JavascriptInterface
  fun onCoinsEarned(amount: Int) {
    mainHandler.post { onCoinsEarnedCallback(amount) }
  }

  @Keep
  @JavascriptInterface
  fun onLaneSwitched(lane: Int) {
    mainHandler.post { onLaneCallback(lane) }
  }

  @Keep
  @JavascriptInterface
  fun onBossStatus(bossJson: String?) {
    val safeJson = bossJson.orEmpty()
    mainHandler.post { onBossStatusCallback(safeJson) }
  }

  @Keep
  @JavascriptInterface
  fun onBossDefeated(bossKind: String?, bossName: String?, rpReward: Int, coinReward: Int) {
    val safeKind = bossKind.orEmpty()
    val safeName = bossName?.takeIf { it.isNotBlank() } ?: "Босс"
    mainHandler.post { onBossDefeatedCallback(safeKind, safeName, rpReward, coinReward) }
  }

  @Keep
  @JavascriptInterface
  fun onAmmoChanged(ammo: Int, maxAmmo: Int, reloading: Boolean, streak: Int) {
    mainHandler.post { onAmmoChangedCallback(ammo, maxAmmo, reloading, streak) }
  }

  @Keep
  @JavascriptInterface
  fun onEnvEvent(title: String?, isHazard: Boolean, sub: String?) {
    mainHandler.post { onEnvEventCallback(title.orEmpty(), isHazard, sub.orEmpty()) }
  }

  @Keep
  @JavascriptInterface
  fun onCombatHud(hudJson: String?) {
    val safeJson = hudJson.orEmpty()
    if (safeJson.isNotBlank()) {
      mainHandler.post { onCombatHudCallback(safeJson) }
    }
  }

  @Keep
  @JavascriptInterface
  fun onCombatEventReward(eventId: String?, title: String?, coins: Int, rp: Int) {
    mainHandler.post { onCombatEventRewardCallback(eventId.orEmpty(), title.orEmpty(), coins, rp) }
  }

  @Keep
  @JavascriptInterface
  fun onGearUsed() {
    mainHandler.post { onGearUsedCallback() }
  }

  @Keep
  @JavascriptInterface
  fun onGameOver(killerName: String?) {
    val safeKiller = killerName?.takeIf { it.isNotBlank() } ?: "Зомби"
    mainHandler.post { onGameOverCallback(safeKiller) }
  }

  @Keep
  @JavascriptInterface
  fun onGraphicsInfo(infoJson: String?) {
    val safeInfo = infoJson.orEmpty()
    if (safeInfo.isNotBlank()) {
      mainHandler.post { onGraphicsInfoCallback(safeInfo) }
    }
  }

  @Keep
  @JavascriptInterface
  fun onError(message: String?) {
    val safeMessage = message?.takeIf { it.isNotBlank() } ?: "WebGL initialization error"
    mainHandler.post { onErrorCallback(safeMessage) }
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun rememberGameWebView(
  generation: Int,
  onReady: () -> Unit,
  onStateChanged: (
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
  ) -> Unit,
  onWeaponUnlocked: (weaponId: Int, weaponName: String, zombieDmg: Int) -> Unit,
  onKillScored: () -> Unit,
  onCoinsEarned: (amount: Int) -> Unit,
  onLaneSwitched: (lane: Int) -> Unit,
  onBossStatus: (bossJson: String) -> Unit,
  onBossDefeated: (bossKind: String, bossName: String, rpReward: Int, coinReward: Int) -> Unit,
  onAmmoChanged: (ammo: Int, maxAmmo: Int, reloading: Boolean, streak: Int) -> Unit,
  onEnvEvent: (title: String, isHazard: Boolean, sub: String) -> Unit,
  onCombatHud: (hudJson: String) -> Unit,
  onCombatEventReward: (eventId: String, title: String, coins: Int, rp: Int) -> Unit,
  onGearUsed: () -> Unit,
  onGameOver: (killerName: String) -> Unit,
  onGraphicsInfo: (infoJson: String) -> Unit,
  onError: (message: String) -> Unit,
): Pair<WebView, GameWebController> {
  val context = LocalContext.current
  val lifecycleOwner = LocalLifecycleOwner.current

  val webView = remember(context, generation) {
    WebView(context).apply {
      layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT,
      )
      setBackgroundColor(0xFF192730.toInt())
      isVerticalScrollBarEnabled = false
      isHorizontalScrollBarEnabled = false
      overScrollMode = View.OVER_SCROLL_NEVER
      isLongClickable = false
      setOnLongClickListener { true }
      setLayerType(View.LAYER_TYPE_NONE, null)

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false)
      }

      settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        allowFileAccess = true
        allowContentAccess = false
        setSupportZoom(false)
        builtInZoomControls = false
        displayZoomControls = false
        useWideViewPort = false
        loadWithOverviewMode = false
        mediaPlaybackRequiresUserGesture = false
        cacheMode = WebSettings.LOAD_DEFAULT
      }

      webViewClient = object : WebViewClient() {
        override fun shouldOverrideUrlLoading(
          view: WebView?,
          request: WebResourceRequest?,
        ): Boolean {
          val url = request?.url?.toString().orEmpty()
          return !url.startsWith("file:///android_asset/")
        }

        override fun onRenderProcessGone(
          view: WebView?,
          detail: RenderProcessGoneDetail?,
        ): Boolean {
          val didCrash = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            detail?.didCrash() == true
          } else {
            false
          }
          Log.e(TAG, "WebView renderer process gone (didCrash=$didCrash)")
          (view?.parent as? ViewGroup)?.removeView(view)
          onError(
            if (didCrash) {
              "Графический процесс WebGL перезапущен. Нажмите «Повторить»."
            } else {
              "Недостаточно памяти для WebGL. Нажмите «Повторить»."
            },
          )
          return true
        }
      }

      webChromeClient = object : WebChromeClient() {
        override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
          if (consoleMessage?.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
            Log.e(
              TAG,
              "${consoleMessage.message()} (${consoleMessage.sourceId()}:${consoleMessage.lineNumber()})",
            )
          }
          return true
        }
      }

      addJavascriptInterface(
        GameJsBridge(
          onReadyCallback = onReady,
          onStateCallback = onStateChanged,
          onWeaponUnlockedCallback = onWeaponUnlocked,
          onKillScoredCallback = onKillScored,
          onCoinsEarnedCallback = onCoinsEarned,
          onLaneCallback = onLaneSwitched,
          onBossStatusCallback = onBossStatus,
          onBossDefeatedCallback = onBossDefeated,
          onAmmoChangedCallback = onAmmoChanged,
          onEnvEventCallback = onEnvEvent,
          onCombatHudCallback = onCombatHud,
          onCombatEventRewardCallback = onCombatEventReward,
          onGearUsedCallback = onGearUsed,
          onGameOverCallback = onGameOver,
          onGraphicsInfoCallback = onGraphicsInfo,
          onErrorCallback = onError,
        ),
        "AndroidBridge",
      )

      loadUrl(LOCAL_GAME_URL)
    }
  }

  val controller = remember(webView) { GameWebController(webView) }

  DisposableEffect(lifecycleOwner, webView) {
    val observer = LifecycleEventObserver { _, event ->
      when (event) {
        Lifecycle.Event.ON_RESUME -> {
          webView.onResume()
          webView.resumeTimers()
        }
        Lifecycle.Event.ON_PAUSE -> {
          webView.onPause()
          webView.pauseTimers()
        }
        else -> Unit
      }
    }
    lifecycleOwner.lifecycle.addObserver(observer)

    onDispose {
      lifecycleOwner.lifecycle.removeObserver(observer)
      controller.detach()
      try {
        webView.removeJavascriptInterface("AndroidBridge")
        webView.stopLoading()
        (webView.parent as? ViewGroup)?.removeView(webView)
        webView.destroy()
      } catch (t: Throwable) {
        Log.w(TAG, "Error disposing WebView", t)
      }
    }
  }

  return webView to controller
}

@Composable
fun GameWebViewSurface(
  webView: WebView,
  modifier: Modifier = Modifier,
) {
  val cd = stringResource(R.string.cd_game_view)
  key(webView) {
    AndroidView(
      factory = { webView },
      modifier = modifier.semantics { contentDescription = cd },
    )
  }
}
