import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Copy, Check, ChevronDown, ChevronUp, Terminal } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode | ((props: { error: Error; resetErrorBoundary: () => void }) => ReactNode);
  onReset?: () => void;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
  copied: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false,
    };
  }

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error('Uncaught error in ErrorBoundary:', error, errorInfo);
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  public resetErrorBoundary = () => {
    if (this.props.onReset) {
      this.props.onReset();
    }
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false,
    });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private handleCopyDetails = async () => {
    const { error, errorInfo } = this.state;
    const content = `Error: ${error?.name || 'Error'}: ${error?.message || 'Unknown error'}\n\nStack:\n${error?.stack || 'No stack trace'}\n\nComponent Stack:\n${errorInfo?.componentStack || 'No component stack'}`;
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(content);
        this.setState({ copied: true });
        setTimeout(() => this.setState({ copied: false }), 2500);
      }
    } catch (err) {
      console.error('Failed to copy error details to clipboard', err);
    }
  };

  private toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  public render() {
    const { hasError, error, errorInfo, showDetails, copied } = this.state;
    const { children, fallback } = this.props;

    if (hasError && error) {
      if (typeof fallback === 'function') {
        return fallback({ error, resetErrorBoundary: this.resetErrorBoundary });
      }
      if (fallback) {
        return fallback;
      }

      return (
        <div
          id="global-error-boundary-fallback"
          className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4 sm:p-6 font-sans antialiased selection:bg-rose-500 selection:text-white"
        >
          <div className="w-full max-w-2xl bg-slate-850 rounded-3xl border border-slate-700/80 bg-gradient-to-b from-slate-800 to-slate-900 shadow-2xl p-6 sm:p-10 space-y-6">
            {/* Header with Icon */}
            <div className="flex items-start space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0 text-rose-400 shadow-inner">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Something went wrong
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  An unexpected error occurred while rendering the user interface. Your session data is preserved.
                </p>
              </div>
            </div>

            {/* Error Message Box */}
            <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-4 font-mono text-xs text-rose-300 overflow-hidden">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                  <Terminal className="w-3.5 h-3.5 text-rose-400" />
                  <span>{error.name || 'Error'}</span>
                </span>
                <span className="text-[10px] bg-rose-950/50 text-rose-300 px-2 py-0.5 rounded border border-rose-800/40">
                  Captured by ErrorBoundary
                </span>
              </div>
              <p className="break-words whitespace-pre-wrap leading-relaxed select-text">
                {error.message || 'Unknown runtime error occurred.'}
              </p>
            </div>

            {/* Main Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                id="error-boundary-reload-btn"
                onClick={this.handleReload}
                className="flex-1 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-950/50 transition flex items-center justify-center space-x-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Application</span>
              </button>

              <button
                type="button"
                id="error-boundary-reset-state-btn"
                onClick={this.resetErrorBoundary}
                className="px-5 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-750 text-slate-200 hover:text-white rounded-xl text-sm font-semibold border border-slate-700 transition flex items-center justify-center space-x-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                <span>Try to Recover</span>
              </button>

              <button
                type="button"
                id="error-boundary-home-btn"
                onClick={this.handleGoHome}
                className="px-4 py-3 bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-sm font-semibold border border-slate-700/60 transition flex items-center justify-center space-x-2 cursor-pointer"
                title="Return to Home"
              >
                <Home className="w-4 h-4" />
              </button>
            </div>

            {/* Collapsible Technical Details for debugging/support */}
            <div className="border-t border-slate-800 pt-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  id="error-boundary-toggle-details-btn"
                  onClick={this.toggleDetails}
                  className="text-xs text-slate-400 hover:text-slate-200 transition flex items-center space-x-1.5 focus:outline-none cursor-pointer"
                >
                  {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  <span>{showDetails ? 'Hide technical diagnostic details' : 'Show technical diagnostic details'}</span>
                </button>

                {showDetails && (
                  <button
                    type="button"
                    id="error-boundary-copy-details-btn"
                    onClick={this.handleCopyDetails}
                    className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg border border-slate-700 transition flex items-center space-x-1.5 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Diagnostics</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {showDetails && (
                <div
                  id="error-boundary-diagnostics-drawer"
                  className="mt-3 bg-slate-950 rounded-xl border border-slate-800/90 p-4 max-h-56 overflow-y-auto space-y-3 font-mono text-[11px] text-slate-400"
                >
                  {error.stack && (
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                        Call Stack:
                      </div>
                      <pre className="text-slate-400 whitespace-pre-wrap leading-relaxed select-text font-mono text-[10px]">
                        {error.stack}
                      </pre>
                    </div>
                  )}

                  {errorInfo?.componentStack && (
                    <div className="pt-2 border-t border-slate-900">
                      <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                        Component Stack Hierarchy:
                      </div>
                      <pre className="text-slate-400 whitespace-pre-wrap leading-relaxed select-text font-mono text-[10px]">
                        {errorInfo.componentStack}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return children;
  }
}
