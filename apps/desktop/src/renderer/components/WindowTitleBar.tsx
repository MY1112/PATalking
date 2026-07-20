import { useState } from 'react';

export function WindowTitleBar(): JSX.Element {
  const [maximized, setMaximized] = useState(false);
  async function minimize(): Promise<void> {
    await window.patalking?.window?.minimize();
  }
  async function toggleMaximize(): Promise<void> {
    const next = await window.patalking?.window?.toggleMaximize();
    if (typeof next === 'boolean') setMaximized(next);
  }
  async function close(): Promise<void> {
    await window.patalking?.window?.close();
  }
  return (
    <header className="window-titlebar">
      <div className="window-drag-region">
        <span className="window-brand-mark">✦</span>
        <span className="window-title">PATalking</span>
        <span className="window-subtitle">PERSONAL AI WORKSPACE</span>
      </div>
      <div className="window-actions" aria-label="Window controls">
        <button type="button" aria-label="Minimize window" onClick={() => void minimize()}>
          <span className="window-icon window-icon-minimize" />
        </button>
        <button
          type="button"
          aria-label={maximized ? 'Restore window' : 'Maximize window'}
          onClick={() => void toggleMaximize()}
        >
          <span
            className={`window-icon ${maximized ? 'window-icon-restore' : 'window-icon-maximize'}`}
          />
        </button>
        <button
          className="window-close"
          type="button"
          aria-label="Close window"
          onClick={() => void close()}
        >
          <span className="window-icon window-icon-close" />
        </button>
      </div>
    </header>
  );
}
