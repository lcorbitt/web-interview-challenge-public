# Full Stack Web Developer Interview Challenge

## Robot Task Monitor (Real-Time)

**Duration:** 90 minutes
**Level:** Mid-Level Full Stack Developer

---

## Overview

You will build a **Robot Task Monitor** - a React application that displays robot tasks with **real-time status updates via WebSocket**. This challenge tests your ability to work with WebSocket connections, React state management for streaming data, and combining REST APIs with real-time updates.

## What We're Looking For

- WebSocket connection management (connect, reconnect, cleanup)
- Handling real-time data streams in React
- Proper state synchronization between REST and WebSocket data
- TypeScript usage and error handling
- Clean component architecture

---

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` - the mock WebSocket server runs in the browser automatically.

---

## The Challenge

### Part 1: WebSocket Connection (25 min)

Create a `useTaskSocket` hook that:

1. Connects to `ws://localhost:5173/ws/tasks` on mount
2. Exposes connection state: `connecting`, `connected`, `disconnected`
3. Automatically reconnects on disconnect (with exponential backoff)
4. Cleans up the connection on unmount
5. Parses incoming JSON messages

**WebSocket Message Format:**
```typescript
// Server sends these message types:
type WebSocketMessage =
  | { type: 'TASK_UPDATED'; payload: Task }
  | { type: 'TASK_CREATED'; payload: Task }
  | { type: 'TASK_DELETED'; payload: { id: string } }
  | { type: 'CONNECTION_ACK'; payload: { connectedAt: string } };

// Client can send:
type ClientMessage =
  | { type: 'SUBSCRIBE'; payload: { robotId?: string } }
  | { type: 'UNSUBSCRIBE' };
```

**Expected hook signature:**
```typescript
interface UseTaskSocketReturn {
  status: 'connecting' | 'connected' | 'disconnected';
  lastMessage: WebSocketMessage | null;
  sendMessage: (message: ClientMessage) => void;
  reconnect: () => void;
}
```

### Part 2: Task List with Live Updates (25 min)

Build a `TaskMonitor` component that:

1. Fetches initial tasks from `GET /api/tasks` on mount
2. Subscribes to WebSocket updates using your hook
3. Merges real-time updates into the task list:
   - `TASK_UPDATED` → update existing task in list
   - `TASK_CREATED` → add new task to list
   - `TASK_DELETED` → remove task from list
4. Shows connection status indicator (green/yellow/red dot)
5. Displays each task's `name`, `status`, `robotId`, and `progress` (0-100%)

**Task Status Flow:**
```
pending → running (progress: 0-100%) → completed
                                    → failed
```

### Part 3: Robot Filter with Subscription (20 min)

Add a robot filter dropdown that:

1. Fetches robots from `GET /api/robots`
2. When a robot is selected, sends `SUBSCRIBE` message with `robotId`
3. When "All Robots" is selected, sends `SUBSCRIBE` without filter
4. Only shows tasks matching the subscription
5. Persists filter across reconnections

### Part 4: Task Actions via REST (20 min)

Add action buttons to tasks:

1. **Pause** button for `running` tasks → `POST /api/tasks/:id/pause`
2. **Resume** button for `paused` tasks → `POST /api/tasks/:id/resume`
3. **Cancel** button for `running`/`paused` tasks → `POST /api/tasks/:id/cancel`
4. Disable buttons while request is pending
5. Let WebSocket handle the UI update (don't update state manually after REST call)

---

## Architecture Hint

```
┌─────────────────────────────────────────────────┐
│                   TaskMonitor                    │
│  ┌─────────────┐     ┌──────────────────────┐   │
│  │ REST API    │────▶│  tasks state         │   │
│  │ (initial)   │     │  (merged from both)  │   │
│  └─────────────┘     └──────────────────────┘   │
│                              ▲                   │
│  ┌─────────────┐             │                   │
│  │ WebSocket   │─────────────┘                   │
│  │ (updates)   │     real-time merges            │
│  └─────────────┘                                 │
└─────────────────────────────────────────────────┘
```

---

## API Reference

### REST Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List all tasks |
| GET | `/api/robots` | List all robots |
| POST | `/api/tasks/:id/pause` | Pause a running task |
| POST | `/api/tasks/:id/resume` | Resume a paused task |
| POST | `/api/tasks/:id/cancel` | Cancel a task |

### WebSocket

| Direction | Message Type | Description |
|-----------|--------------|-------------|
| Server→Client | `CONNECTION_ACK` | Sent on successful connection |
| Server→Client | `TASK_UPDATED` | Task status/progress changed |
| Server→Client | `TASK_CREATED` | New task added |
| Server→Client | `TASK_DELETED` | Task removed |
| Client→Server | `SUBSCRIBE` | Filter updates by robotId |
| Client→Server | `UNSUBSCRIBE` | Stop receiving updates |

---

## Evaluation Criteria

| Criteria | Weight | What We Look For |
|----------|--------|------------------|
| **WebSocket Handling** | 30% | Connection lifecycle, reconnection, cleanup |
| **State Management** | 25% | Merging REST + WebSocket data correctly |
| **React Patterns** | 20% | Hooks, effects, proper dependencies |
| **TypeScript** | 15% | Message types, no `any` |
| **UX Polish** | 10% | Connection indicator, loading states |

### Bonus Points

- Optimistic UI updates for actions
- Debounced reconnection with max retries
- Unit tests for the WebSocket hook
- Handle WebSocket messages that arrive before initial REST fetch completes

---

## Notes

- The mock WebSocket simulates tasks progressing automatically
- Tasks update every 1-2 seconds while running
- Focus on correctness first, then polish
- Ask questions if requirements are unclear

Good luck!
