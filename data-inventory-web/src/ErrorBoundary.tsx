import React from "react";

type Props = { children: React.ReactNode };
type State = { hasError: boolean; error?: any };

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, info: any) {
    console.error("UI crashed:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 p-6">
          <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-4">
            <h1 className="text-lg font-bold text-red-700">A tela quebrou 😅</h1>
            <p className="mt-2 text-sm text-red-700">
              Abre o Console (F12) pra ver detalhes. Aqui vai um resumo:
            </p>
            <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-white p-3 text-xs text-slate-800">
              {String(this.state.error?.message ?? this.state.error ?? "Erro desconhecido")}
            </pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
