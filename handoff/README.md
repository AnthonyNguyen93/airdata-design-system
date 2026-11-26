# Airdata Design System — Final Handoff & Governance

| Vai trò | Bắt đầu từ đây |
| --- | --- |
| Thiết kế | [Tra cứu file Figma bằng tiếng Việt](../packages/design-system/docs/airdata-v1-guide.md). Chọn instance, ghi tên và trạng thái vào đặc tả màn hình. |
| Phát triển | [Cài gói React, dùng CSS và tra các export](developer-onboarding.md). |
| Sản phẩm, vận hành, QA | [Xem mẫu theo nghiệp vụ](../packages/design-system/docs/airdata-v1-guide.md). Đối chiếu thao tác với màn hình thực tế của dự án. |

## Bàn giao trong buổi họp

Bản `@airdata/design-system@0.1.0` sẵn sàng để cài thử nội bộ trên React 18. PR #2 đang ở trạng thái draft với nhánh đích `anti/v1-states-variants-docs`. Engineering cần chốt nhánh đích và cách phân phối gói trước khi triển khai rộng. [PR #2](https://github.com/AnthonyNguyen93/airdata-design-system/pull/2) · [Checksum và kết quả kiểm tra gói](../packages/design-system/release/release-manifest.json)

File Figma hiện có 17 text style Airdata UI, danh mục 200 biểu tượng nghiệp vụ và trang logo 10 nền tảng xã hội. Gói React có 27 icon đặt tên. Các logo mạng xã hội nằm ở Figma, có thể xuất SVG theo biến thể đã chốt. Chủ thư viện kiểm tra quyền và publish trước khi team dùng Assets từ file khác. [Airdata UI](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4321-695) · [Logo mạng xã hội](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4313-776)

1. **Trước buổi họp.** Gửi tài liệu này, file Figma và đúng gói `.tgz` nội bộ. Nhờ một Designer và một Dev mở link, kiểm tra họ có quyền truy cập và tải được gói. Chọn một luồng thử, ví dụ **Đặt chỗ → lọc ngày → xem trạng thái vé**. Bước này giúp cả nhóm dùng cùng phiên bản và cùng tiêu chí.
2. **Mở bằng nghiệp vụ.** Dùng màn Đặt chỗ để chỉ một tiêu đề Airdata UI, bộ chọn ngày và bảng trạng thái. Nêu lợi ích cụ thể là dùng lại component đã có, đồng nhất nhãn thao tác và giảm việc đối chiếu thiết kế với code. Dữ liệu trên màn minh họa là dữ liệu mẫu. [Màn Đặt chỗ 1024 px](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4131-7021)
3. **Bàn giao Dev trước.** Trên nhánh thử của ứng dụng React 18, cài `.tgz`, import stylesheet một lần, áp dụng theme Airdata chế độ sáng và render một `Button` cùng `CalendarIcon`. Sau đó ghép đúng luồng thử. Dev xác nhận build qua, tải được WOFF2 và lưu link PR ứng dụng, commit nguồn cùng SHA-256 của gói. [Cài và dùng React](developer-onboarding.md)
4. **Bàn giao Designer.** Mở Catalog, chọn instance đã duyệt và dùng text style theo vai trò. Gửi đúng link frame dự án, tên component, variant, nhãn và trạng thái cần triển khai. Thử bằng tài khoản người nhận. Nếu thư viện chưa publish, thao tác trong file chung hoặc bản thử do team sở hữu. [Hướng dẫn Figma](../packages/design-system/docs/airdata-v1-guide.md)
5. **Bàn giao Product, vận hành và QA.** Product và vận hành chốt tên thao tác, dữ liệu mẫu và hành vi mong đợi, ví dụ phân biệt Đổi vé với Hoàn vé. QA đối chiếu bản chạy với frame và thử bàn phím, trạng thái tải/rỗng/lỗi liên quan, nhãn dài, dấu tiếng Việt và cột tiền. Ghi lỗi theo màn, bước tái hiện và ảnh. [Checklist nghiệm thu](handoff-checklist.md)
6. **Chốt trong biên bản.** Ghi tên Dev, Designer và QA chịu trách nhiệm, luồng thử, ngày phản hồi và nơi ghi lỗi. Engineering chốt nhánh đích cùng nơi lưu phiên bản gói nội bộ. Chủ thư viện Figma ghi phiên bản publish và kết quả thử Assets từ tài khoản nhận bàn giao. Mở rộng sang màn khác sau khi luồng thử đạt tiêu chí đã thống nhất.

Để chạy demo từ repo, dùng `npm ci` và `npm run demo`, rồi mở `http://127.0.0.1:3847/demo/`. Với team chỉ cần xem thiết kế, mở [Màn hình minh họa trên Figma](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4131-6706).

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
| **[Airdata v1 Delivery & Handoff](../HANDOFF_V1.md)** | All Teams | Historical v1 inventory, component mappings, and bridge verification evidence. |
| **[Architecture Blueprint](architecture.md)** | Architects & Leads | 5-tier token hierarchy, component architecture, CommonJS distribution, and core technical decisions. |
| **[Developer Onboarding](developer-onboarding.md)** | Software Engineers | Local tarball install workflow, canonical CSS import, Next.js 14 App Router integration, real compiled API code samples, and SSR rules. |
| **[Designer Onboarding](designer-onboarding.md)** | Product Designers | Figma foundations, 17 Airdata UI text styles, usage guidance and library rollout checklist. |
| **[Component Catalog](component-catalog.md)** | All Teams | Baseline API reference and 27 icons. Use the [code parity matrix](../CODE_PARITY_V1.md) and [current exports](../packages/design-system/src/components/index.ts) to look up the 42 functional families. |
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

# Prepare the Next.js fixture before running the complete test pipeline
npm ci
npm run build --workspace @airdata/design-system
npm ci --prefix packages/design-system/qa/next14-fixture
npm run build --prefix packages/design-system/qa/next14-fixture
npm test --workspace @airdata/design-system
```
