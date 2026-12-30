import React, { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    const msg = error?.message || '';
    // If the error was caused by a browser extension (e.g. MetaMask, web3 injection), do not crash
    if (
      msg.toLowerCase().includes('metamask') ||
      msg.toLowerCase().includes('ethereum') ||
      msg.toLowerCase().includes('chrome-extension')
    ) {
      return { hasError: false, errorMessage: '' };
    }
    return { hasError: true, errorMessage: msg };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Check if error is extension-related
    const isExtension =
      error?.stack?.includes('chrome-extension://') ||
      error?.message?.toLowerCase().includes('metamask') ||
      error?.message?.toLowerCase().includes('ethereum');

    if (!isExtension) {
      console.error('App Uncaught Error:', error, errorInfo);
    }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#e5cb8f] text-[#16120c] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#1e3a8a]/10 border border-[#1e3a8a]/30 flex items-center justify-center text-[#1e3a8a] text-2xl font-mono mb-4">
            !
          </div>
          <h1 className="text-xl font-bold text-[#1f1b16] mb-2">Something went wrong</h1>
          <p className="text-sm text-[#5a4d3a] max-w-md mb-6">
            An unexpected error occurred while rendering the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-[#0b256b] hover:bg-[#1e3a8a] text-white font-semibold text-sm transition-all cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <GlobalErrorBoundary>
    <App />
  </GlobalErrorBoundary>
);

