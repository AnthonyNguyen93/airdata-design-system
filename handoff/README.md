# Airdata Design System — Final Handoff & Governance

| Vai trò | Bắt đầu từ đây |
| --- | --- |
| Thiết kế | [Tra cứu file Figma bằng tiếng Việt](../packages/design-system/docs/airdata-v1-guide.md). Chọn instance, ghi tên và trạng thái vào đặc tả màn hình. |
| Phát triển | [Cài gói React, dùng CSS và tra các export](developer-onboarding.md). |
| Sản phẩm, vận hành, QA | [Xem mẫu theo nghiệp vụ](../packages/design-system/docs/airdata-v1-guide.md). Đối chiếu thao tác với màn hình thực tế của dự án. |

Figma có 200 biểu tượng, mỗi biểu tượng có 3 kiểu. Gói React 0.1.0 có 27 icon đặt tên. Airdata UI đã được chọn cho toàn hệ thống. Tiến độ áp dụng trên Figma được theo dõi trong [checklist bàn giao](handoff-checklist.md).

---

## 1. Executive Summary & Mission

The Airdata Design System is a production-grade, multi-product design system engineered specifically for high-consequence aviation telemetry, operations, and flight analytics platforms. Built token-first from day one, it establishes strict visual consistency, predictable density contracts, deterministic Figma synchronization, and enterprise accessibility standards across all Airdata web applications.

- **Package Name:** `@airdata/design-system`
- **Current Version:** `0.1.0`
- **Release Status:** `Candidate` (`v0.1.0-rc.1` — pre-release packaging complete; publishing pending formal authorization)
- **Authoritative Source of Truth:** **Code + Tokens** (`src/tokens/`). The live Figma catalog also contains design assets awaiting implementation.
- **Theme Baseline:** **Light mode is the current approved production baseline.** Dark mode remains provisional.
- **Figma Status:** Foundation and component synchronization layers are locked in local JSON manifests; live corporate Team Library publication is **NOT PERFORMED**.
- **Package Distribution:** Private CommonJS package distributed via local audited tarball.

---

## 2. Documentation Sitemap

Every document in this suite is strictly derived from the locked codebase, production token schemas, and verified Figma mapping metadata:

| Document | Target Audience | Primary Focus |
|---|---|---|
| **[Airdata v1 Delivery & Handoff](../HANDOFF_V1.md)** | All Teams | Authoritative v1 delivery document with live Figma bridge reconciliation (63 physical sets, 545 variants, 42 functional families), native verified scope, and workflow starter guide. |
| **[Architecture Blueprint](architecture.md)** | Architects & Leads | 5-tier token hierarchy, component architecture, CommonJS distribution, and core technical decisions. |
| **[Developer Onboarding](developer-onboarding.md)** | Software Engineers | Local tarball install workflow, canonical CSS import, Next.js 14 App Router integration, real compiled API code samples, and SSR rules. |
| **[Designer Onboarding](designer-onboarding.md)** | Product Designers | 3 locked Figma variable collections (Primitives: 165, Theme: 12, Semantic: 160 across 2 modes), 13 text styles (Airdata UI), 4 effect styles, brand color `#16610E`, variant safety limits, and unverified library publishing checklist. |
| **[Component Catalog](component-catalog.md)** | All Teams | Complete API reference for all 23 component families and 27 source-derived icons, plus Figma Component Catalog (42 functional families, 63 physical sets, 545 variants) and usage guidelines. |
| **[Governance & Versioning](governance.md)** | Engineering & Design Leads | 8-stage change lifecycle, ownership matrix, semantic versioning policy, drift prevention, and branch strategy. |
| **[Troubleshooting Guide](troubleshooting.md)** | Developers & Integrators | Diagnostic recipes for missing styles, Next.js client boundaries, TypeScript module resolution, density errors, and theme switching. |
| **[Handoff Checklist](handoff-checklist.md)** | QA & Product Owners | Cross-functional verification matrix for engineering, design, accessibility, and release execution. |
| **[Glossary](glossary.md)** | All Teams | Canonical definitions of design system terms, token tiers, density contracts, and aviation iconography concepts. |

---

## 3. Core Guardrails & Inviolable Principles

1. **Source of Truth Priority**: Code and tokens are primary. Figma variables and component sets are generated from code contracts, never vice versa.
2. **Single Stylesheet Entrypoint**: The entire design system stylesheet is emitted at package-root `styles.css` and imported canonically as `@airdata/design-system/styles.css`.
3. **Table & DataTable Density**: Only `compact` and `comfortable` density options are permitted. Convenient terms such as `normal` or `relaxed` are strictly rejected by TypeScript and the runtime verifier.
4. **Controlled Variant Explosion**: Figma component sets enforce a hard ceiling of <= 165 variants. Complex components (`DataTable`, `Dialog`) utilize structural composition rather than exponential Cartesian variant matrices.
5. **Icon Integrity**: 27 icons authored on a 24×24 grid with 2px stroke. Accent layering (`accent={true}`) is strictly restricted to the 6 Signature Aviation icons. The 3 DataTable sort target icons are `SortNeutralIcon`, `SortAscendingIcon`, and `SortDescendingIcon`.
6. **No Unsubstantiated Certification**: The system is designed for modern evergreen browsers and targeted for WCAG 2.1 AA accessibility; broad global browser or WCAG certifications are explicitly disclaimed unless verified by dedicated test suites.
7. **Release Manifest Linkage**: For immutable build hashes, file counts, and consumer audit signatures, refer directly to `packages/design-system/release/release-manifest.json` and `packages/design-system/release/compatibility.json`.

---

## 4. Verification & QA Automation

The integrity of this handoff suite is continuously enforced by automated local audit scripts:

```bash
# Verify handoff documentation existence, links, and API accuracy
node packages/design-system/scripts/verify-handoff.js

# Verify release readiness, manifest synchronization, and tarball hygiene
node packages/design-system/scripts/verify-release-readiness.js

# Run full 26-command sequential test and audit pipeline
npm test --prefix packages/design-system
```
