package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val DesertRunColorScheme =
  darkColorScheme(
    primary = DesertAmber,
    onPrimary = DesertSlate,
    secondary = DesertAmberSoft,
    onSecondary = DesertSlate,
    tertiary = DesertSand,
    background = DesertSlate,
    onBackground = DesertInk,
    surface = DesertSlateSurface,
    onSurface = DesertInk,
    surfaceVariant = DesertSlateElevated,
    onSurfaceVariant = DesertMuted,
    error = DesertDanger,
    onError = DesertInk,
  )

@Composable
fun MyApplicationTheme(content: @Composable () -> Unit) {
  MaterialTheme(colorScheme = DesertRunColorScheme, typography = Typography, content = content)
}
