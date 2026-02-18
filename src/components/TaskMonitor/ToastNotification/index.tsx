import type { Toast } from '../hooks/useTaskMonitor';

interface ToastNotificationProps {
  toast: Toast;
  onDismiss: (id: number) => void;
}

export function ToastNotification({ toast, onDismiss }: ToastNotificationProps) {
  return (
    <div className="flex items-center gap-3 bg-gray-900 border border-white/10 rounded-lg px-4 py-3 shadow-lg shadow-black/30 animate-[slideIn_0.2s_ease-out]">
      <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
      <p className="text-sm text-slate-300">{toast.message}</p>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-slate-500 hover:text-slate-300 transition-colors ml-2 text-lg leading-none cursor-pointer"
      >
        &times;
      </button>
    </div>
  );
}
