import { APP_NAME, APP_TAGLINE } from '../shared/app-info';

function App(): JSX.Element {
  return (
    <main className="app-shell">
      <section className="welcome-card" aria-labelledby="app-title">
        <p className="eyebrow">Personal AI Agent Platform</p>
        <h1 id="app-title">{APP_NAME}</h1>
        <p className="tagline">{APP_TAGLINE}</p>
        <p className="status">Phase 1 infrastructure is ready.</p>
      </section>
    </main>
  );
}

export default App;
