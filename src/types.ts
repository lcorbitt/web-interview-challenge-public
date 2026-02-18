/**
 * Task Types
 */
export type TaskStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  name: string;
  status: TaskStatus;
  priority: TaskPriority;
  robotId: string;
  progress: number; // 0-100
  createdAt: string;
  updatedAt: string;
}

/**
 * Robot Types
 */
export type RobotStatus = 'online' | 'offline' | 'busy';

export interface Robot {
  id: string;
  name: string;
  status: RobotStatus;
}

/**
 * WebSocket Message Types (Server → Client)
 */
export type ServerMessage =
  | { type: 'CONNECTION_ACK'; payload: { connectedAt: string } }
  | { type: 'TASK_UPDATED'; payload: Task }
  | { type: 'TASK_CREATED'; payload: Task }
  | { type: 'TASK_DELETED'; payload: { id: string } };

/**
 * WebSocket Message Types (Client → Server)
 */
export type ClientMessage =
  | { type: 'SUBSCRIBE'; payload: { robotId?: string } }
  | { type: 'UNSUBSCRIBE' };

/**
 * Connection Status
 */
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'failed';

/**
 * API Error Response
 */
export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}

/**
 * Hook Return Types
 */
export interface UseTaskSocketReturn {
  status: ConnectionStatus;
  messageQueue: ServerMessage[];
  sendMessage: (message: ClientMessage) => void;
  reconnect: () => void;
  clearMessages: () => void;
}
