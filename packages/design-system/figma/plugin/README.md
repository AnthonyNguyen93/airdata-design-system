# Airdata Design System — Real Figma Foundations Import Plugin (Phase 06A)

A functional, locally runnable Figma Desktop development plugin designed to import and reconcile the Airdata Design System foundations directly into any open Figma Design file (`.fig`).

---

## Scope & Architectural Guarantees

1. **Scope: Foundations Only (Phase 06A)**
   - **3 Variable Collections**:
     - `DS / Primitives`: 165 unique variables (Mode: `Value`)
     - `DS / Theme`: 12 unique variables (Mode: `Airdata`, bound via variable aliases to Primitives)
     - `DS / Semantic`: 160 unique variables across 2 modes (`Light` and `Dark (Provisional)`, bound via variable aliases)
     - **Total: 337 unique variables** (accounting for 320 semantic mode value assignments).
   - **13 Typography Text Styles**:
     - Canonical roles from Display Lg to Code.
     - Segoe UI (Regular, Medium, Semibold, Bold) and Consolas (Regular).
     - **Dynamic Font Resolution Engine**: Queries available font records via `figma.listAvailableFontsAsync()`. Resolves weight 500 to `Semibold` when native `Medium` is absent (such as standard Windows Segoe UI), preserving interactive label emphasis without silent family substitution.
     - **Fail-stop font policy**: Sync halts immediately if required font families (`Segoe UI`, `Consolas`) are missing locally.
   - **4 Elevation Effect Styles**:
     - Level 0 (flat surface reset) through Level 3 (calibrated dual drop shadows).
   - *Note: Components and iconography belong to Phase 06B.*

2. **Security & Privacy Guarantees**
   - **Zero Credentials**: No Figma Personal Access Tokens (PAT), OAuth tokens, or hardcoded secrets.
   - **Zero External Network Calls**: Operates 100% locally on the active document within the user's authorized Figma session.
   - **Safe Ownership & Collision Avoidance**: Uses `pluginData` namespace (`airdata-ds`) to track managed objects. Pre-existing user collections or styles with colliding names are skipped and never overwritten or deleted.
   - **Idempotency**: Repeated execution reconciles existing objects and produces zero duplicate variables, collections, or styles.

---

## Prerequisites & System Requirements

- **Operating System**: Windows 10/11 (or macOS / Linux).
- **Figma App**: **Figma Desktop app** is required for local plugin development manifest loading. (Browser-based Figma does not allow loading unbundled local file paths from Windows disk).
- **Target File**: An open **Figma Design file** (`figma.editorType === 'figma'`). FigJam and Figma Slides are not supported.
- **Required Fonts**:
  - `Segoe UI` (Windows system font, weights: Regular, Semibold, Bold).
  - `Consolas` (Windows system monospace font, weight: Regular).

---

## Installation & Reload in Figma Desktop

### How to Reload the Plugin After an Update
If you previously had the plugin open in Figma Desktop:
1. Close the plugin window (click the **X** or press `Esc`).
2. Re-launch the plugin:
   - **Option 1 (Shortcut)**: Press `Ctrl + Alt + P` (Windows) / `Cmd + Option + P` (macOS) to **Re-run last plugin**.
   - **Option 2 (Menu)**: Go to **Plugins** → **Development** → **Airdata Design System — Foundations Import**.
3. The plugin will immediately load the updated `code.js` and `ui.html` from disk and run Preflight.

### Initial Installation (Step-by-Step)

#### Step 1: Pre-build Verification (Optional)
The plugin runtime is pre-bundled and self-contained in `code.js`. If you have updated any source token manifests in `src/tokens/`, regenerate the bundle:

```powershell
cd "C:\Users\ADMIN\Desktop\Design System\packages\design-system"
node scripts/build-figma-plugin.js
```

#### Step 2: Open Figma Desktop
Launch the Figma Desktop application and open or create any Figma Design file (`.fig`) where you want to import the Airdata foundations.

#### Step 3: Import Plugin from Manifest

Exact path to manifest:
```text
C:\Users\ADMIN\Desktop\Design System\packages\design-system\figma\plugin\manifest.json
```

Depending on your Figma Desktop version and UI layout, choose any of the following navigation paths:

- **Method A (Top Menu Bar)**:
  1. Click the Figma menu icon (top left).
  2. Select **Plugins** → **Development** → **Import plugin from manifest...**.
  3. Browse to `C:\Users\ADMIN\Desktop\Design System\packages\design-system\figma\plugin\manifest.json` and click **Open**.

- **Method B (Right-Click Context Menu)**:
  1. Right-click anywhere on the canvas.
  2. Select **Plugins** → **Development** → **Import plugin from manifest...**.
  3. Select `manifest.json`.

- **Method C (Quick Actions Keyboard Shortcut)**:
  1. Press `Ctrl + /` (Windows) or `Cmd + /` (macOS).
  2. Type: `Import plugin from manifest...` and press `Enter`.
  3. Select `manifest.json`.

The plugin **Airdata Design System — Foundations Import** will appear under **Development Plugins**.

---

## Plugin Workflow & Execution

### 1. Default Launch: Automatic Dry Run (Preflight)
- Upon launch, the plugin automatically inspects the active Figma document in **DRY RUN** mode.
- Preflight evaluates:
  - Document type (Must be Figma Design file).
  - Font resolution (Dynamic check of `Segoe UI` and `Consolas` styles).
  - Manifest schema and SHA-256 fingerprint (`864fc7e1...`).
  - Pre-existing collections, variables, and styles.
- **Zero changes are written during Preflight.**
- Review the planned actions in the **Preflight Plan** tab and font details in the **Font Diagnostics** tab.

### 2. Font Diagnostics (Tab 4)
- Shows all styles discovered in Figma for `Segoe UI` and `Consolas`.
- Shows how each typography role maps to an actual font face.
- Explains any semantic weight fallback (e.g., Segoe UI 500 Medium resolving to Semibold).

### 3. Execute Import
- When Preflight checks pass, the **Execute Import** button becomes enabled.
- Click **Execute Import**:
  1. Step 1: Collections setup (`DS / Primitives`, `DS / Theme`, `DS / Semantic`) and modes (`Value`, `Airdata`, `Light`, `Dark (Provisional)`).
  2. Step 2: Imports 165 primitive numerical scales, colors, and border widths into `DS / Primitives`.
  3. Step 3: Imports 12 theme variables into `DS / Theme` and binds aliases to `DS / Primitives`.
  4. Step 4: Imports 160 semantic variables across Light and Dark (Provisional) modes into `DS / Semantic`, establishing 294 variable aliases.
  5. Step 5: Imports 13 typography text styles using resolved Segoe UI / Consolas font faces.
  6. Step 6: Imports 4 elevation effect styles (Levels 0–3).
  7. Step 7: Tags all created objects with `airdata-ds:managed = "true"` ownership.
- The UI automatically advances to the **Execution & Log** tab and displays real-time step progress.

### 4. Read Post-Import Audit Results
- Upon completion, the plugin automatically runs a comprehensive read-only audit on the active Figma document and navigates to the **Document Audit** tab.
- Verifies:
  - Exactly 3 collections present.
  - Exactly 337 unique variables present.
  - Correct modes: `Value`, `Airdata`, `Light`, `Dark (Provisional)`.
  - Zero broken variable aliases.
  - Core numerical values (Space 16 = `16px`, Radius Full = `9999px`, Brand Primary = `#16610E`).
  - Exactly 13 text styles and 4 effect styles.
  - Ownership metadata verified on 100% of objects.
  - Zero duplicate variables.
- You can re-run this audit at any time by clicking **Audit Document**.

---

## Failure Handling & Font Diagnostics

| Error Type | Root Cause | Actionable Solution |
| :--- | :--- | :--- |
| `FAMILY_MISSING` | Required font family (`Segoe UI` or `Consolas`) is not present in Windows / Figma font cache. | Ensure font is installed in Windows Settings → Fonts, or restart Figma Desktop. The plugin will NEVER silently substitute another family. |
| `STYLE_MISSING` | Font family is present, but no compatible weight style could be resolved. | Inspect Tab 4 (Font Diagnostics) to view discovered style names. |
| `LOAD_FAILED` | Figma threw an error attempting to load the resolved font face. | Check Figma permissions or restart Figma Desktop. |
| `Unsupported editor environment` | Plugin run inside FigJam or Figma Slides. | Open a standard Figma Design file (`.fig`) and run the plugin there. |
| `Collection name collision` | Pre-existing unmanaged collection sharing name `DS / Primitives`. | Rename or move the user-owned collection. |
