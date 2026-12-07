import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory px-6 text-center">
          <div className="mx-auto max-w-md rounded-sm border border-ivory-border bg-ivory-paper p-8 shadow-editorial">
            <AlertTriangle className="mx-auto mb-4 h-8 w-8 text-clay" aria-hidden="true" />
            <h1 className="font-serif text-2xl font-semibold text-forest">
              Something interrupted this page
            </h1>
            <p className="mt-2 text-sm text-charcoal-muted">
              We encountered an unexpected display issue. Your session preferences remain safe.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="btn-primary mt-6"
            >
              <RefreshCw className="h-4 w-4" />
              Return to Homepage
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
