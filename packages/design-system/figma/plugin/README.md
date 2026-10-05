# Airdata Figma Sync — Local Plugin Scaffold

This directory contains the minimal Figma Plugin scaffold for importing the generated Foundations Sync Kit into a Figma design library.

## Usage in Figma Desktop

1. Open **Figma Desktop**.
2. Navigate to **Plugins** → **Development** → **Import plugin from manifest...**.
3. Select `packages/design-system/figma/plugin/manifest.json`.
4. Run the plugin **Airdata Figma Sync (Foundations)**.

## Architectural Guarantees

- **Zero Credentials:** Does not require Figma Personal Access Tokens (PAT) or external API keys.
- **Zero External Network Calls:** Operates entirely locally.
- **Font Integrity:** Validates that `Segoe UI` (and `Consolas` for code) is locally available. If unavailable, halts execution immediately to prevent silent font substitution.
- **Scope Discipline:** Syncs Foundations only (Variables, Text Styles, Effect Styles). Component variants are deferred to Phase 04B.
