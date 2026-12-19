import { useCallback, useEffect, useState } from 'react';
import { applicationsApi, getErrorMessage } from '../api/client';
import StatsBar from '../components/StatsBar';
import Filters from '../components/Filters';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationList from '../components/ApplicationList';
import Pagination from '../components/Pagination';

const LIMIT = 8;

export default function DashboardPage() {
  const [filters, setFilters] = useState({ search: '', status: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); 

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: LIMIT, sort: filters.sort };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;

      
      const [listResult, statsResult] = await Promise.allSettled([
        applicationsApi.list(params),
        applicationsApi.stats(),
      ]);

      
      if (listResult.status === 'rejected') throw listResult.reason;
      const list = listResult.value;

      
      if (list.items.length === 0 && page > 1) {
        setPage(page - 1);
        return;
      }
      setData(list);

      if (statsResult.status === 'fulfilled') {
        setStats(statsResult.value);
      } else {
        setError(`Could not load statistics: ${getErrorMessage(statsResult.reason)}`);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  const changeFilters = (next) => {
    setFilters(next);
    setPage(1);
  };

  const handleSave = async (formData) => {
    if (editing?._id) await applicationsApi.update(editing._id, formData);
    else await applicationsApi.create(formData);
    setEditing(null);
    await load();
  };

  const handleStatusChange = async (app, status) => {
    try {
      await applicationsApi.update(app._id, { status });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Delete your application to ${app.company}?`)) return;
    try {
      await applicationsApi.remove(app._id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-head">
        <h1>My applications</h1>
        <button className="btn" onClick={() => setEditing({})}>+ Add application</button>
      </div>

      <StatsBar stats={stats} />
      <Filters value={filters} onChange={changeFilters} />

      {editing && (
        <ApplicationForm initial={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
      )}

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading applications...</p>
      ) : (
        <ApplicationList
          items={data.items}
          hasFilters={Boolean(filters.search || filters.status)}
          onEdit={setEditing}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}

      <Pagination page={page} pages={data.pages} total={data.total} onChange={setPage} />
    </div>
  );
}