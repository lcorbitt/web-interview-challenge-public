import { Check, X } from 'lucide-react';
import type { Task } from '../../../types';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  running: 'Running',
  paused: 'Paused',
  completed: 'Completed',
  failed: 'Failed',
};

const STATUS_DOT: Record<string, string> = {
  pending: 'bg-amber-500',
  running: 'bg-blue-500',
  paused: 'bg-orange-500',
  completed: 'bg-emerald-500',
  failed: 'bg-red-500',
};

const PROGRESS_BAR: Record<string, string> = {
  completed: 'bg-emerald-500',
  paused: 'bg-orange-500',
  failed: 'bg-red-500',
};

interface TaskRowProps {
  task: Task;
  robotName: string;
  isPending: boolean;
  isNew: boolean;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onCancel: (id: string) => void;
}

export function TaskRow({ task, robotName, isPending, isNew, onPause, onResume, onCancel }: TaskRowProps) {
  const showPause = task.status === 'running';
  const showResume = task.status === 'paused';
  const showCancel = task.status === 'running' || task.status === 'paused';
  const isTerminal = task.status === 'completed' || task.status === 'failed';

  return (
    <tr className={`hover:bg-white/2 transition-colors ${isNew ? 'fade-in-soft' : ''}`}>
      <td className="px-3 py-3.5 text-sm text-center">
        <span className="font-medium text-slate-100">{task.name}</span>
      </td>
      <td className="px-3 py-3.5 text-sm text-slate-400 text-center">
        {robotName}
      </td>
      <td className="px-3 py-3.5 text-sm text-center">
        <div className="flex items-center justify-center gap-2">
          <span className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT[task.status] ?? 'bg-slate-500'}`} />
          <span className="text-slate-300">{STATUS_LABELS[task.status] ?? task.status}</span>
        </div>
      </td>
      <td className="px-3 py-3.5 text-sm hidden md:table-cell text-center">
        <div className="flex items-center gap-2.5">
          <div className="h-1.5 bg-white/6 rounded-full overflow-hidden flex-1 min-w-[60px]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${PROGRESS_BAR[task.status] ?? 'bg-blue-500'}`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
          <span className="text-xs text-slate-500 min-w-10 text-right tabular-nums">
            {task.progress}%
          </span>
        </div>
      </td>
      <td className="px-3 py-3.5 text-sm text-center w-48">
        <div className="flex gap-1.5 justify-center items-center h-7.5">
          {isTerminal && (
            task.status === 'completed'
              ? <Check className="w-4 h-4 text-emerald-500/60" />
              : <X className="w-4 h-4 text-red-500/60" />
          )}
          {(showPause || showResume) && (
            <button
              className={`btn min-w-22 ${showPause ? 'btn-secondary' : 'btn-success'}`}
              disabled={isPending}
              onClick={() => (showPause ? onPause(task.id) : onResume(task.id))}
            >
              {showPause ? 'Pause' : 'Resume'}
            </button>
          )}
          {showCancel && (
            <button className="btn btn-danger min-w-22" disabled={isPending} onClick={() => onCancel(task.id)}>
              Cancel
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
