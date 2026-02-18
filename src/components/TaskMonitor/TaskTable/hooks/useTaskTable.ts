import { useEffect, useRef, useState } from 'react';
import type { Task } from '../../../../types';

const NEW_TASK_FADE_MS = 2000;

interface UseTaskTableReturn {
  isNewTask: (taskId: string) => boolean;
}

export function useTaskTable(tasks: Task[]): UseTaskTableReturn {
  const [newTaskIds, setNewTaskIds] = useState<Set<string>>(new Set());
  const previousTaskIdsRef = useRef<Set<string>>(new Set());
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const currentIds = new Set(tasks.map((task) => task.id));

    if (!hasInitializedRef.current) {
      previousTaskIdsRef.current = currentIds;
      hasInitializedRef.current = true;
      return;
    }

    const addedIds = tasks
      .map((task) => task.id)
      .filter((id) => !previousTaskIdsRef.current.has(id));

    previousTaskIdsRef.current = currentIds;

    if (addedIds.length === 0) {
      return;
    }

    setNewTaskIds((previous) => {
      const next = new Set(previous);
      addedIds.forEach((id) => next.add(id));
      return next;
    });

    const timeoutId = window.setTimeout(() => {
      setNewTaskIds((previous) => {
        const next = new Set(previous);
        addedIds.forEach((id) => next.delete(id));
        return next;
      });
    }, NEW_TASK_FADE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [tasks]);

  return {
    isNewTask: (taskId: string) => newTaskIds.has(taskId),
  };
}
