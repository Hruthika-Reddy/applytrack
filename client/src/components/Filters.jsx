import { useEffect, useState } from 'react';
import { STATUSES } from '../constants';

export default function Filters({ value, onChange }) {
  const [search, setSearch] = useState(value.search);

  // Debounce: only search 400ms after the user stops typing,
  // instead of sending a request on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== value.search) onChange({ ...value, search });
    }, 400);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="filters">
      <input
        type="search"
        placeholder="Search company, role or location"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select value={value.status} onChange={(e) => onChange({ ...value, status: e.target.value })}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select value={value.sort} onChange={(e) => onChange({ ...value, sort: e.target.value })}>
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="applied">Applied date</option>
        <option value="company">Company A–Z</option>
      </select>
    </section>
  );
}
