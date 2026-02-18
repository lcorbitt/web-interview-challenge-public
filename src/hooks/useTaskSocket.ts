import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClientMessage, ConnectionStatus, ServerMessage, UseTaskSocketReturn } from '../types';

const WS_URL = 'ws://localhost:5173/ws/tasks';
const MAX_RECONNECT_DELAY = 30_000;
const MAX_RETRIES = 6;

export function useTaskSocket(): UseTaskSocketReturn {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [messageQueue, setMessageQueue] = useState<ServerMessage[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const attemptRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const mountedRef = useRef(true);

  const connect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setStatus('connecting');
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      attemptRef.current = 0;
      setStatus('connected');
    };

    ws.onmessage = (event: MessageEvent) => {
      if (!mountedRef.current) return;
      try {
        const message = JSON.parse(event.data as string) as ServerMessage;
        setMessageQueue((prev) => [...prev, message]);
      } catch {
        console.error('[useTaskSocket] Failed to parse message');
      }
    };

    ws.onclose = () => {
      if (!mountedRef.current) return;
      wsRef.current = null;

      if (attemptRef.current >= MAX_RETRIES) {
        setStatus('failed');
        return;
      }

      setStatus('disconnected');
      const delay = Math.min(1000 * Math.pow(2, attemptRef.current), MAX_RECONNECT_DELAY);
      attemptRef.current += 1;
      reconnectTimerRef.current = setTimeout(() => {
        if (mountedRef.current) connect();
      }, delay);
    };

    ws.onerror = () => {
      // onclose fires after onerror; reconnection is handled there
    };
  }, []);

  const sendMessage = useCallback((message: ClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  const reconnect = useCallback(() => {
    clearTimeout(reconnectTimerRef.current);
    attemptRef.current = 0;
    connect();
  }, [connect]);

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  const clearMessages = useCallback(() => {
    setMessageQueue([]);
  }, []);

  return { status, messageQueue, sendMessage, reconnect, clearMessages };
}
