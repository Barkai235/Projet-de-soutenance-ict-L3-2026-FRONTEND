import React from 'react';

interface State { hasError: boolean; error: Error | null; }

/**
 * Attrape les erreurs de rendu React et affiche un écran de secours
 * au lieu d'une page blanche.
 */
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.history.back();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="bg-white rounded-2xl border border-red-100 shadow-lg p-10
                        max-w-md w-full text-center mx-4">
          <span className="text-5xl block mb-4">⚠️</span>
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Une erreur est survenue
          </h2>
          <p className="text-slate-500 text-sm mb-1">
            Cette page a rencontré un problème inattendu.
          </p>
          {this.state.error && (
            <p className="text-red-500 text-xs font-mono bg-red-50 border
                           border-red-100 rounded-lg px-3 py-2 mt-3 text-left
                           whitespace-pre-wrap break-all">
              {this.state.error.message}
            </p>
          )}
          <div className="flex gap-3 justify-center mt-6">
            <button
              onClick={this.handleReset}
              className="bg-slate-800 hover:bg-slate-900 text-white font-semibold
                         px-5 py-2.5 rounded-xl transition-colors text-sm"
            >
              ← Retour
            </button>
            <button
              onClick={() => window.location.reload()}
              className="bg-white border border-gray-200 hover:bg-gray-50
                         text-gray-700 font-semibold px-5 py-2.5 rounded-xl
                         transition-colors text-sm"
            >
              Recharger
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
