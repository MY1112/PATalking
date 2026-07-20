# PATalking Product UI Redesign

## Status

Approved design direction; implementation pending.

## Goals

- Replace the current browser-like page behavior with a desktop workbench.
- Keep the Electron window itself fixed with no document-level scrolling.
- Use independent scroll regions for Agent navigation, Agent workspace content, and Model Settings.
- Make primary actions visually obvious and preserve a clear action hierarchy.
- Replace the Electron default menu and native frame with a branded title bar.
- Keep UI behavior driven by existing Application Facade, AgentDefinition, Agent Runtime, and Model Management interfaces.

## Non-goals

- No changes to Agent Runtime execution semantics.
- No Tool, Memory, Workflow, or Plugin implementation.
- No new visual component framework.
- No remote assets or external UI service.

## Window and shell

Electron will use a frameless BrowserWindow with `frame: false` and `autoHideMenuBar: true`. The main process will register a minimal window-control IPC surface through preload:

- minimize
- maximize/restore
- close
- query maximized state if needed by the renderer

The renderer will render a custom title bar. Only the title-bar drag region is draggable; buttons and form controls are excluded from the drag region. The main process will also remove the application menu so the default Electron menu does not appear.

## Layout

```text
┌────────────────────────────────────────────────────────┐
│ custom title bar: brand · status · window controls     │ fixed
├──────────────────┬─────────────────────────────────────┤
│ Agent Sidebar    │ Workspace                            │
│ fixed width      │ local scroll                         │
│ local scroll     │                                     │
│                  │ Agent header                         │
│ Agent list       │ Input card      Result card           │
│                  │                                     │
│ Create Agent     │                                     │
└──────────────────┴─────────────────────────────────────┘
```

The root shell uses `height: 100vh` and `overflow: hidden`. The sidebar and workspace each use `min-height: 0` so their own overflow containers can scroll correctly inside CSS Grid/Flex layouts.

On wide windows, input and result cards are displayed side by side. On narrower windows they stack vertically inside the workspace scroll container. The title bar and sidebar footer remain visible while their content scrolls.

## Agent Sidebar

- Fixed visual hierarchy: workspace label, Agent count, refresh action, Agent list, create action.
- Agent list scrolls independently.
- Selected Agent has a strong accent border and background.
- Destructive delete action is visually separated from edit action.
- Empty, loading, and error states remain inside the sidebar rather than changing page height.

## Agent Workspace

- Workspace header identifies the current Agent and exposes edit as a secondary action.
- Input and result are separate cards with consistent spacing and clear headings.
- Run Agent is the primary action and remains reachable without page-level scrolling.
- Result content has its own overflow area for long outputs.
- Loading state uses a spinner and disables inputs/action controls.
- Error state appears near the workspace header and does not push the entire shell beyond the viewport.

## Model Settings

Model Settings becomes a full workspace view with its own scroll container.

- Profile cards use generous padding and clear separation between identity, provider/model metadata, status, and actions.
- The default Profile uses an accent badge and a prominent “Default” state.
- A non-default Profile exposes a primary “Set as default” action.
- Demo fallback is labeled as a development fallback/warning, not presented as a normal production model.
- Test connection uses a visible status result with success and failure styling.
- Profile creation/editing uses a spacious form panel with grouped fields.
- API Key field explicitly states that the value is stored only through secure storage.

## Visual language

- Dark desktop workbench with neutral charcoal surfaces.
- One indigo/violet accent for primary actions and selected states.
- Green is reserved for successful connection/execution states.
- Red is reserved for destructive actions and errors.
- Use 12–20px corner radii, 1px low-contrast borders, and restrained shadows.
- Avoid excessive uppercase labels; use them only for small section kickers.
- Buttons must have sufficient contrast, padding, and hover/focus states.

## Component boundaries

- `App` owns view state and delegates domain actions to `AgentPlatformService`.
- `AgentSidebar` renders Agent navigation and emits user intents.
- `ModelSettingsPanel` renders Profile management and emits Profile actions through the service.
- `WindowControls` renders title-bar controls and calls the preload API only.
- Main-process window behavior remains in `apps/desktop/src/main`.
- No Provider SDK, fetch call, storage implementation, or Agent-specific execution logic enters a React component.

## Verification

- TypeScript compilation must pass.
- Unit tests must pass unchanged except for new UI behavior tests where needed.
- Lint and Prettier checks must pass.
- Production build must pass.
- Manual verification must confirm:
  - no document-level scrollbar;
  - sidebar list scrolls independently;
  - workspace scrolls independently;
  - model settings content scrolls independently;
  - title-bar controls work;
  - default Electron menu is hidden;
  - primary buttons remain visible and usable.
