import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Handled via fallback UI
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8">
            <p className="text-xs font-medium text-slate-500">Micten · Recovery Mode</p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              Something interrupted this page
            </h1>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {this.state.message}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.hash = '#/';
                  window.location.reload();
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-navy rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Reload Micten
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
