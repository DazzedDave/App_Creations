import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

function ClientModal({ client, onClose, onSave }) {
  const [form, setForm] = useState(client || { name: '', email: '', phone: '', dob: '', notes: '' });

  function set(field, value) { setForm(f => ({ ...f, [field]: value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    await onSave(form);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{client ? 'Edit Client' : 'Add Client'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} required autoFocus />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email || ''} onChange={e => set('email', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone || ''} onChange={e => set('phone', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Date of Birth</label>
            <input type="date" value={form.dob || ''} onChange={e => set('dob', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea rows={3} value={form.notes || ''} onChange={e => set('notes', e.target.value)} />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Save Client</button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | client object
  const navigate = useNavigate();

  useEffect(() => { load(); }, []);

  async function load() {
    const data = await api.getClients();
    setClients(data);
  }

  async function handleSave(form) {
    if (modal && modal.id) {
      await api.updateClient(modal.id, form);
    } else {
      await api.createClient(form);
    }
    setModal(null);
    load();
  }

  async function handleDelete(id, name) {
    if (!confirm(`Delete ${name}? This will also delete all their sessions.`)) return;
    await api.deleteClient(id);
    load();
  }

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h1>Clients</h1>
        <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add Client</button>
      </div>

      <div className="card" style={{ padding: '12px 20px' }}>
        <input
          placeholder="Search clients…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.95rem', background: 'transparent' }}
        />
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No clients found.</p>
            <button className="btn btn-primary" onClick={() => setModal('add')}>Add your first client</button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Added</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <span
                      style={{ color: '#4f6ef7', cursor: 'pointer', fontWeight: 500 }}
                      onClick={() => navigate(`/clients/${c.id}`)}
                    >
                      {c.name}
                    </span>
                  </td>
                  <td style={{ color: '#666' }}>{c.email || '—'}</td>
                  <td style={{ color: '#666' }}>{c.phone || '—'}</td>
                  <td style={{ color: '#999', fontSize: '0.85rem' }}>{c.created_at?.split('T')[0]}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setModal(c)} style={{ marginRight: 6 }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id, c.name)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <ClientModal
          client={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </>
  );
}
