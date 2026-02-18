interface StatCardProps {
  accent: string;
  value: number;
  label: string;
  icon: React.ReactNode;
}

export function StatCard({ accent, value, label, icon }: StatCardProps) {
  return (
    <div className="bg-gray-900 rounded-xl px-6 py-5 border border-white/6 relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${accent}`} />
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center shrink-0">{icon}</div>
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</div>
      </div>
      <div key={`${label}-${value}`} className="text-3xl font-extrabold text-white leading-tight mt-2 fade-in-soft">
        {value}
      </div>
    </div>
  );
}
