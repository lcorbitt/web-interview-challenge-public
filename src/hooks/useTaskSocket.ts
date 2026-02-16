import type { UseTaskSocketReturn } from '../types';

/**
 * useTaskSocket Hook
 *
 * Requirements:
 * 1. Connect to WebSocket at ws://localhost:5173/ws/tasks
 * 2. Track connection status: 'connecting' | 'connected' | 'disconnected'
 * 3. Auto-reconnect on disconnect (with exponential backoff)
 * 4. Clean up connection on unmount
 * 5. Parse incoming JSON messages
 * 6. Expose sendMessage function for client→server messages
 *
 * WebSocket URL: ws://localhost:5173/ws/tasks
 *
 * Message Types (see src/types.ts):
 * - Server sends: CONNECTION_ACK, TASK_UPDATED, TASK_CREATED, TASK_DELETED
 * - Client sends: SUBSCRIBE, UNSUBSCRIBE
 *
 * Expected Return:
 * {
 *   status: 'connecting' | 'connected' | 'disconnected',
 *   lastMessage: ServerMessage | null,
 *   sendMessage: (message: ClientMessage) => void,
 *   reconnect: () => void,
 * }
 *
 * Hints:
 * - Use useRef for WebSocket instance (doesn't trigger re-render)
 * - Use useCallback for sendMessage to keep stable reference
 * - Exponential backoff: delay = min(1000 * 2^attempt, 30000)
 * - Remember to close WebSocket in cleanup function
 */
export function useTaskSocket(): UseTaskSocketReturn {
  // TODO: Implement this hook

  return {
    status: 'disconnected',
    lastMessage: null,
    sendMessage: () => {
      console.warn('useTaskSocket not implemented');
    },
    reconnect: () => {
      console.warn('useTaskSocket not implemented');
    },
  };
}
