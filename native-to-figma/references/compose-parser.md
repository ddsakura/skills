# Jetpack Compose Parser Reference

Rules for extracting normalized UI trees from Jetpack Compose source files.

---

## Identifying Screen Files

A file is a **Screen** if it contains:
- A `@Composable` function whose name ends in `Screen` or `Page` at the top level
- OR is referenced by a NavHost route
- Function is > 20 lines

Skip:
- Small reusable composables (< 20 lines, used inside other composables)
- Preview-only functions (`@Preview` with no `@Composable` route)
- ViewModel / Repository / data classes

---

## Layout Containers → Figma Frame

| Compose | Figma layoutMode | Notes |
|---------|-----------------|-------|
| `Column` | `VERTICAL` | verticalArrangement → spacing |
| `Row` | `HORIZONTAL` | horizontalArrangement → spacing |
| `Box` | `NONE` | children absolutely positioned |
| `LazyColumn` | `VERTICAL` | render 3 placeholder items |
| `LazyRow` | `HORIZONTAL` | render 3 placeholder items |
| `LazyVerticalGrid` | `VERTICAL` | render 2-col grid approximation |
| `Scaffold` | `VERTICAL` | handles topBar + content + bottomBar |
| `Surface` | wrapping frame | apply background color + cornerRadius |
| `Card` | frame | cornerRadius 12, elevation → drop shadow note |

**Arrangement → spacing:**
```kotlin
verticalArrangement = Arrangement.spacedBy(8.dp)  → itemSpacing: 8
horizontalArrangement = Arrangement.spacedBy(16.dp) → itemSpacing: 16
Arrangement.SpaceBetween → note "space-between", use 16px spacing approximation
```

**Padding extraction:**
```kotlin
.padding(16.dp)              → 16 all sides
.padding(horizontal = 16.dp) → 16 left + right
.padding(vertical = 8.dp)    → 8 top + bottom
.padding(start = 20.dp)      → 20 leading
.padding(top = 12.dp, bottom = 12.dp) → 12 top + bottom
```

---

## UI Elements → Figma Nodes

### Text
```kotlin
Text(
  text = "Hello",
  style = MaterialTheme.typography.headlineLarge  → size: 32, weight: regular
  style = MaterialTheme.typography.headlineMedium → size: 28, weight: regular
  style = MaterialTheme.typography.headlineSmall  → size: 24, weight: regular
  style = MaterialTheme.typography.titleLarge     → size: 22, weight: regular
  style = MaterialTheme.typography.titleMedium    → size: 16, weight: medium
  style = MaterialTheme.typography.titleSmall     → size: 14, weight: medium
  style = MaterialTheme.typography.bodyLarge      → size: 16, weight: regular
  style = MaterialTheme.typography.bodyMedium     → size: 14, weight: regular
  style = MaterialTheme.typography.bodySmall      → size: 12, weight: regular
  style = MaterialTheme.typography.labelLarge     → size: 14, weight: medium
  style = MaterialTheme.typography.labelMedium    → size: 12, weight: medium
  style = MaterialTheme.typography.labelSmall     → size: 11, weight: medium
  color = MaterialTheme.colorScheme.onBackground  → #000000
  color = MaterialTheme.colorScheme.onSurface     → #1C1B1F
  color = MaterialTheme.colorScheme.primary       → #6750A4 (Material You default)
  color = MaterialTheme.colorScheme.secondary     → #625B71
  color = MaterialTheme.colorScheme.error         → #B3261E
  fontWeight = FontWeight.Bold                    → fontWeight: bold
  fontWeight = FontWeight.Medium                  → fontWeight: medium
  fontWeight = FontWeight.SemiBold                → fontWeight: semibold
)
```

### Button
```kotlin
Button(onClick = {}) { Text("Label") }
  → type: button, filled rectangle (primary color), text label
  → height: 40, cornerRadius: 20 (full pill), width: hug or fill

OutlinedButton(onClick = {}) { Text("Label") }
  → type: button, stroke rectangle (no fill), text label

TextButton(onClick = {}) { Text("Label") }
  → type: button, no background, text label only

IconButton(onClick = {}) { Icon(...) }
  → type: button, 48×48 transparent, icon inside

ElevatedButton / FilledTonalButton
  → type: button, light fill (secondary container color)
```

### Icon / Image
```kotlin
Icon(Icons.Default.Home, contentDescription = "Home")
  → type: icon, 24×24 gray square, label: "Home"
Icon(painterResource(id = R.drawable.ic_x), ...)
  → type: icon, 24×24 gray square, label: drawable name

Image(painterResource(id = R.drawable.photo), ...)
  → type: image, gray rectangle, fill parent width

AsyncImage(model = url, ...) 
  → type: image, gray rectangle with "Image" label
```

### TextField
```kotlin
TextField(value = "", onValueChange = {}, label = { Text("Email") })
  → type: input, filled background, label text, height 56

OutlinedTextField(...)
  → type: input, stroke border, label text, height 56
```

### Divider / HorizontalDivider
```kotlin
Divider() / HorizontalDivider()
  → type: divider, height 1, color #CAC4D0, width fill
```

### TopAppBar / CenterAlignedTopAppBar
```kotlin
TopAppBar(title = { Text("Title") }, ...)
  → 64px horizontal frame at top
  → back icon on left, title text, optional actions on right

CenterAlignedTopAppBar(...)
  → same, title centered
```

### BottomNavigation / NavigationBar
```kotlin
NavigationBar { NavigationBarItem(...) × N }
  → 80px horizontal frame at bottom
  → N tab items evenly spaced
```

### Scaffold
```kotlin
Scaffold(
  topBar = { TopAppBar(...) },
  bottomBar = { NavigationBar(...) },
  content = { padding -> ... }
)
→ Outer frame (VERTICAL), topBar frame at top, content area (fill), bottomBar at bottom
```

---

## Color Resolution

```kotlin
MaterialTheme.colorScheme.primary          → #6750A4
MaterialTheme.colorScheme.onPrimary        → #FFFFFF
MaterialTheme.colorScheme.primaryContainer → #EADDFF
MaterialTheme.colorScheme.secondary        → #625B71
MaterialTheme.colorScheme.surface          → #FFFBFE
MaterialTheme.colorScheme.background       → #FFFBFE
MaterialTheme.colorScheme.onBackground     → #1C1B1F
MaterialTheme.colorScheme.error            → #B3261E
Color.White                                → #FFFFFF
Color.Black                                → #000000
Color.Gray                                 → #9E9E9E
Color.Red                                  → #F44336
Color.Blue                                 → #2196F3
Color.Green                                → #4CAF50
```

For custom colors in `Color.kt` or `ui/theme/Color.kt`:
→ Search the project for `val Brand* = Color(0xFF...)` and resolve hex values directly.

---

## Size Resolution

```kotlin
.fillMaxWidth()         → width: "fill"
.fillMaxHeight()        → height: "fill"
.fillMaxSize()          → width: "fill", height: "fill"
.wrapContentWidth()     → width: "hug"
.wrapContentHeight()    → height: "hug"
.width(200.dp)          → width: 200
.height(56.dp)          → height: 56
.size(48.dp)            → width: 48, height: 48
```

Default font family: **Roboto** (use as font name in Figma).
