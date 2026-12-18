import { useState } from 'react';
import { STATUSES } from '../constants';
import { getErrorMessage } from '../api/client';

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

// Client-side checks give instant feedback; the server validates again
// because the client can never be trusted on its own.
function validate(form) {
  const errors = {};
  if (!form.company.trim()) errors.company = 'Company is required';
  if (!form.role.trim()) errors.role = 'Role is required';
  if (form.jobLink && !/^https?:\/\/\S+\.\S+/.test(form.jobLink)) {
    errors.jobLink = 'Use a full URL starting with http:// or https://';
  }
  if (form.followUpDate && form.appliedDate && form.followUpDate < form.appliedDate) {
    errors.followUpDate = 'Follow-up date cannot be before the applied date';
  }
  return errors;
}

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const isEdit = Boolean(initial._id);
  const [form, setForm] = useState({
    company: initial.company || '',
    role: initial.role || '',
    status: initial.status || 'Applied',
    location: initial.location || '',
    jobLink: initial.jobLink || '',
    appliedDate: toDateInput(initial.appliedDate) || toDateInput(new Date()),
    followUpDate: toDateInput(initial.followUpDate),
    notes: initial.notes || '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError('');
    try {
      // Send null for a cleared follow-up date so the server removes it.
      await onSave({ ...form, followUpDate: form.followUpDate || null });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form app-form" onSubmit={onSubmit} noValidate>
      <h2>{isEdit ? 'Edit application' : 'New application'}</h2>
      <div className="grid">
        <label>Company *<input value={form.company} onChange={set('company')} maxLength={100} />
          {errors.company && <small className="error">{errors.company}</small>}</label>
        <label>Role *<input value={form.role} onChange={set('role')} maxLength={100} />
          {errors.role && <small className="error">{errors.role}</small>}</label>
        <label>Status
          <select value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select></label>
        <label>Location<input value={form.location} onChange={set('location')} maxLength={100} /></label>
        <label>Applied on<input type="date" value={form.appliedDate} onChange={set('appliedDate')} /></label>
        <label>Follow up on<input type="date" value={form.followUpDate} onChange={set('followUpDate')} />
          {errors.followUpDate && <small className="error">{errors.followUpDate}</small>}</label>
        <label className="span-2">Job link<input value={form.jobLink} onChange={set('jobLink')} placeholder="https://..." />
          {errors.jobLink && <small className="error">{errors.jobLink}</small>}</label>
        <label className="span-2">Notes<textarea rows={3} value={form.notes} onChange={set('notes')} maxLength={2000} /></label>
      </div>
      {serverError && <p className="error">{serverError}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn" disabled={saving}>{saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add'}</button>
      </div>
    </form>
  );
}
