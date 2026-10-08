# Airdata Figma Sync — Local Plugin Scaffold

This directory contains the minimal Figma Plugin scaffold for importing the generated Foundations (04A) and Component Mappings (04B) into a Figma design library.

## Usage in Figma Desktop

1. Open **Figma Desktop**.
2. Navigate to **Plugins** → **Development** → **Import plugin from manifest...**.
3. Select `packages/design-system/figma/plugin/manifest.json`.
4. Run the plugin **Airdata Figma Sync (Foundations & Components)**.

## Architectural Guarantees

- **Zero Credentials:** Does not require Figma Personal Access Tokens (PAT) or external API keys.
- **Zero External Network Calls:** Operates entirely locally.
- **Font Integrity:** Validates that `Segoe UI` (and `Consolas` for code) is locally available. If unavailable, halts execution immediately to prevent silent font substitution.
- **Foundations Scope (04A):** Syncs Variables (337 total), Text Styles (13 roles), Effect Styles (4 elevations).
- **Components Scope (04B):** Syncs Component Sets (23 scoped components), Variant & Boolean properties, 687 component-token bindings, and 27 seed icons with signature-only accent enforcement.
- **Scaffold & Contract Notice:** Labeled as local execution contract. Does not publish or claim cloud synchronization without a real Figma session.
