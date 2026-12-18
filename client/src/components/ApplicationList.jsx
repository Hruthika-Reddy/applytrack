import { STATUSES } from '../constants';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

export default function ApplicationList({ items, hasFilters, onEdit, onDelete, onStatusChange }) {
  if (items.length === 0) {
    return (
      <p className="empty card">
        {hasFilters ? 'No applications match your filters.' : 'No applications yet. Click "Add application" to track your first one.'}
      </p>
    );
  }

  return (
    <ul className="app-list">
      {items.map((app) => {
        const followUpDue = app.followUpDate && new Date(app.followUpDate) <= new Date()
          && ['Applied', 'Interview'].includes(app.status);
        return (
          <li key={app._id} className="card app-item">
            <div className="app-main">
              <h3>{app.role}</h3>
              <p className="company">
                {app.jobLink ? <a href={app.jobLink} target="_blank" rel="noreferrer">{app.company}</a> : app.company}
                {app.location && <span className="muted"> · {app.location}</span>}
              </p>
              <p className="muted small">
                Applied {fmt(app.appliedDate)}
                {app.followUpDate && (
                  <span className={followUpDue ? 'due' : ''}> · Follow up {fmt(app.followUpDate)}</span>
                )}
              </p>
              {app.notes && <p className="notes">{app.notes}</p>}
            </div>
            <div className="app-actions">
              <select
                aria-label="Change status"
                className={`status status-${app.status.toLowerCase()}`}
                value={app.status}
                onChange={(e) => onStatusChange(app, e.target.value)}
              >
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn-ghost" onClick={() => onEdit(app)}>Edit</button>
              <button className="btn btn-danger" onClick={() => onDelete(app)}>Delete</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
