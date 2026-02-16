/**
 * TaskMonitor Component
 *
 * Requirements:
 * 1. Fetch initial tasks from GET /api/tasks
 * 2. Connect to WebSocket using useTaskSocket hook
 * 3. Merge real-time updates into task list:
 *    - TASK_UPDATED → update existing task
 *    - TASK_CREATED → add new task
 *    - TASK_DELETED → remove task
 * 4. Show connection status indicator (green/yellow/red)
 * 5. Display: name, status, robotId, progress bar
 * 6. Filter tasks by robot (sends SUBSCRIBE message)
 * 7. Action buttons: Pause, Resume, Cancel
 *
 * Hints:
 * - Use useEffect to handle WebSocket messages
 * - Connection status: connected=green, connecting=yellow, disconnected=red
 * - Progress bar can be a simple div with width percentage
 */
export function TaskMonitor() {
  // TODO: Implement this component

  return (
    <div className="card">
      {/* TODO: Connection status indicator */}
      <div className="flex justify-between items-center mb-2">
        <h2>Live Tasks</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: '#ffc107', // yellow = connecting
            }}
          />
          <span style={{ fontSize: '0.875rem', color: '#666' }}>Connecting...</span>
        </div>
      </div>

      {/* TODO: Robot filter dropdown */}
      <div className="mb-2">
        <select className="select" style={{ width: 'auto' }} disabled>
          <option>All Robots</option>
        </select>
      </div>

      {/* TODO: Task list with real-time updates */}
      <p className="loading">Implement TaskMonitor component...</p>

      {/* Example task item structure (for reference): */}
      {/*
      <div className="task-item">
        <div className="task-header">
          <span className="task-name">Task Name</span>
          <span className="status-badge status-running">running</span>
        </div>
        <div className="task-meta">Robot: robot-1</div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: '45%' }} />
        </div>
        <div className="task-actions">
          <button className="btn btn-secondary">Pause</button>
          <button className="btn btn-danger">Cancel</button>
        </div>
      </div>
      */}
    </div>
  );
}
