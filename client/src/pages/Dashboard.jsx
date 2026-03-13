import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export default function Dashboard() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.getDashboard().then(setData).catch(console.error);
  }, []);

  if (!data) return <div className="loading">Loading dashboard…</div>;

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <span style={{ color: '#888', fontSize: '0.9rem' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">TOTAL CLIENTS</div>
          <div className="stat-value">{data.totalClients}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">UPCOMING APPOINTMENTS</div>
          <div className="stat-value">{data.upcomingAppointments}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">TODAY'S SESSIONS</div>
          <div className="stat-value">{data.todayAppointments.length}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 16 }}>Today's Appointments</h2>
          {data.todayAppointments.length === 0 ? (
            <p style={{ color: '#aaa', fontSize: '0.9rem' }}>No appointments today</p>
          ) : (
            <table>
              <tbody>
                {data.todayAppointments.map(a => (
                  <tr key={a.id}>
                    <td>{a.time}</td>
                    <td>{a.client_name || a.title}</td>
                    <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 16 }}>Recent Sessions</h2>
          {data.recentSessions.length === 0 ? (
            <p style={{ color: '#aaa', fontSize: '0.9rem' }}>No sessions logged yet</p>
          ) : (
            <table>
              <tbody>
                {data.recentSessions.map(s => (
                  <tr key={s.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/clients/${s.client_id}`)}>
                    <td>{s.client_name}</td>
                    <td style={{ color: '#888', fontSize: '0.85rem' }}>{s.date}</td>
                    <td>{s.mood_rating ? <MoodDots rating={s.mood_rating} /> : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
