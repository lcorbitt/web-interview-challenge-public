import { useCallback, useEffect, useRef, useState } from 'react';
import type { ConnectionStatus, Robot, ServerMessage, Task } from '../../../types';
import { useTaskSocket } from '../../../hooks/useTaskSocket';
import { fetchTasks, pauseTask, resumeTask, cancelTask } from '../../../services/task.service';
import { fetchRobots } from '../../../services/robot.service';

export interface TaskStats {
  totalRobots: number;
  activeTasks: number;
  completedTasks: number;
  totalTasks: number;
}

export interface Toast {
  id: number;
  message: string;
}

export interface UseTaskMonitorReturn {
  tasks: Task[];
  robots: Robot[];
  connectionStatus: ConnectionStatus;
  selectedRobotId: string;
  pendingActions: Set<string>;
  isLoading: boolean;
  error: string | null;
  stats: TaskStats;
  robotNames: Record<string, string>;
  toasts: Toast[];
  onRobotFilterChange: (robotId: string) => void;
  onPauseTask: (taskId: string) => void;
  onResumeTask: (taskId: string) => void;
  onCancelTask: (taskId: string) => void;
  onReconnect: () => void;
  dismissToast: (id: number) => void;
}

function applyMessage(message: ServerMessage, taskMap: Map<string, Task>): Map<string, Task> {
  switch (message.type) {
    case 'TASK_UPDATED':
    case 'TASK_CREATED': {
      const next = new Map(taskMap);
      next.set(message.payload.id, message.payload);
      return next;
    }
    case 'TASK_DELETED': {
      const next = new Map(taskMap);
      next.delete(message.payload.id);
      return next;
    }
    case 'CONNECTION_ACK':
      return taskMap;
  }
}

export function useTaskMonitor(): UseTaskMonitorReturn {
  const [taskMap, setTaskMap] = useState<Map<string, Task>>(new Map());
  const [robots, setRobots] = useState<Robot[]>([]);
  const [selectedRobotId, setSelectedRobotId] = useState('');
  const [pendingActions, setPendingActions] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(0);

  const addToast = useCallback((message: string) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const { status, messageQueue, sendMessage, reconnect, clearMessages } = useTaskSocket();

  const initialFetchDoneRef = useRef(false);
  const messageBufferRef = useRef<ServerMessage[]>([]);

  // Fetch initial tasks and robots
  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      try {
        const [fetchedTasks, fetchedRobots] = await Promise.all([
          fetchTasks(),
          fetchRobots(),
        ]);

        if (cancelled) return;

        // Build map from REST data, then layer any WS messages that arrived early
        let map = new Map(fetchedTasks.map((t) => [t.id, t]));
        for (const msg of messageBufferRef.current) {
          map = applyMessage(msg, map);
        }
        messageBufferRef.current = [];
        initialFetchDoneRef.current = true;

        setTaskMap(map);
        setRobots(fetchedRobots);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load initial data');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadInitialData();
    return () => { cancelled = true; };
  }, []);

  // Merge incoming WS messages into task state
  useEffect(() => {
    if (messageQueue.length === 0) return;

    if (!initialFetchDoneRef.current) {
      messageBufferRef.current.push(...messageQueue);
    } else {
      setTaskMap((prev) => {
        let map = prev;
        for (const msg of messageQueue) {
          map = applyMessage(msg, map);
        }
        return map;
      });
    }

    clearMessages();
  }, [messageQueue, clearMessages]);

  // Re-subscribe whenever we connect (or reconnect) and when filter changes
  useEffect(() => {
    if (status === 'connected') {
      sendMessage({
        type: 'SUBSCRIBE',
        payload: selectedRobotId ? { robotId: selectedRobotId } : {},
      });
    }
  }, [status, selectedRobotId, sendMessage]);

  const onRobotFilterChange = useCallback((robotId: string) => {
    setSelectedRobotId(robotId);
  }, []);

  const onPauseTask = useCallback(async (taskId: string) => {
    setPendingActions((prev) => new Set(prev).add(taskId));
    try {
      await pauseTask(taskId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to pause task';
      addToast(msg);
    } finally {
      setPendingActions((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  }, [addToast]);

  const onResumeTask = useCallback(async (taskId: string) => {
    setPendingActions((prev) => new Set(prev).add(taskId));
    try {
      await resumeTask(taskId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to resume task';
      addToast(msg);
    } finally {
      setPendingActions((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  }, [addToast]);

  const onCancelTask = useCallback(async (taskId: string) => {
    setPendingActions((prev) => new Set(prev).add(taskId));
    try {
      await cancelTask(taskId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to cancel task';
      addToast(msg);
    } finally {
      setPendingActions((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  }, [addToast]);

  // Derived data for display
  const allTasks = Array.from(taskMap.values());

  const tasks = allTasks.filter(
    (task) => !selectedRobotId || task.robotId === selectedRobotId,
  );

  const stats: TaskStats = {
    totalRobots: robots.length,
    activeTasks: allTasks.filter((t) => t.status === 'running').length,
    completedTasks: allTasks.filter((t) => t.status === 'completed').length,
    totalTasks: allTasks.length,
  };

  const robotNames: Record<string, string> = {};
  for (const robot of robots) {
    robotNames[robot.id] = robot.name;
  }

  return {
    tasks,
    robots,
    connectionStatus: status,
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
    onReconnect: reconnect,
    dismissToast,
  };
}
