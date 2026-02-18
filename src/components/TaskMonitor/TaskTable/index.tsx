import type { Task } from '../../../types';
import { TaskRow } from '../TaskRow';
import { useTaskTable } from './hooks/useTaskTable';

const TH = 'text-center px-3 py-2.5 text-xs font-semibold text-slate-600 uppercase tracking-wider';

interface TaskTableProps {
  tasks: Task[];
  robotNames: Record<string, string>;
  pendingActions: Set<string>;
  isLoading: boolean;
  error: string | null;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onCancel: (id: string) => void;
}

export function TaskTable({
  tasks,
  robotNames,
  pendingActions,
  isLoading,
  error,
  onPause,
  onResume,
  onCancel,
}: TaskTableProps) {
  const { isNewTask } = useTaskTable(tasks);

  if (isLoading) {
    return <p className="text-slate-500 italic text-center py-8">Loading tasks…</p>;
  }

  if (error) {
    return <p className="text-red-400 text-sm text-center py-4">{error}</p>;
  }

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="border-b border-white/6">
          <th className={TH}>Task Name</th>
          <th className={TH}>Robot</th>
          <th className={TH}>Status</th>
          <th className={`${TH} hidden md:table-cell`}>Progress</th>
          <th className={TH}>Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-white/4">
        {tasks.length === 0 ? (
          <tr>
            <td colSpan={5} className="text-center text-slate-500 italic py-8">
              No tasks found.
            </td>
          </tr>
        ) : (
          tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              robotName={robotNames[task.robotId] ?? task.robotId}
              isPending={pendingActions.has(task.id)}
              isNew={isNewTask(task.id)}
              onPause={onPause}
              onResume={onResume}
              onCancel={onCancel}
            />
          ))
        )}
      </tbody>
    </table>
  );
}
