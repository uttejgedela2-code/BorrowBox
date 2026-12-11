export default function StatCard({ label, value, hint, tone = 'green' }) {
  return (
    <div className={`stat-card stat-${tone}`}>
      <p className="stat-value">{value}</p>
      <p className="stat-label">{label}</p>
      {hint && <p className="stat-hint">{hint}</p>}
    </div>
  );
}
