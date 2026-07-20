# Product UI Redesign Notes

The desktop renderer now uses a fixed viewport workbench:

- Electron uses a frameless window and removes the default application menu.
- The custom title bar owns window drag and minimize/maximize/close controls.
- The root shell uses `100vh` with `overflow: hidden`.
- Agent navigation scrolls inside `.agent-list-scroll`.
- Agent content scrolls inside `.workspace-scroll`.
- Dynamic input fields scroll inside `.card-scroll`.
- Model settings uses the same workspace scroll region and generous Profile cards.

Primary actions use the indigo accent treatment. Default model Profiles use a prominent badge and a filled `Set as default` action. The Demo fallback is marked as development-only so it is not mistaken for a production model.
