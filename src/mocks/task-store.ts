/**
 * Shared Task Store
 * Used by both REST handlers and WebSocket server
 */
import type { Task, Robot, ServerMessage, ClientMessage } from '../types';

export interface TaskStore {
  getTasks(): Task[];
  getTask(id: string): Task | undefined;
  getRobots(): Robot[];
  updateTask(id: string, updates: Partial<Task>): Task | undefined;
  subscribe(callback: (message: ServerMessage) => void, filter?: { robotId?: string }): () => void;
  handleClientMessage(message: ClientMessage, sendToClient: (msg: ServerMessage) => void): void;
}

// Singleton store
let storeInstance: TaskStore | null = null;

export function getTaskStore(): TaskStore {
  if (storeInstance) return storeInstance;

  // Initial tasks
  let tasks: Task[] = [
    {
      id: 'task-1',
      name: 'Pick and place assembly',
      status: 'running',
      priority: 'high',
      robotId: 'robot-1',
      progress: 35,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-2',
      name: 'Inspect weld quality',
      status: 'running',
      priority: 'medium',
      robotId: 'robot-2',
      progress: 68,
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-3',
      name: 'Package finished goods',
      status: 'pending',
      priority: 'low',
      robotId: 'robot-1',
      progress: 0,
      createdAt: '2024-01-15T11:00:00Z',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-4',
      name: 'Calibration sequence',
      status: 'paused',
      priority: 'high',
      robotId: 'robot-3',
      progress: 45,
      createdAt: '2024-01-15T09:00:00Z',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-5',
      name: 'Material transport',
      status: 'completed',
      priority: 'medium',
      robotId: 'robot-2',
      progress: 100,
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: new Date().toISOString(),
    },
  ];

  const robots: Robot[] = [
    { id: 'robot-1', name: 'ARM-001 (Assembly)', status: 'busy' },
    { id: 'robot-2', name: 'ARM-002 (Inspection)', status: 'busy' },
    { id: 'robot-3', name: 'ARM-003 (Calibration)', status: 'online' },
    { id: 'robot-4', name: 'ARM-004 (Transport)', status: 'online' },
  ];

  // Subscribers for WebSocket updates
  const subscribers = new Map<symbol, { callback: (msg: ServerMessage) => void; filter?: { robotId?: string } }>();

  // Broadcast to all matching subscribers
  function broadcast(message: ServerMessage) {
    const robotId = 'payload' in message && 'robotId' in message.payload
      ? message.payload.robotId
      : undefined;

    subscribers.forEach(({ callback, filter }) => {
      if (!filter?.robotId || filter.robotId === robotId) {
        callback(message);
      }
    });
  }

  // Simulate task progress
  let taskCounter = 6;

  function simulateProgress() {
    tasks = tasks.map((task) => {
      if (task.status === 'running') {
        const newProgress = Math.min(100, task.progress + Math.floor(Math.random() * 8) + 2);

        if (newProgress >= 100) {
          // Task completed
          const updated: Task = {
            ...task,
            status: 'completed',
            progress: 100,
            updatedAt: new Date().toISOString(),
          };
          broadcast({ type: 'TASK_UPDATED', payload: updated });
          return updated;
        } else {
          // Progress update
          const updated: Task = {
            ...task,
            progress: newProgress,
            updatedAt: new Date().toISOString(),
          };
          broadcast({ type: 'TASK_UPDATED', payload: updated });
          return updated;
        }
      }

      // Randomly start pending tasks
      if (task.status === 'pending' && Math.random() < 0.1) {
        const updated: Task = {
          ...task,
          status: 'running',
          progress: 0,
          updatedAt: new Date().toISOString(),
        };
        broadcast({ type: 'TASK_UPDATED', payload: updated });
        return updated;
      }

      return task;
    });

    // Occasionally create new tasks
    if (Math.random() < 0.05 && tasks.length < 10) {
      const newTask: Task = {
        id: `task-${taskCounter++}`,
        name: `New task ${taskCounter}`,
        status: 'pending',
        priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as Task['priority'],
        robotId: robots[Math.floor(Math.random() * robots.length)]!.id,
        progress: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      tasks.push(newTask);
      broadcast({ type: 'TASK_CREATED', payload: newTask });
    }
  }

  // Start simulation
  setInterval(simulateProgress, 1500);

  storeInstance = {
    getTasks() {
      return [...tasks];
    },

    getTask(id: string) {
      return tasks.find((t) => t.id === id);
    },

    getRobots() {
      return [...robots];
    },

    updateTask(id: string, updates: Partial<Task>) {
      const index = tasks.findIndex((t) => t.id === id);
      if (index === -1) return undefined;

      const updated: Task = {
        ...tasks[index]!,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      tasks[index] = updated;

      // Broadcast update
      broadcast({ type: 'TASK_UPDATED', payload: updated });

      return updated;
    },

    subscribe(callback, filter) {
      const id = Symbol();
      subscribers.set(id, { callback, filter });
      return () => subscribers.delete(id);
    },

    handleClientMessage(message, _sendToClient) {
      // Handle subscription messages from client
      // The actual filtering is handled in subscribe()
      console.log('[MockWS] Client message:', message);
    },
  };

  return storeInstance;
}
