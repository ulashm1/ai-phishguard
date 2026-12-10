import { X, RotateCcw } from 'lucide-react';

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-md bg-slate-900/95 backdrop-blur-md border border-slate-700 text-slate-100 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-toast-in"
    >
      <span className="text-xs sm:text-sm text-slate-200">{toast.message}</span>

      {toast.onUndo && (
        <button
          type="button"
          onClick={() => {
            toast.onUndo();
            onDismiss();
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white transition shrink-0"
        >
          <RotateCcw size={12} />
          Geri Al
        </button>
      )}

      <button
        type="button"
        onClick={onDismiss}
        className="text-slate-400 hover:text-slate-200 transition shrink-0"
        aria-label="Bildirimi kapat"
      >
        <X size={15} />
      </button>
    </div>
  );
}
