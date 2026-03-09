# SwiftUI Parser Reference

Rules for extracting normalized UI trees from SwiftUI source files.

---

## Identifying Screen Files

A file is a **Screen** (not a component) if it contains:
- `struct *View: View` or `struct *Screen: View` at the top level
- AND is likely navigated to (has `NavigationLink`, is referenced in `NavigationStack`, or is listed in a tab)
- OR is the root ContentView / App entry point

Skip files that are:
- Pure component definitions used inside other views (e.g. `struct CardView: View` used in a list)
- Preview providers only
- Extensions on existing views

**Heuristic:** if the struct name ends in `Screen`, `Page`, `View` AND is > 30 lines, treat as a screen.

---

## Layout Containers → Figma Frame

| SwiftUI | Figma layoutMode | Notes |
|---------|-----------------|-------|
| `VStack` | `VERTICAL` | spacing → itemSpacing |
| `HStack` | `HORIZONTAL` | spacing → itemSpacing |
| `ZStack` | `NONE` | children positioned absolutely |
| `ScrollView(.vertical)` | `VERTICAL` | add clip + scroll hint text |
| `ScrollView(.horizontal)` | `HORIZONTAL` | |
| `List` | `VERTICAL` | render 3 placeholder rows |
| `LazyVStack` | `VERTICAL` | |
| `LazyHStack` | `HORIZONTAL` | |
| `Form` | `VERTICAL` | grouped sections |
| `NavigationStack` / `NavigationView` | `VERTICAL` | add nav bar at top |
| `TabView` | `VERTICAL` | add tab bar at bottom |

**Padding extraction:**
```swift
.padding()              → 16 all sides
.padding(.horizontal)   → 16 left + right
.padding(.vertical)     → 16 top + bottom
.padding(24)            → 24 all sides
.padding(.leading, 20)  → 20 leading only
```

---

## UI Elements → Figma Nodes

### Text
```swift
Text("Hello")
  .font(.title)           → fontSize: 28, fontWeight: bold
  .font(.headline)        → fontSize: 17, fontWeight: semibold
  .font(.body)            → fontSize: 17, fontWeight: regular
  .font(.caption)         → fontSize: 12, fontWeight: regular
  .font(.system(size: N)) → fontSize: N
  .fontWeight(.bold)      → fontWeight: bold
  .foregroundColor(.primary) → color: #000000
  .foregroundColor(.secondary) → color: #8E8E93
  .foregroundStyle(.red)  → color: #FF3B30
```

### Button
```swift
Button("Label") { }   → type: button, label: "Label"
Button { } label: { } → inspect label closure for Text/Image
```
Render as: rectangle (cornerRadius 10) + centered text label.

If `.buttonStyle(.borderedProminent)` → fill with tint color.
If `.buttonStyle(.bordered)` → stroke rectangle, no fill.

### Image / Icon
```swift
Image("name")           → type: image, render as gray rectangle
Image(systemName: "...")→ type: icon, render as 24×24 gray square with SF symbol name as label
AsyncImage(...)         → type: image, render as gray rectangle
```

### TextField / SecureField
```swift
TextField("Placeholder", text: $x) → type: input
  → rectangle with stroke, placeholder text inside, height 44
```

### Divider
```swift
Divider() → type: divider, height 1, color #E5E5EA, width fill
```

### Spacer
```swift
Spacer() → flexible spacer (skip in layout, let auto-layout handle spacing)
```

### NavigationBar (inferred)
If file uses `NavigationStack` or `.navigationTitle("X")`:
→ Add a 44px horizontal frame at top:
  - Back chevron on left (if not root)
  - Title text centered
  - Optional action button on right

### TabBar (inferred)
If file uses `TabView`:
→ Add a 83px horizontal frame at bottom with 4-5 tab items.

---

## Color Resolution

```swift
.foregroundColor(.primary)      → #000000 (light mode)
.foregroundColor(.secondary)    → #8E8E93
.foregroundColor(.blue)         → #007AFF
.foregroundColor(.red)          → #FF3B30
.foregroundColor(.green)        → #34C759
.foregroundColor(.orange)       → #FF9500
.foregroundColor(.yellow)       → #FFCC00
.foregroundColor(.purple)       → #AF52DE
.foregroundColor(.pink)         → #FF2D55
.foregroundColor(.gray)         → #8E8E93
.background(.white)             → #FFFFFF
.background(Color(.systemBackground)) → #FFFFFF
.background(Color(.secondarySystemBackground)) → #F2F2F7
```

For custom colors like `Color("brandBlue")` or `Color.brandBlue`:
→ Search the project for a `Color+Extensions.swift` or `Colors.swift` and resolve.
→ If not found, use `#007AFF` as fallback and note it.

---

## Font Resolution

```swift
.font(.largeTitle)   → size: 34, weight: regular
.font(.title)        → size: 28, weight: regular
.font(.title2)       → size: 22, weight: regular
.font(.title3)       → size: 20, weight: regular
.font(.headline)     → size: 17, weight: semibold
.font(.body)         → size: 17, weight: regular
.font(.callout)      → size: 16, weight: regular
.font(.subheadline)  → size: 15, weight: regular
.font(.footnote)     → size: 13, weight: regular
.font(.caption)      → size: 12, weight: regular
.font(.caption2)     → size: 11, weight: regular
```

Default font family: **SF Pro** (use `Inter` as fallback in Figma if SF Pro unavailable).

---

## Corner Radius

```swift
.cornerRadius(N)        → cornerRadius: N
.clipShape(RoundedRectangle(cornerRadius: N)) → cornerRadius: N
.clipShape(Circle())    → cornerRadius: 9999 (full round)
```

---

## Shadows / Effects

Skip shadows and blur effects in the Figma output (too complex, not essential for iteration).
Note them in a comment if present.
