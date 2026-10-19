# Airdata Design System — Release Readiness Checklist (v0.1.0-rc.1)

This checklist tracks the release readiness gates for `@airdata/design-system` version `0.1.0` (Release Candidate `v0.1.0-rc.1`).

---

## 1. Source & Git Baseline
- [x] **Main Baseline Known**: Authoritative baseline commit `43958450dc955f0c5c8eb0751bda8a07bec89e87` verified.
- [x] **Branch Isolation**: Work performed on dedicated release branch `phase/05a-release-readiness`.
- [x] **Clean Working Tree**: `git status` verifies no untracked artifacts, temporary files, or uncommitted edits.
- [x] **Zero Production Source Code Modifications**: Component implementations, APIs, and token values remain untouched.

---

## 2. Testing & Quality Assurance
- [x] **Full Test Pipeline Pass**: `npm test` executes all 25 sequential commands with 0 failures.
- [x] **Next.js 14 Production Build**: `npm run build` in `qa/next14-fixture` compiles cleanly (5/5 static pages).
- [x] **Clean Tarball Consumer Verification**: Local tarball installs into an isolated temporary consumer; SSR, root imports, and TypeScript compilation pass with zero errors.
- [x] **Accessibility Audits**: Focus trapping, W3C ARIA combobox pattern, live-region alerts, and high-contrast dual focus rings pass automated checks.

---

## 3. Package & Distribution Integrity
- [x] **npm pack Hygiene**: Package bundle contains exactly 611 files (dist/, styles.css, package.json, README.md, CHANGELOG.md).
- [x] **Zero Private Leaks**: Internal development folders (`src/`, `qa/`, `scripts/`, `.temp*`, `.env`) are excluded from tarball.
- [x] **Cryptographic Hashes Recorded**: SHA-256 (`b913b8ce0d8d4a5c432bda2775123d794705ac6e88c5b1d568589fca7cf017f1`) and SHA-512 recorded in manifest.
- [x] **Single Stylesheet Entrypoint**: `@airdata/design-system/styles.css` verified as self-contained with zero unresolved `@import` statements.
- [x] **TypeScript Declarations Complete**: Emits `.d.ts` declaration maps with strong typing for all 23 components and 27 icons.
- [x] **Peer Dependencies Contract**: Strictly requires `react: ^18.3.0` and `react-dom: ^18.3.0`.

---

## 4. Figma Synchronization Architecture
- [x] **Foundations Sync Verified**: 687 tokens mapped into 4 locked Figma collections (`DS / Primitives`, `DS / Theme`, `DS / Semantic`, `DS / Component Tokens`).
- [x] **Components Sync Verified**: 23 component manifests, variant explosion limits (<= 165 combinations), and 27 seed icon mappings audited.
- [x] **Table / DataTable Density Contract**: Strictly locked to `compact` and `comfortable`.
- [x] **Zero Invented / Synthetic Aliases**: All typography and iconography bindings resolve strictly to locked source contracts.
- [x] **Deterministic Manifest Generation**: Double generation run produces zero diff.
- [x] **Real Publishing Pending**: Live Figma Library publishing intentionally not performed; local contracts and plugin scaffold verified.

---

## 5. Documentation & Transparency
- [x] **Root & Package READMEs**: Synchronized without contradictory claims regarding React 19, ESM, or Figma publishing.
- [x] **CHANGELOG.md Updated**: Accurately summarizes Foundations, Components, Iconography, DX/Distribution, Figma Sync, and Release Readiness for 0.1.0.
- [x] **Release Notes Authored**: `release/release-notes.md` provides clear summaries for engineering, design, and product leads.
- [x] **Compatibility Matrix Documented**: `release/compatibility.json` records tested framework and runtime versions.
- [x] **Known Limitations Stated**: CommonJS distribution, provisional dark mode, non-virtualized DataTable, and lack of external publishing explicitly documented.

---

## 6. Security & Credentials
- [x] **Zero Registry Credentials**: No `.npmrc` files containing auth tokens.
- [x] **Zero CI/CD Publishing Secrets**: No GitHub tokens, NPM tokens, or publishing automation scripts present.
- [x] **Private Distribution Policy**: `package.json` specifies `"license": "UNLICENSED"` for proprietary internal distribution.

---

## 7. Release Execution State
- [x] **Candidate Status**: Release status is strictly `candidate` (`v0.1.0-rc.1`).
- [x] **Tags NOT Created**: Git tags (`v0.1.0` or `v0.1.0-rc.1`) have NOT been created or pushed.
- [x] **Registry NOT Published**: `npm publish` has NOT been executed.
- [x] **Readiness Verdict**: **READY TO RELEASE** (Pending formal human publishing authorization).
