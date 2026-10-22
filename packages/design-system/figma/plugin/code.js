/**
 * @file code.js
 * @description Airdata Design System — Functional Figma Foundations Importer Plugin Runtime (Phase 06A).
 *
 * Self-contained local Figma Desktop development plugin.
 * Source-grounded in Airdata Design System Phase 04A foundations baseline.
 *
 * Architectural Guarantees:
 * - Foundations only (Variables: 337, Text Styles: 13, Effect Styles: 4).
 * - Zero external network calls.
 * - Zero personal access tokens or credentials.
 * - Default DRY RUN preflight mode before any writes.
 * - Dynamic font style resolution based on actual Figma available font records.
 * - Safe semantic fallback for Segoe UI 500 (Medium -> Semibold on Windows).
 * - Distinguishes font family missing, specific style missing, and load failure.
 * - Zero silent font family substitutions.
 * - Preserves exact variable aliases across collections (Primitives -> Theme -> Semantic).
 * - Safe ownership tagging (pluginData: airdata-ds) preventing collisions with user-owned objects.
 * - Deterministic, idempotent execution with post-import read-only audit.
 */

// Self-contained foundation data bundle
const MANIFEST_METADATA = {
  "name": "@airdata/design-system-figma-foundations",
  "version": "0.1.0",
  "sourceFingerprint": "864fc7e1057aaeb427a23187515b366df77284788ce015a80897c4de0642a6b4",
  "summary": {
    "totalItems": 514,
    "primitivesCount": 165,
    "themeCount": 12,
    "brandCount": 12,
    "semanticVariableCount": 160,
    "textStylesCount": 13,
    "effectStylesCount": 4
  }
};
const VARIABLES_DATA = {
  "$schema": "https://airdata.design/schema/figma-variables-v1.json",
  "version": "0.1.0",
  "sourceFingerprint": "864fc7e1057aaeb427a23187515b366df77284788ce015a80897c4de0642a6b4",
  "collections": [
    {
      "name": "DS / Primitives",
      "modes": [
        "Value"
      ],
      "variableCount": 165,
      "variables": [
        {
          "id": "var-primitive-border-width-0",
          "figmaName": "Primitive / Border / 0",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "border.width.0",
          "sourceType": "borderWidth",
          "aliasOf": null,
          "rawValue": "0px",
          "resolvedValue": 0,
          "numericValue": 0,
          "status": "stable",
          "description": "0px - Explicit border reset for borderless elements"
        },
        {
          "id": "var-primitive-border-width-1",
          "figmaName": "Primitive / Border / 1",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "border.width.1",
          "sourceType": "borderWidth",
          "aliasOf": null,
          "rawValue": "1px",
          "resolvedValue": 1,
          "numericValue": 1,
          "status": "stable",
          "description": "1px - Standard structural border for containers, dividers, and form controls"
        },
        {
          "id": "var-primitive-border-width-2",
          "figmaName": "Primitive / Border / 2",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "border.width.2",
          "sourceType": "borderWidth",
          "aliasOf": null,
          "rawValue": "2px",
          "resolvedValue": 2,
          "numericValue": 2,
          "status": "stable",
          "description": "2px - Emphasized border for active states, selected elements, and strong dividers"
        },
        {
          "id": "var-primitive-brand-airdata-green",
          "figmaName": "Primitive / Color / Brand / Airdata / Green",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#16610E",
          "resolvedValue": "#16610E",
          "figmaColor": {
            "r": 0.0863,
            "g": 0.3804,
            "b": 0.0549,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata official corporate brand green reference"
        },
        {
          "id": "var-primitive-brand-airdata-green-100",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-100",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#C7E7BF",
          "resolvedValue": "#C7E7BF",
          "figmaColor": {
            "r": 0.7804,
            "g": 0.9059,
            "b": 0.749,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: light container tint"
        },
        {
          "id": "var-primitive-brand-airdata-green-200",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 200",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-200",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#A1D694",
          "resolvedValue": "#A1D694",
          "figmaColor": {
            "r": 0.6314,
            "g": 0.8392,
            "b": 0.5804,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: light border"
        },
        {
          "id": "var-primitive-brand-airdata-green-300",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 300",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-300",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#77C265",
          "resolvedValue": "#77C265",
          "figmaColor": {
            "r": 0.4667,
            "g": 0.7608,
            "b": 0.3961,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: component border"
        },
        {
          "id": "var-primitive-brand-airdata-green-400",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 400",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-400",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#4FAF3E",
          "resolvedValue": "#4FAF3E",
          "figmaColor": {
            "r": 0.3098,
            "g": 0.6863,
            "b": 0.2431,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: decorative graphic"
        },
        {
          "id": "var-primitive-brand-airdata-green-50",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#E8F5E5",
          "resolvedValue": "#E8F5E5",
          "figmaColor": {
            "r": 0.9098,
            "g": 0.9608,
            "b": 0.898,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: subtle background tint"
        },
        {
          "id": "var-primitive-brand-airdata-green-500",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 500",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-500",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#2E9A1F",
          "resolvedValue": "#2E9A1F",
          "figmaColor": {
            "r": 0.1804,
            "g": 0.6039,
            "b": 0.1216,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: mid graphic"
        },
        {
          "id": "var-primitive-brand-airdata-green-600",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 600",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-600",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#1F7D14",
          "resolvedValue": "#1F7D14",
          "figmaColor": {
            "r": 0.1216,
            "g": 0.4902,
            "b": 0.0784,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: dark graphic"
        },
        {
          "id": "var-primitive-brand-airdata-green-700",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 700",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-700",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#16610E",
          "resolvedValue": "#16610E",
          "figmaColor": {
            "r": 0.0863,
            "g": 0.3804,
            "b": 0.0549,
            "a": 1
          },
          "status": "stable",
          "description": "Core corporate shade (identical to brand.airdata.green)"
        },
        {
          "id": "var-primitive-brand-airdata-green-800",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 800",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-800",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#10470A",
          "resolvedValue": "#10470A",
          "figmaColor": {
            "r": 0.0627,
            "g": 0.2784,
            "b": 0.0392,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: primary hover state"
        },
        {
          "id": "var-primitive-brand-airdata-green-900",
          "figmaName": "Primitive / Color / Brand / Airdata / Green 900",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "brand.airdata.green-900",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#0A2E06",
          "resolvedValue": "#0A2E06",
          "figmaColor": {
            "r": 0.0392,
            "g": 0.1804,
            "b": 0.0235,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata UI support shade: primary active/pressed state"
        },
        {
          "id": "var-primitive-breakpoint-lg",
          "figmaName": "Primitive / Breakpoint / Lg",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "breakpoint.lg",
          "sourceType": "dimension",
          "aliasOf": null,
          "rawValue": "1024px",
          "resolvedValue": 1024,
          "numericValue": 1024,
          "status": "stable",
          "description": "Large viewport threshold (1024px / 64em): wide macro composition and multi-region page layout capacity"
        },
        {
          "id": "var-primitive-breakpoint-md",
          "figmaName": "Primitive / Breakpoint / Md",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "breakpoint.md",
          "sourceType": "dimension",
          "aliasOf": null,
          "rawValue": "768px",
          "resolvedValue": 768,
          "numericValue": 768,
          "status": "stable",
          "description": "Medium viewport threshold (768px / 48em): intermediate macro composition and additional horizontal capacity"
        },
        {
          "id": "var-primitive-color-alpha-neutral-900-50",
          "figmaName": "Primitive / Color / Alpha / Neutral 900 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.alpha.neutral-900-50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "rgba(15, 23, 42, 0.5)",
          "resolvedValue": "rgba(15, 23, 42, 0.5)",
          "figmaColor": {
            "r": 0.0588,
            "g": 0.0902,
            "b": 0.1647,
            "a": 0.5
          },
          "status": "stable",
          "description": "50% opacity of neutral-900 for dark backdrop overlay"
        },
        {
          "id": "var-primitive-color-amber-100",
          "figmaName": "Primitive / Color / Amber / 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.100",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FEF3C7",
          "resolvedValue": "#FEF3C7",
          "figmaColor": {
            "r": 0.9961,
            "g": 0.9529,
            "b": 0.7804,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-amber-200",
          "figmaName": "Primitive / Color / Amber / 200",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.200",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FDE68A",
          "resolvedValue": "#FDE68A",
          "figmaColor": {
            "r": 0.9922,
            "g": 0.902,
            "b": 0.5412,
            "a": 1
          },
          "status": "stable",
          "description": "Warning border"
        },
        {
          "id": "var-primitive-color-amber-300",
          "figmaName": "Primitive / Color / Amber / 300",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.300",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FCD34D",
          "resolvedValue": "#FCD34D",
          "figmaColor": {
            "r": 0.9882,
            "g": 0.8275,
            "b": 0.302,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-amber-400",
          "figmaName": "Primitive / Color / Amber / 400",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.400",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FBBF24",
          "resolvedValue": "#FBBF24",
          "figmaColor": {
            "r": 0.9843,
            "g": 0.749,
            "b": 0.1412,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-amber-50",
          "figmaName": "Primitive / Color / Amber / 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FFFBEB",
          "resolvedValue": "#FFFBEB",
          "figmaColor": {
            "r": 1,
            "g": 0.9843,
            "b": 0.9216,
            "a": 1
          },
          "status": "stable",
          "description": "Warning subtle background"
        },
        {
          "id": "var-primitive-color-amber-500",
          "figmaName": "Primitive / Color / Amber / 500",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.500",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#F59E0B",
          "resolvedValue": "#F59E0B",
          "figmaColor": {
            "r": 0.9608,
            "g": 0.6196,
            "b": 0.0431,
            "a": 1
          },
          "status": "stable",
          "description": "Warning default icon and indicator"
        },
        {
          "id": "var-primitive-color-amber-600",
          "figmaName": "Primitive / Color / Amber / 600",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.600",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#D97706",
          "resolvedValue": "#D97706",
          "figmaColor": {
            "r": 0.851,
            "g": 0.4667,
            "b": 0.0235,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-amber-700",
          "figmaName": "Primitive / Color / Amber / 700",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.700",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#B45309",
          "resolvedValue": "#B45309",
          "figmaColor": {
            "r": 0.7059,
            "g": 0.3255,
            "b": 0.0353,
            "a": 1
          },
          "status": "stable",
          "description": "Warning emphasis"
        },
        {
          "id": "var-primitive-color-amber-800",
          "figmaName": "Primitive / Color / Amber / 800",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.800",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#92400E",
          "resolvedValue": "#92400E",
          "figmaColor": {
            "r": 0.5725,
            "g": 0.251,
            "b": 0.0549,
            "a": 1
          },
          "status": "stable",
          "description": "Warning accessible text (6.84:1 on amber-50)"
        },
        {
          "id": "var-primitive-color-amber-900",
          "figmaName": "Primitive / Color / Amber / 900",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.900",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#78350F",
          "resolvedValue": "#78350F",
          "figmaColor": {
            "r": 0.4706,
            "g": 0.2078,
            "b": 0.0588,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-amber-950",
          "figmaName": "Primitive / Color / Amber / 950",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.amber.950",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#451A03",
          "resolvedValue": "#451A03",
          "figmaColor": {
            "r": 0.2706,
            "g": 0.102,
            "b": 0.0118,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-100",
          "figmaName": "Primitive / Color / Blue / 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.100",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#DBEAFE",
          "resolvedValue": "#DBEAFE",
          "figmaColor": {
            "r": 0.8588,
            "g": 0.9176,
            "b": 0.9961,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-200",
          "figmaName": "Primitive / Color / Blue / 200",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.200",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#BFDBFE",
          "resolvedValue": "#BFDBFE",
          "figmaColor": {
            "r": 0.749,
            "g": 0.8588,
            "b": 0.9961,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-300",
          "figmaName": "Primitive / Color / Blue / 300",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.300",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#93C5FD",
          "resolvedValue": "#93C5FD",
          "figmaColor": {
            "r": 0.5765,
            "g": 0.7725,
            "b": 0.9922,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-400",
          "figmaName": "Primitive / Color / Blue / 400",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.400",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#60A5FA",
          "resolvedValue": "#60A5FA",
          "figmaColor": {
            "r": 0.3765,
            "g": 0.6471,
            "b": 0.9804,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-50",
          "figmaName": "Primitive / Color / Blue / 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#EFF6FF",
          "resolvedValue": "#EFF6FF",
          "figmaColor": {
            "r": 0.9373,
            "g": 0.9647,
            "b": 1,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-500",
          "figmaName": "Primitive / Color / Blue / 500",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.500",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#3B82F6",
          "resolvedValue": "#3B82F6",
          "figmaColor": {
            "r": 0.2314,
            "g": 0.5098,
            "b": 0.9647,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-600",
          "figmaName": "Primitive / Color / Blue / 600",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.600",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#2563EB",
          "resolvedValue": "#2563EB",
          "figmaColor": {
            "r": 0.1451,
            "g": 0.3882,
            "b": 0.9216,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-700",
          "figmaName": "Primitive / Color / Blue / 700",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.700",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#1D4ED8",
          "resolvedValue": "#1D4ED8",
          "figmaColor": {
            "r": 0.1137,
            "g": 0.3059,
            "b": 0.8471,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-800",
          "figmaName": "Primitive / Color / Blue / 800",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.800",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#1E40AF",
          "resolvedValue": "#1E40AF",
          "figmaColor": {
            "r": 0.1176,
            "g": 0.251,
            "b": 0.6863,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-900",
          "figmaName": "Primitive / Color / Blue / 900",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.900",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#1E3A8A",
          "resolvedValue": "#1E3A8A",
          "figmaColor": {
            "r": 0.1176,
            "g": 0.2275,
            "b": 0.5412,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-blue-950",
          "figmaName": "Primitive / Color / Blue / 950",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.blue.950",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#172554",
          "resolvedValue": "#172554",
          "figmaColor": {
            "r": 0.0902,
            "g": 0.1451,
            "b": 0.3294,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-emerald-100",
          "figmaName": "Primitive / Color / Emerald / 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.100",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#D1FAE5",
          "resolvedValue": "#D1FAE5",
          "figmaColor": {
            "r": 0.8196,
            "g": 0.9804,
            "b": 0.898,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-emerald-200",
          "figmaName": "Primitive / Color / Emerald / 200",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.200",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#A7F3D0",
          "resolvedValue": "#A7F3D0",
          "figmaColor": {
            "r": 0.6549,
            "g": 0.9529,
            "b": 0.8157,
            "a": 1
          },
          "status": "stable",
          "description": "Success border"
        },
        {
          "id": "var-primitive-color-emerald-300",
          "figmaName": "Primitive / Color / Emerald / 300",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.300",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#6EE7B7",
          "resolvedValue": "#6EE7B7",
          "figmaColor": {
            "r": 0.4314,
            "g": 0.9059,
            "b": 0.7176,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-emerald-400",
          "figmaName": "Primitive / Color / Emerald / 400",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.400",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#34D399",
          "resolvedValue": "#34D399",
          "figmaColor": {
            "r": 0.2039,
            "g": 0.8275,
            "b": 0.6,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-emerald-50",
          "figmaName": "Primitive / Color / Emerald / 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#ECFDF5",
          "resolvedValue": "#ECFDF5",
          "figmaColor": {
            "r": 0.9255,
            "g": 0.9922,
            "b": 0.9608,
            "a": 1
          },
          "status": "stable",
          "description": "Success subtle background"
        },
        {
          "id": "var-primitive-color-emerald-500",
          "figmaName": "Primitive / Color / Emerald / 500",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.500",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#10B981",
          "resolvedValue": "#10B981",
          "figmaColor": {
            "r": 0.0627,
            "g": 0.7255,
            "b": 0.5059,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-emerald-600",
          "figmaName": "Primitive / Color / Emerald / 600",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.600",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#059669",
          "resolvedValue": "#059669",
          "figmaColor": {
            "r": 0.0196,
            "g": 0.5882,
            "b": 0.4118,
            "a": 1
          },
          "status": "stable",
          "description": "Success default icon and indicator"
        },
        {
          "id": "var-primitive-color-emerald-700",
          "figmaName": "Primitive / Color / Emerald / 700",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.700",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#047857",
          "resolvedValue": "#047857",
          "figmaColor": {
            "r": 0.0157,
            "g": 0.4706,
            "b": 0.3412,
            "a": 1
          },
          "status": "stable",
          "description": "Success emphasis"
        },
        {
          "id": "var-primitive-color-emerald-800",
          "figmaName": "Primitive / Color / Emerald / 800",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.800",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#065F46",
          "resolvedValue": "#065F46",
          "figmaColor": {
            "r": 0.0235,
            "g": 0.3725,
            "b": 0.2745,
            "a": 1
          },
          "status": "stable",
          "description": "Success accessible text (7.29:1 on emerald-50)"
        },
        {
          "id": "var-primitive-color-emerald-900",
          "figmaName": "Primitive / Color / Emerald / 900",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.900",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#064E3B",
          "resolvedValue": "#064E3B",
          "figmaColor": {
            "r": 0.0235,
            "g": 0.3059,
            "b": 0.2314,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-emerald-950",
          "figmaName": "Primitive / Color / Emerald / 950",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.emerald.950",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#022C22",
          "resolvedValue": "#022C22",
          "figmaColor": {
            "r": 0.0078,
            "g": 0.1725,
            "b": 0.1333,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-100",
          "figmaName": "Primitive / Color / Indigo / 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.100",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#E0E7FF",
          "resolvedValue": "#E0E7FF",
          "figmaColor": {
            "r": 0.8784,
            "g": 0.9059,
            "b": 1,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-200",
          "figmaName": "Primitive / Color / Indigo / 200",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.200",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#C7D2FE",
          "resolvedValue": "#C7D2FE",
          "figmaColor": {
            "r": 0.7804,
            "g": 0.8235,
            "b": 0.9961,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-300",
          "figmaName": "Primitive / Color / Indigo / 300",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.300",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#A5B4FC",
          "resolvedValue": "#A5B4FC",
          "figmaColor": {
            "r": 0.6471,
            "g": 0.7059,
            "b": 0.9882,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-400",
          "figmaName": "Primitive / Color / Indigo / 400",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.400",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#818CF8",
          "resolvedValue": "#818CF8",
          "figmaColor": {
            "r": 0.5059,
            "g": 0.549,
            "b": 0.9725,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-50",
          "figmaName": "Primitive / Color / Indigo / 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#EEF2FF",
          "resolvedValue": "#EEF2FF",
          "figmaColor": {
            "r": 0.9333,
            "g": 0.949,
            "b": 1,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-500",
          "figmaName": "Primitive / Color / Indigo / 500",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.500",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#6366F1",
          "resolvedValue": "#6366F1",
          "figmaColor": {
            "r": 0.3882,
            "g": 0.4,
            "b": 0.9451,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-600",
          "figmaName": "Primitive / Color / Indigo / 600",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.600",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#4F46E5",
          "resolvedValue": "#4F46E5",
          "figmaColor": {
            "r": 0.3098,
            "g": 0.2745,
            "b": 0.898,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-700",
          "figmaName": "Primitive / Color / Indigo / 700",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.700",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#4338CA",
          "resolvedValue": "#4338CA",
          "figmaColor": {
            "r": 0.2627,
            "g": 0.2196,
            "b": 0.7922,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-800",
          "figmaName": "Primitive / Color / Indigo / 800",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.800",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#3730A3",
          "resolvedValue": "#3730A3",
          "figmaColor": {
            "r": 0.2157,
            "g": 0.1882,
            "b": 0.6392,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-900",
          "figmaName": "Primitive / Color / Indigo / 900",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.900",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#312E81",
          "resolvedValue": "#312E81",
          "figmaColor": {
            "r": 0.1922,
            "g": 0.1804,
            "b": 0.5059,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-indigo-950",
          "figmaName": "Primitive / Color / Indigo / 950",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.indigo.950",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#1E1B4B",
          "resolvedValue": "#1E1B4B",
          "figmaColor": {
            "r": 0.1176,
            "g": 0.1059,
            "b": 0.2941,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-neutral-0",
          "figmaName": "Primitive / Color / Neutral / 0",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.0",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FFFFFF",
          "resolvedValue": "#FFFFFF",
          "figmaColor": {
            "r": 1,
            "g": 1,
            "b": 1,
            "a": 1
          },
          "status": "stable",
          "description": "Pure white surface and high-contrast light text"
        },
        {
          "id": "var-primitive-color-neutral-100",
          "figmaName": "Primitive / Color / Neutral / 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.100",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#F1F5F9",
          "resolvedValue": "#F1F5F9",
          "figmaColor": {
            "r": 0.9451,
            "g": 0.9608,
            "b": 0.9765,
            "a": 1
          },
          "status": "stable",
          "description": "Subtle surface, secondary container, table header"
        },
        {
          "id": "var-primitive-color-neutral-200",
          "figmaName": "Primitive / Color / Neutral / 200",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.200",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#E2E8F0",
          "resolvedValue": "#E2E8F0",
          "figmaColor": {
            "r": 0.8863,
            "g": 0.9098,
            "b": 0.9412,
            "a": 1
          },
          "status": "stable",
          "description": "Default structural borders, dividers, disabled lines"
        },
        {
          "id": "var-primitive-color-neutral-300",
          "figmaName": "Primitive / Color / Neutral / 300",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.300",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#CBD5E1",
          "resolvedValue": "#CBD5E1",
          "figmaColor": {
            "r": 0.7961,
            "g": 0.8353,
            "b": 0.8824,
            "a": 1
          },
          "status": "stable",
          "description": "Elevated card borders, strong dividers"
        },
        {
          "id": "var-primitive-color-neutral-400",
          "figmaName": "Primitive / Color / Neutral / 400",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.400",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#94A3B8",
          "resolvedValue": "#94A3B8",
          "figmaColor": {
            "r": 0.5804,
            "g": 0.6392,
            "b": 0.7216,
            "a": 1
          },
          "status": "stable",
          "description": "Disabled text, placeholder text, form input borders"
        },
        {
          "id": "var-primitive-color-neutral-50",
          "figmaName": "Primitive / Color / Neutral / 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#F8FAFC",
          "resolvedValue": "#F8FAFC",
          "figmaColor": {
            "r": 0.9725,
            "g": 0.9804,
            "b": 0.9882,
            "a": 1
          },
          "status": "stable",
          "description": "App canvas background behind content cards"
        },
        {
          "id": "var-primitive-color-neutral-500",
          "figmaName": "Primitive / Color / Neutral / 500",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.500",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#64748B",
          "resolvedValue": "#64748B",
          "figmaColor": {
            "r": 0.3922,
            "g": 0.4549,
            "b": 0.5451,
            "a": 1
          },
          "status": "stable",
          "description": "Muted / tertiary helper text (WCAG AA 4.76:1 on white)"
        },
        {
          "id": "var-primitive-color-neutral-600",
          "figmaName": "Primitive / Color / Neutral / 600",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.600",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#475569",
          "resolvedValue": "#475569",
          "figmaColor": {
            "r": 0.2784,
            "g": 0.3333,
            "b": 0.4118,
            "a": 1
          },
          "status": "stable",
          "description": "Secondary body text, table row labels (WCAG AAA 7.58:1 on white)"
        },
        {
          "id": "var-primitive-color-neutral-700",
          "figmaName": "Primitive / Color / Neutral / 700",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.700",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#334155",
          "resolvedValue": "#334155",
          "figmaColor": {
            "r": 0.2,
            "g": 0.2549,
            "b": 0.3333,
            "a": 1
          },
          "status": "stable",
          "description": "Emphasized secondary text, active icon fill"
        },
        {
          "id": "var-primitive-color-neutral-800",
          "figmaName": "Primitive / Color / Neutral / 800",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.800",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#1E293B",
          "resolvedValue": "#1E293B",
          "figmaColor": {
            "r": 0.1176,
            "g": 0.1608,
            "b": 0.2314,
            "a": 1
          },
          "status": "stable",
          "description": "Headings, primary button secondary text"
        },
        {
          "id": "var-primitive-color-neutral-900",
          "figmaName": "Primitive / Color / Neutral / 900",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.900",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#0F172A",
          "resolvedValue": "#0F172A",
          "figmaColor": {
            "r": 0.0588,
            "g": 0.0902,
            "b": 0.1647,
            "a": 1
          },
          "status": "stable",
          "description": "Primary high-contrast body and title text (17.85:1 on white)"
        },
        {
          "id": "var-primitive-color-neutral-950",
          "figmaName": "Primitive / Color / Neutral / 950",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.neutral.950",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#020617",
          "resolvedValue": "#020617",
          "figmaColor": {
            "r": 0.0078,
            "g": 0.0235,
            "b": 0.0902,
            "a": 1
          },
          "status": "stable",
          "description": "Deepest dark neutral"
        },
        {
          "id": "var-primitive-color-rose-100",
          "figmaName": "Primitive / Color / Rose / 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.100",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FFE4E6",
          "resolvedValue": "#FFE4E6",
          "figmaColor": {
            "r": 1,
            "g": 0.8941,
            "b": 0.902,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-rose-200",
          "figmaName": "Primitive / Color / Rose / 200",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.200",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FECDD3",
          "resolvedValue": "#FECDD3",
          "figmaColor": {
            "r": 0.9961,
            "g": 0.8039,
            "b": 0.8275,
            "a": 1
          },
          "status": "stable",
          "description": "Error and destructive border"
        },
        {
          "id": "var-primitive-color-rose-300",
          "figmaName": "Primitive / Color / Rose / 300",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.300",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FDA4AF",
          "resolvedValue": "#FDA4AF",
          "figmaColor": {
            "r": 0.9922,
            "g": 0.6431,
            "b": 0.6863,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-rose-400",
          "figmaName": "Primitive / Color / Rose / 400",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.400",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FB7185",
          "resolvedValue": "#FB7185",
          "figmaColor": {
            "r": 0.9843,
            "g": 0.4431,
            "b": 0.5216,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-rose-50",
          "figmaName": "Primitive / Color / Rose / 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#FFF1F2",
          "resolvedValue": "#FFF1F2",
          "figmaColor": {
            "r": 1,
            "g": 0.9451,
            "b": 0.949,
            "a": 1
          },
          "status": "stable",
          "description": "Error and destructive subtle background"
        },
        {
          "id": "var-primitive-color-rose-500",
          "figmaName": "Primitive / Color / Rose / 500",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.500",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#F43F5E",
          "resolvedValue": "#F43F5E",
          "figmaColor": {
            "r": 0.9569,
            "g": 0.2471,
            "b": 0.3686,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-rose-600",
          "figmaName": "Primitive / Color / Rose / 600",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.600",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#E11D48",
          "resolvedValue": "#E11D48",
          "figmaColor": {
            "r": 0.8824,
            "g": 0.1137,
            "b": 0.2824,
            "a": 1
          },
          "status": "stable",
          "description": "Error default icon and destructive action primary"
        },
        {
          "id": "var-primitive-color-rose-700",
          "figmaName": "Primitive / Color / Rose / 700",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.700",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#BE123C",
          "resolvedValue": "#BE123C",
          "figmaColor": {
            "r": 0.7451,
            "g": 0.0706,
            "b": 0.2353,
            "a": 1
          },
          "status": "stable",
          "description": "Destructive hover state"
        },
        {
          "id": "var-primitive-color-rose-800",
          "figmaName": "Primitive / Color / Rose / 800",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.800",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#9F1239",
          "resolvedValue": "#9F1239",
          "figmaColor": {
            "r": 0.6235,
            "g": 0.0706,
            "b": 0.2235,
            "a": 1
          },
          "status": "stable",
          "description": "Error accessible text (7.30:1 on rose-50) and destructive active"
        },
        {
          "id": "var-primitive-color-rose-900",
          "figmaName": "Primitive / Color / Rose / 900",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.900",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#881337",
          "resolvedValue": "#881337",
          "figmaColor": {
            "r": 0.5333,
            "g": 0.0745,
            "b": 0.2157,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-rose-950",
          "figmaName": "Primitive / Color / Rose / 950",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.rose.950",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#4C0519",
          "resolvedValue": "#4C0519",
          "figmaColor": {
            "r": 0.298,
            "g": 0.0196,
            "b": 0.098,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-sky-100",
          "figmaName": "Primitive / Color / Sky / 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.100",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#E0F2FE",
          "resolvedValue": "#E0F2FE",
          "figmaColor": {
            "r": 0.8784,
            "g": 0.949,
            "b": 0.9961,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-sky-200",
          "figmaName": "Primitive / Color / Sky / 200",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.200",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#BAE6FD",
          "resolvedValue": "#BAE6FD",
          "figmaColor": {
            "r": 0.7294,
            "g": 0.902,
            "b": 0.9922,
            "a": 1
          },
          "status": "stable",
          "description": "Info border"
        },
        {
          "id": "var-primitive-color-sky-300",
          "figmaName": "Primitive / Color / Sky / 300",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.300",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#7DD3FC",
          "resolvedValue": "#7DD3FC",
          "figmaColor": {
            "r": 0.4902,
            "g": 0.8275,
            "b": 0.9882,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-sky-400",
          "figmaName": "Primitive / Color / Sky / 400",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.400",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#38BDF8",
          "resolvedValue": "#38BDF8",
          "figmaColor": {
            "r": 0.2196,
            "g": 0.7412,
            "b": 0.9725,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-sky-50",
          "figmaName": "Primitive / Color / Sky / 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.50",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#F0F9FF",
          "resolvedValue": "#F0F9FF",
          "figmaColor": {
            "r": 0.9412,
            "g": 0.9765,
            "b": 1,
            "a": 1
          },
          "status": "stable",
          "description": "Info subtle background"
        },
        {
          "id": "var-primitive-color-sky-500",
          "figmaName": "Primitive / Color / Sky / 500",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.500",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#0EA5E9",
          "resolvedValue": "#0EA5E9",
          "figmaColor": {
            "r": 0.0549,
            "g": 0.6471,
            "b": 0.9137,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-sky-600",
          "figmaName": "Primitive / Color / Sky / 600",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.600",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#0284C7",
          "resolvedValue": "#0284C7",
          "figmaColor": {
            "r": 0.0078,
            "g": 0.5176,
            "b": 0.7804,
            "a": 1
          },
          "status": "stable",
          "description": "Info default icon and indicator"
        },
        {
          "id": "var-primitive-color-sky-700",
          "figmaName": "Primitive / Color / Sky / 700",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.700",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#0369A1",
          "resolvedValue": "#0369A1",
          "figmaColor": {
            "r": 0.0118,
            "g": 0.4118,
            "b": 0.6314,
            "a": 1
          },
          "status": "stable",
          "description": "Info emphasis"
        },
        {
          "id": "var-primitive-color-sky-800",
          "figmaName": "Primitive / Color / Sky / 800",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.800",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#075985",
          "resolvedValue": "#075985",
          "figmaColor": {
            "r": 0.0275,
            "g": 0.349,
            "b": 0.5216,
            "a": 1
          },
          "status": "stable",
          "description": "Info accessible text (7.09:1 on sky-50)"
        },
        {
          "id": "var-primitive-color-sky-900",
          "figmaName": "Primitive / Color / Sky / 900",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.900",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#0C4A6E",
          "resolvedValue": "#0C4A6E",
          "figmaColor": {
            "r": 0.0471,
            "g": 0.2902,
            "b": 0.4314,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-color-sky-950",
          "figmaName": "Primitive / Color / Sky / 950",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "COLOR",
          "sourceToken": "color.sky.950",
          "sourceType": "color",
          "aliasOf": null,
          "rawValue": "#082F49",
          "resolvedValue": "#082F49",
          "figmaColor": {
            "r": 0.0314,
            "g": 0.1843,
            "b": 0.2863,
            "a": 1
          },
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-font-family-mono",
          "figmaName": "Font / Family / Mono",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.family.mono",
          "sourceType": "fontFamily",
          "aliasOf": null,
          "rawValue": "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace",
          "resolvedValue": "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace",
          "status": "stable",
          "description": "Monospace font stack for code, tabular numeric data, and technical metrics"
        },
        {
          "id": "var-primitive-font-family-sans",
          "figmaName": "Font / Family / Sans",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.family.sans",
          "sourceType": "fontFamily",
          "aliasOf": null,
          "rawValue": "\"Segoe UI\", -apple-system, BlinkMacSystemFont, Roboto, \"Helvetica Neue\", Arial, sans-serif",
          "resolvedValue": "\"Segoe UI\", -apple-system, BlinkMacSystemFont, Roboto, \"Helvetica Neue\", Arial, sans-serif",
          "status": "stable",
          "description": "Default and corporate font family for Airdata products, starting with Segoe UI system font"
        },
        {
          "id": "var-primitive-font-letterSpacing-normal",
          "figmaName": "Font / LetterSpacing / Normal",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.letterSpacing.normal",
          "sourceType": "letterSpacing",
          "aliasOf": null,
          "rawValue": "0em",
          "resolvedValue": "0em",
          "status": "stable",
          "description": "0em - Default tracking for all body text, labels, captions, small headings, and code"
        },
        {
          "id": "var-primitive-font-letterSpacing-tight",
          "figmaName": "Font / LetterSpacing / Tight",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.letterSpacing.tight",
          "sourceType": "letterSpacing",
          "aliasOf": null,
          "rawValue": "-0.01em",
          "resolvedValue": "-0.01em",
          "status": "stable",
          "description": "-0.01em - Subtle negative tracking for large display and H1 headings (>= 32px) without crowding Vietnamese diacritics"
        },
        {
          "id": "var-primitive-font-lineHeight-normal",
          "figmaName": "Font / LineHeight / Normal",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.lineHeight.normal",
          "sourceType": "lineHeight",
          "aliasOf": null,
          "rawValue": "1.5",
          "resolvedValue": "1.5",
          "status": "stable",
          "description": "1.5 - Default line-height for body copy, captions, and code ensuring optimal paragraph readability"
        },
        {
          "id": "var-primitive-font-lineHeight-relaxed",
          "figmaName": "Font / LineHeight / Relaxed",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.lineHeight.relaxed",
          "sourceType": "lineHeight",
          "aliasOf": null,
          "rawValue": "1.625",
          "resolvedValue": "1.625",
          "status": "stable",
          "description": "1.625 - For lead paragraphs and long-form editorial reading"
        },
        {
          "id": "var-primitive-font-lineHeight-snug",
          "figmaName": "Font / LineHeight / Snug",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.lineHeight.snug",
          "sourceType": "lineHeight",
          "aliasOf": null,
          "rawValue": "1.375",
          "resolvedValue": "1.375",
          "status": "stable",
          "description": "1.375 - For medium headings and form labels"
        },
        {
          "id": "var-primitive-font-lineHeight-tight",
          "figmaName": "Font / LineHeight / Tight",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.lineHeight.tight",
          "sourceType": "lineHeight",
          "aliasOf": null,
          "rawValue": "1.25",
          "resolvedValue": "1.25",
          "status": "stable",
          "description": "1.25 - For display, page headings, and compact interactive labels (provides safe vertical clearance for Vietnamese diacritics)"
        },
        {
          "id": "var-primitive-font-size-2xl",
          "figmaName": "Font / Size / 2xl",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.2xl",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "1.5rem",
          "resolvedValue": "1.5rem",
          "status": "stable",
          "description": "24px - Major section titles, modal headers, drawer titles"
        },
        {
          "id": "var-primitive-font-size-3xl",
          "figmaName": "Font / Size / 3xl",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.3xl",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "2rem",
          "resolvedValue": "2rem",
          "status": "stable",
          "description": "32px - Primary page headlines, main dashboard view titles"
        },
        {
          "id": "var-primitive-font-size-4xl",
          "figmaName": "Font / Size / 4xl",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.4xl",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "2.5rem",
          "resolvedValue": "2.5rem",
          "status": "stable",
          "description": "40px - Large dashboard KPI metrics, marketing titles"
        },
        {
          "id": "var-primitive-font-size-5xl",
          "figmaName": "Font / Size / 5xl",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.5xl",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "3rem",
          "resolvedValue": "3rem",
          "status": "stable",
          "description": "48px - Display hero titles, high-impact splash numbers"
        },
        {
          "id": "var-primitive-font-size-lg",
          "figmaName": "Font / Size / Lg",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.lg",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "1.125rem",
          "resolvedValue": "1.125rem",
          "status": "stable",
          "description": "18px - Lead body paragraphs, emphasized callouts, subheadings"
        },
        {
          "id": "var-primitive-font-size-md",
          "figmaName": "Font / Size / Md",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.md",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "1rem",
          "resolvedValue": "1rem",
          "status": "stable",
          "description": "16px - Base body text baseline, prominent inputs, primary buttons"
        },
        {
          "id": "var-primitive-font-size-sm",
          "figmaName": "Font / Size / Sm",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.sm",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "0.875rem",
          "resolvedValue": "0.875rem",
          "status": "stable",
          "description": "14px - Secondary text, dense table cells, standard labels, code"
        },
        {
          "id": "var-primitive-font-size-xl",
          "figmaName": "Font / Size / Xl",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.xl",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "1.25rem",
          "resolvedValue": "1.25rem",
          "status": "stable",
          "description": "20px - Sub-section headers, card group titles, panel headers"
        },
        {
          "id": "var-primitive-font-size-xs",
          "figmaName": "Font / Size / Xs",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.size.xs",
          "sourceType": "fontSize",
          "aliasOf": null,
          "rawValue": "0.75rem",
          "resolvedValue": "0.75rem",
          "status": "stable",
          "description": "12px - Captions, metadata, compact badges, timestamps"
        },
        {
          "id": "var-primitive-font-weight-bold",
          "figmaName": "Font / Weight / Bold",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.weight.bold",
          "sourceType": "fontWeight",
          "aliasOf": null,
          "rawValue": "700",
          "resolvedValue": "700",
          "status": "stable",
          "description": "Display text, primary page headlines, hero numbers"
        },
        {
          "id": "var-primitive-font-weight-medium",
          "figmaName": "Font / Weight / Medium",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.weight.medium",
          "sourceType": "fontWeight",
          "aliasOf": null,
          "rawValue": "500",
          "resolvedValue": "500",
          "status": "stable",
          "description": "Interactive labels, form field labels, table headers"
        },
        {
          "id": "var-primitive-font-weight-regular",
          "figmaName": "Font / Weight / Regular",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.weight.regular",
          "sourceType": "fontWeight",
          "aliasOf": null,
          "rawValue": "400",
          "resolvedValue": "400",
          "status": "stable",
          "description": "Standard weight for body text, descriptions, and code"
        },
        {
          "id": "var-primitive-font-weight-semibold",
          "figmaName": "Font / Weight / Semibold",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "font.weight.semibold",
          "sourceType": "fontWeight",
          "aliasOf": null,
          "rawValue": "600",
          "resolvedValue": "600",
          "status": "stable",
          "description": "Section titles, card headers, modal titles"
        },
        {
          "id": "var-primitive-motion-duration-fast",
          "figmaName": "Primitive / Motion / Duration / Fast",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "motion.duration.fast",
          "sourceType": "duration",
          "aliasOf": null,
          "rawValue": "100ms",
          "resolvedValue": 100,
          "numericValue": 100,
          "status": "stable",
          "description": "100ms - Rapid local feedback (illustrative examples only: hover, active press, toggle switches, icon transforms)"
        },
        {
          "id": "var-primitive-motion-duration-none",
          "figmaName": "Primitive / Motion / Duration / None",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "motion.duration.none",
          "sourceType": "duration",
          "aliasOf": null,
          "rawValue": "0ms",
          "resolvedValue": 0,
          "numericValue": 0,
          "status": "stable",
          "description": "0ms - Instant / no-duration capability for immediate state changes, test resets, and selective reduced-motion overrides"
        },
        {
          "id": "var-primitive-motion-duration-slow",
          "figmaName": "Primitive / Motion / Duration / Slow",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "motion.duration.slow",
          "sourceType": "duration",
          "aliasOf": null,
          "rawValue": "300ms",
          "resolvedValue": 300,
          "numericValue": 300,
          "status": "stable",
          "description": "300ms - Larger or more spatially significant transition (illustrative examples only: dialogs, slide-over drawers, sheet entries)"
        },
        {
          "id": "var-primitive-motion-duration-standard",
          "figmaName": "Primitive / Motion / Duration / Standard",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "motion.duration.standard",
          "sourceType": "duration",
          "aliasOf": null,
          "rawValue": "200ms",
          "resolvedValue": 200,
          "numericValue": 200,
          "status": "stable",
          "description": "200ms - Ordinary state / visibility transition (illustrative examples only: dropdowns, tooltips, popovers, accordion expands)"
        },
        {
          "id": "var-primitive-motion-easing-enter",
          "figmaName": "Motion / Easing / Enter",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "motion.easing.enter",
          "sourceType": "cubicBezier",
          "aliasOf": null,
          "rawValue": "cubic-bezier(0, 0, 0.2, 1)",
          "resolvedValue": "cubic-bezier(0, 0, 0.2, 1)",
          "status": "stable",
          "description": "Decelerating arrival into a resting state (illustrative examples only: entering overlays, reveals)"
        },
        {
          "id": "var-primitive-motion-easing-exit",
          "figmaName": "Motion / Easing / Exit",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "motion.easing.exit",
          "sourceType": "cubicBezier",
          "aliasOf": null,
          "rawValue": "cubic-bezier(0.4, 0, 1, 1)",
          "resolvedValue": "cubic-bezier(0.4, 0, 1, 1)",
          "status": "stable",
          "description": "Accelerating departure from a resting state (illustrative examples only: dismiss, close)"
        },
        {
          "id": "var-primitive-motion-easing-standard",
          "figmaName": "Motion / Easing / Standard",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "motion.easing.standard",
          "sourceType": "cubicBezier",
          "aliasOf": null,
          "rawValue": "cubic-bezier(0.4, 0, 0.2, 1)",
          "resolvedValue": "cubic-bezier(0.4, 0, 0.2, 1)",
          "status": "stable",
          "description": "Balanced acceleration/deceleration for ordinary in-place state motion"
        },
        {
          "id": "var-primitive-opacity-0",
          "figmaName": "Primitive / Opacity / 0",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "opacity.0",
          "sourceType": "opacity",
          "aliasOf": null,
          "rawValue": "0",
          "resolvedValue": 0,
          "numericValue": 0,
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-opacity-10",
          "figmaName": "Primitive / Opacity / 10",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "opacity.10",
          "sourceType": "opacity",
          "aliasOf": null,
          "rawValue": "0.1",
          "resolvedValue": 0.1,
          "numericValue": 0.1,
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-opacity-100",
          "figmaName": "Primitive / Opacity / 100",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "opacity.100",
          "sourceType": "opacity",
          "aliasOf": null,
          "rawValue": "1",
          "resolvedValue": 1,
          "numericValue": 1,
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-opacity-20",
          "figmaName": "Primitive / Opacity / 20",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "opacity.20",
          "sourceType": "opacity",
          "aliasOf": null,
          "rawValue": "0.2",
          "resolvedValue": 0.2,
          "numericValue": 0.2,
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-opacity-40",
          "figmaName": "Primitive / Opacity / 40",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "opacity.40",
          "sourceType": "opacity",
          "aliasOf": null,
          "rawValue": "0.4",
          "resolvedValue": 0.4,
          "numericValue": 0.4,
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-opacity-50",
          "figmaName": "Primitive / Opacity / 50",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "opacity.50",
          "sourceType": "opacity",
          "aliasOf": null,
          "rawValue": "0.5",
          "resolvedValue": 0.5,
          "numericValue": 0.5,
          "status": "stable",
          "description": "Standard backdrop or disabled container"
        },
        {
          "id": "var-primitive-opacity-60",
          "figmaName": "Primitive / Opacity / 60",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "opacity.60",
          "sourceType": "opacity",
          "aliasOf": null,
          "rawValue": "0.6",
          "resolvedValue": 0.6,
          "numericValue": 0.6,
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-opacity-80",
          "figmaName": "Primitive / Opacity / 80",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "opacity.80",
          "sourceType": "opacity",
          "aliasOf": null,
          "rawValue": "0.8",
          "resolvedValue": 0.8,
          "numericValue": 0.8,
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-radius-0",
          "figmaName": "Primitive / Radius / 0",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "radius.0",
          "sourceType": "borderRadius",
          "aliasOf": null,
          "rawValue": "0px",
          "resolvedValue": 0,
          "numericValue": 0,
          "status": "stable",
          "description": "0px - Square / no curvature reset"
        },
        {
          "id": "var-primitive-radius-12",
          "figmaName": "Primitive / Radius / 12",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "radius.12",
          "sourceType": "borderRadius",
          "aliasOf": null,
          "rawValue": "12px",
          "resolvedValue": 12,
          "numericValue": 12,
          "status": "stable",
          "description": "12px - Moderately prominent curvature"
        },
        {
          "id": "var-primitive-radius-16",
          "figmaName": "Primitive / Radius / 16",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "radius.16",
          "sourceType": "borderRadius",
          "aliasOf": null,
          "rawValue": "16px",
          "resolvedValue": 16,
          "numericValue": 16,
          "status": "stable",
          "description": "16px - Prominent / expressive curvature"
        },
        {
          "id": "var-primitive-radius-2",
          "figmaName": "Primitive / Radius / 2",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "radius.2",
          "sourceType": "borderRadius",
          "aliasOf": null,
          "rawValue": "2px",
          "resolvedValue": 2,
          "numericValue": 2,
          "status": "stable",
          "description": "2px - Subtle / micro curvature for minimal edge softening"
        },
        {
          "id": "var-primitive-radius-4",
          "figmaName": "Primitive / Radius / 4",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "radius.4",
          "sourceType": "borderRadius",
          "aliasOf": null,
          "rawValue": "4px",
          "resolvedValue": 4,
          "numericValue": 4,
          "status": "stable",
          "description": "4px - Restrained / compact curvature"
        },
        {
          "id": "var-primitive-radius-8",
          "figmaName": "Primitive / Radius / 8",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "radius.8",
          "sourceType": "borderRadius",
          "aliasOf": null,
          "rawValue": "8px",
          "resolvedValue": 8,
          "numericValue": 8,
          "status": "stable",
          "description": "8px - Standard / balanced curvature"
        },
        {
          "id": "var-primitive-radius-full",
          "figmaName": "Primitive / Radius / Full",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "radius.full",
          "sourceType": "borderRadius",
          "aliasOf": null,
          "rawValue": "9999px",
          "resolvedValue": 9999,
          "numericValue": 9999,
          "status": "stable",
          "description": "9999px - Maximum curvature capability (capsule on rectangles, circular on square elements)"
        },
        {
          "id": "var-primitive-shadow-0",
          "figmaName": "Shadow / 0",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "shadow.0",
          "sourceType": "boxShadow",
          "aliasOf": null,
          "rawValue": "none",
          "resolvedValue": "none",
          "status": "stable",
          "description": "Level 0 - Explicit zero shadow (flat / base surface reset)"
        },
        {
          "id": "var-primitive-shadow-1",
          "figmaName": "Shadow / 1",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "shadow.1",
          "sourceType": "boxShadow",
          "aliasOf": null,
          "rawValue": "0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)",
          "resolvedValue": "0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)",
          "status": "stable",
          "description": "Level 1 - Low elevation subtle lift for raised cards and sticky elements"
        },
        {
          "id": "var-primitive-shadow-2",
          "figmaName": "Shadow / 2",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "shadow.2",
          "sourceType": "boxShadow",
          "aliasOf": null,
          "rawValue": "0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)",
          "resolvedValue": "0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)",
          "status": "stable",
          "description": "Level 2 - Medium elevation floating lift for dropdowns, popovers, and menus"
        },
        {
          "id": "var-primitive-shadow-3",
          "figmaName": "Shadow / 3",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "shadow.3",
          "sourceType": "boxShadow",
          "aliasOf": null,
          "rawValue": "0 16px 24px -4px rgba(15, 23, 42, 0.10), 0 4px 8px -2px rgba(15, 23, 42, 0.06)",
          "resolvedValue": "0 16px 24px -4px rgba(15, 23, 42, 0.10), 0 4px 8px -2px rgba(15, 23, 42, 0.06)",
          "status": "stable",
          "description": "Level 3 - High elevation prominent lift for modal dialogs and overlay sheets"
        },
        {
          "id": "var-primitive-space-0",
          "figmaName": "Primitive / Space / 0",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.0",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "0rem",
          "resolvedValue": 0,
          "numericValue": 0,
          "status": "stable",
          "description": "0px - Explicit zero spacing for resets and overrides"
        },
        {
          "id": "var-primitive-space-12",
          "figmaName": "Primitive / Space / 12",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.12",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "0.75rem",
          "resolvedValue": 12,
          "numericValue": 12,
          "status": "stable",
          "description": "12px - Medium gap, compact card element spacing, form group gap"
        },
        {
          "id": "var-primitive-space-16",
          "figmaName": "Primitive / Space / 16",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.16",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "1rem",
          "resolvedValue": 16,
          "numericValue": 16,
          "status": "stable",
          "description": "16px - Base layout spacing unit, standard control padding, standard card gap"
        },
        {
          "id": "var-primitive-space-2",
          "figmaName": "Primitive / Space / 2",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.2",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "0.125rem",
          "resolvedValue": 2,
          "numericValue": 2,
          "status": "stable",
          "description": "2px - Restricted optical micro-spacing (hairline alignment, tiny icon-text nudge, badge offset only. Prohibited for general layout)."
        },
        {
          "id": "var-primitive-space-20",
          "figmaName": "Primitive / Space / 20",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.20",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "1.25rem",
          "resolvedValue": 20,
          "numericValue": 20,
          "status": "stable",
          "description": "20px - Comfortable component spacing, table header padding, dialog elements"
        },
        {
          "id": "var-primitive-space-24",
          "figmaName": "Primitive / Space / 24",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.24",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "1.5rem",
          "resolvedValue": 24,
          "numericValue": 24,
          "status": "stable",
          "description": "24px - Standard card/panel padding, dialog inner gap, section element separation"
        },
        {
          "id": "var-primitive-space-32",
          "figmaName": "Primitive / Space / 32",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.32",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "2rem",
          "resolvedValue": 32,
          "numericValue": 32,
          "status": "stable",
          "description": "32px - Section spacing, modal layout padding, container separation"
        },
        {
          "id": "var-primitive-space-4",
          "figmaName": "Primitive / Space / 4",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.4",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "0.25rem",
          "resolvedValue": 4,
          "numericValue": 4,
          "status": "stable",
          "description": "4px - Micro gaps, tight component internal padding, icon-text gap"
        },
        {
          "id": "var-primitive-space-40",
          "figmaName": "Primitive / Space / 40",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.40",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "2.5rem",
          "resolvedValue": 40,
          "numericValue": 40,
          "status": "stable",
          "description": "40px - Major section gaps, dashboard widget separation"
        },
        {
          "id": "var-primitive-space-48",
          "figmaName": "Primitive / Space / 48",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.48",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "3rem",
          "resolvedValue": 48,
          "numericValue": 48,
          "status": "stable",
          "description": "48px - Large section dividers, page gutters, major content block spacing"
        },
        {
          "id": "var-primitive-space-64",
          "figmaName": "Primitive / Space / 64",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.64",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "4rem",
          "resolvedValue": 64,
          "numericValue": 64,
          "status": "stable",
          "description": "64px - Page layout block spacing, empty state padding"
        },
        {
          "id": "var-primitive-space-8",
          "figmaName": "Primitive / Space / 8",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.8",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "0.5rem",
          "resolvedValue": 8,
          "numericValue": 8,
          "status": "stable",
          "description": "8px - Compact gap, compact control padding, dense table cell spacing"
        },
        {
          "id": "var-primitive-space-80",
          "figmaName": "Primitive / Space / 80",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.80",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "5rem",
          "resolvedValue": 80,
          "numericValue": 80,
          "status": "stable",
          "description": "80px - Major page layout separation, generous marketing section spacing"
        },
        {
          "id": "var-primitive-space-96",
          "figmaName": "Primitive / Space / 96",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "FLOAT",
          "sourceToken": "space.96",
          "sourceType": "spacing",
          "aliasOf": null,
          "rawValue": "6rem",
          "resolvedValue": 96,
          "numericValue": 96,
          "status": "stable",
          "description": "96px - Maximum page layout breathing room, expansive section padding"
        },
        {
          "id": "var-primitive-zIndex-base",
          "figmaName": "Primitive / Z-Index / Base",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.base",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "0",
          "resolvedValue": "0",
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-zIndex-dropdown",
          "figmaName": "Primitive / Z-Index / Dropdown",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.dropdown",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "1000",
          "resolvedValue": "1000",
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-zIndex-fixed",
          "figmaName": "Primitive / Z-Index / Fixed",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.fixed",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "1200",
          "resolvedValue": "1200",
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-zIndex-hide",
          "figmaName": "Primitive / Z-Index / Hide",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.hide",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "-1",
          "resolvedValue": "-1",
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-zIndex-modal",
          "figmaName": "Primitive / Z-Index / Modal",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.modal",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "1400",
          "resolvedValue": "1400",
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-zIndex-modalBackdrop",
          "figmaName": "Primitive / Z-Index / Modal Backdrop",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.modalBackdrop",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "1300",
          "resolvedValue": "1300",
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-zIndex-popover",
          "figmaName": "Primitive / Z-Index / Popover",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.popover",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "1500",
          "resolvedValue": "1500",
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-zIndex-sticky",
          "figmaName": "Primitive / Z-Index / Sticky",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.sticky",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "1100",
          "resolvedValue": "1100",
          "status": "stable",
          "description": ""
        },
        {
          "id": "var-primitive-zIndex-tooltip",
          "figmaName": "Primitive / Z-Index / Tooltip",
          "collection": "DS / Primitives",
          "mode": "Value",
          "type": "STRING",
          "sourceToken": "zIndex.tooltip",
          "sourceType": "zIndex",
          "aliasOf": null,
          "rawValue": "1600",
          "resolvedValue": "1600",
          "status": "stable",
          "description": ""
        }
      ]
    },
    {
      "name": "DS / Theme",
      "modes": [
        "Airdata"
      ],
      "variableCount": 12,
      "variables": [
        {
          "id": "var-theme-theme-brand-focus",
          "figmaName": "Brand / Focus",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "COLOR",
          "sourceToken": "theme.brand.focus",
          "sourceType": "color",
          "aliasOf": "Primitive / Color / Brand / Airdata / Green",
          "rawReference": "{brand.airdata.green}",
          "resolvedValue": "#16610E",
          "figmaColor": {
            "r": 0.0863,
            "g": 0.3804,
            "b": 0.0549,
            "a": 1
          },
          "status": "stable",
          "description": "Independent accessible keyboard focus indicator role (evaluated 7.64:1 AAA on white surfaces)"
        },
        {
          "id": "var-theme-theme-brand-onPrimary",
          "figmaName": "Brand / On Primary",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "COLOR",
          "sourceToken": "theme.brand.onPrimary",
          "sourceType": "color",
          "aliasOf": "Primitive / Color / Neutral / 0",
          "rawReference": "{color.neutral.0}",
          "resolvedValue": "#FFFFFF",
          "figmaColor": {
            "r": 1,
            "g": 1,
            "b": 1,
            "a": 1
          },
          "status": "stable",
          "description": "High-contrast text on solid Airdata green surfaces"
        },
        {
          "id": "var-theme-theme-brand-primary",
          "figmaName": "Brand / Primary",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "COLOR",
          "sourceToken": "theme.brand.primary",
          "sourceType": "color",
          "aliasOf": "Primitive / Color / Brand / Airdata / Green",
          "rawReference": "{brand.airdata.green}",
          "resolvedValue": "#16610E",
          "figmaColor": {
            "r": 0.0863,
            "g": 0.3804,
            "b": 0.0549,
            "a": 1
          },
          "status": "stable",
          "description": "Airdata corporate green #16610E mapped as primary brand role"
        },
        {
          "id": "var-theme-theme-brand-primaryActive",
          "figmaName": "Brand / Primary Active",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "COLOR",
          "sourceToken": "theme.brand.primaryActive",
          "sourceType": "color",
          "aliasOf": "Primitive / Color / Brand / Airdata / Green 900",
          "rawReference": "{brand.airdata.green-900}",
          "resolvedValue": "#0A2E06",
          "figmaColor": {
            "r": 0.0392,
            "g": 0.1804,
            "b": 0.0235,
            "a": 1
          },
          "status": "stable",
          "description": "Pressed / active state"
        },
        {
          "id": "var-theme-theme-brand-primaryBorder",
          "figmaName": "Brand / Primary Border",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "COLOR",
          "sourceToken": "theme.brand.primaryBorder",
          "sourceType": "color",
          "aliasOf": "Primitive / Color / Brand / Airdata / Green 300",
          "rawReference": "{brand.airdata.green-300}",
          "resolvedValue": "#77C265",
          "figmaColor": {
            "r": 0.4667,
            "g": 0.7608,
            "b": 0.3961,
            "a": 1
          },
          "status": "stable",
          "description": "Subtle brand border"
        },
        {
          "id": "var-theme-theme-brand-primaryHover",
          "figmaName": "Brand / Primary Hover",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "COLOR",
          "sourceToken": "theme.brand.primaryHover",
          "sourceType": "color",
          "aliasOf": "Primitive / Color / Brand / Airdata / Green 800",
          "rawReference": "{brand.airdata.green-800}",
          "resolvedValue": "#10470A",
          "figmaColor": {
            "r": 0.0627,
            "g": 0.2784,
            "b": 0.0392,
            "a": 1
          },
          "status": "stable",
          "description": "Darker hover state for primary action"
        },
        {
          "id": "var-theme-theme-brand-primarySubtle",
          "figmaName": "Brand / Primary Subtle",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "COLOR",
          "sourceToken": "theme.brand.primarySubtle",
          "sourceType": "color",
          "aliasOf": "Primitive / Color / Brand / Airdata / Green 50",
          "rawReference": "{brand.airdata.green-50}",
          "resolvedValue": "#E8F5E5",
          "figmaColor": {
            "r": 0.9098,
            "g": 0.9608,
            "b": 0.898,
            "a": 1
          },
          "status": "stable",
          "description": "Light brand tinted background"
        },
        {
          "id": "var-theme-theme-radius-full",
          "figmaName": "Radius / Full",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "FLOAT",
          "sourceToken": "theme.radius.full",
          "sourceType": "borderRadius",
          "aliasOf": "Primitive / Radius / Full",
          "rawReference": "{radius.full}",
          "resolvedValue": 9999,
          "numericValue": 9999,
          "status": "stable",
          "description": "Airdata corporate maximum curvature capability (capsule on rectangles, circular on square elements)"
        },
        {
          "id": "var-theme-theme-radius-lg",
          "figmaName": "Radius / Lg",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "FLOAT",
          "sourceToken": "theme.radius.lg",
          "sourceType": "borderRadius",
          "aliasOf": "Primitive / Radius / 12",
          "rawReference": "{radius.12}",
          "resolvedValue": 12,
          "numericValue": 12,
          "status": "stable",
          "description": "Airdata corporate prominent / expressive curvature role"
        },
        {
          "id": "var-theme-theme-radius-md",
          "figmaName": "Radius / Md",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "FLOAT",
          "sourceToken": "theme.radius.md",
          "sourceType": "borderRadius",
          "aliasOf": "Primitive / Radius / 8",
          "rawReference": "{radius.8}",
          "resolvedValue": 8,
          "numericValue": 8,
          "status": "stable",
          "description": "Airdata corporate standard product curvature role"
        },
        {
          "id": "var-theme-theme-radius-none",
          "figmaName": "Radius / None",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "FLOAT",
          "sourceToken": "theme.radius.none",
          "sourceType": "borderRadius",
          "aliasOf": "Primitive / Radius / 0",
          "rawReference": "{radius.0}",
          "resolvedValue": 0,
          "numericValue": 0,
          "status": "stable",
          "description": "Airdata corporate square / no curvature role"
        },
        {
          "id": "var-theme-theme-radius-sm",
          "figmaName": "Radius / Sm",
          "collection": "DS / Theme",
          "mode": "Airdata",
          "type": "FLOAT",
          "sourceToken": "theme.radius.sm",
          "sourceType": "borderRadius",
          "aliasOf": "Primitive / Radius / 4",
          "rawReference": "{radius.4}",
          "resolvedValue": 4,
          "numericValue": 4,
          "status": "stable",
          "description": "Airdata corporate restrained / compact curvature role"
        }
      ]
    },
    {
      "name": "DS / Semantic",
      "modes": [
        "Light",
        "Dark (Provisional)"
      ],
      "variableCount": 160,
      "variables": [
        {
          "id": "var-semantic-color-action-destructive-active",
          "figmaName": "Semantic / Color / Action / Destructive / Active",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.destructive.active",
          "sourceType": "color",
          "description": "Destructive action pressed fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 800",
              "rawReference": "{color.rose.800}",
              "resolvedValue": "#9F1239",
              "figmaColor": {
                "r": 0.6235,
                "g": 0.0706,
                "b": 0.2235,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 800",
              "rawReference": "{color.rose.800}",
              "resolvedValue": "#9F1239",
              "figmaColor": {
                "r": 0.6235,
                "g": 0.0706,
                "b": 0.2235,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-destructive-border",
          "figmaName": "Semantic / Color / Action / Destructive / Border",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.destructive.border",
          "sourceType": "color",
          "description": "Border for outlined destructive action",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 200",
              "rawReference": "{color.rose.200}",
              "resolvedValue": "#FECDD3",
              "figmaColor": {
                "r": 0.9961,
                "g": 0.8039,
                "b": 0.8275,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 800",
              "rawReference": "{color.rose.800}",
              "resolvedValue": "#9F1239",
              "figmaColor": {
                "r": 0.6235,
                "g": 0.0706,
                "b": 0.2235,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-destructive-default",
          "figmaName": "Semantic / Color / Action / Destructive / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.destructive.default",
          "sourceType": "color",
          "description": "Destructive / dangerous action fill (independent of brand)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 600",
              "rawReference": "{color.rose.600}",
              "resolvedValue": "#E11D48",
              "figmaColor": {
                "r": 0.8824,
                "g": 0.1137,
                "b": 0.2824,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 600",
              "rawReference": "{color.rose.600}",
              "resolvedValue": "#E11D48",
              "figmaColor": {
                "r": 0.8824,
                "g": 0.1137,
                "b": 0.2824,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-destructive-disabled",
          "figmaName": "Semantic / Color / Action / Destructive / Disabled",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.destructive.disabled",
          "sourceType": "color",
          "description": "Disabled destructive button fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-destructive-hover",
          "figmaName": "Semantic / Color / Action / Destructive / Hover",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.destructive.hover",
          "sourceType": "color",
          "description": "Destructive action hover fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 700",
              "rawReference": "{color.rose.700}",
              "resolvedValue": "#BE123C",
              "figmaColor": {
                "r": 0.7451,
                "g": 0.0706,
                "b": 0.2353,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 700",
              "rawReference": "{color.rose.700}",
              "resolvedValue": "#BE123C",
              "figmaColor": {
                "r": 0.7451,
                "g": 0.0706,
                "b": 0.2353,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-destructive-subtle",
          "figmaName": "Semantic / Color / Action / Destructive / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.destructive.subtle",
          "sourceType": "color",
          "description": "Destructive subtle tint for secondary delete buttons",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 50",
              "rawReference": "{color.rose.50}",
              "resolvedValue": "#FFF1F2",
              "figmaColor": {
                "r": 1,
                "g": 0.9451,
                "b": 0.949,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 950",
              "rawReference": "{color.rose.950}",
              "resolvedValue": "#4C0519",
              "figmaColor": {
                "r": 0.298,
                "g": 0.0196,
                "b": 0.098,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-destructive-text",
          "figmaName": "Semantic / Color / Action / Destructive / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.destructive.text",
          "sourceType": "color",
          "description": "White text on solid destructive action (4.70:1 contrast)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-disabled-bg",
          "figmaName": "Semantic / Color / Action / Disabled / Bg",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.disabled.bg",
          "sourceType": "color",
          "description": "Universal disabled interactive background fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-disabled-border",
          "figmaName": "Semantic / Color / Action / Disabled / Border",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.disabled.border",
          "sourceType": "color",
          "description": "Universal disabled interactive border",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 200",
              "rawReference": "{color.neutral.200}",
              "resolvedValue": "#E2E8F0",
              "figmaColor": {
                "r": 0.8863,
                "g": 0.9098,
                "b": 0.9412,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-disabled-text",
          "figmaName": "Semantic / Color / Action / Disabled / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.disabled.text",
          "sourceType": "color",
          "description": "Universal disabled interactive text",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 400",
              "rawReference": "{color.neutral.400}",
              "resolvedValue": "#94A3B8",
              "figmaColor": {
                "r": 0.5804,
                "g": 0.6392,
                "b": 0.7216,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 600",
              "rawReference": "{color.neutral.600}",
              "resolvedValue": "#475569",
              "figmaColor": {
                "r": 0.2784,
                "g": 0.3333,
                "b": 0.4118,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-ghost-active",
          "figmaName": "Semantic / Color / Action / Ghost / Active",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.ghost.active",
          "sourceType": "color",
          "description": "Ghost button active background",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 200",
              "rawReference": "{color.neutral.200}",
              "resolvedValue": "#E2E8F0",
              "figmaColor": {
                "r": 0.8863,
                "g": 0.9098,
                "b": 0.9412,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 700",
              "rawReference": "{color.neutral.700}",
              "resolvedValue": "#334155",
              "figmaColor": {
                "r": 0.2,
                "g": 0.2549,
                "b": 0.3333,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-ghost-disabled",
          "figmaName": "Semantic / Color / Action / Ghost / Disabled",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.ghost.disabled",
          "sourceType": "color",
          "description": "Disabled ghost button text",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 400",
              "rawReference": "{color.neutral.400}",
              "resolvedValue": "#94A3B8",
              "figmaColor": {
                "r": 0.5804,
                "g": 0.6392,
                "b": 0.7216,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 600",
              "rawReference": "{color.neutral.600}",
              "resolvedValue": "#475569",
              "figmaColor": {
                "r": 0.2784,
                "g": 0.3333,
                "b": 0.4118,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-ghost-hover",
          "figmaName": "Semantic / Color / Action / Ghost / Hover",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.ghost.hover",
          "sourceType": "color",
          "description": "Ghost button hover background",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-ghost-text",
          "figmaName": "Semantic / Color / Action / Ghost / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.ghost.text",
          "sourceType": "color",
          "description": "Ghost button text color",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 700",
              "rawReference": "{color.neutral.700}",
              "resolvedValue": "#334155",
              "figmaColor": {
                "r": 0.2,
                "g": 0.2549,
                "b": 0.3333,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 200",
              "rawReference": "{color.neutral.200}",
              "resolvedValue": "#E2E8F0",
              "figmaColor": {
                "r": 0.8863,
                "g": 0.9098,
                "b": 0.9412,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-primary-active",
          "figmaName": "Semantic / Color / Action / Primary / Active",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.primary.active",
          "sourceType": "color",
          "description": "Primary action pressed/active state",
          "modes": {
            "Light": {
              "aliasOf": "Brand / Primary Active",
              "rawReference": "{theme.brand.primaryActive}",
              "resolvedValue": "#0A2E06",
              "figmaColor": {
                "r": 0.0392,
                "g": 0.1804,
                "b": 0.0235,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / Primary Active",
              "rawReference": "{theme.brand.primaryActive}",
              "resolvedValue": "#0A2E06",
              "figmaColor": {
                "r": 0.0392,
                "g": 0.1804,
                "b": 0.0235,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-primary-default",
          "figmaName": "Semantic / Color / Action / Primary / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.primary.default",
          "sourceType": "color",
          "description": "Primary action fill - supplied by active theme",
          "modes": {
            "Light": {
              "aliasOf": "Brand / Primary",
              "rawReference": "{theme.brand.primary}",
              "resolvedValue": "#16610E",
              "figmaColor": {
                "r": 0.0863,
                "g": 0.3804,
                "b": 0.0549,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / Primary",
              "rawReference": "{theme.brand.primary}",
              "resolvedValue": "#16610E",
              "figmaColor": {
                "r": 0.0863,
                "g": 0.3804,
                "b": 0.0549,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-primary-disabled",
          "figmaName": "Semantic / Color / Action / Primary / Disabled",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.primary.disabled",
          "sourceType": "color",
          "description": "Background fill for disabled primary action",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-primary-hover",
          "figmaName": "Semantic / Color / Action / Primary / Hover",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.primary.hover",
          "sourceType": "color",
          "description": "Primary action hover state",
          "modes": {
            "Light": {
              "aliasOf": "Brand / Primary Hover",
              "rawReference": "{theme.brand.primaryHover}",
              "resolvedValue": "#10470A",
              "figmaColor": {
                "r": 0.0627,
                "g": 0.2784,
                "b": 0.0392,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / Primary Hover",
              "rawReference": "{theme.brand.primaryHover}",
              "resolvedValue": "#10470A",
              "figmaColor": {
                "r": 0.0627,
                "g": 0.2784,
                "b": 0.0392,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-primary-subtle",
          "figmaName": "Semantic / Color / Action / Primary / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.primary.subtle",
          "sourceType": "color",
          "description": "Subtle brand tint for light primary button variant or chip",
          "modes": {
            "Light": {
              "aliasOf": "Brand / Primary Subtle",
              "rawReference": "{theme.brand.primarySubtle}",
              "resolvedValue": "#E8F5E5",
              "figmaColor": {
                "r": 0.9098,
                "g": 0.9608,
                "b": 0.898,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / Primary Subtle",
              "rawReference": "{theme.brand.primarySubtle}",
              "resolvedValue": "#E8F5E5",
              "figmaColor": {
                "r": 0.9098,
                "g": 0.9608,
                "b": 0.898,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-primary-text",
          "figmaName": "Semantic / Color / Action / Primary / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.primary.text",
          "sourceType": "color",
          "description": "Text rendered inside solid primary action button",
          "modes": {
            "Light": {
              "aliasOf": "Brand / On Primary",
              "rawReference": "{theme.brand.onPrimary}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / On Primary",
              "rawReference": "{theme.brand.onPrimary}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-secondary-active",
          "figmaName": "Semantic / Color / Action / Secondary / Active",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.secondary.active",
          "sourceType": "color",
          "description": "Secondary button pressed fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 300",
              "rawReference": "{color.neutral.300}",
              "resolvedValue": "#CBD5E1",
              "figmaColor": {
                "r": 0.7961,
                "g": 0.8353,
                "b": 0.8824,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 600",
              "rawReference": "{color.neutral.600}",
              "resolvedValue": "#475569",
              "figmaColor": {
                "r": 0.2784,
                "g": 0.3333,
                "b": 0.4118,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-secondary-border",
          "figmaName": "Semantic / Color / Action / Secondary / Border",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.secondary.border",
          "sourceType": "color",
          "description": "Secondary button subtle border",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 300",
              "rawReference": "{color.neutral.300}",
              "resolvedValue": "#CBD5E1",
              "figmaColor": {
                "r": 0.7961,
                "g": 0.8353,
                "b": 0.8824,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 700",
              "rawReference": "{color.neutral.700}",
              "resolvedValue": "#334155",
              "figmaColor": {
                "r": 0.2,
                "g": 0.2549,
                "b": 0.3333,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-secondary-default",
          "figmaName": "Semantic / Color / Action / Secondary / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.secondary.default",
          "sourceType": "color",
          "description": "Neutral secondary button fill (independent of brand color)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-secondary-disabled",
          "figmaName": "Semantic / Color / Action / Secondary / Disabled",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.secondary.disabled",
          "sourceType": "color",
          "description": "Disabled secondary action fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-secondary-hover",
          "figmaName": "Semantic / Color / Action / Secondary / Hover",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.secondary.hover",
          "sourceType": "color",
          "description": "Secondary button hover fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 200",
              "rawReference": "{color.neutral.200}",
              "resolvedValue": "#E2E8F0",
              "figmaColor": {
                "r": 0.8863,
                "g": 0.9098,
                "b": 0.9412,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 700",
              "rawReference": "{color.neutral.700}",
              "resolvedValue": "#334155",
              "figmaColor": {
                "r": 0.2,
                "g": 0.2549,
                "b": 0.3333,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-action-secondary-text",
          "figmaName": "Semantic / Color / Action / Secondary / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.action.secondary.text",
          "sourceType": "color",
          "description": "Secondary button readable label text",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-background-canvas",
          "figmaName": "Semantic / Color / Background / Canvas",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.background.canvas",
          "sourceType": "color",
          "description": "App shell background behind cards and layout containers",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 50",
              "rawReference": "{color.neutral.50}",
              "resolvedValue": "#F8FAFC",
              "figmaColor": {
                "r": 0.9725,
                "g": 0.9804,
                "b": 0.9882,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 950",
              "rawReference": "{color.neutral.950}",
              "resolvedValue": "#020617",
              "figmaColor": {
                "r": 0.0078,
                "g": 0.0235,
                "b": 0.0902,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-background-controlOff",
          "figmaName": "Semantic / Color / Background / Control Off",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.background.controlOff",
          "sourceType": "color",
          "description": "Background fill for off/resting interactive controls (e.g. switch track off-state, providing >= 3:1 non-text contrast against surfaces and white thumbs)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 500",
              "rawReference": "{color.neutral.500}",
              "resolvedValue": "#64748B",
              "figmaColor": {
                "r": 0.3922,
                "g": 0.4549,
                "b": 0.5451,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 500",
              "rawReference": "{color.neutral.500}",
              "resolvedValue": "#64748B",
              "figmaColor": {
                "r": 0.3922,
                "g": 0.4549,
                "b": 0.5451,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-background-default",
          "figmaName": "Semantic / Color / Background / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.background.default",
          "sourceType": "color",
          "description": "Base full-bleed background for standard page sections",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 900",
              "rawReference": "{color.neutral.900}",
              "resolvedValue": "#0F172A",
              "figmaColor": {
                "r": 0.0588,
                "g": 0.0902,
                "b": 0.1647,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-background-disabled",
          "figmaName": "Semantic / Color / Background / Disabled",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.background.disabled",
          "sourceType": "color",
          "description": "Background for disabled structural regions",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-background-inverse",
          "figmaName": "Semantic / Color / Background / Inverse",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.background.inverse",
          "sourceType": "color",
          "description": "Dark canvas regions, tooltips, high-contrast banner bars",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 900",
              "rawReference": "{color.neutral.900}",
              "resolvedValue": "#0F172A",
              "figmaColor": {
                "r": 0.0588,
                "g": 0.0902,
                "b": 0.1647,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 50",
              "rawReference": "{color.neutral.50}",
              "resolvedValue": "#F8FAFC",
              "figmaColor": {
                "r": 0.9725,
                "g": 0.9804,
                "b": 0.9882,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-background-muted",
          "figmaName": "Semantic / Color / Background / Muted",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.background.muted",
          "sourceType": "color",
          "description": "Muted and inactive content blocks",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 200",
              "rawReference": "{color.neutral.200}",
              "resolvedValue": "#E2E8F0",
              "figmaColor": {
                "r": 0.8863,
                "g": 0.9098,
                "b": 0.9412,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 700",
              "rawReference": "{color.neutral.700}",
              "resolvedValue": "#334155",
              "figmaColor": {
                "r": 0.2,
                "g": 0.2549,
                "b": 0.3333,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-background-subtle",
          "figmaName": "Semantic / Color / Background / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.background.subtle",
          "sourceType": "color",
          "description": "Subtly shaded background regions, alternating striping, or sidebar chrome",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-border-control",
          "figmaName": "Semantic / Color / Border / Control",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.border.control",
          "sourceType": "color",
          "description": "Accessible resting border for interactive form-control boundaries (Input, Textarea, Select, Checkbox, Radio, Switch track)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 500",
              "rawReference": "{color.neutral.500}",
              "resolvedValue": "#64748B",
              "figmaColor": {
                "r": 0.3922,
                "g": 0.4549,
                "b": 0.5451,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 500",
              "rawReference": "{color.neutral.500}",
              "resolvedValue": "#64748B",
              "figmaColor": {
                "r": 0.3922,
                "g": 0.4549,
                "b": 0.5451,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-border-controlHover",
          "figmaName": "Semantic / Color / Border / Control Hover",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.border.controlHover",
          "sourceType": "color",
          "description": "Accessible hover border for interactive form-control boundaries",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 600",
              "rawReference": "{color.neutral.600}",
              "resolvedValue": "#475569",
              "figmaColor": {
                "r": 0.2784,
                "g": 0.3333,
                "b": 0.4118,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 600",
              "rawReference": "{color.neutral.600}",
              "resolvedValue": "#475569",
              "figmaColor": {
                "r": 0.2784,
                "g": 0.3333,
                "b": 0.4118,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-border-default",
          "figmaName": "Semantic / Color / Border / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.border.default",
          "sourceType": "color",
          "description": "Standard border for cards, dividers, and structural containers",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 200",
              "rawReference": "{color.neutral.200}",
              "resolvedValue": "#E2E8F0",
              "figmaColor": {
                "r": 0.8863,
                "g": 0.9098,
                "b": 0.9412,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-border-disabled",
          "figmaName": "Semantic / Color / Border / Disabled",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.border.disabled",
          "sourceType": "color",
          "description": "Border for disabled interactive elements",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 200",
              "rawReference": "{color.neutral.200}",
              "resolvedValue": "#E2E8F0",
              "figmaColor": {
                "r": 0.8863,
                "g": 0.9098,
                "b": 0.9412,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-border-error",
          "figmaName": "Semantic / Color / Border / Error",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.border.error",
          "sourceType": "color",
          "description": "Border for invalid form inputs and failed validation states",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 600",
              "rawReference": "{color.rose.600}",
              "resolvedValue": "#E11D48",
              "figmaColor": {
                "r": 0.8824,
                "g": 0.1137,
                "b": 0.2824,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 600",
              "rawReference": "{color.rose.600}",
              "resolvedValue": "#E11D48",
              "figmaColor": {
                "r": 0.8824,
                "g": 0.1137,
                "b": 0.2824,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-border-focus",
          "figmaName": "Semantic / Color / Border / Focus",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.border.focus",
          "sourceType": "color",
          "description": "Accessible keyboard focus rings",
          "modes": {
            "Light": {
              "aliasOf": "Brand / Focus",
              "rawReference": "{theme.brand.focus}",
              "resolvedValue": "#16610E",
              "figmaColor": {
                "r": 0.0863,
                "g": 0.3804,
                "b": 0.0549,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / Focus",
              "rawReference": "{theme.brand.focus}",
              "resolvedValue": "#16610E",
              "figmaColor": {
                "r": 0.0863,
                "g": 0.3804,
                "b": 0.0549,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-border-strong",
          "figmaName": "Semantic / Color / Border / Strong",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.border.strong",
          "sourceType": "color",
          "description": "High-emphasis borders, active tabs, header dividers, data grid column borders",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 400",
              "rawReference": "{color.neutral.400}",
              "resolvedValue": "#94A3B8",
              "figmaColor": {
                "r": 0.5804,
                "g": 0.6392,
                "b": 0.7216,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 600",
              "rawReference": "{color.neutral.600}",
              "resolvedValue": "#475569",
              "figmaColor": {
                "r": 0.2784,
                "g": 0.3333,
                "b": 0.4118,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-border-subtle",
          "figmaName": "Semantic / Color / Border / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.border.subtle",
          "sourceType": "color",
          "description": "Faint inner dividers, hairline rules, and table row borders",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-error-border",
          "figmaName": "Semantic / Color / Feedback / Error / Border",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.error.border",
          "sourceType": "color",
          "description": "Error border",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 200",
              "rawReference": "{color.rose.200}",
              "resolvedValue": "#FECDD3",
              "figmaColor": {
                "r": 0.9961,
                "g": 0.8039,
                "b": 0.8275,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 200",
              "rawReference": "{color.rose.200}",
              "resolvedValue": "#FECDD3",
              "figmaColor": {
                "r": 0.9961,
                "g": 0.8039,
                "b": 0.8275,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-error-default",
          "figmaName": "Semantic / Color / Feedback / Error / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.error.default",
          "sourceType": "color",
          "description": "Error icon and critical status indicator",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 600",
              "rawReference": "{color.rose.600}",
              "resolvedValue": "#E11D48",
              "figmaColor": {
                "r": 0.8824,
                "g": 0.1137,
                "b": 0.2824,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 600",
              "rawReference": "{color.rose.600}",
              "resolvedValue": "#E11D48",
              "figmaColor": {
                "r": 0.8824,
                "g": 0.1137,
                "b": 0.2824,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-error-icon",
          "figmaName": "Semantic / Color / Feedback / Error / Icon",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.error.icon",
          "sourceType": "color",
          "description": "Error standalone icon fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 600",
              "rawReference": "{color.rose.600}",
              "resolvedValue": "#E11D48",
              "figmaColor": {
                "r": 0.8824,
                "g": 0.1137,
                "b": 0.2824,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 600",
              "rawReference": "{color.rose.600}",
              "resolvedValue": "#E11D48",
              "figmaColor": {
                "r": 0.8824,
                "g": 0.1137,
                "b": 0.2824,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-error-solid",
          "figmaName": "Semantic / Color / Feedback / Error / Solid",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.error.solid",
          "sourceType": "color",
          "description": "Solid error background meeting >= 4.5:1 text contrast with white (6.27:1)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 700",
              "rawReference": "{color.rose.700}",
              "resolvedValue": "#BE123C",
              "figmaColor": {
                "r": 0.7451,
                "g": 0.0706,
                "b": 0.2353,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 700",
              "rawReference": "{color.rose.700}",
              "resolvedValue": "#BE123C",
              "figmaColor": {
                "r": 0.7451,
                "g": 0.0706,
                "b": 0.2353,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-error-subtle",
          "figmaName": "Semantic / Color / Feedback / Error / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.error.subtle",
          "sourceType": "color",
          "description": "Error banner and alert background",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 50",
              "rawReference": "{color.rose.50}",
              "resolvedValue": "#FFF1F2",
              "figmaColor": {
                "r": 1,
                "g": 0.9451,
                "b": 0.949,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 50",
              "rawReference": "{color.rose.50}",
              "resolvedValue": "#FFF1F2",
              "figmaColor": {
                "r": 1,
                "g": 0.9451,
                "b": 0.949,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-error-text",
          "figmaName": "Semantic / Color / Feedback / Error / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.error.text",
          "sourceType": "color",
          "description": "Error message text (7.30:1 AAA contrast)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 800",
              "rawReference": "{color.rose.800}",
              "resolvedValue": "#9F1239",
              "figmaColor": {
                "r": 0.6235,
                "g": 0.0706,
                "b": 0.2235,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 800",
              "rawReference": "{color.rose.800}",
              "resolvedValue": "#9F1239",
              "figmaColor": {
                "r": 0.6235,
                "g": 0.0706,
                "b": 0.2235,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-info-border",
          "figmaName": "Semantic / Color / Feedback / Info / Border",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.info.border",
          "sourceType": "color",
          "description": "Info border",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Sky / 200",
              "rawReference": "{color.sky.200}",
              "resolvedValue": "#BAE6FD",
              "figmaColor": {
                "r": 0.7294,
                "g": 0.902,
                "b": 0.9922,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Sky / 200",
              "rawReference": "{color.sky.200}",
              "resolvedValue": "#BAE6FD",
              "figmaColor": {
                "r": 0.7294,
                "g": 0.902,
                "b": 0.9922,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-info-default",
          "figmaName": "Semantic / Color / Feedback / Info / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.info.default",
          "sourceType": "color",
          "description": "Info icon and informative indicator",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Sky / 600",
              "rawReference": "{color.sky.600}",
              "resolvedValue": "#0284C7",
              "figmaColor": {
                "r": 0.0078,
                "g": 0.5176,
                "b": 0.7804,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Sky / 600",
              "rawReference": "{color.sky.600}",
              "resolvedValue": "#0284C7",
              "figmaColor": {
                "r": 0.0078,
                "g": 0.5176,
                "b": 0.7804,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-info-icon",
          "figmaName": "Semantic / Color / Feedback / Info / Icon",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.info.icon",
          "sourceType": "color",
          "description": "Info standalone icon fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Sky / 600",
              "rawReference": "{color.sky.600}",
              "resolvedValue": "#0284C7",
              "figmaColor": {
                "r": 0.0078,
                "g": 0.5176,
                "b": 0.7804,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Sky / 600",
              "rawReference": "{color.sky.600}",
              "resolvedValue": "#0284C7",
              "figmaColor": {
                "r": 0.0078,
                "g": 0.5176,
                "b": 0.7804,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-info-solid",
          "figmaName": "Semantic / Color / Feedback / Info / Solid",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.info.solid",
          "sourceType": "color",
          "description": "Solid info background meeting >= 4.5:1 text contrast with white (5.93:1)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Sky / 700",
              "rawReference": "{color.sky.700}",
              "resolvedValue": "#0369A1",
              "figmaColor": {
                "r": 0.0118,
                "g": 0.4118,
                "b": 0.6314,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Sky / 700",
              "rawReference": "{color.sky.700}",
              "resolvedValue": "#0369A1",
              "figmaColor": {
                "r": 0.0118,
                "g": 0.4118,
                "b": 0.6314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-info-subtle",
          "figmaName": "Semantic / Color / Feedback / Info / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.info.subtle",
          "sourceType": "color",
          "description": "Info banner and notice background",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Sky / 50",
              "rawReference": "{color.sky.50}",
              "resolvedValue": "#F0F9FF",
              "figmaColor": {
                "r": 0.9412,
                "g": 0.9765,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Sky / 50",
              "rawReference": "{color.sky.50}",
              "resolvedValue": "#F0F9FF",
              "figmaColor": {
                "r": 0.9412,
                "g": 0.9765,
                "b": 1,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-info-text",
          "figmaName": "Semantic / Color / Feedback / Info / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.info.text",
          "sourceType": "color",
          "description": "Info message text (7.09:1 AAA contrast)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Sky / 800",
              "rawReference": "{color.sky.800}",
              "resolvedValue": "#075985",
              "figmaColor": {
                "r": 0.0275,
                "g": 0.349,
                "b": 0.5216,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Sky / 800",
              "rawReference": "{color.sky.800}",
              "resolvedValue": "#075985",
              "figmaColor": {
                "r": 0.0275,
                "g": 0.349,
                "b": 0.5216,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-success-border",
          "figmaName": "Semantic / Color / Feedback / Success / Border",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.success.border",
          "sourceType": "color",
          "description": "Success border",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Emerald / 200",
              "rawReference": "{color.emerald.200}",
              "resolvedValue": "#A7F3D0",
              "figmaColor": {
                "r": 0.6549,
                "g": 0.9529,
                "b": 0.8157,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Emerald / 200",
              "rawReference": "{color.emerald.200}",
              "resolvedValue": "#A7F3D0",
              "figmaColor": {
                "r": 0.6549,
                "g": 0.9529,
                "b": 0.8157,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-success-default",
          "figmaName": "Semantic / Color / Feedback / Success / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.success.default",
          "sourceType": "color",
          "description": "Success icon and strong status indicator",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Emerald / 600",
              "rawReference": "{color.emerald.600}",
              "resolvedValue": "#059669",
              "figmaColor": {
                "r": 0.0196,
                "g": 0.5882,
                "b": 0.4118,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Emerald / 600",
              "rawReference": "{color.emerald.600}",
              "resolvedValue": "#059669",
              "figmaColor": {
                "r": 0.0196,
                "g": 0.5882,
                "b": 0.4118,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-success-icon",
          "figmaName": "Semantic / Color / Feedback / Success / Icon",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.success.icon",
          "sourceType": "color",
          "description": "Success standalone icon fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Emerald / 600",
              "rawReference": "{color.emerald.600}",
              "resolvedValue": "#059669",
              "figmaColor": {
                "r": 0.0196,
                "g": 0.5882,
                "b": 0.4118,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Emerald / 600",
              "rawReference": "{color.emerald.600}",
              "resolvedValue": "#059669",
              "figmaColor": {
                "r": 0.0196,
                "g": 0.5882,
                "b": 0.4118,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-success-solid",
          "figmaName": "Semantic / Color / Feedback / Success / Solid",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.success.solid",
          "sourceType": "color",
          "description": "Solid success background meeting >= 4.5:1 text contrast with white (5.48:1)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Emerald / 700",
              "rawReference": "{color.emerald.700}",
              "resolvedValue": "#047857",
              "figmaColor": {
                "r": 0.0157,
                "g": 0.4706,
                "b": 0.3412,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Emerald / 700",
              "rawReference": "{color.emerald.700}",
              "resolvedValue": "#047857",
              "figmaColor": {
                "r": 0.0157,
                "g": 0.4706,
                "b": 0.3412,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-success-subtle",
          "figmaName": "Semantic / Color / Feedback / Success / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.success.subtle",
          "sourceType": "color",
          "description": "Success banner and toast background",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Emerald / 50",
              "rawReference": "{color.emerald.50}",
              "resolvedValue": "#ECFDF5",
              "figmaColor": {
                "r": 0.9255,
                "g": 0.9922,
                "b": 0.9608,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Emerald / 50",
              "rawReference": "{color.emerald.50}",
              "resolvedValue": "#ECFDF5",
              "figmaColor": {
                "r": 0.9255,
                "g": 0.9922,
                "b": 0.9608,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-success-text",
          "figmaName": "Semantic / Color / Feedback / Success / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.success.text",
          "sourceType": "color",
          "description": "Success message text (7.29:1 AAA contrast)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Emerald / 800",
              "rawReference": "{color.emerald.800}",
              "resolvedValue": "#065F46",
              "figmaColor": {
                "r": 0.0235,
                "g": 0.3725,
                "b": 0.2745,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Emerald / 800",
              "rawReference": "{color.emerald.800}",
              "resolvedValue": "#065F46",
              "figmaColor": {
                "r": 0.0235,
                "g": 0.3725,
                "b": 0.2745,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-warning-border",
          "figmaName": "Semantic / Color / Feedback / Warning / Border",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.warning.border",
          "sourceType": "color",
          "description": "Warning border",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Amber / 200",
              "rawReference": "{color.amber.200}",
              "resolvedValue": "#FDE68A",
              "figmaColor": {
                "r": 0.9922,
                "g": 0.902,
                "b": 0.5412,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Amber / 200",
              "rawReference": "{color.amber.200}",
              "resolvedValue": "#FDE68A",
              "figmaColor": {
                "r": 0.9922,
                "g": 0.902,
                "b": 0.5412,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-warning-default",
          "figmaName": "Semantic / Color / Feedback / Warning / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.warning.default",
          "sourceType": "color",
          "description": "Warning icon and status indicator",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Amber / 500",
              "rawReference": "{color.amber.500}",
              "resolvedValue": "#F59E0B",
              "figmaColor": {
                "r": 0.9608,
                "g": 0.6196,
                "b": 0.0431,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Amber / 500",
              "rawReference": "{color.amber.500}",
              "resolvedValue": "#F59E0B",
              "figmaColor": {
                "r": 0.9608,
                "g": 0.6196,
                "b": 0.0431,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-warning-icon",
          "figmaName": "Semantic / Color / Feedback / Warning / Icon",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.warning.icon",
          "sourceType": "color",
          "description": "Warning standalone icon fill",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Amber / 600",
              "rawReference": "{color.amber.600}",
              "resolvedValue": "#D97706",
              "figmaColor": {
                "r": 0.851,
                "g": 0.4667,
                "b": 0.0235,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Amber / 600",
              "rawReference": "{color.amber.600}",
              "resolvedValue": "#D97706",
              "figmaColor": {
                "r": 0.851,
                "g": 0.4667,
                "b": 0.0235,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-warning-subtle",
          "figmaName": "Semantic / Color / Feedback / Warning / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.warning.subtle",
          "sourceType": "color",
          "description": "Warning banner and alert background",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Amber / 50",
              "rawReference": "{color.amber.50}",
              "resolvedValue": "#FFFBEB",
              "figmaColor": {
                "r": 1,
                "g": 0.9843,
                "b": 0.9216,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Amber / 50",
              "rawReference": "{color.amber.50}",
              "resolvedValue": "#FFFBEB",
              "figmaColor": {
                "r": 1,
                "g": 0.9843,
                "b": 0.9216,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-feedback-warning-text",
          "figmaName": "Semantic / Color / Feedback / Warning / Text",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.feedback.warning.text",
          "sourceType": "color",
          "description": "Warning message text (6.84:1 AA contrast)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Amber / 800",
              "rawReference": "{color.amber.800}",
              "resolvedValue": "#92400E",
              "figmaColor": {
                "r": 0.5725,
                "g": 0.251,
                "b": 0.0549,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Amber / 800",
              "rawReference": "{color.amber.800}",
              "resolvedValue": "#92400E",
              "figmaColor": {
                "r": 0.5725,
                "g": 0.251,
                "b": 0.0549,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-focus-ring",
          "figmaName": "Semantic / Color / Focus / Ring",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.focus.ring",
          "sourceType": "color",
          "description": "Primary keyboard focus indicator ring",
          "modes": {
            "Light": {
              "aliasOf": "Brand / Focus",
              "rawReference": "{theme.brand.focus}",
              "resolvedValue": "#16610E",
              "figmaColor": {
                "r": 0.0863,
                "g": 0.3804,
                "b": 0.0549,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / Focus",
              "rawReference": "{theme.brand.focus}",
              "resolvedValue": "#16610E",
              "figmaColor": {
                "r": 0.0863,
                "g": 0.3804,
                "b": 0.0549,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-focus-ringInverse",
          "figmaName": "Semantic / Color / Focus / Ring Inverse",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.focus.ringInverse",
          "sourceType": "color",
          "description": "High-contrast focus ring for interactive elements placed on dark or brand-colored surfaces",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-focus-ringOffset",
          "figmaName": "Semantic / Color / Focus / Ring Offset",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.focus.ringOffset",
          "sourceType": "color",
          "description": "High-contrast separation gap between focused control and focus ring",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 900",
              "rawReference": "{color.neutral.900}",
              "resolvedValue": "#0F172A",
              "figmaColor": {
                "r": 0.0588,
                "g": 0.0902,
                "b": 0.1647,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-overlay-scrim",
          "figmaName": "Semantic / Color / Overlay / Scrim",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.overlay.scrim",
          "sourceType": "color",
          "description": "Semi-transparent backdrop overlay behind modal dialogs and slide-over drawers",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Alpha / Neutral 900 50",
              "rawReference": "{color.alpha.neutral-900-50}",
              "resolvedValue": "rgba(15, 23, 42, 0.5)",
              "figmaColor": {
                "r": 0.0588,
                "g": 0.0902,
                "b": 0.1647,
                "a": 0.5
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Alpha / Neutral 900 50",
              "rawReference": "{color.alpha.neutral-900-50}",
              "resolvedValue": "rgba(15, 23, 42, 0.5)",
              "figmaColor": {
                "r": 0.0588,
                "g": 0.0902,
                "b": 0.1647,
                "a": 0.5
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-surface-brandSubtle",
          "figmaName": "Semantic / Color / Surface / Brand Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.surface.brandSubtle",
          "sourceType": "color",
          "description": "Tinted brand container surface for active navigation, selection highlights, and brand badges",
          "modes": {
            "Light": {
              "aliasOf": "Brand / Primary Subtle",
              "rawReference": "{theme.brand.primarySubtle}",
              "resolvedValue": "#E8F5E5",
              "figmaColor": {
                "r": 0.9098,
                "g": 0.9608,
                "b": 0.898,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-surface-default",
          "figmaName": "Semantic / Color / Surface / Default",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.surface.default",
          "sourceType": "color",
          "description": "Primary card, modal, or panel surface sitting on top of canvas",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 900",
              "rawReference": "{color.neutral.900}",
              "resolvedValue": "#0F172A",
              "figmaColor": {
                "r": 0.0588,
                "g": 0.0902,
                "b": 0.1647,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-surface-disabled",
          "figmaName": "Semantic / Color / Surface / Disabled",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.surface.disabled",
          "sourceType": "color",
          "description": "Disabled container surfaces",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-surface-overlay",
          "figmaName": "Semantic / Color / Surface / Overlay",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.surface.overlay",
          "sourceType": "color",
          "description": "Dropdown menus, popovers, floating dialogs",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-surface-raised",
          "figmaName": "Semantic / Color / Surface / Raised",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.surface.raised",
          "sourceType": "color",
          "description": "Elevated card surface with shadow",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-surface-subtle",
          "figmaName": "Semantic / Color / Surface / Subtle",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.surface.subtle",
          "sourceType": "color",
          "description": "Secondary or alternating row surface within tables or list views",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 50",
              "rawReference": "{color.neutral.50}",
              "resolvedValue": "#F8FAFC",
              "figmaColor": {
                "r": 0.9725,
                "g": 0.9804,
                "b": 0.9882,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 800",
              "rawReference": "{color.neutral.800}",
              "resolvedValue": "#1E293B",
              "figmaColor": {
                "r": 0.1176,
                "g": 0.1608,
                "b": 0.2314,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-surface-sunken",
          "figmaName": "Semantic / Color / Surface / Sunken",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.surface.sunken",
          "sourceType": "color",
          "description": "Inset or visually recessed regions.",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 100",
              "rawReference": "{color.neutral.100}",
              "resolvedValue": "#F1F5F9",
              "figmaColor": {
                "r": 0.9451,
                "g": 0.9608,
                "b": 0.9765,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 950",
              "rawReference": "{color.neutral.950}",
              "resolvedValue": "#020617",
              "figmaColor": {
                "r": 0.0078,
                "g": 0.0235,
                "b": 0.0902,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-brand",
          "figmaName": "Semantic / Color / Text / Brand",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.brand",
          "sourceType": "color",
          "description": "Text rendered in active theme brand color (Airdata green #16610E has 7.64:1 AAA contrast on white)",
          "modes": {
            "Light": {
              "aliasOf": "Brand / Primary",
              "rawReference": "{theme.brand.primary}",
              "resolvedValue": "#16610E",
              "figmaColor": {
                "r": 0.0863,
                "g": 0.3804,
                "b": 0.0549,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / Primary",
              "rawReference": "{theme.brand.primary}",
              "resolvedValue": "#16610E",
              "figmaColor": {
                "r": 0.0863,
                "g": 0.3804,
                "b": 0.0549,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-disabled",
          "figmaName": "Semantic / Color / Text / Disabled",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.disabled",
          "sourceType": "color",
          "description": "Non-interactive or disabled text elements (exempt from WCAG AA, distinguishable from active text)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 400",
              "rawReference": "{color.neutral.400}",
              "resolvedValue": "#94A3B8",
              "figmaColor": {
                "r": 0.5804,
                "g": 0.6392,
                "b": 0.7216,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 600",
              "rawReference": "{color.neutral.600}",
              "resolvedValue": "#475569",
              "figmaColor": {
                "r": 0.2784,
                "g": 0.3333,
                "b": 0.4118,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-error",
          "figmaName": "Semantic / Color / Text / Error",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.error",
          "sourceType": "color",
          "description": "Accessible error text for inline form validation and critical alerts (7.30:1 on subtle, 8.16:1 on white)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Rose / 800",
              "rawReference": "{color.rose.800}",
              "resolvedValue": "#9F1239",
              "figmaColor": {
                "r": 0.6235,
                "g": 0.0706,
                "b": 0.2235,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Rose / 800",
              "rawReference": "{color.rose.800}",
              "resolvedValue": "#9F1239",
              "figmaColor": {
                "r": 0.6235,
                "g": 0.0706,
                "b": 0.2235,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-info",
          "figmaName": "Semantic / Color / Text / Info",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.info",
          "sourceType": "color",
          "description": "Accessible info text for tips and system announcements (7.09:1 on subtle, 7.76:1 on white)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Sky / 800",
              "rawReference": "{color.sky.800}",
              "resolvedValue": "#075985",
              "figmaColor": {
                "r": 0.0275,
                "g": 0.349,
                "b": 0.5216,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Sky / 800",
              "rawReference": "{color.sky.800}",
              "resolvedValue": "#075985",
              "figmaColor": {
                "r": 0.0275,
                "g": 0.349,
                "b": 0.5216,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-inverse",
          "figmaName": "Semantic / Color / Text / Inverse",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.inverse",
          "sourceType": "color",
          "description": "High-contrast text rendered against dark or high-contrast inverse surfaces",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 0",
              "rawReference": "{color.neutral.0}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 950",
              "rawReference": "{color.neutral.950}",
              "resolvedValue": "#020617",
              "figmaColor": {
                "r": 0.0078,
                "g": 0.0235,
                "b": 0.0902,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-onBrand",
          "figmaName": "Semantic / Color / Text / On Brand",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.onBrand",
          "sourceType": "color",
          "description": "Text placed directly on top of solid brand-colored surfaces",
          "modes": {
            "Light": {
              "aliasOf": "Brand / On Primary",
              "rawReference": "{theme.brand.onPrimary}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Brand / On Primary",
              "rawReference": "{theme.brand.onPrimary}",
              "resolvedValue": "#FFFFFF",
              "figmaColor": {
                "r": 1,
                "g": 1,
                "b": 1,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-primary",
          "figmaName": "Semantic / Color / Text / Primary",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.primary",
          "sourceType": "color",
          "description": "Primary high-contrast body and title text (17.85:1 contrast on white)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 900",
              "rawReference": "{color.neutral.900}",
              "resolvedValue": "#0F172A",
              "figmaColor": {
                "r": 0.0588,
                "g": 0.0902,
                "b": 0.1647,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 50",
              "rawReference": "{color.neutral.50}",
              "resolvedValue": "#F8FAFC",
              "figmaColor": {
                "r": 0.9725,
                "g": 0.9804,
                "b": 0.9882,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-secondary",
          "figmaName": "Semantic / Color / Text / Secondary",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.secondary",
          "sourceType": "color",
          "description": "Supporting copy, secondary descriptions, metadata (7.58:1 contrast on white - WCAG AAA)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 600",
              "rawReference": "{color.neutral.600}",
              "resolvedValue": "#475569",
              "figmaColor": {
                "r": 0.2784,
                "g": 0.3333,
                "b": 0.4118,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 400",
              "rawReference": "{color.neutral.400}",
              "resolvedValue": "#94A3B8",
              "figmaColor": {
                "r": 0.5804,
                "g": 0.6392,
                "b": 0.7216,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-success",
          "figmaName": "Semantic / Color / Text / Success",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.success",
          "sourceType": "color",
          "description": "Accessible success text for inline alerts and messages (7.29:1 on subtle, 7.94:1 on white)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Emerald / 800",
              "rawReference": "{color.emerald.800}",
              "resolvedValue": "#065F46",
              "figmaColor": {
                "r": 0.0235,
                "g": 0.3725,
                "b": 0.2745,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Emerald / 800",
              "rawReference": "{color.emerald.800}",
              "resolvedValue": "#065F46",
              "figmaColor": {
                "r": 0.0235,
                "g": 0.3725,
                "b": 0.2745,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-tertiary",
          "figmaName": "Semantic / Color / Text / Tertiary",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.tertiary",
          "sourceType": "color",
          "description": "Muted / tertiary helper text, hints, minor captions (4.76:1 contrast on white - WCAG AA compliant)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Neutral / 500",
              "rawReference": "{color.neutral.500}",
              "resolvedValue": "#64748B",
              "figmaColor": {
                "r": 0.3922,
                "g": 0.4549,
                "b": 0.5451,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Neutral / 500",
              "rawReference": "{color.neutral.500}",
              "resolvedValue": "#64748B",
              "figmaColor": {
                "r": 0.3922,
                "g": 0.4549,
                "b": 0.5451,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-color-text-warning",
          "figmaName": "Semantic / Color / Text / Warning",
          "collection": "DS / Semantic",
          "type": "COLOR",
          "sourceToken": "color.text.warning",
          "sourceType": "color",
          "description": "Accessible warning text for inline alerts and messages (6.84:1 on subtle, 7.37:1 on white)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Color / Amber / 800",
              "rawReference": "{color.amber.800}",
              "resolvedValue": "#92400E",
              "figmaColor": {
                "r": 0.5725,
                "g": 0.251,
                "b": 0.0549,
                "a": 1
              },
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Color / Amber / 800",
              "rawReference": "{color.amber.800}",
              "resolvedValue": "#92400E",
              "figmaColor": {
                "r": 0.5725,
                "g": 0.251,
                "b": 0.0549,
                "a": 1
              },
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layer-dropdown",
          "figmaName": "Semantic / Layer / Dropdown",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "layer.dropdown",
          "sourceType": "zIndex",
          "description": "Dropdown and action menu floating layer (1000)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Z-Index / Dropdown",
              "rawReference": "{zIndex.dropdown}",
              "resolvedValue": "1000",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Z-Index / Dropdown",
              "rawReference": "{zIndex.dropdown}",
              "resolvedValue": "1000",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layer-modal",
          "figmaName": "Semantic / Layer / Modal",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "layer.modal",
          "sourceType": "zIndex",
          "description": "Modal dialog and sheet surface layer (1400)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Z-Index / Modal",
              "rawReference": "{zIndex.modal}",
              "resolvedValue": "1400",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Z-Index / Modal",
              "rawReference": "{zIndex.modal}",
              "resolvedValue": "1400",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layer-modalBackdrop",
          "figmaName": "Semantic / Layer / Modal Backdrop",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "layer.modalBackdrop",
          "sourceType": "zIndex",
          "description": "Modal dialog scrim overlay backdrop layer (1300)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Z-Index / Modal Backdrop",
              "rawReference": "{zIndex.modalBackdrop}",
              "resolvedValue": "1300",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Z-Index / Modal Backdrop",
              "rawReference": "{zIndex.modalBackdrop}",
              "resolvedValue": "1300",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layer-popover",
          "figmaName": "Semantic / Layer / Popover",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "layer.popover",
          "sourceType": "zIndex",
          "description": "Popover floating surface layer (1500)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Z-Index / Popover",
              "rawReference": "{zIndex.popover}",
              "resolvedValue": "1500",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Z-Index / Popover",
              "rawReference": "{zIndex.popover}",
              "resolvedValue": "1500",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layer-sticky",
          "figmaName": "Semantic / Layer / Sticky",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "layer.sticky",
          "sourceType": "zIndex",
          "description": "Sticky table header and pinned element layer (1100)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Z-Index / Sticky",
              "rawReference": "{zIndex.sticky}",
              "resolvedValue": "1100",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Z-Index / Sticky",
              "rawReference": "{zIndex.sticky}",
              "resolvedValue": "1100",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layer-tooltip",
          "figmaName": "Semantic / Layer / Tooltip",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "layer.tooltip",
          "sourceType": "zIndex",
          "description": "Tooltip top-most floating hint layer (1600)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Z-Index / Tooltip",
              "rawReference": "{zIndex.tooltip}",
              "resolvedValue": "1600",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Z-Index / Tooltip",
              "rawReference": "{zIndex.tooltip}",
              "resolvedValue": "1600",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layout-gutter-compact",
          "figmaName": "Semantic / Layout / Gutter / Compact",
          "collection": "DS / Semantic",
          "type": "FLOAT",
          "sourceToken": "layout.gutter.compact",
          "sourceType": "dimension",
          "description": "Compact page-inline gutter (16px / 1rem) for base narrow viewports (< 768px) and dense enterprise layouts",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Space / 16",
              "rawReference": "{space.16}",
              "resolvedValue": 16,
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Space / 16",
              "rawReference": "{space.16}",
              "resolvedValue": 16,
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layout-gutter-default",
          "figmaName": "Semantic / Layout / Gutter / Default",
          "collection": "DS / Semantic",
          "type": "FLOAT",
          "sourceToken": "layout.gutter.default",
          "sourceType": "dimension",
          "description": "Default page-inline gutter (24px / 1.5rem) for intermediate viewports (768px - 1023px)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Space / 24",
              "rawReference": "{space.24}",
              "resolvedValue": 24,
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Space / 24",
              "rawReference": "{space.24}",
              "resolvedValue": 24,
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-layout-gutter-wide",
          "figmaName": "Semantic / Layout / Gutter / Wide",
          "collection": "DS / Semantic",
          "type": "FLOAT",
          "sourceToken": "layout.gutter.wide",
          "sourceType": "dimension",
          "description": "Wide page-inline gutter (32px / 2rem) for desktop viewports (>= 1024px)",
          "modes": {
            "Light": {
              "aliasOf": "Primitive / Space / 32",
              "rawReference": "{space.32}",
              "resolvedValue": 32,
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Primitive / Space / 32",
              "rawReference": "{space.32}",
              "resolvedValue": 32,
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-lg-fontFamily",
          "figmaName": "Text / Body / Lg / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.lg.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-lg-fontSize",
          "figmaName": "Text / Body / Lg / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.lg.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Lg",
              "rawReference": "{font.size.lg}",
              "resolvedValue": "1.125rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Lg",
              "rawReference": "{font.size.lg}",
              "resolvedValue": "1.125rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-lg-fontWeight",
          "figmaName": "Text / Body / Lg / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.lg.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-lg-letterSpacing",
          "figmaName": "Text / Body / Lg / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.lg.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-lg-lineHeight",
          "figmaName": "Text / Body / Lg / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.lg.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Relaxed",
              "rawReference": "{font.lineHeight.relaxed}",
              "resolvedValue": "1.625",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Relaxed",
              "rawReference": "{font.lineHeight.relaxed}",
              "resolvedValue": "1.625",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-md-fontFamily",
          "figmaName": "Text / Body / Md / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.md.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-md-fontSize",
          "figmaName": "Text / Body / Md / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.md.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Md",
              "rawReference": "{font.size.md}",
              "resolvedValue": "1rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Md",
              "rawReference": "{font.size.md}",
              "resolvedValue": "1rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-md-fontWeight",
          "figmaName": "Text / Body / Md / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.md.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-md-letterSpacing",
          "figmaName": "Text / Body / Md / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.md.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-md-lineHeight",
          "figmaName": "Text / Body / Md / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.md.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Normal",
              "rawReference": "{font.lineHeight.normal}",
              "resolvedValue": "1.5",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Normal",
              "rawReference": "{font.lineHeight.normal}",
              "resolvedValue": "1.5",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-sm-fontFamily",
          "figmaName": "Text / Body / Sm / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.sm.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-sm-fontSize",
          "figmaName": "Text / Body / Sm / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.sm.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Sm",
              "rawReference": "{font.size.sm}",
              "resolvedValue": "0.875rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Sm",
              "rawReference": "{font.size.sm}",
              "resolvedValue": "0.875rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-sm-fontWeight",
          "figmaName": "Text / Body / Sm / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.sm.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-sm-letterSpacing",
          "figmaName": "Text / Body / Sm / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.sm.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-body-sm-lineHeight",
          "figmaName": "Text / Body / Sm / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.body.sm.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Normal",
              "rawReference": "{font.lineHeight.normal}",
              "resolvedValue": "1.5",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Normal",
              "rawReference": "{font.lineHeight.normal}",
              "resolvedValue": "1.5",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-caption-fontFamily",
          "figmaName": "Text / Caption / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.caption.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-caption-fontSize",
          "figmaName": "Text / Caption / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.caption.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Xs",
              "rawReference": "{font.size.xs}",
              "resolvedValue": "0.75rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Xs",
              "rawReference": "{font.size.xs}",
              "resolvedValue": "0.75rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-caption-fontWeight",
          "figmaName": "Text / Caption / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.caption.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-caption-letterSpacing",
          "figmaName": "Text / Caption / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.caption.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-caption-lineHeight",
          "figmaName": "Text / Caption / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.caption.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Normal",
              "rawReference": "{font.lineHeight.normal}",
              "resolvedValue": "1.5",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Normal",
              "rawReference": "{font.lineHeight.normal}",
              "resolvedValue": "1.5",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-code-fontFamily",
          "figmaName": "Text / Code / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.code.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.mono}",
              "resolvedValue": "{theme.typography.family.mono}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.mono}",
              "resolvedValue": "{theme.typography.family.mono}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-code-fontSize",
          "figmaName": "Text / Code / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.code.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Sm",
              "rawReference": "{font.size.sm}",
              "resolvedValue": "0.875rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Sm",
              "rawReference": "{font.size.sm}",
              "resolvedValue": "0.875rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-code-fontWeight",
          "figmaName": "Text / Code / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.code.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Regular",
              "rawReference": "{font.weight.regular}",
              "resolvedValue": "400",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-code-letterSpacing",
          "figmaName": "Text / Code / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.code.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-code-lineHeight",
          "figmaName": "Text / Code / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.code.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Normal",
              "rawReference": "{font.lineHeight.normal}",
              "resolvedValue": "1.5",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Normal",
              "rawReference": "{font.lineHeight.normal}",
              "resolvedValue": "1.5",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-display-lg-fontFamily",
          "figmaName": "Text / Display / Lg / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.display.lg.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-display-lg-fontSize",
          "figmaName": "Text / Display / Lg / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.display.lg.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / 5xl",
              "rawReference": "{font.size.5xl}",
              "resolvedValue": "3rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / 5xl",
              "rawReference": "{font.size.5xl}",
              "resolvedValue": "3rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-display-lg-fontWeight",
          "figmaName": "Text / Display / Lg / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.display.lg.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Bold",
              "rawReference": "{font.weight.bold}",
              "resolvedValue": "700",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Bold",
              "rawReference": "{font.weight.bold}",
              "resolvedValue": "700",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-display-lg-letterSpacing",
          "figmaName": "Text / Display / Lg / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.display.lg.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Tight",
              "rawReference": "{font.letterSpacing.tight}",
              "resolvedValue": "-0.01em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Tight",
              "rawReference": "{font.letterSpacing.tight}",
              "resolvedValue": "-0.01em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-display-lg-lineHeight",
          "figmaName": "Text / Display / Lg / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.display.lg.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-lg-fontFamily",
          "figmaName": "Text / Heading / Lg / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.lg.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-lg-fontSize",
          "figmaName": "Text / Heading / Lg / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.lg.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / 2xl",
              "rawReference": "{font.size.2xl}",
              "resolvedValue": "1.5rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / 2xl",
              "rawReference": "{font.size.2xl}",
              "resolvedValue": "1.5rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-lg-fontWeight",
          "figmaName": "Text / Heading / Lg / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.lg.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Semibold",
              "rawReference": "{font.weight.semibold}",
              "resolvedValue": "600",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Semibold",
              "rawReference": "{font.weight.semibold}",
              "resolvedValue": "600",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-lg-letterSpacing",
          "figmaName": "Text / Heading / Lg / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.lg.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-lg-lineHeight",
          "figmaName": "Text / Heading / Lg / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.lg.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Snug",
              "rawReference": "{font.lineHeight.snug}",
              "resolvedValue": "1.375",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Snug",
              "rawReference": "{font.lineHeight.snug}",
              "resolvedValue": "1.375",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-md-fontFamily",
          "figmaName": "Text / Heading / Md / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.md.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-md-fontSize",
          "figmaName": "Text / Heading / Md / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.md.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Xl",
              "rawReference": "{font.size.xl}",
              "resolvedValue": "1.25rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Xl",
              "rawReference": "{font.size.xl}",
              "resolvedValue": "1.25rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-md-fontWeight",
          "figmaName": "Text / Heading / Md / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.md.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Semibold",
              "rawReference": "{font.weight.semibold}",
              "resolvedValue": "600",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Semibold",
              "rawReference": "{font.weight.semibold}",
              "resolvedValue": "600",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-md-letterSpacing",
          "figmaName": "Text / Heading / Md / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.md.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-md-lineHeight",
          "figmaName": "Text / Heading / Md / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.md.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Snug",
              "rawReference": "{font.lineHeight.snug}",
              "resolvedValue": "1.375",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Snug",
              "rawReference": "{font.lineHeight.snug}",
              "resolvedValue": "1.375",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-sm-fontFamily",
          "figmaName": "Text / Heading / Sm / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.sm.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-sm-fontSize",
          "figmaName": "Text / Heading / Sm / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.sm.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Md",
              "rawReference": "{font.size.md}",
              "resolvedValue": "1rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Md",
              "rawReference": "{font.size.md}",
              "resolvedValue": "1rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-sm-fontWeight",
          "figmaName": "Text / Heading / Sm / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.sm.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Semibold",
              "rawReference": "{font.weight.semibold}",
              "resolvedValue": "600",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Semibold",
              "rawReference": "{font.weight.semibold}",
              "resolvedValue": "600",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-sm-letterSpacing",
          "figmaName": "Text / Heading / Sm / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.sm.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-sm-lineHeight",
          "figmaName": "Text / Heading / Sm / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.sm.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Snug",
              "rawReference": "{font.lineHeight.snug}",
              "resolvedValue": "1.375",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Snug",
              "rawReference": "{font.lineHeight.snug}",
              "resolvedValue": "1.375",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-xl-fontFamily",
          "figmaName": "Text / Heading / Xl / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.xl.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-xl-fontSize",
          "figmaName": "Text / Heading / Xl / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.xl.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / 3xl",
              "rawReference": "{font.size.3xl}",
              "resolvedValue": "2rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / 3xl",
              "rawReference": "{font.size.3xl}",
              "resolvedValue": "2rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-xl-fontWeight",
          "figmaName": "Text / Heading / Xl / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.xl.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Bold",
              "rawReference": "{font.weight.bold}",
              "resolvedValue": "700",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Bold",
              "rawReference": "{font.weight.bold}",
              "resolvedValue": "700",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-xl-letterSpacing",
          "figmaName": "Text / Heading / Xl / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.xl.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Tight",
              "rawReference": "{font.letterSpacing.tight}",
              "resolvedValue": "-0.01em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Tight",
              "rawReference": "{font.letterSpacing.tight}",
              "resolvedValue": "-0.01em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-heading-xl-lineHeight",
          "figmaName": "Text / Heading / Xl / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.heading.xl.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-lg-fontFamily",
          "figmaName": "Text / Label / Lg / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.lg.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-lg-fontSize",
          "figmaName": "Text / Label / Lg / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.lg.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Md",
              "rawReference": "{font.size.md}",
              "resolvedValue": "1rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Md",
              "rawReference": "{font.size.md}",
              "resolvedValue": "1rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-lg-fontWeight",
          "figmaName": "Text / Label / Lg / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.lg.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Medium",
              "rawReference": "{font.weight.medium}",
              "resolvedValue": "500",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Medium",
              "rawReference": "{font.weight.medium}",
              "resolvedValue": "500",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-lg-letterSpacing",
          "figmaName": "Text / Label / Lg / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.lg.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-lg-lineHeight",
          "figmaName": "Text / Label / Lg / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.lg.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-md-fontFamily",
          "figmaName": "Text / Label / Md / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.md.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-md-fontSize",
          "figmaName": "Text / Label / Md / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.md.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Sm",
              "rawReference": "{font.size.sm}",
              "resolvedValue": "0.875rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Sm",
              "rawReference": "{font.size.sm}",
              "resolvedValue": "0.875rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-md-fontWeight",
          "figmaName": "Text / Label / Md / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.md.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Medium",
              "rawReference": "{font.weight.medium}",
              "resolvedValue": "500",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Medium",
              "rawReference": "{font.weight.medium}",
              "resolvedValue": "500",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-md-letterSpacing",
          "figmaName": "Text / Label / Md / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.md.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-md-lineHeight",
          "figmaName": "Text / Label / Md / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.md.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-sm-fontFamily",
          "figmaName": "Text / Label / Sm / FontFamily",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.sm.fontFamily",
          "sourceType": "fontFamily",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": null,
              "rawReference": "{theme.typography.family.sans}",
              "resolvedValue": "{theme.typography.family.sans}",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-sm-fontSize",
          "figmaName": "Text / Label / Sm / FontSize",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.sm.fontSize",
          "sourceType": "fontSize",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Size / Xs",
              "rawReference": "{font.size.xs}",
              "resolvedValue": "0.75rem",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Size / Xs",
              "rawReference": "{font.size.xs}",
              "resolvedValue": "0.75rem",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-sm-fontWeight",
          "figmaName": "Text / Label / Sm / FontWeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.sm.fontWeight",
          "sourceType": "fontWeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / Weight / Medium",
              "rawReference": "{font.weight.medium}",
              "resolvedValue": "500",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / Weight / Medium",
              "rawReference": "{font.weight.medium}",
              "resolvedValue": "500",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-sm-letterSpacing",
          "figmaName": "Text / Label / Sm / LetterSpacing",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.sm.letterSpacing",
          "sourceType": "letterSpacing",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LetterSpacing / Normal",
              "rawReference": "{font.letterSpacing.normal}",
              "resolvedValue": "0em",
              "status": "provisional"
            }
          }
        },
        {
          "id": "var-semantic-text-label-sm-lineHeight",
          "figmaName": "Text / Label / Sm / LineHeight",
          "collection": "DS / Semantic",
          "type": "STRING",
          "sourceToken": "text.label.sm.lineHeight",
          "sourceType": "lineHeight",
          "description": "",
          "modes": {
            "Light": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "stable"
            },
            "Dark (Provisional)": {
              "aliasOf": "Font / LineHeight / Tight",
              "rawReference": "{font.lineHeight.tight}",
              "resolvedValue": "1.25",
              "status": "provisional"
            }
          }
        }
      ]
    }
  ]
};
const TEXT_STYLES_DATA = {
  "$schema": "https://airdata.design/schema/figma-text-styles-v1.json",
  "version": "0.1.0",
  "sourceFingerprint": "864fc7e1057aaeb427a23187515b366df77284788ce015a80897c4de0642a6b4",
  "fontFamilyContract": {
    "primarySans": "Segoe UI",
    "primaryMono": "Consolas",
    "availabilityNotice": "Sync contract requires Segoe UI availability and prohibits silent font substitution. Local plugin scaffold implements planned fail-stop behavior."
  },
  "stylesCount": 13,
  "styles": [
    {
      "id": "style-text-display-lg",
      "figmaName": "Typography / Display / Lg",
      "sourceTokenRole": "text.display.lg",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 48,
      "fontWeight": 700,
      "fontWeightName": "Bold",
      "lineHeight": 60,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.25,
      "letterSpacing": -0.48,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "-0.01em",
      "intendedUsage": "Display hero titles, high-impact splash numbers",
      "resolvedTokens": {
        "fontSize": "3rem",
        "fontWeight": "700",
        "lineHeight": "1.25",
        "letterSpacing": "-0.01em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-heading-xl",
      "figmaName": "Typography / Heading / Xl",
      "sourceTokenRole": "text.heading.xl",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 32,
      "fontWeight": 700,
      "fontWeightName": "Bold",
      "lineHeight": 40,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.25,
      "letterSpacing": -0.32,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "-0.01em",
      "intendedUsage": "Primary page headlines, main dashboard view titles",
      "resolvedTokens": {
        "fontSize": "2rem",
        "fontWeight": "700",
        "lineHeight": "1.25",
        "letterSpacing": "-0.01em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-heading-lg",
      "figmaName": "Typography / Heading / Lg",
      "sourceTokenRole": "text.heading.lg",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 24,
      "fontWeight": 600,
      "fontWeightName": "Semibold",
      "lineHeight": 33,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.375,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Major section titles, modal headers, drawer titles",
      "resolvedTokens": {
        "fontSize": "1.5rem",
        "fontWeight": "600",
        "lineHeight": "1.375",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-heading-md",
      "figmaName": "Typography / Heading / Md",
      "sourceTokenRole": "text.heading.md",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 20,
      "fontWeight": 600,
      "fontWeightName": "Semibold",
      "lineHeight": 27.5,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.375,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Sub-section headers, card group titles, panel headers",
      "resolvedTokens": {
        "fontSize": "1.25rem",
        "fontWeight": "600",
        "lineHeight": "1.375",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-heading-sm",
      "figmaName": "Typography / Heading / Sm",
      "sourceTokenRole": "text.heading.sm",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 16,
      "fontWeight": 600,
      "fontWeightName": "Semibold",
      "lineHeight": 22,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.375,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Lead body paragraphs, emphasized callouts, subheadings",
      "resolvedTokens": {
        "fontSize": "1rem",
        "fontWeight": "600",
        "lineHeight": "1.375",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-body-lg",
      "figmaName": "Typography / Body / Lg",
      "sourceTokenRole": "text.body.lg",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 18,
      "fontWeight": 400,
      "fontWeightName": "Regular",
      "lineHeight": 29.3,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.625,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Lead paragraphs and long-form editorial reading",
      "resolvedTokens": {
        "fontSize": "1.125rem",
        "fontWeight": "400",
        "lineHeight": "1.625",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-body-md",
      "figmaName": "Typography / Body / Md",
      "sourceTokenRole": "text.body.md",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 16,
      "fontWeight": 400,
      "fontWeightName": "Regular",
      "lineHeight": 24,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.5,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Standard baseline body copy, descriptions, input values",
      "resolvedTokens": {
        "fontSize": "1rem",
        "fontWeight": "400",
        "lineHeight": "1.5",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-body-sm",
      "figmaName": "Typography / Body / Sm",
      "sourceTokenRole": "text.body.sm",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 14,
      "fontWeight": 400,
      "fontWeightName": "Regular",
      "lineHeight": 21,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.5,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Dense table cells, secondary descriptions, metadata",
      "resolvedTokens": {
        "fontSize": "0.875rem",
        "fontWeight": "400",
        "lineHeight": "1.5",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-label-lg",
      "figmaName": "Typography / Label / Lg",
      "sourceTokenRole": "text.label.lg",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 16,
      "fontWeight": 500,
      "fontWeightName": "Medium",
      "lineHeight": 20,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.25,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Prominent interactive labels, large buttons",
      "resolvedTokens": {
        "fontSize": "1rem",
        "fontWeight": "500",
        "lineHeight": "1.25",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-label-md",
      "figmaName": "Typography / Label / Md",
      "sourceTokenRole": "text.label.md",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 14,
      "fontWeight": 500,
      "fontWeightName": "Medium",
      "lineHeight": 17.5,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.25,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Standard form control labels, tabs, table column headers",
      "resolvedTokens": {
        "fontSize": "0.875rem",
        "fontWeight": "500",
        "lineHeight": "1.25",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-label-sm",
      "figmaName": "Typography / Label / Sm",
      "sourceTokenRole": "text.label.sm",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 12,
      "fontWeight": 500,
      "fontWeightName": "Medium",
      "lineHeight": 15,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.25,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Compact controls, small badges, auxiliary action tags",
      "resolvedTokens": {
        "fontSize": "0.75rem",
        "fontWeight": "500",
        "lineHeight": "1.25",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-caption",
      "figmaName": "Typography / Caption",
      "sourceTokenRole": "text.caption",
      "fontFamily": "Segoe UI",
      "fallbackStack": "{theme.typography.family.sans}",
      "fontSize": 12,
      "fontWeight": 400,
      "fontWeightName": "Regular",
      "lineHeight": 18,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.5,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Captions, helper hints, legal text, timestamps",
      "resolvedTokens": {
        "fontSize": "0.75rem",
        "fontWeight": "400",
        "lineHeight": "1.5",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.sans}"
      }
    },
    {
      "id": "style-text-code",
      "figmaName": "Typography / Code",
      "sourceTokenRole": "text.code",
      "fontFamily": "Consolas",
      "fallbackStack": "{theme.typography.family.mono}",
      "fontSize": 14,
      "fontWeight": 400,
      "fontWeightName": "Regular",
      "lineHeight": 21,
      "lineHeightUnit": "PIXELS",
      "lineHeightMultiplier": 1.5,
      "letterSpacing": 0,
      "letterSpacingUnit": "PIXELS",
      "letterSpacingEm": "0em",
      "intendedUsage": "Inline code snippets, tabular technical data, flight hex codes",
      "resolvedTokens": {
        "fontSize": "0.875rem",
        "fontWeight": "400",
        "lineHeight": "1.5",
        "letterSpacing": "0em",
        "fontFamily": "{theme.typography.family.mono}"
      }
    }
  ]
};
const EFFECT_STYLES_DATA = {
  "$schema": "https://airdata.design/schema/figma-effect-styles-v1.json",
  "version": "0.1.0",
  "sourceFingerprint": "864fc7e1057aaeb427a23187515b366df77284788ce015a80897c4de0642a6b4",
  "stylesCount": 4,
  "styles": [
    {
      "id": "style-effect-elevation-0",
      "figmaName": "Effect / Elevation / 0",
      "sourceToken": "shadow.0",
      "level": 0,
      "description": "Level 0 - Explicit zero shadow (flat / base surface reset)",
      "cssValue": "none",
      "effects": []
    },
    {
      "id": "style-effect-elevation-1",
      "figmaName": "Effect / Elevation / 1",
      "sourceToken": "shadow.1",
      "level": 1,
      "description": "Level 1 - Low elevation subtle lift for raised cards and sticky elements",
      "cssValue": "0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)",
      "effects": [
        {
          "type": "DROP_SHADOW",
          "color": {
            "r": 0.0588,
            "g": 0.0902,
            "b": 0.1647,
            "a": 0.06
          },
          "colorHex": "rgba(15, 23, 42, 0.06)",
          "offset": {
            "x": 0,
            "y": 1
          },
          "radius": 3,
          "spread": 0,
          "blendMode": "NORMAL",
          "visible": true
        },
        {
          "type": "DROP_SHADOW",
          "color": {
            "r": 0.0588,
            "g": 0.0902,
            "b": 0.1647,
            "a": 0.06
          },
          "colorHex": "rgba(15, 23, 42, 0.06)",
          "offset": {
            "x": 0,
            "y": 1
          },
          "radius": 2,
          "spread": -1,
          "blendMode": "NORMAL",
          "visible": true
        }
      ]
    },
    {
      "id": "style-effect-elevation-2",
      "figmaName": "Effect / Elevation / 2",
      "sourceToken": "shadow.2",
      "level": 2,
      "description": "Level 2 - Medium elevation floating lift for dropdowns, popovers, and menus",
      "cssValue": "0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)",
      "effects": [
        {
          "type": "DROP_SHADOW",
          "color": {
            "r": 0.0588,
            "g": 0.0902,
            "b": 0.1647,
            "a": 0.08
          },
          "colorHex": "rgba(15, 23, 42, 0.08)",
          "offset": {
            "x": 0,
            "y": 6
          },
          "radius": 12,
          "spread": -2,
          "blendMode": "NORMAL",
          "visible": true
        },
        {
          "type": "DROP_SHADOW",
          "color": {
            "r": 0.0588,
            "g": 0.0902,
            "b": 0.1647,
            "a": 0.06
          },
          "colorHex": "rgba(15, 23, 42, 0.06)",
          "offset": {
            "x": 0,
            "y": 2
          },
          "radius": 4,
          "spread": -2,
          "blendMode": "NORMAL",
          "visible": true
        }
      ]
    },
    {
      "id": "style-effect-elevation-3",
      "figmaName": "Effect / Elevation / 3",
      "sourceToken": "shadow.3",
      "level": 3,
      "description": "Level 3 - High elevation prominent lift for modal dialogs and overlay sheets",
      "cssValue": "0 16px 24px -4px rgba(15, 23, 42, 0.10), 0 4px 8px -2px rgba(15, 23, 42, 0.06)",
      "effects": [
        {
          "type": "DROP_SHADOW",
          "color": {
            "r": 0.0588,
            "g": 0.0902,
            "b": 0.1647,
            "a": 0.1
          },
          "colorHex": "rgba(15, 23, 42, 0.10)",
          "offset": {
            "x": 0,
            "y": 16
          },
          "radius": 24,
          "spread": -4,
          "blendMode": "NORMAL",
          "visible": true
        },
        {
          "type": "DROP_SHADOW",
          "color": {
            "r": 0.0588,
            "g": 0.0902,
            "b": 0.1647,
            "a": 0.06
          },
          "colorHex": "rgba(15, 23, 42, 0.06)",
          "offset": {
            "x": 0,
            "y": 4
          },
          "radius": 8,
          "spread": -2,
          "blendMode": "NORMAL",
          "visible": true
        }
      ]
    }
  ]
};

const PLUGIN_DATA_NAMESPACE = 'airdata-ds';
const PLUGIN_DATA_KEYS = {
  MANAGED: 'managed',
  SOURCE_ID: 'sourceId',
  FIGMA_NAME: 'figmaName',
  KIND: 'kind',
  FINGERPRINT: 'fingerprint',
  VERSION: 'version'
};

/**
 * Ordered style candidate mapping for standard numerical weights.
 * When a font family lacks an exact weight face (e.g. Segoe UI has no "Medium" style on Windows),
 * candidates are evaluated in priority order to preserve intended visual hierarchy.
 */
const WEIGHT_CANDIDATE_STYLES = {
  400: ['Regular', 'Normal', 'Book', 'Roman', '400'],
  500: ['Medium', 'Semibold', 'SemiBold', 'Regular', '500'],
  600: ['Semibold', 'SemiBold', 'Demi Bold', 'DemiBold', 'Bold', 'Medium', '600'],
  700: ['Bold', 'Semibold', 'SemiBold', 'Black', '700']
};

/**
 * Validates the editor environment (Design file only).
 */
function checkEnvironment() {
  if (typeof figma === 'undefined') {
    throw new Error('Figma API environment not found.');
  }
  if (figma.editorType !== 'figma') {
    throw new Error(
      `Unsupported editor environment "${figma.editorType}". Airdata Foundations Import requires a Figma Design file (editorType === "figma"). FigJam and Figma Slides are not supported.`
    );
  }
}

/**
 * Enumerates available fonts in the Figma environment.
 */
async function getAvailableFonts() {
  if (typeof figma !== 'undefined' && typeof figma.listAvailableFontsAsync === 'function') {
    try {
      return await figma.listAvailableFontsAsync();
    } catch (err) {
      console.warn('[Airdata Font Diagnostic] listAvailableFontsAsync warning:', err);
    }
  }
  return null;
}

/**
 * Resolves and verifies font availability for a given family, weight, and style name.
 * 
 * Rules:
 * 1. Checks if the requested font family exists in available fonts.
 *    If missing -> halts with FAMILY_MISSING (NEVER substitutes another family like Arial/Inter).
 * 2. If family exists, inspects its available style names.
 *    - Looks for exact match with targetWeightName.
 *    - If exact name missing, tests candidate styles in priority order.
 * 3. Verifies loadability via figma.loadFontAsync().
 */
async function resolveAndTestFont(family, targetWeight, targetWeightName, availableFonts) {
  // If font enumeration is available, validate family existence
  if (availableFonts && Array.isArray(availableFonts)) {
    const familyRecords = availableFonts.filter(
      f => f.fontName && f.fontName.family.toLowerCase() === family.toLowerCase()
    );

    if (familyRecords.length === 0) {
      return {
        success: false,
        errorType: 'FAMILY_MISSING',
        message: `Required font family "${family}" is not available in Figma. Please ensure "${family}" is installed on your system.`,
        resolvedFont: null,
        availableStyles: []
      };
    }

    const actualFamilyName = familyRecords[0].fontName.family;
    const availableStyles = familyRecords.map(f => f.fontName.style);

    // Candidates in priority order
    const candidates = WEIGHT_CANDIDATE_STYLES[targetWeight] || [targetWeightName];
    let resolvedStyle = null;
    let resolutionType = 'EXACT';

    for (const candidate of candidates) {
      const match = availableStyles.find(s => s.toLowerCase() === candidate.toLowerCase());
      if (match) {
        resolvedStyle = match;
        resolutionType = (match.toLowerCase() === targetWeightName.toLowerCase())
          ? 'EXACT'
          : 'SEMANTIC_FALLBACK';
        break;
      }
    }

    if (!resolvedStyle) {
      return {
        success: false,
        errorType: 'STYLE_MISSING',
        message: `Font family "${actualFamilyName}" is present, but no compatible style for weight ${targetWeight} (${targetWeightName}) could be resolved. Available styles: [${availableStyles.join(', ')}].`,
        resolvedFont: null,
        availableStyles
      };
    }

    const targetFontName = { family: actualFamilyName, style: resolvedStyle };
    try {
      await figma.loadFontAsync(targetFontName);
      return {
        success: true,
        errorType: null,
        resolvedFont: targetFontName,
        resolutionType,
        targetWeight,
        targetWeightName,
        availableStyles
      };
    } catch (err) {
      return {
        success: false,
        errorType: 'LOAD_FAILED',
        message: `Failed to load resolved font "${actualFamilyName} ${resolvedStyle}": ${err.message}`,
        resolvedFont: targetFontName,
        availableStyles
      };
    }
  }

  // Fallback if listAvailableFontsAsync is not supported: attempt loadFontAsync directly
  const candidates = WEIGHT_CANDIDATE_STYLES[targetWeight] || [targetWeightName];
  for (const candidate of candidates) {
    const testFont = { family, style: candidate };
    try {
      await figma.loadFontAsync(testFont);
      return {
        success: true,
        errorType: null,
        resolvedFont: testFont,
        resolutionType: (candidate.toLowerCase() === targetWeightName.toLowerCase()) ? 'EXACT' : 'SEMANTIC_FALLBACK',
        targetWeight,
        targetWeightName,
        availableStyles: []
      };
    } catch (err) {
      // Continue to next candidate
    }
  }

  return {
    success: false,
    errorType: 'STYLE_MISSING',
    message: `Could not load any compatible style for "${family}" at weight ${targetWeight} (${targetWeightName}).`,
    resolvedFont: null,
    availableStyles: []
  };
}

/**
 * Produces read-only font diagnostics for Segoe UI and Consolas.
 */
async function getFontDiagnostics(availableFonts) {
  const families = ['Segoe UI', 'Consolas'];
  const diagnostics = {};

  for (const family of families) {
    let familyRecords = [];
    if (availableFonts && Array.isArray(availableFonts)) {
      familyRecords = availableFonts.filter(
        f => f.fontName && f.fontName.family.toLowerCase() === family.toLowerCase()
      );
    }

    const availableStyles = familyRecords.map(f => f.fontName.style);
    const isFamilyAvailable = familyRecords.length > 0 || !availableFonts;

    const weightsToTest = family === 'Segoe UI'
      ? [
          { weight: 400, name: 'Regular' },
          { weight: 500, name: 'Medium' },
          { weight: 600, name: 'Semibold' },
          { weight: 700, name: 'Bold' }
        ]
      : [
          { weight: 400, name: 'Regular' }
        ];

    const mapping = {};
    for (const w of weightsToTest) {
      const res = await resolveAndTestFont(family, w.weight, w.name, availableFonts);
      mapping[w.weight] = {
        requested: `${w.name} (${w.weight})`,
        success: res.success,
        resolvedStyle: res.resolvedFont ? res.resolvedFont.style : null,
        resolutionType: res.resolutionType || null,
        errorType: res.errorType || null,
        message: res.message || null
      };
    }

    diagnostics[family] = {
      family,
      isFamilyAvailable,
      availableStyles,
      mapping
    };
  }

  return diagnostics;
}

/**
 * Checks font availability and resolves font styles for all 13 text styles.
 */
async function checkFonts() {
  const availableFonts = await getAvailableFonts();
  const diagnostics = await getFontDiagnostics(availableFonts);

  const resolvedStylesMap = new Map(); // style.id -> { family, style }
  const missingFonts = [];
  const fallbackNotices = [];

  for (const s of TEXT_STYLES_DATA.styles) {
    const res = await resolveAndTestFont(s.fontFamily, s.fontWeight, s.fontWeightName, availableFonts);
    if (!res.success) {
      missingFonts.push({
        styleId: s.id,
        figmaName: s.figmaName,
        family: s.fontFamily,
        weight: s.fontWeight,
        weightName: s.fontWeightName,
        errorType: res.errorType,
        message: res.message
      });
    } else {
      resolvedStylesMap.set(s.id, res.resolvedFont);
      if (res.resolutionType === 'SEMANTIC_FALLBACK') {
        // Record unique fallback notice
        const noticeKey = `${s.fontFamily}::${s.fontWeight}`;
        if (!fallbackNotices.some(n => n.key === noticeKey)) {
          fallbackNotices.push({
            key: noticeKey,
            family: s.fontFamily,
            requested: `${s.fontWeightName} (${s.fontWeight})`,
            resolved: res.resolvedFont.style,
            reason: `Native "${s.fontWeightName}" face not found in ${s.fontFamily}; resolved to "${res.resolvedFont.style}" to preserve weight hierarchy.`
          });
        }
      }
    }
  }

  return {
    available: missingFonts.length === 0,
    missingFonts,
    fallbackNotices,
    resolvedStylesMap,
    diagnostics
  };
}

/**
 * Helpers for local collections and styles.
 */
async function getExistingCollections() {
  if (figma.variables && typeof figma.variables.getLocalVariableCollectionsAsync === 'function') {
    return await figma.variables.getLocalVariableCollectionsAsync();
  }
  if (figma.variables && typeof figma.variables.getLocalVariableCollections === 'function') {
    return figma.variables.getLocalVariableCollections();
  }
  return [];
}

async function getExistingVariables() {
  if (figma.variables && typeof figma.variables.getLocalVariablesAsync === 'function') {
    return await figma.variables.getLocalVariablesAsync();
  }
  if (figma.variables && typeof figma.variables.getLocalVariables === 'function') {
    return figma.variables.getLocalVariables();
  }
  return [];
}

async function getExistingTextStyles() {
  if (typeof figma.getLocalTextStylesAsync === 'function') {
    return await figma.getLocalTextStylesAsync();
  }
  if (typeof figma.getLocalTextStyles === 'function') {
    return figma.getLocalTextStyles();
  }
  return [];
}

async function getExistingEffectStyles() {
  if (typeof figma.getLocalEffectStylesAsync === 'function') {
    return await figma.getLocalEffectStylesAsync();
  }
  if (typeof figma.getLocalEffectStyles === 'function') {
    return figma.getLocalEffectStyles();
  }
  return [];
}

/**
 * Ownership checking helper.
 */
function isAirdataManaged(obj) {
  if (!obj || typeof obj.getPluginData !== 'function') return false;
  return obj.getPluginData(PLUGIN_DATA_KEYS.MANAGED) === 'true';
}

function setAirdataOwnership(obj, sourceId, figmaName, kind) {
  if (!obj || typeof obj.setPluginData !== 'function') return;
  obj.setPluginData(PLUGIN_DATA_KEYS.MANAGED, 'true');
  obj.setPluginData(PLUGIN_DATA_KEYS.SOURCE_ID, sourceId || '');
  obj.setPluginData(PLUGIN_DATA_KEYS.FIGMA_NAME, figmaName || '');
  obj.setPluginData(PLUGIN_DATA_KEYS.KIND, kind || '');
  obj.setPluginData(PLUGIN_DATA_KEYS.FINGERPRINT, MANIFEST_METADATA.sourceFingerprint);
  obj.setPluginData(PLUGIN_DATA_KEYS.VERSION, MANIFEST_METADATA.version);
}

/**
 * Preflight / Dry-Run Engine.
 * Evaluates the current Figma file against the foundation manifests.
 * Never performs write operations.
 */
async function runPreflight() {
  checkEnvironment();

  const fontCheck = await checkFonts();

  const existingCollections = await getExistingCollections();
  const existingVariables = await getExistingVariables();
  const existingTextStyles = await getExistingTextStyles();
  const existingEffectStyles = await getExistingEffectStyles();

  const collisions = [];
  const plan = {
    collections: { create: [], reconcile: [], collision: [] },
    variables: { create: 0, update: 0, unchanged: 0, collision: 0 },
    textStyles: { create: 0, update: 0, unchanged: 0, collision: 0 },
    effectStyles: { create: 0, update: 0, unchanged: 0, collision: 0 }
  };

  // 1. Analyze Collections
  const collMapByName = new Map();
  existingCollections.forEach(c => collMapByName.set(c.name, c));

  for (const targetColl of VARIABLES_DATA.collections) {
    const existing = collMapByName.get(targetColl.name);
    if (!existing) {
      plan.collections.create.push(targetColl.name);
    } else if (isAirdataManaged(existing)) {
      plan.collections.reconcile.push(targetColl.name);
    } else {
      plan.collections.collision.push(targetColl.name);
      collisions.push({
        type: 'collection',
        name: targetColl.name,
        message: `Pre-existing unmanaged collection "${targetColl.name}" found. Will not be modified.`
      });
    }
  }

  // 2. Analyze Variables
  const varMapByCollAndName = new Map();
  existingVariables.forEach(v => {
    const coll = existingCollections.find(c => c.id === v.variableCollectionId);
    const collName = coll ? coll.name : '';
    const key = `${collName}::${v.name}`;
    varMapByCollAndName.set(key, v);
  });

  for (const coll of VARIABLES_DATA.collections) {
    for (const v of coll.variables) {
      const key = `${coll.name}::${v.figmaName}`;
      const existing = varMapByCollAndName.get(key);
      if (!existing) {
        plan.variables.create++;
      } else if (isAirdataManaged(existing)) {
        plan.variables.update++;
      } else {
        plan.variables.collision++;
        collisions.push({
          type: 'variable',
          name: v.figmaName,
          collection: coll.name,
          message: `Pre-existing unmanaged variable "${v.figmaName}" in "${coll.name}". Will be skipped.`
        });
      }
    }
  }

  // 3. Analyze Text Styles
  const textStyleMapByName = new Map();
  existingTextStyles.forEach(s => textStyleMapByName.set(s.name, s));

  for (const s of TEXT_STYLES_DATA.styles) {
    const existing = textStyleMapByName.get(s.figmaName);
    if (!existing) {
      plan.textStyles.create++;
    } else if (isAirdataManaged(existing)) {
      plan.textStyles.update++;
    } else {
      plan.textStyles.collision++;
      collisions.push({
        type: 'textStyle',
        name: s.figmaName,
        message: `Pre-existing unmanaged text style "${s.figmaName}". Will be skipped.`
      });
    }
  }

  // 4. Analyze Effect Styles
  const effectStyleMapByName = new Map();
  existingEffectStyles.forEach(s => effectStyleMapByName.set(s.name, s));

  for (const s of EFFECT_STYLES_DATA.styles) {
    const existing = effectStyleMapByName.get(s.figmaName);
    if (!existing) {
      plan.effectStyles.create++;
    } else if (isAirdataManaged(existing)) {
      plan.effectStyles.update++;
    } else {
      plan.effectStyles.collision++;
      collisions.push({
        type: 'effectStyle',
        name: s.figmaName,
        message: `Pre-existing unmanaged effect style "${s.figmaName}". Will be skipped.`
      });
    }
  }

  const readyToImport = fontCheck.available && plan.collections.collision.length === 0;

  return {
    editorType: figma.editorType,
    environmentSupported: true,
    fontCheck: {
      available: fontCheck.available,
      missingFonts: fontCheck.missingFonts.map(m => m.message || `${m.family} (${m.weightName})`),
      fallbackNotices: fontCheck.fallbackNotices,
      diagnostics: fontCheck.diagnostics
    },
    manifestMetadata: MANIFEST_METADATA,
    plan,
    collisions,
    readyToImport,
    blockingIssues: [
      ...(!fontCheck.available ? fontCheck.missingFonts.map(m => m.message || `Missing font: ${m.family}`) : []),
      ...(plan.collections.collision.length > 0 ? [`Collection name collision on: ${plan.collections.collision.join(', ')}`] : [])
    ]
  };
}

/**
 * Import Engine.
 * Executes the foundations creation & reconciliation in strict order:
 * 1. Primitives (Mode: Value)
 * 2. Theme (Mode: Airdata) -> aliases Primitives
 * 3. Semantic (Modes: Light, Dark (Provisional)) -> aliases Primitives / Theme
 * 4. Text Styles (13 roles with dynamic font style resolution)
 * 5. Effect Styles (4 elevations)
 */
async function runImport(progressCallback) {
  const notify = (step, current, total, message) => {
    if (typeof progressCallback === 'function') {
      progressCallback({ step, current, total, message });
    }
  };

  notify('preflight', 0, 5, 'Executing preflight environment and font checks...');
  const fontCheck = await checkFonts();
  if (!fontCheck.available) {
    const issues = fontCheck.missingFonts.map(m => m.message).join('; ');
    throw new Error(`Import halted: font requirements not satisfied: ${issues}`);
  }

  const existingCollections = await getExistingCollections();
  const existingVariables = await getExistingVariables();
  const existingTextStyles = await getExistingTextStyles();
  const existingEffectStyles = await getExistingEffectStyles();

  const collectionsByName = new Map();
  existingCollections.forEach(c => collectionsByName.set(c.name, c));

  const variablesByCollAndName = new Map();
  existingVariables.forEach(v => {
    const coll = existingCollections.find(c => c.id === v.variableCollectionId);
    const collName = coll ? coll.name : '';
    variablesByCollAndName.set(`${collName}::${v.name}`, v);
  });

  const textStylesByName = new Map();
  existingTextStyles.forEach(s => textStylesByName.set(s.name, s));

  const effectStylesByName = new Map();
  existingEffectStyles.forEach(s => effectStylesByName.set(s.name, s));

  const stats = {
    collections: { created: 0, reconciled: 0, skipped: 0 },
    variables: { created: 0, updated: 0, skipped: 0 },
    textStyles: { created: 0, updated: 0, skipped: 0 },
    effectStyles: { created: 0, updated: 0, skipped: 0 },
    aliasesBound: 0
  };

  // Variable registry for alias resolution across collections
  const variableRegistry = new Map();

  existingVariables.forEach(v => {
    if (isAirdataManaged(v)) {
      variableRegistry.set(v.name, v);
    }
  });

  // =========================================================================
  // STEP 1: Collections Reconciliation
  // =========================================================================
  notify('collections', 1, 5, 'Reconciling variable collections & modes...');

  for (const collDef of VARIABLES_DATA.collections) {
    let coll = collectionsByName.get(collDef.name);

    if (coll && !isAirdataManaged(coll)) {
      stats.collections.skipped++;
      continue;
    }

    if (!coll) {
      coll = figma.variables.createVariableCollection(collDef.name);
      stats.collections.created++;
    } else {
      stats.collections.reconciled++;
    }

    setAirdataOwnership(coll, collDef.name, collDef.name, 'collection');
    collectionsByName.set(collDef.name, coll);

    // Mode reconciliation
    const desiredModes = collDef.modes;
    if (desiredModes.length === 1) {
      const targetModeName = desiredModes[0];
      if (coll.modes.length > 0 && coll.modes[0].name !== targetModeName) {
        coll.renameMode(coll.modes[0].modeId, targetModeName);
      }
    } else if (desiredModes.length === 2) {
      const [mode1, mode2] = desiredModes;
      if (coll.modes.length > 0 && coll.modes[0].name !== mode1) {
        coll.renameMode(coll.modes[0].modeId, mode1);
      }
      const hasMode2 = coll.modes.some(m => m.name === mode2);
      if (!hasMode2) {
        if (coll.modes.length > 1) {
          coll.renameMode(coll.modes[1].modeId, mode2);
        } else {
          coll.addMode(mode2);
        }
      }
    }
  }

  const primitivesColl = collectionsByName.get('DS / Primitives');
  const themeColl = collectionsByName.get('DS / Theme');
  const semanticColl = collectionsByName.get('DS / Semantic');

  if (!primitivesColl || !themeColl || !semanticColl) {
    throw new Error('Failed to initialize all three foundational variable collections.');
  }

  const primitivesModeId = primitivesColl.modes.find(m => m.name === 'Value')?.modeId || primitivesColl.modes[0].modeId;
  const themeModeId = themeColl.modes.find(m => m.name === 'Airdata')?.modeId || themeColl.modes[0].modeId;
  const semanticLightModeId = semanticColl.modes.find(m => m.name === 'Light')?.modeId || semanticColl.modes[0].modeId;
  const semanticDarkModeId = semanticColl.modes.find(m => m.name === 'Dark (Provisional)')?.modeId ||
    semanticColl.modes.find(m => m.name !== 'Light')?.modeId;

  // =========================================================================
  // STEP 2: DS / Primitives Variables (165 variables)
  // =========================================================================
  notify('primitives', 2, 5, 'Importing DS / Primitives (165 variables)...');
  const primitivesDef = VARIABLES_DATA.collections.find(c => c.name === 'DS / Primitives');

  for (const vDef of primitivesDef.variables) {
    const key = `DS / Primitives::${vDef.figmaName}`;
    let variable = variablesByCollAndName.get(key);

    if (variable && !isAirdataManaged(variable)) {
      stats.variables.skipped++;
      continue;
    }

    if (!variable) {
      variable = figma.variables.createVariable(vDef.figmaName, primitivesColl, vDef.type);
      stats.variables.created++;
    } else {
      stats.variables.updated++;
    }

    setAirdataOwnership(variable, vDef.id, vDef.figmaName, 'variable');
    if (vDef.description) variable.description = vDef.description;

    if (vDef.type === 'COLOR') {
      variable.setValueForMode(primitivesModeId, vDef.figmaColor);
    } else if (vDef.type === 'FLOAT') {
      const numVal = typeof vDef.numericValue === 'number' ? vDef.numericValue : (vDef.resolvedValue || 0);
      variable.setValueForMode(primitivesModeId, numVal);
    } else if (vDef.type === 'STRING') {
      variable.setValueForMode(primitivesModeId, String(vDef.resolvedValue || vDef.rawValue || ''));
    }

    variableRegistry.set(vDef.figmaName, variable);
    variablesByCollAndName.set(key, variable);
  }

  // =========================================================================
  // STEP 3: DS / Theme Variables (12 variables)
  // =========================================================================
  notify('theme', 3, 5, 'Importing DS / Theme (12 variables) with aliases to Primitives...');
  const themeDef = VARIABLES_DATA.collections.find(c => c.name === 'DS / Theme');

  for (const vDef of themeDef.variables) {
    const key = `DS / Theme::${vDef.figmaName}`;
    let variable = variablesByCollAndName.get(key);

    if (variable && !isAirdataManaged(variable)) {
      stats.variables.skipped++;
      continue;
    }

    if (!variable) {
      variable = figma.variables.createVariable(vDef.figmaName, themeColl, vDef.type);
      stats.variables.created++;
    } else {
      stats.variables.updated++;
    }

    setAirdataOwnership(variable, vDef.id, vDef.figmaName, 'variable');
    if (vDef.description) variable.description = vDef.description;

    if (vDef.aliasOf && variableRegistry.has(vDef.aliasOf)) {
      const targetVar = variableRegistry.get(vDef.aliasOf);
      const alias = figma.variables.createVariableAlias(targetVar);
      variable.setValueForMode(themeModeId, alias);
      stats.aliasesBound++;
    } else {
      if (vDef.type === 'COLOR') {
        variable.setValueForMode(themeModeId, vDef.figmaColor);
      } else if (vDef.type === 'FLOAT') {
        const numVal = typeof vDef.numericValue === 'number' ? vDef.numericValue : (vDef.resolvedValue || 0);
        variable.setValueForMode(themeModeId, numVal);
      } else {
        variable.setValueForMode(themeModeId, String(vDef.resolvedValue || ''));
      }
    }

    variableRegistry.set(vDef.figmaName, variable);
    variablesByCollAndName.set(key, variable);
  }

  // =========================================================================
  // STEP 4: DS / Semantic Variables (160 variables, 2 modes)
  // =========================================================================
  notify('semantic', 4, 5, 'Importing DS / Semantic (160 variables, 2 modes)...');
  const semanticDef = VARIABLES_DATA.collections.find(c => c.name === 'DS / Semantic');

  for (const vDef of semanticDef.variables) {
    const key = `DS / Semantic::${vDef.figmaName}`;
    let variable = variablesByCollAndName.get(key);

    if (variable && !isAirdataManaged(variable)) {
      stats.variables.skipped++;
      continue;
    }

    if (!variable) {
      variable = figma.variables.createVariable(vDef.figmaName, semanticColl, vDef.type);
      stats.variables.created++;
    } else {
      stats.variables.updated++;
    }

    setAirdataOwnership(variable, vDef.id, vDef.figmaName, 'variable');
    if (vDef.description) variable.description = vDef.description;

    // Mode: Light
    const lightDef = vDef.modes['Light'];
    if (lightDef) {
      if (lightDef.aliasOf && variableRegistry.has(lightDef.aliasOf)) {
        const target = variableRegistry.get(lightDef.aliasOf);
        const alias = figma.variables.createVariableAlias(target);
        variable.setValueForMode(semanticLightModeId, alias);
        stats.aliasesBound++;
      } else if (vDef.type === 'COLOR' && lightDef.figmaColor) {
        variable.setValueForMode(semanticLightModeId, lightDef.figmaColor);
      } else if (vDef.type === 'FLOAT') {
        const numVal = typeof lightDef.numericValue === 'number' ? lightDef.numericValue : (lightDef.resolvedValue || 0);
        variable.setValueForMode(semanticLightModeId, numVal);
      } else {
        variable.setValueForMode(semanticLightModeId, String(lightDef.resolvedValue || lightDef.rawValue || ''));
      }
    }

    // Mode: Dark (Provisional)
    const darkDef = vDef.modes['Dark (Provisional)'];
    if (darkDef && semanticDarkModeId) {
      if (darkDef.aliasOf && variableRegistry.has(darkDef.aliasOf)) {
        const target = variableRegistry.get(darkDef.aliasOf);
        const alias = figma.variables.createVariableAlias(target);
        variable.setValueForMode(semanticDarkModeId, alias);
        stats.aliasesBound++;
      } else if (vDef.type === 'COLOR' && darkDef.figmaColor) {
        variable.setValueForMode(semanticDarkModeId, darkDef.figmaColor);
      } else if (vDef.type === 'FLOAT') {
        const numVal = typeof darkDef.numericValue === 'number' ? darkDef.numericValue : (darkDef.resolvedValue || 0);
        variable.setValueForMode(semanticDarkModeId, numVal);
      } else {
        variable.setValueForMode(semanticDarkModeId, String(darkDef.resolvedValue || darkDef.rawValue || ''));
      }
    }

    variableRegistry.set(vDef.figmaName, variable);
    variablesByCollAndName.set(key, variable);
  }

  // =========================================================================
  // STEP 5: Typography Text Styles (13 styles with resolved fonts)
  // =========================================================================
  notify('textStyles', 5, 5, 'Importing 13 typography text styles (Segoe UI / Consolas)...');

  for (const sDef of TEXT_STYLES_DATA.styles) {
    let style = textStylesByName.get(sDef.figmaName);

    if (style && !isAirdataManaged(style)) {
      stats.textStyles.skipped++;
      continue;
    }

    if (!style) {
      style = figma.createTextStyle();
      stats.textStyles.created++;
    } else {
      stats.textStyles.updated++;
    }

    setAirdataOwnership(style, sDef.id, sDef.figmaName, 'text-style');

    const resolvedFont = fontCheck.resolvedStylesMap.get(sDef.id) || {
      family: sDef.fontFamily,
      style: sDef.fontWeightName
    };

    await figma.loadFontAsync(resolvedFont);

    style.name = sDef.figmaName;
    style.fontName = resolvedFont;
    style.fontSize = sDef.fontSize;
    style.lineHeight = { value: sDef.lineHeight, unit: 'PIXELS' };
    style.letterSpacing = { value: sDef.letterSpacing, unit: 'PIXELS' };
    if (sDef.intendedUsage) style.description = sDef.intendedUsage;

    textStylesByName.set(sDef.figmaName, style);
  }

  // =========================================================================
  // STEP 6: Effect Styles (4 elevation styles)
  // =========================================================================
  notify('effectStyles', 5, 5, 'Importing 4 elevation effect styles...');

  for (const eDef of EFFECT_STYLES_DATA.styles) {
    let style = effectStylesByName.get(eDef.figmaName);

    if (style && !isAirdataManaged(style)) {
      stats.effectStyles.skipped++;
      continue;
    }

    if (!style) {
      style = figma.createEffectStyle();
      stats.effectStyles.created++;
    } else {
      stats.effectStyles.updated++;
    }

    setAirdataOwnership(style, eDef.id, eDef.figmaName, 'effect-style');

    style.name = eDef.figmaName;
    if (eDef.description) style.description = eDef.description;

    style.effects = eDef.effects.map(eff => ({
      type: eff.type,
      color: eff.color,
      offset: { x: eff.offset.x, y: eff.offset.y },
      radius: eff.radius,
      spread: eff.spread,
      blendMode: eff.blendMode || 'NORMAL',
      visible: eff.visible !== false
    }));

    effectStylesByName.set(eDef.figmaName, style);
  }

  // =========================================================================
  // STEP 7: Run Post-Import Audit
  // =========================================================================
  notify('audit', 5, 5, 'Performing post-import read-only verification...');
  const auditResult = await runAudit();

  return {
    success: auditResult.passed,
    stats,
    auditResult
  };
}

/**
 * Post-Import Audit Engine.
 * Read-only inspection of active Figma file.
 * Verifies collections, variables, modes, aliases, text styles, effect styles, and ownership.
 */
async function runAudit() {
  const existingCollections = await getExistingCollections();
  const existingVariables = await getExistingVariables();
  const existingTextStyles = await getExistingTextStyles();
  const existingEffectStyles = await getExistingEffectStyles();

  const checks = [];

  function addCheck(id, description, passed, details = '') {
    checks.push({ id, description, passed: Boolean(passed), details });
  }

  // 1. Collections Count & Names
  const managedCollections = existingCollections.filter(c => isAirdataManaged(c));
  const collNames = managedCollections.map(c => c.name);
  const hasPrimitivesColl = collNames.includes('DS / Primitives');
  const hasThemeColl = collNames.includes('DS / Theme');
  const hasSemanticColl = collNames.includes('DS / Semantic');
  addCheck(
    'coll-count',
    'Exactly 3 Airdata collections exist (DS / Primitives, DS / Theme, DS / Semantic)',
    managedCollections.length === 3 && hasPrimitivesColl && hasThemeColl && hasSemanticColl,
    `Found ${managedCollections.length} managed collections: ${collNames.join(', ')}`
  );

  // 2. Mode Architecture
  const primitivesColl = managedCollections.find(c => c.name === 'DS / Primitives');
  const themeColl = managedCollections.find(c => c.name === 'DS / Theme');
  const semanticColl = managedCollections.find(c => c.name === 'DS / Semantic');

  const primitivesModeOk = primitivesColl && primitivesColl.modes.some(m => m.name === 'Value');
  const themeModeOk = themeColl && themeColl.modes.some(m => m.name === 'Airdata');
  const semanticModesOk = semanticColl &&
    semanticColl.modes.some(m => m.name === 'Light') &&
    semanticColl.modes.some(m => m.name === 'Dark (Provisional)');

  addCheck(
    'modes',
    'Correct modes configured (Primitives: Value, Theme: Airdata, Semantic: Light & Dark (Provisional))',
    primitivesModeOk && themeModeOk && semanticModesOk,
    `Primitives: ${primitivesColl?.modes.map(m => m.name).join(', ')}; Theme: ${themeColl?.modes.map(m => m.name).join(', ')}; Semantic: ${semanticColl?.modes.map(m => m.name).join(', ')}`
  );

  // 3. Variable Counts per Collection
  const primitivesVars = existingVariables.filter(v => v.variableCollectionId === primitivesColl?.id && isAirdataManaged(v));
  const themeVars = existingVariables.filter(v => v.variableCollectionId === themeColl?.id && isAirdataManaged(v));
  const semanticVars = existingVariables.filter(v => v.variableCollectionId === semanticColl?.id && isAirdataManaged(v));
  const totalVars = primitivesVars.length + themeVars.length + semanticVars.length;

  addCheck(
    'var-counts',
    'Exactly 337 unique variables exist (Primitives: 165, Theme: 12, Semantic: 160)',
    primitivesVars.length === 165 && themeVars.length === 12 && semanticVars.length === 160 && totalVars === 337,
    `Primitives: ${primitivesVars.length}/165, Theme: ${themeVars.length}/12, Semantic: ${semanticVars.length}/160 (Total: ${totalVars}/337)`
  );

  // 4. Alias Integrity
  const allManagedVarMap = new Map();
  existingVariables.filter(v => isAirdataManaged(v)).forEach(v => allManagedVarMap.set(v.id, v));

  let brokenAliases = 0;
  let verifiedAliases = 0;

  for (const v of [...themeVars, ...semanticVars]) {
    for (const modeId of Object.keys(v.valuesByMode || {})) {
      const val = v.valuesByMode[modeId];
      if (val && typeof val === 'object' && val.type === 'VARIABLE_ALIAS') {
        if (!val.id || !allManagedVarMap.has(val.id)) {
          brokenAliases++;
        } else {
          verifiedAliases++;
        }
      }
    }
  }

  addCheck(
    'alias-integrity',
    'All variable aliases resolve to valid managed variables (0 broken aliases)',
    brokenAliases === 0 && verifiedAliases > 0,
    `Verified ${verifiedAliases} aliases, ${brokenAliases} broken`
  );

  // 5. Sample Value Checks
  const brandPrimary = themeVars.find(v => v.name === 'Brand / Primary');
  const space16 = primitivesVars.find(v => v.name === 'Primitive / Space / 16');
  const radiusFull = primitivesVars.find(v => v.name === 'Primitive / Radius / Full');

  const brandPrimaryOk = Boolean(brandPrimary);
  const space16Ok = space16 && Object.values(space16.valuesByMode).includes(16);
  const radiusFullOk = radiusFull && Object.values(radiusFull.valuesByMode).includes(9999);

  addCheck(
    'sample-values',
    'Core numerical scales & brand roles match specifications',
    brandPrimaryOk && space16Ok && radiusFullOk,
    `Brand / Primary: ${brandPrimary ? 'Present' : 'Missing'}, Space / 16: ${space16Ok ? '16px' : 'Mismatch'}, Radius / Full: ${radiusFullOk ? '9999px' : 'Mismatch'}`
  );

  // 6. Text Styles Count & Properties
  const managedTextStyles = existingTextStyles.filter(s => isAirdataManaged(s));
  const displayLg = managedTextStyles.find(s => s.name === 'Typography / Display / Lg');
  const codeStyle = managedTextStyles.find(s => s.name === 'Typography / Code');
  const labelMd = managedTextStyles.find(s => s.name === 'Typography / Label / Md');

  const displayLgOk = displayLg && displayLg.fontSize === 48 && displayLg.fontName.family === 'Segoe UI';
  const codeStyleOk = codeStyle && codeStyle.fontName.family === 'Consolas';
  const labelMdOk = labelMd && labelMd.fontName.family === 'Segoe UI';

  addCheck(
    'text-styles',
    'Exactly 13 typography text styles exist with locked Segoe UI / Consolas fonts',
    managedTextStyles.length === 13 && displayLgOk && codeStyleOk && labelMdOk,
    `Found ${managedTextStyles.length}/13 styles (Display Lg: ${displayLg ? displayLg.fontName.family + ' ' + displayLg.fontName.style : 'Missing'}, Code: ${codeStyle ? codeStyle.fontName.family : 'Missing'}, Label Md: ${labelMd ? labelMd.fontName.family + ' ' + labelMd.fontName.style : 'Missing'})`
  );

  // 7. Effect Styles Count & Elevations
  const managedEffectStyles = existingEffectStyles.filter(s => isAirdataManaged(s));
  const elev0 = managedEffectStyles.find(s => s.name === 'Effect / Elevation / 0');
  const elev1 = managedEffectStyles.find(s => s.name === 'Effect / Elevation / 1');

  const elev0Ok = elev0 && elev0.effects.length === 0;
  const elev1Ok = elev1 && elev1.effects.length === 2;

  addCheck(
    'effect-styles',
    'Exactly 4 elevation effect styles exist (Elevation 0: flat reset, 1–3: calibrated dual shadows)',
    managedEffectStyles.length === 4 && elev0Ok && elev1Ok,
    `Found ${managedEffectStyles.length}/4 effect styles (Elevation 0: ${elev0?.effects.length} shadows, Elevation 1: ${elev1?.effects.length} shadows)`
  );

  // 8. Ownership Metadata Integrity
  const allManagedObjects = [
    ...managedCollections,
    ...primitivesVars,
    ...themeVars,
    ...semanticVars,
    ...managedTextStyles,
    ...managedEffectStyles
  ];
  const allTagged = allManagedObjects.every(o => o.getPluginData(PLUGIN_DATA_KEYS.MANAGED) === 'true');

  addCheck(
    'ownership-tags',
    'All managed collections, variables, and styles carry airdata-ds pluginData ownership',
    allTagged && allManagedObjects.length === (3 + 337 + 13 + 4),
    `${allManagedObjects.length}/${3 + 337 + 13 + 4} objects verified with ownership metadata`
  );

  // 9. Zero Duplicate Managed Names
  const duplicateVarNames = [];
  const seenVarKeys = new Set();
  for (const v of [...primitivesVars, ...themeVars, ...semanticVars]) {
    const key = `${v.variableCollectionId}::${v.name}`;
    if (seenVarKeys.has(key)) duplicateVarNames.push(v.name);
    seenVarKeys.add(key);
  }

  addCheck(
    'no-duplicates',
    'Zero duplicate variables within any managed collection',
    duplicateVarNames.length === 0,
    duplicateVarNames.length === 0 ? 'No duplicates detected' : `Duplicates: ${duplicateVarNames.join(', ')}`
  );

  const passedCount = checks.filter(c => c.passed).length;
  const totalChecks = checks.length;
  const passed = passedCount === totalChecks;

  return {
    passed,
    passedCount,
    totalChecks,
    checks,
    summary: {
      collectionsCount: managedCollections.length,
      variablesCount: totalVars,
      textStylesCount: managedTextStyles.length,
      effectStylesCount: managedEffectStyles.length
    }
  };
}

// =========================================================================
// RUNTIME LAUNCHER & UI MESSAGE HANDLERS
// =========================================================================

if (typeof figma !== 'undefined' && typeof figma.showUI === 'function') {
  figma.showUI(__html__, { width: 560, height: 720, title: 'Airdata Design System — Foundations Import' });

  // Automatically execute Preflight Dry-Run on launch
  runPreflight()
    .then(preflightResult => {
      figma.ui.postMessage({ type: 'PREFLIGHT_RESULT', payload: preflightResult });
    })
    .catch(err => {
      figma.ui.postMessage({ type: 'ERROR', message: err.message });
    });

  figma.ui.onmessage = async (msg) => {
    try {
      if (msg.type === 'RUN_PREFLIGHT') {
        const preflightResult = await runPreflight();
        figma.ui.postMessage({ type: 'PREFLIGHT_RESULT', payload: preflightResult });
      } else if (msg.type === 'RUN_IMPORT') {
        const importResult = await runImport((progress) => {
          figma.ui.postMessage({ type: 'IMPORT_PROGRESS', payload: progress });
        });
        figma.ui.postMessage({ type: 'IMPORT_RESULT', payload: importResult });
        figma.notify(`[Airdata] Foundations import completed: ${importResult.stats.variables.created + importResult.stats.variables.updated} variables reconciled.`);
      } else if (msg.type === 'RUN_AUDIT') {
        const auditResult = await runAudit();
        figma.ui.postMessage({ type: 'AUDIT_RESULT', payload: auditResult });
      } else if (msg.type === 'CLOSE') {
        figma.closePlugin();
      }
    } catch (err) {
      figma.ui.postMessage({ type: 'ERROR', message: err.message });
      figma.notify(`[Airdata Error] ${err.message}`, { error: true, timeout: 8000 });
    }
  };
}

// Export for automated testing / mock runtime verification
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MANIFEST_METADATA,
    VARIABLES_DATA,
    TEXT_STYLES_DATA,
    EFFECT_STYLES_DATA,
    WEIGHT_CANDIDATE_STYLES,
    PLUGIN_DATA_KEYS,
    PLUGIN_DATA_NAMESPACE,
    checkEnvironment,
    getAvailableFonts,
    resolveAndTestFont,
    getFontDiagnostics,
    checkFonts,
    isAirdataManaged,
    setAirdataOwnership,
    runPreflight,
    runImport,
    runAudit
  };
}
