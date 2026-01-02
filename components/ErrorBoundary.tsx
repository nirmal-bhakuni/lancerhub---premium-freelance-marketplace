
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
          <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-2xl text-center border border-slate-100">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-6">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Oops! Something went wrong</h2>
            <p className="text-slate-500 mb-8 font-medium">
              We encountered an unexpected issue. Don't worry, our team has been notified.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            >
              Reload Application
            </button>
            <button
              onClick={() => window.location.href = '#/'}
              className="w-full mt-3 py-4 bg-slate-50 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-all"
            >
              Go to Homepage
            </button>
            {this.state.error && (
              <div className="mt-8 text-[10px] text-slate-300 font-mono text-left bg-slate-50 p-3 rounded-lg overflow-hidden whitespace-pre-wrap">
                {this.state.error.toString()}
              </div>
            )}
          </div>
        </div>
      );
    }

    // Fix: access children from this.props instead of this.children
    return this.props.children;
  }
}

export default ErrorBoundary;
