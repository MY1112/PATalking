# Product UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the PATalking desktop shell as a polished frameless workbench with local scrolling, a clearer Model Settings experience, and custom window controls.

**Architecture:** Keep React responsible for presentation and UI state, keep AgentPlatformService as the application boundary, and expose only window-control commands through preload IPC. The root shell will use fixed viewport height with nested overflow containers; no Agent Runtime or Provider semantics change.

**Tech Stack:** Electron, Electron IPC, React, TypeScript, Vite, CSS Grid/Flexbox, Vitest, ESLint, Prettier.

---

### Task 1: Add testable window-control IPC contract

**Files:**

- Modify: `apps/desktop/src/main/main.ts`
- Modify: `apps/desktop/src/preload/preload.ts`
- Modify: `apps/desktop/src/shared/preload-api.d.ts`
- Create: `apps/desktop/src/main/window-controls.test.ts`

- [ ] **Step 1: Write failing tests for menu and window behavior boundaries**

Test the extracted pure command map or handler registration seam, not Electron internals. The test must verify the renderer-facing command names are exactly `minimize`, `toggleMaximize`, and `close`, and that no raw BrowserWindow object is exposed through preload types.

- [ ] **Step 2: Run the focused test**

Run: `npm.cmd test -- apps/desktop/src/main/window-controls.test.ts`

Expected: FAIL because the window-control API does not exist.

- [ ] **Step 3: Implement the minimal IPC surface**

Use `contextBridge.exposeInMainWorld` to expose:

```ts
window.patalking.window = {
  minimize: () => ipcRenderer.invoke('patalking:window:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('patalking:window:toggle-maximize'),
  close: () => ipcRenderer.invoke('patalking:window:close'),
  isMaximized: () => ipcRenderer.invoke('patalking:window:is-maximized'),
};
```

Register the matching `ipcMain.handle` callbacks against the current BrowserWindow, set `frame: false`, call `Menu.setApplicationMenu(null)`, and keep `autoHideMenuBar: true` as a fallback.

- [ ] **Step 4: Run typecheck and focused tests**

Run: `npm.cmd run typecheck; npm.cmd test -- apps/desktop/src/main/window-controls.test.ts`

Expected: PASS.

### Task 2: Replace the renderer shell with fixed viewport layout

**Files:**

- Modify: `apps/desktop/src/renderer/App.tsx`
- Modify: `apps/desktop/src/renderer/styles.css`
- Create: `apps/desktop/src/renderer/components/WindowTitleBar.tsx`
- Create: `apps/desktop/src/renderer/components/WindowTitleBar.test.tsx`

- [ ] **Step 1: Add a renderer test for title-bar controls**

Render `WindowTitleBar` with a mocked `window.patalking.window` API and assert that each visible control invokes the corresponding command once.

- [ ] **Step 2: Run the focused renderer test and confirm failure**

Run: `npm.cmd test -- apps/desktop/src/renderer/components/WindowTitleBar.test.tsx`

Expected: FAIL because the component and control API are missing.

- [ ] **Step 3: Implement `WindowTitleBar`**

Use a structure equivalent to:

```tsx
<header className="window-titlebar">
  <div className="window-drag-region">
    <span className="brand-mark">✦</span>
    <span className="window-title">PATalking</span>
    <span className="window-subtitle">PERSONAL AI WORKSPACE</span>
  </div>
  <div className="window-actions">
    <button aria-label="Minimize window" />
    <button aria-label="Maximize window" />
    <button aria-label="Close window" />
  </div>
</header>
```

Use `-webkit-app-region: drag` only on the drag region and `-webkit-app-region: no-drag` on buttons.

- [ ] **Step 4: Restructure `App` into title bar plus nested shell**

Render `WindowTitleBar` above the application layout. The root must have `height: 100vh; overflow: hidden`, while `.platform-layout`, `.sidebar`, and `.workspace` must have `min-height: 0`. The workspace must contain one `.workspace-scroll` child with `overflow-y: auto`; the sidebar must contain `.agent-list-scroll` with `overflow-y: auto`.

- [ ] **Step 5: Add clear visual hierarchy**

Update CSS so primary buttons use the accent gradient, secondary buttons use outlined surfaces, destructive actions use red text, and focus states have a visible 2–3px accent ring. Keep the existing domain components and callbacks unchanged.

- [ ] **Step 6: Run focused test, lint, and build**

Run: `npm.cmd test -- apps/desktop/src/renderer/components/WindowTitleBar.test.tsx; npm.cmd run lint; npm.cmd run build`

Expected: PASS.

### Task 3: Improve Model Settings information hierarchy and scrolling

**Files:**

- Modify: `apps/desktop/src/renderer/components/ModelSettingsPanel.tsx`
- Modify: `apps/desktop/src/renderer/model-settings.css`
- Modify: `apps/desktop/src/renderer/App.tsx`
- Create: `apps/desktop/src/renderer/components/ModelSettingsPanel.test.tsx`

- [ ] **Step 1: Write behavior tests for default-state visibility**

Cover:

```ts
expect(screen.getByText('Default')).toBeVisible();
expect(screen.getByRole('button', { name: 'Set as default' })).toBeVisible();
expect(screen.getByRole('button', { name: 'Add model profile' })).toBeVisible();
```

Also verify a demo fallback is visually labeled as development-only and a real profile has a distinct default action.

- [ ] **Step 2: Run the focused test to verify failure**

Run: `npm.cmd test -- apps/desktop/src/renderer/components/ModelSettingsPanel.test.tsx`

Expected: FAIL because the current compact layout and labels do not satisfy the new contract.

- [ ] **Step 3: Implement spacious Profile cards**

Each card should use a two-row layout: identity and provider metadata on the left; state badge and actions on the right. Use explicit button labels and a filled accent button for `Set as default`, while `Test connection` remains secondary.

- [ ] **Step 4: Add a scrollable settings surface**

Wrap the settings content in a `.settings-scroll` container with `overflow-y: auto`, `min-height: 0`, and bottom padding large enough to keep the Add Profile button reachable. Avoid `position: fixed` inside the settings content.

- [ ] **Step 5: Run focused test and format**

Run: `npm.cmd test -- apps/desktop/src/renderer/components/ModelSettingsPanel.test.tsx; npx.cmd prettier --write apps/desktop/src/renderer/components/ModelSettingsPanel.tsx apps/desktop/src/renderer/model-settings.css apps/desktop/src/renderer/App.tsx`

Expected: PASS.

### Task 4: Improve Agent workspace local scrolling and action reachability

**Files:**

- Modify: `apps/desktop/src/renderer/components/AgentSidebar.tsx`
- Modify: `apps/desktop/src/renderer/components/DynamicInputForm.tsx`
- Modify: `apps/desktop/src/renderer/components/ResultPanel.tsx`
- Modify: `apps/desktop/src/renderer/styles.css`

- [ ] **Step 1: Add stable accessibility labels to high-value controls**

Ensure refresh, create Agent, edit Agent, delete Agent, clear input, run Agent, and copy output have unique accessible names. Do not change service methods or execution semantics.

- [ ] **Step 2: Add local scroll containers**

The sidebar list, workspace content, dynamic form, and result body should be independently scrollable. The Run Agent button should remain in the input card footer and be reachable after the input section scrolls.

- [ ] **Step 3: Add responsive card behavior**

Use `grid-template-columns: minmax(0, 1fr) minmax(320px, 0.86fr)` above the narrow breakpoint and stack cards below it. Preserve `min-width: 0` on all grid children to prevent horizontal overflow.

- [ ] **Step 4: Run all UI-related tests**

Run: `npm.cmd test -- apps/desktop/src/application/agent-platform-service.test.ts apps/desktop/src/renderer/components/ModelSettingsPanel.test.tsx apps/desktop/src/renderer/components/WindowTitleBar.test.tsx`

Expected: PASS.

### Task 5: Document and verify the desktop UI redesign

**Files:**

- Modify: `docs/product-ui.md`
- Modify: `docs/superpowers/specs/2026-07-20-product-ui-redesign-design.md`

- [ ] **Step 1: Document the final shell and scroll ownership**

Record the final element that owns scrolling for each surface and the Electron menu/window policy in `docs/product-ui.md`.

- [ ] **Step 2: Run the complete verification suite**

Run:

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

Expected: all commands exit with code 0.

- [ ] **Step 3: Perform manual desktop verification**

Launch with `npm.cmd run dev` and verify the title bar controls, absence of the default menu, no document-level scrollbar, independent scrolling in sidebar/workspace/settings, visible primary buttons, and responsive stacking at a narrow window width.
