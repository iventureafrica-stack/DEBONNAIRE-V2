import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled gracefully by fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fbf9f5] text-[#231117] flex items-center justify-center px-6">
          <div className="max-w-md text-center space-y-4">
            <p className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#756764]">
              DÉBONNAIRE
            </p>
            <h1 className="text-2xl font-medium text-[#4d1128]">
              Something went wrong displaying this view.
            </h1>
            <p className="text-[13px] font-light text-[#4f4143] leading-relaxed">
              Please reload the page or return to the homepage. Your saved wishlist and bag remain preserved in your browser.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  window.location.hash = '#/';
                  this.setState({ hasError: false });
                }}
                className="px-5 py-2.5 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 border border-[#c9bda8] text-[#231117] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
