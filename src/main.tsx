import { Component, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { OSProvider, STORAGE_KEY } from './state';
import App from './App';
import './styles/base.css';
import './styles/apps.css';
import './styles/more-apps.css';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="crash-screen">
          <h1>Something went wrong</h1>
          <p>Saved demo data may be damaged. Reset the demo to start again.</p>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              try {
                localStorage.removeItem(STORAGE_KEY);
              } catch {
                // Storage may be blocked. A reload still starts fresh.
              }
              window.location.reload();
            }}
          >
            Reset demo data
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <OSProvider>
        <App />
      </OSProvider>
    </ErrorBoundary>
  </StrictMode>,
);
