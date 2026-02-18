import type { Robot } from '../../../types';

interface RobotSelectProps {
  robots: Robot[];
  value: string;
  onChange: (robotId: string) => void;
}

export function RobotSelect({ robots, value, onChange }: RobotSelectProps) {
  return (
    <select
      className="px-3 py-2 border border-white/10 rounded-lg text-sm bg-navy text-slate-200 outline-none focus:border-blue-500 transition-colors cursor-pointer"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">All Robots</option>
      {robots.map((robot) => (
        <option key={robot.id} value={robot.id}>
          {robot.name}
        </option>
      ))}
    </select>
  );
}
