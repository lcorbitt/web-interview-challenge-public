import { TaskMonitor } from './components/TaskMonitor';

/**
 * Robot Task Monitor Application
 *
 * The TaskMonitor component should:
 * 1. Connect to WebSocket for real-time updates
 * 2. Fetch initial tasks from REST API
 * 3. Merge real-time updates into the task list
 * 4. Allow filtering by robot
 * 5. Provide task actions (pause/resume/cancel)
 */
function App() {
  return (
    <div>
      <h1>🤖 Robot Task Monitor</h1>
      <TaskMonitor />
    </div>
  );
}

export default App;
