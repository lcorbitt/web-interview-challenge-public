import type { Task } from '../types';
import { parseErrorResponse } from '../utils/requestHelpers';

const API_BASE = '/api';

export async function fetchTasks(): Promise<Task[]> {
  const response = await fetch(`${API_BASE}/tasks`);
  if (!response.ok) {
    throw new Error(await parseErrorResponse(response, 'Failed to fetch tasks'));
  }
  return response.json() as Promise<Task[]>;
}

export async function pauseTask(id: string): Promise<Task> {
  const response = await fetch(`${API_BASE}/tasks/${id}/pause`, { method: 'POST' });
  if (!response.ok) {
    throw new Error(await parseErrorResponse(response, 'Failed to pause task'));
  }
  return response.json() as Promise<Task>;
}

export async function resumeTask(id: string): Promise<Task> {
  const response = await fetch(`${API_BASE}/tasks/${id}/resume`, { method: 'POST' });
  if (!response.ok) {
    throw new Error(await parseErrorResponse(response, 'Failed to resume task'));
  }
  return response.json() as Promise<Task>;
}

export async function cancelTask(id: string): Promise<Task> {
  const response = await fetch(`${API_BASE}/tasks/${id}/cancel`, { method: 'POST' });
  if (!response.ok) {
    throw new Error(await parseErrorResponse(response, 'Failed to cancel task'));
  }
  return response.json() as Promise<Task>;
}
