/**
 * Mock WebSocket Server
 * Uses mock-socket to simulate a WebSocket server in the browser
 */
import { Server } from 'mock-socket';
import type { ServerMessage, ClientMessage } from '../types';
import { getTaskStore } from './task-store';

const WS_URL = 'ws://localhost:5173/ws/tasks';

let mockServer: Server | null = null;

export function startMockWebSocketServer() {
  if (mockServer) {
    console.log('[MockWS] Server already running');
    return;
  }

  const taskStore = getTaskStore();

  mockServer = new Server(WS_URL);

  mockServer.on('connection', (socket) => {
    console.log('[MockWS] Client connected');

    // Send connection acknowledgment
    const ackMessage: ServerMessage = {
      type: 'CONNECTION_ACK',
      payload: { connectedAt: new Date().toISOString() },
    };
    socket.send(JSON.stringify(ackMessage));

    // Track this client's filter
    let clientFilter: { robotId?: string } | undefined;

    // Subscribe to task updates
    const unsubscribe = taskStore.subscribe(
      (message) => {
        // Filter check for TASK_UPDATED and TASK_CREATED
        if (clientFilter?.robotId && message.type !== 'CONNECTION_ACK') {
          if ('payload' in message && 'robotId' in message.payload) {
            if (message.payload.robotId !== clientFilter.robotId) {
              return; // Don't send - doesn't match filter
            }
          }
        }
        socket.send(JSON.stringify(message));
      },
      clientFilter
    );

    // Handle messages from client
    socket.on('message', (data) => {
      try {
        const message = JSON.parse(data as string) as ClientMessage;
        console.log('[MockWS] Received:', message);

        if (message.type === 'SUBSCRIBE') {
          clientFilter = message.payload;
          console.log('[MockWS] Client subscribed with filter:', clientFilter);
        } else if (message.type === 'UNSUBSCRIBE') {
          clientFilter = undefined;
          console.log('[MockWS] Client unsubscribed');
        }
      } catch (e) {
        console.error('[MockWS] Failed to parse message:', e);
      }
    });

    socket.on('close', () => {
      console.log('[MockWS] Client disconnected');
      unsubscribe();
    });
  });

  console.log(`[MockWS] Server started at ${WS_URL}`);
}

export function stopMockWebSocketServer() {
  if (mockServer) {
    mockServer.close();
    mockServer = null;
    console.log('[MockWS] Server stopped');
  }
}

export { WS_URL };
