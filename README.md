# Desert Run

3D Low-Poly раннер-шутер для Android и браузера на **Three.js**, **Jetpack Compose + WebView** и **Capacitor**. Все игровые ассеты, логика и Web Audio синтез полностью встроены в проект и работают оффлайн.

## Основные возможности
- **Два режима игры (версия 4.0 в `app/` и `desert-run-capacitor/www/`):**
  - **Кампания** — последовательные главы и миссии (4 главы, 15 миссий) с разными задачами и боссами.
  - **Бесконечный натиск** — возрастающие волны с выбором открытых биомов и таблицей личных рекордов.
- **Классы персонажей (5 классов):** Штурмовик, Медик, Инженер, Разведчик, Тяжеловес (уровни 1–5, активные способности, сильные и слабые стороны).
- **Снаряжение (5 слотов):** основное оружие, дополнительное оружие, тактические устройства, броня, спецпредметы и классовые синергии.
- **Случайные события (7 типов):** Военный сброс, Орда заражённых, Военный конвой, Песчаная буря, Элитный противник, Секретный тайник, Аварийный сигнал.
- **Оружие, враги и локации:** 25 видов оружия, 25 видов зомби, 2 босса (*Король заражённых* и *Бронированный*), 6 биомов, дерево технологий и 15 модификаций оружия.
- **Мультиплатформенность веб-версии (`desert-run-capacitor/www/`):** работает в обычном мобильном браузере, как **Telegram Mini App** (через Telegram WebApp SDK) и в оффлайн **Android APK через Capacitor 6**.
- **Графика:** три профиля качества (`LOW`, `MEDIUM`, `HIGH`), нативное разрешение (`devicePixelRatio`), сглаживание (AA), тени `PCFSoftShadowMap`, `ACESFilmic` и оптимизация для мобильных GPU.

## Структура репозитория
- `app/` — основное Android-приложение (Kotlin, Jetpack Compose HUD/меню + WebView + Three.js движок `Desert Run 4.0` в `app/src/main/assets/`).
- `desert-run-capacitor/` — веб/Telegram Mini App/Capacitor 6 сборка `Desert Run 4.0` (`www/`, `package.json`, `capacitor.config.json`, `android/`).
- `.github/workflows/build-apk.yml` — GitHub Actions workflow для сборки `DesertRun-debug.apk`.
- `build.gradle.kts`, `settings.gradle.kts`, `gradle/` — конфигурация Gradle корневого Android-проекта.

## Запуск и сборка

### 1. Сборка Debug APK через GitHub Actions
1. Откройте вкладку **Actions** в репозитории GitHub.
2. Выберите workflow **Build Desert Run Android APK**.
3. При необходимости запустите вручную через **Run workflow** и скачайте артефакт **`DesertRun-debug-apk`** (`DesertRun-debug.apk`).

### 2. Локальная сборка основного Android-проекта
```bash
./gradlew :app:assembleDebug
```

### 3. Браузерная версия и Capacitor (`desert-run-capacitor/`)
- Для запуска в браузере (или адаптации под Telegram Mini App) откройте/раздайте по HTTP каталог `desert-run-capacitor/www/`.
- Для локальной сборки Capacitor Android:
```bash
cd desert-run-capacitor
npm install
npm run check:js
npx cap sync android
cd android && ./gradlew assembleDebug
```
