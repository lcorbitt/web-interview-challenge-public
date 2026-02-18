import type { Robot } from '../types';

const API_BASE = '/api';

export async function fetchRobots(): Promise<Robot[]> {
  const response = await fetch(`${API_BASE}/robots`);
  if (!response.ok) {
    throw new Error(`Failed to fetch robots: ${response.statusText}`);
  }
  return response.json() as Promise<Robot[]>;
}
