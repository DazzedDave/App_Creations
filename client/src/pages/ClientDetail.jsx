import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

function MoodDots({ rating }) {
  return (
    <span className="mood-dots">
      {[1,2,3,4,5].map(i => (
        <span key={i} className={`mood-dot ${i <= rating ? 'filled' : ''}`} />
      ))}
    </span>
  );
}

function SessionModal({ clientId, onClose, onSave }) {
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], type: '', notes: '', mood_rating: '' });
  function set(f, v) { setForm(p => ({ ...p, [f]: v })); }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Log Session</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={async e => { e.preventDefault(); await onSave(form); }}>
          <div className="form-row">
            <div className="form-group">
              <label>Date *</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Session Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="">Select…</option>
                <option>Individual</option>
                <option>Group</option>
                <option>Couples</option>
                <option>Family</option>
                <option>Assessment</option>
                <option>Crisis</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Client Mood (1–5)</label>
            <input
              type="number" min="1" max="5"
              value={form.mood_rating}
              onChange={e => set('mood_rating', e.target.value)}
              placeholder="Optional"
            />
          </div>
          <div className="form-group">
            <label>Session Notes</label>
            <textarea rows={5} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="What happened in this session…" />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Save Session</button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [tab, setTab] = useState('info');
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    api.getClient(id).then(c => { setClient(c); setForm(c); });
    api.getSessions(id).then(setSessions);
  }, [id]);

  async function handleUpdateClient(e) {
    e.preventDefault();
    const updated = await api.updateClient(id, form);
    setClient(updated);
    setEditMode(false);
  }

  async function handleAddSession(data) {
    await api.createSession(id, data);
    setSessions(await api.getSessions(id));
    setShowSessionModal(false);
  }

  async function handleDeleteSession(sid) {
    if (!confirm('Delete this session note?')) return;
    await api.deleteSession(sid);
    setSessions(await api.getSessions(id));
  }

  if (!client) return <div className="loading">Loading…</div>;

  return (
    <>
      <span className="back-link" onClick={() => navigate('/clients')}>← Back to Clients</span>

      <div className="page-header">
        <h1>{client.name}</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => { setEditMode(!editMode); setTab('info'); }}>
            {editMode ? 'Cancel' : 'Edit'}
          </button>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'info' ? 'active' : ''}`} onClick={() => setTab('info')}>Info</button>
        <button className={`tab ${tab === 'sessions' ? 'active' : ''}`} onClick={() => setTab('sessions')}>
          Sessions ({sessions.length})
        </button>
      </div>

      {tab === 'info' && (
        <div className="card">
          {editMode ? (
            <form onSubmit={handleUpdateClient}>
              <div className="form-group">
                <label>Full Name *</label>
                <input value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email || ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label>Date of Birth</label>
                <input type="date" value={form.dob || ''} onChange={e => setForm(f => ({ ...f, dob: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea rows={4} value={form.notes || ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 32px' }}>
              <Field label="Email" value={client.email} />
              <Field label="Phone" value={client.phone} />
              <Field label="Date of Birth" value={client.dob} />
              <Field label="Client Since" value={client.created_at?.split('T')[0]} />
              {client.notes && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <Field label="Notes" value={client.notes} />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'sessions' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn btn-primary" onClick={() => setShowSessionModal(true)}>+ Log Session</button>
          </div>
          {sessions.length === 0 ? (
            <div className="card empty-state">
              <p>No sessions logged yet.</p>
              <button className="btn btn-primary" onClick={() => setShowSessionModal(true)}>Log first session</button>
            </div>
          ) : (
            sessions.map(s => (
              <div className="card" key={s.id} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
                      <strong>{s.date}</strong>
                      {s.type && <span className="badge badge-scheduled">{s.type}</span>}
                      {s.mood_rating && <MoodDots rating={s.mood_rating} />}
                    </div>
                    {s.notes && <p style={{ color: '#555', fontSize: '0.9rem', lineHeight: 1.6 }}>{s.notes}</p>}
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteSession(s.id)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {showSessionModal && (
        <SessionModal
          clientId={id}
          onClose={() => setShowSessionModal(false)}
          onSave={handleAddSession}
        />
      )}
    </>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#888', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: '0.95rem' }}>{value || <span style={{ color: '#ccc' }}>—</span>}</div>
    </div>
  );
}
