import { STATUSES } from '../constants';

export default function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <section className="stats">
      <div className="stat">
        <span className="stat-value">{stats.total}</span>
        <span className="stat-label">Total</span>
      </div>
      {STATUSES.map((s) => (
        <div key={s} className={`stat stat-${s.toLowerCase()}`}>
          <span className="stat-value">{stats.byStatus[s] ?? 0}</span>
          <span className="stat-label">{s}</span>
        </div>
      ))}
      {stats.dueFollowUps > 0 && (
        <p className="followup-alert">
          {stats.dueFollowUps} follow-up{stats.dueFollowUps > 1 ? 's' : ''} due — check your Applied/Interview items.
        </p>
      )}
    </section>
  );
}
