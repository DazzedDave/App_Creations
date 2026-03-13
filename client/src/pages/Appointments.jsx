import React, { useEffect, useState } from 'react';
import { api } from '../api';

function AppointmentModal({ appt, clients, onClose, onSave }) {
  const [form, setForm] = useState(appt || {
    client_id: '', title: '', date: new Date().toISOString().split('T')[0],
    time: '09:00', duration_mins: 50, status: 'scheduled'
  });
  function set(f, v) { setForm(p => ({ ...p, [f]: v })); }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{appt ? 'Edit Appointment' : 'New Appointment'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={async e => { e.preventDefault(); await onSave(form); }}>
          <div className="form-group">
            <label>Title *</label>
            <input value={form.title || ''} onChange={e => set('title', e.target.value)} required autoFocus placeholder="e.g. Weekly Session" />
          </div>
          <div className="form-group">
            <label>Client</label>
            <select value={form.client_id || ''} onChange={e => set('client_id', e.target.value)}>
              <option value="">No client assigned</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Date *</label>
              <input type="date" value={form.date || ''} onChange={e => set('date', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Time *</label>
              <input type="time" value={form.time || ''} onChange={e => set('time', e.target.value)} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input type="number" value={form.duration_mins || 50} onChange={e => set('duration_mins', e.target.value)} min="15" step="5" />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status || 'scheduled'} onChange={e => set('status', e.target.value)}>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState('upcoming');

  useEffect(() => {
    api.getAppointments().then(setAppointments);
    api.getClients().then(setClients);
  }, []);

  async function handleSave(form) {
    if (modal && modal.id) {
      await api.updateAppointment(modal.id, form);
    } else {
      await api.createAppointment(form);
    }
    setModal(null);
    api.getAppointments().then(setAppointments);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this appointment?')) return;
    await api.deleteAppointment(id);
    api.getAppointments().then(setAppointments);
  }

  async function markComplete(appt) {
    await api.updateAppointment(appt.id, { ...appt, status: 'completed' });
    api.getAppointments().then(setAppointments);
  }

  const today = new Date().toISOString().split('T')[0];
  const filtered = appointments.filter(a => {
    if (filter === 'upcoming') return a.date >= today && a.status !== 'cancelled';
    if (filter === 'past') return a.date < today || a.status === 'completed';
    return true; // all
  });

  return (
    <>
      <div className="page-header">
        <h1>Appointments</h1>
        <button className="btn btn-primary" onClick={() => setModal('new')}>+ New Appointment</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['upcoming', 'past', 'all'].map(f => (
          <button
            key={f}
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No appointments found.</p>
            <button className="btn btn-primary" onClick={() => setModal('new')}>Schedule one</button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Title</th>
                <th>Client</th>
                <th>Duration</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td>{a.date}</td>
                  <td>{a.time}</td>
                  <td style={{ fontWeight: 500 }}>{a.title}</td>
                  <td style={{ color: '#666' }}>{a.client_name || '—'}</td>
                  <td style={{ color: '#888' }}>{a.duration_mins} min</td>
                  <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {a.status === 'scheduled' && (
                      <button className="btn btn-secondary btn-sm" style={{ marginRight: 6 }} onClick={() => markComplete(a)}>✓ Done</button>
                    )}
                    <button className="btn btn-secondary btn-sm" style={{ marginRight: 6 }} onClick={() => setModal(a)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <AppointmentModal
          appt={modal === 'new' ? null : modal}
          clients={clients}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </>
  );
}
