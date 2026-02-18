import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { Server, WebSocket as MockWebSocket } from 'mock-socket';
import { useTaskSocket } from './useTaskSocket';
import type { ServerMessage } from '../types';

const WS_URL = 'ws://localhost:5173/ws/tasks';

const sampleTask = {
  id: 'task-1',
  name: 'Test task',
  status: 'running' as const,
  priority: 'high' as const,
  robotId: 'robot-1',
  progress: 50,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

describe('useTaskSocket', () => {
  let server: Server;
  const RealWebSocket = globalThis.WebSocket;

  beforeEach(() => {
    globalThis.WebSocket = MockWebSocket as unknown as typeof WebSocket;
    server = new Server(WS_URL);
  });

  afterEach(() => {
    try {
      server.close();
    } catch {
      /* already closed */
    }
    globalThis.WebSocket = RealWebSocket;
    vi.restoreAllMocks();
  });

  it('connects on mount and transitions to connected', async () => {
    const { result } = renderHook(() => useTaskSocket());
    await waitFor(() => expect(result.current.status).toBe('connected'));
  });

  it('queues incoming server messages', async () => {
    const msg: ServerMessage = { type: 'TASK_UPDATED', payload: sampleTask };
    server.on('connection', (socket) => {
      socket.send(JSON.stringify(msg));
    });

    const { result } = renderHook(() => useTaskSocket());

    await waitFor(() => {
      expect(result.current.messageQueue).toContainEqual(msg);
    });
  });

  it('handles malformed messages without crashing', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    server.on('connection', (socket) => {
      socket.send('not valid json{{{');
    });

    const { result } = renderHook(() => useTaskSocket());
    await waitFor(() => expect(result.current.status).toBe('connected'));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith('[useTaskSocket] Failed to parse message');
    });
    expect(result.current.messageQueue).toHaveLength(0);
  });

  it('sends messages to the server when connected', async () => {
    const received: string[] = [];
    server.on('connection', (socket) => {
      socket.on('message', (data) => received.push(data as string));
    });

    const { result } = renderHook(() => useTaskSocket());
    await waitFor(() => expect(result.current.status).toBe('connected'));

    act(() => {
      result.current.sendMessage({ type: 'SUBSCRIBE', payload: { robotId: 'robot-1' } });
    });

    await waitFor(() => expect(received).toHaveLength(1));
    expect(JSON.parse(received[0]!)).toEqual({
      type: 'SUBSCRIBE',
      payload: { robotId: 'robot-1' },
    });
  });

  it('silently drops sends when socket is not open', async () => {
    const { result, unmount } = renderHook(() => useTaskSocket());
    await waitFor(() => expect(result.current.status).toBe('connected'));

    unmount();

    expect(() => {
      result.current.sendMessage({ type: 'SUBSCRIBE', payload: {} });
    }).not.toThrow();
  });

  it('clears the message queue', async () => {
    server.on('connection', (socket) => {
      socket.send(JSON.stringify({ type: 'TASK_UPDATED', payload: sampleTask }));
    });

    const { result } = renderHook(() => useTaskSocket());
    await waitFor(() => expect(result.current.messageQueue.length).toBeGreaterThan(0));

    act(() => result.current.clearMessages());
    expect(result.current.messageQueue).toHaveLength(0);
  });

  it('closes the socket on unmount', async () => {
    let clientDisconnected = false;
    server.on('connection', (socket) => {
      socket.on('close', () => {
        clientDisconnected = true;
      });
    });

    const { result, unmount } = renderHook(() => useTaskSocket());
    await waitFor(() => expect(result.current.status).toBe('connected'));

    unmount();

    await waitFor(() => expect(clientDisconnected).toBe(true));
  });

  describe('reconnection', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('reconnects after the server disconnects', async () => {
      const { result } = renderHook(() => useTaskSocket());

      await act(async () => {
        await vi.advanceTimersByTimeAsync(50);
      });
      expect(result.current.status).toBe('connected');

      server.close();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(50);
      });
      expect(result.current.status).toBe('disconnected');

      server = new Server(WS_URL);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1100);
      });
      expect(result.current.status).toBe('connected');
    });

    it('sets status to failed after exhausting retries', async () => {
      const { result } = renderHook(() => useTaskSocket());

      await act(async () => {
        await vi.advanceTimersByTimeAsync(50);
      });
      expect(result.current.status).toBe('connected');

      server.close();

      // MAX_RETRIES = 6, backoff delays: 1s, 2s, 4s, 8s, 16s, 30s = 61s
      // Each failed reconnect also needs time for mock-socket to fire close
      await act(async () => {
        await vi.advanceTimersByTimeAsync(120_000);
      });

      expect(result.current.status).toBe('failed');
    });

    it('resets the attempt counter on manual reconnect', async () => {
      const { result } = renderHook(() => useTaskSocket());

      await act(async () => {
        await vi.advanceTimersByTimeAsync(50);
      });
      expect(result.current.status).toBe('connected');

      server.close();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(50);
      });
      expect(result.current.status).toBe('disconnected');

      server = new Server(WS_URL);

      act(() => {
        result.current.reconnect();
      });

      await act(async () => {
        await vi.advanceTimersByTimeAsync(50);
      });
      expect(result.current.status).toBe('connected');
    });
  });
});
