/**
 * /client/components/ErrorBoundary.tsx
 * Captura erros inesperados e erros estruturados do Firestore na árvore React.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function formatFriendlyError(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
    if (parsed.error && parsed.operationType) {
      if (parsed.error.includes('Quota exceeded')) {
        return 'Limite diário de uso do banco de dados atingido. A cota será renovada amanhã.';
      }
      if (parsed.error.toLowerCase().includes('permission')) {
        return `Permissão negada ao acessar os dados (${parsed.operationType}${parsed.path ? ` em ${parsed.path}` : ''}). Verifique sua conta e tente novamente.`;
      }
      return parsed.error;
    }
  } catch {
    // não é JSON
  }
  return raw || 'Ocorreu um erro inesperado na aplicação.';
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: formatFriendlyError(error.message),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 text-center">
            <div className="text-sm font-extrabold tracking-tight text-slate-900">sites.com</div>
            <h1 className="text-lg font-bold text-slate-900">Algo deu errado</h1>
            <p className="text-sm text-slate-600">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
