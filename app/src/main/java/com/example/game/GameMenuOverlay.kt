package com.example.game

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.MilitaryTech
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

@Composable
fun GameMenuOverlay(
  state: GameUiState,
  onStartGame: () -> Unit,
  onStartCampaignMission: (CampaignMission) -> Unit,
  onStartEndlessRun: () -> Unit,
  onNavigate: (MenuDestination) -> Unit,
  onBuyUpgrade: (UpgradeType) -> Unit,
  onResearchTech: (String) -> Unit,
  onBuyOrToggleMod: (Int, String) -> Unit,
  onSelectSkin: (String) -> Unit,
  onSelectLocation: (String) -> Unit,
  onSelectGraphicsQuality: (String) -> Unit,
  onToggleSound: (Boolean) -> Unit,
  onToggleVibration: (Boolean) -> Unit,
  onToggleParticles: (Boolean) -> Unit,
  onToggleDamagePopups: (Boolean) -> Unit,
  onResetProgress: () -> Unit,
  onDismissRankBanner: (Long) -> Unit,
  onDismissTacticalToast: (Long) -> Unit,
  onSelectClass: (String) -> Unit,
  onUnlockClass: (String, Int) -> Unit,
  onUpgradeClass: (String) -> Unit,
  onSelectSecondary: (String) -> Unit,
  onUnlockSecondary: (String, Int) -> Unit,
  onSelectTactical: (String) -> Unit,
  onUnlockTactical: (String, Int) -> Unit,
  onSelectArmor: (String) -> Unit,
  onUnlockArmor: (String, Int) -> Unit,
  onSelectSpecial: (String) -> Unit,
  onUnlockSpecial: (String, Int) -> Unit,
  onReturnToMenu: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val rank = GameCatalog.rankForKills(state.progress.totalKills)
  val location = GameCatalog.locationById(state.progress.selectedLocationId)

  val rankBanner = state.rankUpBanner
  LaunchedEffect(rankBanner?.id) {
    val activeId = rankBanner?.id ?: return@LaunchedEffect
    delay(3200L)
    onDismissRankBanner(activeId)
  }

  val tacticalToast = state.tacticalToast
  LaunchedEffect(tacticalToast?.id) {
    val activeToastId = tacticalToast?.id ?: return@LaunchedEffect
    delay(2800L)
    onDismissTacticalToast(activeToastId)
  }

  val isMenuVisible = state.status is EngineStatus.Ready && state.destination != MenuDestination.PLAYING

  Box(modifier = modifier.fillMaxSize()) {
    // MAIN MENU OVERLAY (Live 3D world visible right behind it!)
    AnimatedVisibility(
      visible = isMenuVisible && state.destination == MenuDestination.MAIN,
      enter = fadeIn(tween(240)),
      exit = fadeOut(tween(160)),
      modifier = Modifier.fillMaxSize(),
    ) {
      Column(
        modifier = Modifier
          .fillMaxSize()
          .background(
            Brush.verticalGradient(
              colors = listOf(
                Color(0xB80E161D),
                Color(0x280E161D),
                Color(0xCC0C131A),
              ),
            ),
          )
          .windowInsetsPadding(WindowInsets.safeDrawing)
          .padding(horizontal = 16.dp, vertical = 10.dp),
      ) {
        // Top Header: Rank Pill + Coins Pill + Settings Icon
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Surface(
            shape = RoundedCornerShape(16.dp),
            color = Color(0xD916222C),
            border = BorderStroke(1.dp, rank.badgeColor.copy(alpha = 0.65f)),
            modifier = Modifier
              .weight(1f)
              .clip(RoundedCornerShape(16.dp))
              .clickable { onNavigate(MenuDestination.RANKS) }
              .testTag("menu_rank_pill"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(8.dp),
              modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            ) {
              Icon(
                imageVector = Icons.Filled.MilitaryTech,
                contentDescription = null,
                tint = rank.badgeColor,
                modifier = Modifier.size(20.dp),
              )
              Text(
                text = rank.title,
                color = Color.White,
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
            }
          }

          Surface(
            shape = RoundedCornerShape(16.dp),
            color = Color(0xD91E1636),
            border = BorderStroke(1.dp, Color(0xFFA78BFA).copy(alpha = 0.65f)),
            modifier = Modifier
              .clip(RoundedCornerShape(16.dp))
              .clickable { onNavigate(MenuDestination.TECH) }
              .testTag("menu_rp_pill"),
          ) {
            Text(
              text = "◆ ${state.progress.researchPoints}",
              color = Color(0xFFDDD6FE),
              fontSize = 13.sp,
              fontWeight = FontWeight.ExtraBold,
              modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp),
            )
          }

          Surface(
            shape = RoundedCornerShape(16.dp),
            color = Color(0xD92B210B),
            border = BorderStroke(1.dp, Color(0xFFFACC15).copy(alpha = 0.65f)),
            modifier = Modifier.testTag("menu_coins_pill"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(5.dp),
              modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp),
            ) {
              Icon(
                imageVector = Icons.Filled.MonetizationOn,
                contentDescription = null,
                tint = Color(0xFFFACC15),
                modifier = Modifier.size(17.dp),
              )
              Text(
                text = formatSpacedNumber(state.progress.coins),
                color = Color(0xFFFEF08A),
                fontSize = 13.sp,
                fontWeight = FontWeight.ExtraBold,
              )
            }
          }

          IconButton(
            onClick = { onNavigate(MenuDestination.SETTINGS) },
            colors = IconButtonDefaults.iconButtonColors(
              containerColor = Color(0xD916222C),
              contentColor = Color(0xFFDDE5EC),
            ),
            modifier = Modifier.testTag("menu_settings_icon"),
          ) {
            Icon(
              imageVector = Icons.Filled.Settings,
              contentDescription = "Настройки",
              modifier = Modifier.size(22.dp),
            )
          }
        }

        // Military Title Emblem
        val activeClass = CombatOperationsCatalog.classById(state.progress.selectedClassId)
        Column(
          horizontalAlignment = Alignment.CenterHorizontally,
          verticalArrangement = Arrangement.spacedBy(4.dp),
          modifier = Modifier
            .fillMaxWidth()
            .padding(top = 10.dp),
        ) {
          Text(
            text = "DESERT RUN",
            color = Color(0xFFFFF3C4),
            fontSize = 32.sp,
            fontWeight = FontWeight.Black,
            letterSpacing = 2.2.sp,
          )
          Text(
            text = "4.0 • COMBAT OPERATIONS",
            color = Color(0xFF93C5FD),
            fontSize = 11.sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = 2.0.sp,
          )
          Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Surface(
              shape = RoundedCornerShape(10.dp),
              color = location.accentColor.copy(alpha = 0.22f),
              border = BorderStroke(1.dp, location.accentColor.copy(alpha = 0.65f)),
            ) {
              Text(
                text = location.title.uppercase(),
                color = location.accentColor,
                fontSize = 10.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 1.1.sp,
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
              )
            }
            Surface(
              shape = RoundedCornerShape(10.dp),
              color = activeClass.accentColor.copy(alpha = 0.2f),
              border = BorderStroke(1.dp, activeClass.accentColor.copy(alpha = 0.65f)),
            ) {
              Text(
                text = "${activeClass.title.uppercase()} • УР.${state.progress.classLevelOf(activeClass.id)}",
                color = activeClass.accentColor,
                fontSize = 10.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 0.8.sp,
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
              )
            }
          }
        }

        Spacer(modifier = Modifier.weight(1f))

        // Bottom Military Command Panel (Modes + 4 Tactical Rows)
        Column(
          verticalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 4.dp),
        ) {
          // Two Mode Cards: Campaign & Endless Rush
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            Surface(
              shape = RoundedCornerShape(16.dp),
              color = Color(0xD9172430),
              border = BorderStroke(1.5.dp, Color(0xFFF5A623)),
              modifier = Modifier
                .weight(1f)
                .height(64.dp)
                .clip(RoundedCornerShape(16.dp))
                .clickable { onNavigate(MenuDestination.CAMPAIGN_CHAPTERS) }
                .testTag("menu_card_campaign"),
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(horizontal = 10.dp),
              ) {
                Icon(Icons.Filled.Shield, null, tint = Color(0xFFF5A623), modifier = Modifier.size(24.dp))
                Column {
                  Text("КАМПАНИЯ", color = Color(0xFFFFF3C4), fontSize = 12.sp, fontWeight = FontWeight.Black)
                  Text("Миссии и боссы", color = Color(0xFFAAB8C5), fontSize = 9.sp)
                }
              }
            }

            Surface(
              shape = RoundedCornerShape(16.dp),
              color = Color(0xD9172430),
              border = BorderStroke(1.5.dp, Color(0xFF38BDF8)),
              modifier = Modifier
                .weight(1f)
                .height(64.dp)
                .clip(RoundedCornerShape(16.dp))
                .clickable { onNavigate(MenuDestination.ENDLESS_LOBBY) }
                .testTag("menu_card_endless"),
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(horizontal = 10.dp),
              ) {
                Icon(Icons.Filled.Warning, null, tint = Color(0xFF38BDF8), modifier = Modifier.size(24.dp))
                Column {
                  Text("НАТИСК", color = Color(0xFFE0F2FE), fontSize = 12.sp, fontWeight = FontWeight.Black)
                  Text("Бесконечные волны", color = Color(0xFFAAB8C5), fontSize = 9.sp)
                }
              }
            }
          }

          // Row 1: Прокачка | Технологии | Моды
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            MilitaryMenuTile(
              label = "Прокачка",
              icon = Icons.Filled.Build,
              accent = Color(0xFFF5A623),
              onClick = { onNavigate(MenuDestination.UPGRADES) },
              modifier = Modifier.weight(1f).testTag("menu_upgrades_button"),
            )
            MilitaryMenuTile(
              label = "Технологии",
              icon = Icons.Filled.Science,
              accent = Color(0xFFA78BFA),
              onClick = { onNavigate(MenuDestination.TECH) },
              modifier = Modifier.weight(1f).testTag("menu_tech_button"),
            )
            MilitaryMenuTile(
              label = "Моды",
              icon = Icons.Filled.Tune,
              accent = Color(0xFFFACC15),
              onClick = { onNavigate(MenuDestination.MODS) },
              modifier = Modifier.weight(1f).testTag("menu_mods_button"),
            )
          }

          // Row 2: Боссы | Оружие | Локации
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            MilitaryMenuTile(
              label = "Боссы",
              icon = Icons.Filled.Warning,
              accent = Color(0xFFEF4444),
              onClick = { onNavigate(MenuDestination.BOSSES) },
              modifier = Modifier.weight(1f).testTag("menu_bosses_button"),
            )
            MilitaryMenuTile(
              label = "Оружие",
              icon = Icons.Filled.Shield,
              accent = Color(0xFF38BDF8),
              onClick = { onNavigate(MenuDestination.WEAPONS) },
              modifier = Modifier.weight(1f).testTag("menu_weapons_button"),
            )
            MilitaryMenuTile(
              label = "Локации",
              icon = Icons.Filled.Explore,
              accent = Color(0xFF4ADE80),
              onClick = { onNavigate(MenuDestination.LOCATIONS) },
              modifier = Modifier.weight(1f).testTag("menu_locations_button"),
            )
          }

          // Row 3: Классы | Снаряжение
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            MilitaryMenuTile(
              label = "Классы",
              icon = Icons.Filled.Person,
              accent = Color(0xFFF5A623),
              onClick = { onNavigate(MenuDestination.CLASSES) },
              modifier = Modifier.weight(1f).testTag("menu_classes_button"),
            )
            MilitaryMenuTile(
              label = "Снаряжение",
              icon = Icons.Filled.Shield,
              accent = Color(0xFF38BDF8),
              onClick = { onNavigate(MenuDestination.GEAR) },
              modifier = Modifier.weight(1f).testTag("menu_gear_button"),
            )
          }

          // Row 4: Награды | Профиль | Звания | Настройки
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            MilitaryMenuTile(
              label = "Награды",
              icon = Icons.Filled.EmojiEvents,
              accent = Color(0xFF4ADE80),
              onClick = { onNavigate(MenuDestination.ACHIEVEMENTS) },
              modifier = Modifier.weight(1f).testTag("menu_achievements_button"),
            )
            MilitaryMenuTile(
              label = "Профиль",
              icon = Icons.Filled.Person,
              accent = Color(0xFFA78BFA),
              onClick = { onNavigate(MenuDestination.PROFILE) },
              modifier = Modifier.weight(1f).testTag("menu_profile_button"),
            )
            MilitaryMenuTile(
              label = "Звания",
              icon = Icons.Filled.WorkspacePremium,
              accent = Color(0xFFFACC15),
              onClick = { onNavigate(MenuDestination.RANKS) },
              modifier = Modifier.weight(1f).testTag("menu_ranks_button"),
            )
            MilitaryMenuTile(
              label = "Настройки",
              icon = Icons.Filled.Settings,
              accent = Color(0xFF94A3B8),
              onClick = { onNavigate(MenuDestination.SETTINGS) },
              modifier = Modifier.weight(1f).testTag("menu_settings_button"),
            )
          }
        }
      }
    }

    // SUB-SCREENS & RESULTS
    if (isMenuVisible && state.destination != MenuDestination.MAIN) {
      when (state.destination) {
        MenuDestination.MODE_SELECT -> ModeSelectScreen(
          onSelectCampaign = { onNavigate(MenuDestination.CAMPAIGN_CHAPTERS) },
          onSelectEndless = { onNavigate(MenuDestination.ENDLESS_LOBBY) },
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.CAMPAIGN_CHAPTERS -> CampaignChaptersScreen(
          progress = state.progress,
          onStartMission = { mission -> onStartCampaignMission(mission) },
          onOpenClasses = { onNavigate(MenuDestination.CLASSES) },
          onOpenGear = { onNavigate(MenuDestination.GEAR) },
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.ENDLESS_LOBBY -> EndlessLobbyScreen(
          progress = state.progress,
          onStartEndless = { onStartEndlessRun() },
          onSelectLocation = onSelectLocation,
          onOpenClasses = { onNavigate(MenuDestination.CLASSES) },
          onOpenGear = { onNavigate(MenuDestination.GEAR) },
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.CAMPAIGN_RESULTS -> {
          state.campaignMissionResult?.let { res ->
            CampaignResultsScreen(
              result = res,
              onReturnMenu = onReturnToMenu,
              onNextMission = {
                val nextId = res.nextMissionId
                val nextMission = CampaignCatalog.ALL_MISSIONS.firstOrNull { it.id == nextId }
                if (nextMission != null) {
                  onStartCampaignMission(nextMission)
                } else {
                  onReturnToMenu()
                }
              },
            )
          }
        }
        MenuDestination.ENDLESS_RESULTS -> {
          state.endlessRunResult?.let { res ->
            EndlessResultsScreen(
              result = res,
              onPlayAgain = { onStartEndlessRun() },
              onReturnMenu = onReturnToMenu,
            )
          }
        }
        MenuDestination.UPGRADES -> UpgradesScreen(
          progress = state.progress,
          onBuy = onBuyUpgrade,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.TECH -> TechTreeScreen(
          progress = state.progress,
          onResearch = onResearchTech,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.MODS -> ModsScreen(
          progress = state.progress,
          onBuyOrToggleMod = onBuyOrToggleMod,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.CLASSES -> ClassesScreen(
          progress = state.progress,
          onSelectClass = onSelectClass,
          onUnlockClass = onUnlockClass,
          onUpgradeClass = onUpgradeClass,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.GEAR -> GearLoadoutScreen(
          progress = state.progress,
          onSelectSecondary = onSelectSecondary,
          onUnlockSecondary = onUnlockSecondary,
          onSelectTactical = onSelectTactical,
          onUnlockTactical = onUnlockTactical,
          onSelectArmor = onSelectArmor,
          onUnlockArmor = onUnlockArmor,
          onSelectSpecial = onSelectSpecial,
          onUnlockSpecial = onUnlockSpecial,
          onOpenMods = { onNavigate(MenuDestination.MODS) },
          onOpenClasses = { onNavigate(MenuDestination.CLASSES) },
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.BOSSES -> BossesScreen(
          progress = state.progress,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.ACHIEVEMENTS -> AchievementsScreen(
          progress = state.progress,
          onSelectSkin = onSelectSkin,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.WEAPONS -> WeaponsScreen(
          progress = state.progress,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.LOCATIONS -> LocationsScreen(
          progress = state.progress,
          onSelect = onSelectLocation,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.PROFILE -> ProfileScreen(
          progress = state.progress,
          onOpenRanks = { onNavigate(MenuDestination.RANKS) },
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.RANKS -> RanksScreen(
          progress = state.progress,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        MenuDestination.SETTINGS -> SettingsScreen(
          progress = state.progress,
          graphicsInfoText = state.graphicsInfoText,
          onSelectGraphicsQuality = onSelectGraphicsQuality,
          onToggleSound = onToggleSound,
          onToggleVibration = onToggleVibration,
          onToggleParticles = onToggleParticles,
          onToggleDamagePopups = onToggleDamagePopups,
          onResetProgress = onResetProgress,
          onBack = { onNavigate(MenuDestination.MAIN) },
        )
        else -> Unit
      }
    }

    // ANIMATED RANK-UP CELEBRATION BANNER (works both in combat & menu!)
    AnimatedVisibility(
      visible = rankBanner != null,
      enter = fadeIn(tween(240)) + scaleIn(spring(dampingRatio = Spring.DampingRatioMediumBouncy)),
      exit = fadeOut(tween(240)) + scaleOut(tween(200)),
      modifier = Modifier
        .align(Alignment.TopCenter)
        .windowInsetsPadding(WindowInsets.safeDrawing)
        .padding(top = 78.dp, start = 24.dp, end = 24.dp),
    ) {
      if (rankBanner != null) {
        val pulse by animateFloatAsState(
          targetValue = 1.0f,
          animationSpec = spring(dampingRatio = Spring.DampingRatioLowBouncy),
          label = "rank_pulse",
        )
        Surface(
          shape = RoundedCornerShape(22.dp),
          color = Color(0xF52A1E08),
          border = BorderStroke(2.dp, Color(0xFFFACC15)),
          modifier = Modifier
            .scale(pulse)
            .testTag("rank_up_banner"),
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.padding(horizontal = 20.dp, vertical = 12.dp),
          ) {
            Surface(
              shape = CircleShape,
              color = Color(0x40FACC15),
              modifier = Modifier.size(44.dp),
            ) {
              Box(contentAlignment = Alignment.Center) {
                Icon(
                  imageVector = Icons.Filled.MilitaryTech,
                  contentDescription = null,
                  tint = Color(0xFFFACC15),
                  modifier = Modifier.size(26.dp),
                )
              }
            }
            Column {
              Text(
                text = "ПОВЫШЕНИЕ ЗВАНИЯ!",
                color = Color(0xFFFACC15),
                fontSize = 11.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = 1.0.sp,
              )
              Text(
                text = rankBanner.rankTitle,
                color = Color.White,
                fontSize = 18.sp,
                fontWeight = FontWeight.ExtraBold,
              )
            }
          }
        }
      }
    }

    // GLOBAL TACTICAL TOAST (Boss defeated & Achievement unlocked in menu or combat!)
    AnimatedVisibility(
      visible = tacticalToast != null,
      enter = fadeIn(tween(220)) + slideInVertically { -it / 2 },
      exit = fadeOut(tween(220)) + slideOutVertically { -it / 2 },
      modifier = Modifier
        .align(Alignment.TopCenter)
        .windowInsetsPadding(WindowInsets.safeDrawing)
        .padding(top = 60.dp, start = 24.dp, end = 24.dp),
    ) {
      if (tacticalToast != null) {
        val toastAccent = Color(tacticalToast.accentColorHex)
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = Color(0xF5121D27),
          border = BorderStroke(1.5.dp, toastAccent),
          modifier = Modifier.testTag("tactical_toast_banner"),
        ) {
          Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 9.dp),
          ) {
            Text(
              text = tacticalToast.title,
              color = toastAccent,
              fontSize = 12.sp,
              fontWeight = FontWeight.Black,
            )
            Text(
              text = tacticalToast.subtitle,
              color = Color.White,
              fontSize = 12.sp,
              fontWeight = FontWeight.Bold,
            )
          }
        }
      }
    }
  }
}

@Composable
private fun MilitaryMenuTile(
  label: String,
  icon: ImageVector,
  accent: Color,
  onClick: () -> Unit,
  modifier: Modifier = Modifier,
) {
  Surface(
    shape = RoundedCornerShape(16.dp),
    color = Color(0xE0142029),
    border = BorderStroke(1.dp, accent.copy(alpha = 0.42f)),
    modifier = modifier
      .height(64.dp)
      .clip(RoundedCornerShape(16.dp))
      .clickable(onClick = onClick),
  ) {
    Column(
      horizontalAlignment = Alignment.CenterHorizontally,
      verticalArrangement = Arrangement.Center,
      modifier = Modifier.padding(horizontal = 6.dp, vertical = 8.dp),
    ) {
      Icon(
        imageVector = icon,
        contentDescription = label,
        tint = accent,
        modifier = Modifier.size(22.dp),
      )
      Spacer(modifier = Modifier.height(5.dp))
      Text(
        text = label,
        color = Color(0xFFF1F5F9),
        fontSize = 11.sp,
        fontWeight = FontWeight.Bold,
        textAlign = TextAlign.Center,
        maxLines = 1,
        overflow = TextOverflow.Ellipsis,
      )
    }
  }
}
