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
# Run from the repository root with the Node.js version in compatibility.json.
npm ci
npm run build --workspace @airdata/design-system
(cd packages/design-system/qa/next14-fixture && npm ci && npm run build)

# Rebuild the release manifest for the verified package. This also tests a clean tarball install.
npm run build:release --workspace @airdata/design-system

# Run the full 26-command test pipeline.
npm run test:tokens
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
