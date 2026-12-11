import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * A page that throws must not blank the whole app: show a recoverable message
 * instead of a black screen, and let the user retry without a hard refresh.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-lg font-bold text-content">Something went wrong</h1>
        <p className="mt-2 text-sm text-content-muted">
          This page hit an error. The rest of the app is fine.
        </p>
        <button
          onClick={() => this.setState({ error: null })}
          className="mt-5 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          Try again
        </button>
      </div>
    );
  }
}
