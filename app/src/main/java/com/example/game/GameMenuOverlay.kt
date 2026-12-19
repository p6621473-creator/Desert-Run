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
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.MilitaryTech
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shield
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
  onNavigate: (MenuDestination) -> Unit,
  onBuyUpgrade: (UpgradeType) -> Unit,
  onSelectLocation: (String) -> Unit,
  onSelectGraphicsQuality: (String) -> Unit,
  onToggleSound: (Boolean) -> Unit,
  onToggleVibration: (Boolean) -> Unit,
  onToggleParticles: (Boolean) -> Unit,
  onToggleDamagePopups: (Boolean) -> Unit,
  onResetProgress: () -> Unit,
  onDismissRankBanner: (Long) -> Unit,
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

  val isMenuVisible = state.status is EngineStatus.Ready && state.destination != MenuDestination.PLAYING

  Box(modifier = modifier.fillMaxSize()) {
    // MAIN MENU OVERLAY (Live 3D world visible right behind it!)
    AnimatedVisibility(
      visible = isMenuVisible && state.destination == MenuDestination.MAIN,
      enter = fadeIn(tween(240)),
      exit = fadeOut(tween(160)),
      modifier = Modifier.fillMaxSize(),
    ) {
      Box(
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
          .padding(horizontal = 16.dp, vertical = 12.dp),
      ) {
        // Top Header: Rank Pill + Coins Pill + Settings Icon
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier
            .align(Alignment.TopCenter)
            .fillMaxWidth(),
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
            color = Color(0xD92B210B),
            border = BorderStroke(1.dp, Color(0xFFFACC15).copy(alpha = 0.65f)),
            modifier = Modifier.testTag("menu_coins_pill"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(5.dp),
              modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            ) {
              Icon(
                imageVector = Icons.Filled.MonetizationOn,
                contentDescription = null,
                tint = Color(0xFFFACC15),
                modifier = Modifier.size(18.dp),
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
        Column(
          horizontalAlignment = Alignment.CenterHorizontally,
          modifier = Modifier
            .align(Alignment.TopCenter)
            .padding(top = 68.dp),
        ) {
          Text(
            text = "DESERT RUN",
            color = Color(0xFFFFF3C4),
            fontSize = 36.sp,
            fontWeight = FontWeight.Black,
            letterSpacing = 2.4.sp,
          )
          Surface(
            shape = RoundedCornerShape(10.dp),
            color = location.accentColor.copy(alpha = 0.22f),
            border = BorderStroke(1.dp, location.accentColor.copy(alpha = 0.65f)),
          ) {
            Text(
              text = location.title.uppercase(),
              color = location.accentColor,
              fontSize = 11.sp,
              fontWeight = FontWeight.ExtraBold,
              letterSpacing = 1.4.sp,
              modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
            )
          }
        }

        // Bottom Military Command Panel (Play + 6 Sections)
        Column(
          verticalArrangement = Arrangement.spacedBy(10.dp),
          modifier = Modifier
            .align(Alignment.BottomCenter)
            .fillMaxWidth()
            .padding(bottom = 8.dp),
        ) {
          // Primary Play CTA
          Button(
            onClick = onStartGame,
            colors = ButtonDefaults.buttonColors(
              containerColor = MaterialTheme.colorScheme.primary,
              contentColor = Color(0xFF1A1405),
            ),
            shape = RoundedCornerShape(18.dp),
            modifier = Modifier
              .fillMaxWidth()
              .height(58.dp)
              .testTag("menu_play_button"),
          ) {
            Icon(
              imageVector = Icons.Filled.PlayArrow,
              contentDescription = null,
              modifier = Modifier.size(28.dp),
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
              text = "ИГРАТЬ",
              fontSize = 18.sp,
              fontWeight = FontWeight.Black,
              letterSpacing = 1.5.sp,
            )
          }

          // Row 1: Прокачка | Оружие | Локации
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

          // Row 2: Профиль | Звания | Настройки
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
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

    // SUB-SCREENS
    if (isMenuVisible && state.destination != MenuDestination.MAIN) {
      when (state.destination) {
        MenuDestination.UPGRADES -> UpgradesScreen(
          progress = state.progress,
          onBuy = onBuyUpgrade,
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
      .height(72.dp)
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
