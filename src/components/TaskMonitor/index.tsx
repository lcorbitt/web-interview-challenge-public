import { Bot, ClipboardList, CheckCircle2, Timer } from 'lucide-react';
import type { ConnectionStatus } from '../../types';
import { useTaskMonitor } from './hooks/useTaskMonitor';
import { RobotSelect } from './RobotSelect';
import { StatCard } from './StatCard';
import { TaskTable } from './TaskTable';
import { ToastNotification } from './ToastNotification';

const CONNECTION_LABELS: Record<ConnectionStatus, string> = {
  connected: 'Connected',
  connecting: 'Connecting…',
  disconnected: 'Disconnected',
  failed: 'Connection Failed',
};

const CONNECTION_DOT: Record<ConnectionStatus, string> = {
  connected: 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]',
  connecting: 'bg-amber-500 animate-pulse',
  disconnected: 'bg-red-500',
  failed: 'bg-red-500 animate-pulse',
};

export function TaskMonitor() {
  const {
    tasks,
    robots,
    connectionStatus,
    selectedRobotId,
    pendingActions,
    isLoading,
    error,
    stats,
    robotNames,
    toasts,
    onRobotFilterChange,
    onPauseTask,
    onResumeTask,
    onCancelTask,
    onReconnect,
    dismissToast,
  } = useTaskMonitor();

  return (
    <>
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-white">Robot Task Monitor</h1>
        <div className="flex items-center gap-2 text-sm text-slate-400 bg-white/4 px-3.5 py-1.5 rounded-full border border-white/6">
          <span className={`w-2 h-2 rounded-full ${CONNECTION_DOT[connectionStatus]}`} />
          <span>{CONNECTION_LABELS[connectionStatus]}</span>
        </div>
      </header>

      {connectionStatus === 'failed' && (
        <div className="flex items-center justify-between bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 mb-6">
          <p className="text-sm text-red-400">
            Connection lost after maximum retries.
          </p>
          <button
            onClick={onReconnect}
            className="btn btn-secondary text-sm"
          >
            Retry Connection
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatCard accent="bg-cyan-500" value={stats.totalRobots} label="Total Robots" icon={<Bot className="w-5 h-5 text-cyan-400" />} />
        <StatCard accent="bg-blue-500" value={stats.activeTasks} label="Running Tasks" icon={<Timer className="w-5 h-5 text-blue-400" />} />
        <StatCard accent="bg-emerald-500" value={stats.completedTasks} label="Completed Tasks" icon={<CheckCircle2 className="w-5 h-5 text-emerald-400" />} />
        <StatCard accent="bg-indigo-500" value={stats.totalTasks} label="Total Tasks" icon={<ClipboardList className="w-5 h-5 text-indigo-400" />} />
      </div>

      <div className="bg-gray-900 rounded-xl p-6 border border-white/6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-semibold text-white">Live Tasks</h2>
          <RobotSelect
            robots={robots}
            value={selectedRobotId}
            onChange={onRobotFilterChange}
          />
        </div>

        <TaskTable
          tasks={tasks}
          robotNames={robotNames}
          pendingActions={pendingActions}
          isLoading={isLoading}
          error={error}
          onPause={onPauseTask}
          onResume={onResumeTask}
          onCancel={onCancelTask}
        />
      </div>

      {toasts.length > 0 && (
        <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-50">
          {toasts.map((toast) => (
            <ToastNotification key={toast.id} toast={toast} onDismiss={dismissToast} />
          ))}
        </div>
      )}
    </>
  );
}
