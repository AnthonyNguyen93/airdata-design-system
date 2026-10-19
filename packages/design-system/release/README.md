# Airdata Design System — Release Candidate Directory

This directory contains release manifests, compatibility matrices, and audit records for `@airdata/design-system`.

---

## Directory Contents

- `release-manifest.json`: Machine-readable release candidate metadata, cryptographic tarball hashes, package contracts, component inventory, and approval gates.
- `compatibility.json`: Tested framework matrix (React 18.3.x, Next.js 14.2.x, TypeScript 5.6.x) and browser support statements.
- `release-notes.md`: High-level release summary for designers, developers, and engineering leads.
- `release-checklist.md`: Comprehensive audit checklist verifying source, testing, package, Figma, documentation, and security gates.

---

## Release Status Lifecycle

Every release moves through four formal states:

1. `draft`: Initial release preparation and manifest generation.
2. `candidate`: All verification suites passed; package artifact hashed; ready for review (**Current State: v0.1.0-rc.1**).
3. `approved`: Stakeholders have signed off on candidate packaging and release notes.
4. `released`: Immutable tag pushed to git and package published to the private registry.

> [!IMPORTANT]
> The current status of this release is **`candidate`**. No publishing to registries or Git tag creation has occurred.

---

## Candidate Verification

To deterministically re-verify this release candidate from repository source:

```bash
# 1. Regenerate release manifest & compatibility metadata
node scripts/build-release-manifest.js

# 2. Run full 25-step test pipeline including release readiness verifier
npm test

# 3. Test clean npm install in an isolated consumer
node scripts/verify-package-consumer.js

# 4. Verify Next.js 14 production build
cd qa/next14-fixture && npm run build
```

---

## Future Release & Tagging Conventions

When formal stakeholder sign-off is granted to publish this candidate:

### 1. Release Branch Strategy
- `main`: Canonical, accepted locked baseline.
- `phase/*`: Feature and phase implementation history.
- Git Tags: Immutable release milestones.

### 2. Tag Naming Format
- Stable releases: `v0.1.0`
- Release candidates (optional): `v0.1.0-rc.1`

### 3. Example Future Release Commands (Documentation Only)
```bash
# Tag the accepted commit on main (DO NOT EXECUTE IN PHASE 05A)
git tag -a v0.1.0 -m "Airdata Design System v0.1.0"
git push origin v0.1.0
```

> [!WARNING]
> Absolutely **DO NOT** execute `npm publish`, `git tag`, or `git push --tags` without explicit human authorization.
