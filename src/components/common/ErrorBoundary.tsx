import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected cosmic glitch occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080E2A] text-[#F4F2FF] flex items-center justify-center p-6">
          <div className="cosmic-card rounded-2xl max-w-md w-full p-8 text-center">
            <h2 className="font-display text-2xl text-[#B9A0FF] mb-3">A Tiny Starlight Pause</h2>
            <p className="text-sm text-[#B9B5D0] mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cosmic-button px-6 py-2.5 rounded-full text-sm font-semibold text-white cursor-pointer"
            >
              Refresh Universe
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
