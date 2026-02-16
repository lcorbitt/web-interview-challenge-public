/**
 * Mock REST API Handlers using MSW
 */
import { http, HttpResponse, delay } from 'msw';
import type { Task, Robot, ApiError } from '../types';
import { getTaskStore } from './task-store';

const taskStore = getTaskStore();

const errorResponse = (statusCode: number, error: string, message: string) => {
  const body: ApiError = { error, message, statusCode };
  return HttpResponse.json(body, { status: statusCode });
};

export const handlers = [
  // GET /api/tasks
  http.get('/api/tasks', async () => {
    await delay(200);
    return HttpResponse.json(taskStore.getTasks());
  }),

  // GET /api/robots
  http.get('/api/robots', async () => {
    await delay(200);
    return HttpResponse.json(taskStore.getRobots());
  }),

  // POST /api/tasks/:id/pause
  http.post('/api/tasks/:id/pause', async ({ params }) => {
    await delay(150);
    const { id } = params;
    const task = taskStore.getTask(id as string);

    if (!task) {
      return errorResponse(404, 'NOT_FOUND', 'Task not found');
    }

    if (task.status !== 'running') {
      return errorResponse(400, 'INVALID_STATUS', `Cannot pause task with status: ${task.status}`);
    }

    const updated = taskStore.updateTask(id as string, { status: 'paused' });
    return HttpResponse.json(updated);
  }),

  // POST /api/tasks/:id/resume
  http.post('/api/tasks/:id/resume', async ({ params }) => {
    await delay(150);
    const { id } = params;
    const task = taskStore.getTask(id as string);

    if (!task) {
      return errorResponse(404, 'NOT_FOUND', 'Task not found');
    }

    if (task.status !== 'paused') {
      return errorResponse(400, 'INVALID_STATUS', `Cannot resume task with status: ${task.status}`);
    }

    const updated = taskStore.updateTask(id as string, { status: 'running' });
    return HttpResponse.json(updated);
  }),

  // POST /api/tasks/:id/cancel
  http.post('/api/tasks/:id/cancel', async ({ params }) => {
    await delay(150);
    const { id } = params;
    const task = taskStore.getTask(id as string);

    if (!task) {
      return errorResponse(404, 'NOT_FOUND', 'Task not found');
    }

    if (!['running', 'paused', 'pending'].includes(task.status)) {
      return errorResponse(400, 'INVALID_STATUS', `Cannot cancel task with status: ${task.status}`);
    }

    const updated = taskStore.updateTask(id as string, { status: 'failed', progress: task.progress });
    return HttpResponse.json(updated);
  }),
];
