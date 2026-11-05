# Phase 06B.2C UI repair

Based on checkpoint `6997947a14a1de5b2d168715b3c373909d8a6454`.

The duplicate Navigation button declarations in the ERROR handler prevented the
entire inline UI script from parsing. The repair removes the repeated block and
allows the tab bar to wrap at the plugin's 580px width.

## Verified

- Reproduced the original `btnNavDryRun` duplicate-declaration syntax failure.
- Compiled all corrected inline scripts successfully.
- Executed the complete UI script with DOM mocks: tabs 1–8, blocked/passed Data
  Components preflight responses, Import dispatch, automatic/manual Audit,
  response rendering and ERROR button recovery passed.
- Re-ran the checkpoint runtime suite: **127 passed, 0 failed**.
- Compiled the existing `code.js`; confirmed its embedded data runtime exactly
  matches `figma-data-components-runtime.js` after trimming outer whitespace.
- Confirmed the manifest loads `ui.html` separately; `code.js` calls
  `figma.showUI(__html__)`. This UI-only repair does not require regenerating the
  runtime bundle. No build or locked foundation regeneration was performed.

## Pending

- The Playwright full-browser test is provided but could not run in the current
  executor: Chromium startup was denied at `socket()` (`Operation not permitted`).
  Actual tab bounds and layout at 420/580px remain unverified.
- Figma Desktop Dry Run → Import → Audit, visual review and edit/rerun remain
  pending. Mock UI responses are not Figma runtime results.
- This repair does not complete the approved Ant/Airdata Table, Form and icon pilot.
- No merge, publish, Icon migration or FINAL LOCK.

## Commands

```sh
node packages/design-system/scripts/verify-phase-06b2c.js
node packages/design-system/scripts/verify-figma-plugin-ui-vm.js
node packages/design-system/scripts/verify-figma-plugin-ui.js
```

The browser test requires Playwright available to Node and an installed Chromium.
Use `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to select a non-default executable.
The VM test uses only Node built-ins.
