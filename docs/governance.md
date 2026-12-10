# Airdata Design System — Governance & Operating Model

This document establishes the official governance process, change lifecycle, ownership boundaries, drift prevention mechanisms, and git branching policies for `@airdata/design-system`.

---

## 1. The 8-Stage Change Lifecycle

To maintain high architectural fidelity and prevent regression across aviation products, every modification is governed by eight structured lifecycle stages:

```mermaid
graph TD
    S1["1. Proposal (RFC / Issue)"] --> S2["2. Design Review"]
    S2 --> S3["3. Token & Code Implementation"]
    S3 --> S4["4. Automated Local QA & Verification"]
    S4 --> S5["5. Documentation & Review Specimen"]
    S5 --> S6["6. Dual-Lead Approval Gate"]
    S6 --> S7["7. Semantic Versioning Decision"]
    S7 --> S8["8. Deterministic Packaging & Release"]
```

### Stage 1: Proposal (RFC / Issue)
- Any engineer or designer can submit a design system proposal.
- Must articulate the problem statement, affected telemetry/product surfaces, and evidence that existing components cannot fulfill the requirement.

### Stage 2: Design Review
- Conducted jointly by Design Systems and Product Design teams.
- Validates semantic token reuse, WCAG 2.1 AA contrast requirements, variant explosion boundaries (<= 165 variants), and Airdata UI typographic hierarchy.

### Stage 3: Token & Code Implementation
- **Token-First Principle**: New styles or parameters must be introduced as JSON tokens under `src/tokens/` before any `.tsx` or `.css` implementation.
- TypeScript interfaces (`.types.ts`) must enforce exact enum values (e.g. `density: 'compact' | 'comfortable'`).

### Stage 4: Automated Local QA & Verification
- **Implemented & Enforced Locally**: The full verification suite (`npm test`) must execute cleanly across all 26 sequential commands on developer workstations.
- Zero type errors in `tsc`, zero lint warnings, and clean build of Next.js 14 App Router fixture (`qa/next14-fixture`).
- *Note*: Remote automated CI runners (e.g. GitHub Actions) are a **proposed governance capability** for future repository infrastructure and are not currently configured.

### Stage 5: Documentation & Review Specimen
- Update `docs/component-catalog.md` and the affected role documentation.
- Regenerate visual review preview specimens (`qa/*-preview.html` and headless browser screenshot artifacts).

### Stage 6: Dual-Lead Approval Gate
- Formal written sign-off is required from:
  1. **Frontend Architecture Lead** (validates code contracts, tree-shaking, SSR, and CommonJS integrity).
  2. **Design Systems Lead** (validates token bindings, Figma mappings, and brand alignment).

### Stage 7: Semantic Versioning Decision
- Determine whether the change represents a `patch`, `minor`, or `major` version increment per the versioning policy.

### Stage 8: Deterministic Packaging & Release
- Regenerate `release/release-manifest.json` and `release/compatibility.json`.
- Execute clean isolated tarball consumer audit.
- Git tagging is performed **strictly** after this stage upon formal publishing authorization.

---

## 2. Ownership & Domain Responsibilities

| System Domain | Primary Owner | Secondary Reviewer | Scope of Authority |
|---|---|---|---|
| **Design Tokens** (`src/tokens/`) | Design Systems Lead | Brand Architect | Color palettes, Airdata UI typography scales, spacing, radius, elevations. |
| **Component Implementations** (`src/components/`) | Frontend Architecture Lead | Senior UI Engineer | Component logic, TypeScript props, DOM structure, keyboard accessibility. |
| **Figma Synchronization** (`figma/`) | Design Technologist | Design Systems Lead | Variable collections, text styles, effect styles, component manifests, plugin code. |
| **Distribution & Tooling** (`scripts/`, `release/`) | Engineering Lead | Frontend Architecture Lead | Build scripts, verifiers, npm packaging, export map, tarball verification. |
| **Handoff Documentation** (`handoff/`, `qa/`) | Tech Lead / Developer Advocate | Frontend Architecture Lead | Onboarding manuals, API references, troubleshooting recipes, review specimens. |

---

## 3. Drift Prevention & Source Integrity

The design system employs automated cryptographic fingerprinting to prevent code-Figma divergence:

1. **Deterministic Fingerprints**:
   - `figma/foundations/metadata.json` records SHA-256 hash of all 687 tokens.
   - `figma/components/metadata.json` records SHA-256 hash of all 23 component contracts.
2. **Local Automated Verifier Assertions**:
   - `scripts/verify-figma-foundations.js` ensures token values match code exactly.
   - `scripts/verify-figma-components.js` ensures properties, variants, and icons match code exports.
   - Any manual edit made in Figma without corresponding code tokens fails local audit verification.
3. **Release Verifier Gating**:
   - `scripts/verify-release-readiness.js` ensures manifest exports match `package.json`, checks tarball hash consistency, and audits license and publishing status.

---

## 4. Git Branching & Tagging Policy

```text
main (Accepted baseline commit: a48fde10a256...)
 │
 ├── phase/05a-release-readiness (Phase 05A work)
 └── phase/05b-final-handoff     (Current Phase 05B work)
```

1. **Branch Isolation**:
   - All phase and feature development occurs on designated `phase/*` branches.
   - Developers must **never** commit directly to `main`.
2. **Main Branch Stability**:
   - `main` represents the locked, accepted baseline.
   - Integration into `main` requires passing all 26 local verification scripts, Next.js 14 fixture build, visual review, and explicit user lock authorization.
   - Merges to `main` must use `--no-ff` (no fast-forward) to preserve phase provenance.
   - *Status of Remote Branch Protection*: Remote GitHub branch protection rules (e.g. branch locks, required PR reviews) represent **proposed repository policies** subject to organization administrator configuration, not automated remote checks.
3. **Git Tagging Restrictions**:
   - Creating or pushing git tags (`v0.1.0`, `v0.1.0-rc.1`) is **strictly prohibited** during candidate preparation.
   - Tags are created only during the final release execution phase following formal human sign-off.
4. **Publishing Safeguards**:
   - The package declares `"license": "UNLICENSED"`.
   - Automated local audit scripts fail if any `.npmrc` file or `NPM_TOKEN` environment variable is detected.
   - `npm publish` is never executed autonomously.

---

## 5. Semantic Versioning Policy (Pre-1.0 Rules)

For pre-release (`0.x.x`) evolution:
- **`0.1.0` (Current Baseline)**: Internal release candidate with Airdata UI, 42 functional React families, 27 named icons, and local Figma sync for the original 23-module baseline.
- **Minor Bumps (`0.2.0`, `0.3.0`)**: Introduced when adding new component families, major features, or non-breaking API extensions.
- **Patch Bumps (`0.1.1`, `0.1.2`)**: Bug fixes, documentation updates, accessibility fixes, and performance enhancements.
- **Breaking Changes in 0.x**: Documented with clear deprecation notices and migration guides in `CHANGELOG.md`.

For system terminology and definitions, refer to the [Glossary](glossary.md).
