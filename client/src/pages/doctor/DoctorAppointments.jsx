import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const STATUS_TABS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

const STATUS_BADGE_STYLES = {
  pending: { backgroundColor: '#fef3c7', color: '#92400e' },
  confirmed: { backgroundColor: '#e0f2fe', color: '#0369a1' },
  completed: { backgroundColor: '#ccfbf1', color: '#0f766e' },
  cancelled: { backgroundColor: '#ffe4e6', color: '#be123c' },
};

export default function DoctorAppointments() {
  const { user, logout, authFetch } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [notesDraft, setNotesDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const query =
        statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter.toLowerCase())}` : '';
      const res = await authFetch(`/appointments/doctor${query}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to load appointments.');
      }

      const list = Array.isArray(data.appointments) ? data.appointments : [];
      setAppointments(list);

      const initialNotes = {};
      list.forEach((appt) => {
        initialNotes[appt.id] = appt.doctor_notes || '';
      });
      setNotesDraft(initialNotes);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to fetch doctor appointments.');
    } finally {
      setLoading(false);
    }
  }, [authFetch, statusFilter]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleUpdate = async (id, nextStatus) => {
    setErrorMsg('');
    try {
      const normalizedStatus = String(nextStatus || 'pending').trim().toLowerCase();
      const res = await authFetch(`/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: normalizedStatus,
          doctor_notes: notesDraft[id] ?? '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update appointment.');
      }

      setAppointments((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...data.appointment } : item))
      );
    } catch (err) {
      setErrorMsg(err.message || 'Could not update appointment.');
    }
  };

  const formatDate = (appt) => {
    const rawDate = appt.date || appt.appointment_date;
    if (!rawDate) return 'N/A';
    return String(rawDate).slice(0, 10);
  };

  const formatSlot = (appt) => {
    return appt.time || appt.time_slot || appt.timeSlot || 'N/A';
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <style>{`
        @keyframes cpApptFadeUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .cp-appt-card {
          animation: cpApptFadeUp 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .cp-appt-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 24px rgba(15, 23, 42, 0.06);
          border-color: #99f6e4;
        }
        .cp-action-btn {
          transition: transform 0.16s ease, box-shadow 0.18s ease, opacity 0.18s ease;
        }
        .cp-action-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 14px rgba(15, 23, 42, 0.12);
        }
        .cp-action-btn:active {
          transform: translateY(0) scale(0.98);
        }
      `}</style>

      {/* Top Navbar */}
      <header className="dashboard-header">
        <div className="header-inner">
          <div onClick={() => navigate('/doctor/dashboard')} className="brand-box">
            <div className="brand-icon">+</div>
            <span className="brand-name">CarePulse</span>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => navigate('/doctor/availability')}
              className="btn-back"
            >
              Availability
            </button>
            <button
              type="button"
              onClick={() => navigate('/doctor/dashboard')}
              className="btn-back"
            >
              Dashboard
            </button>
          </div>

          <div className="user-area">
            <div>
              <p>{user?.name || 'Doctor'}</p>
              <p>{user?.role || 'doctor'}</p>
            </div>
            <button type="button" onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        style={{
          padding: '24px',
          maxWidth: '1060px',
          width: '100%',
          margin: '0 auto',
          flex: 1,
          animation: 'cpApptFadeUp 0.38s cubic-bezier(0.22, 1, 0.36, 1) both',
        }}
      >
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Patient Appointments
        </h2>
        <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 20px' }}>
          Review incoming requests, confirm or complete visits, and record clinical notes.
        </p>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className="cp-action-btn"
                style={{
                  padding: '8px 14px',
                  borderRadius: '999px',
                  border: active ? '1px solid #0d9488' : '1px solid #cbd5e1',
                  backgroundColor: active ? '#0d9488' : '#ffffff',
                  color: active ? '#ffffff' : '#334155',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 14px',
              borderRadius: '10px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              fontSize: '13px',
            }}
          >
            {errorMsg}
          </div>
        )}

        {loading ? (
          <p style={{ color: '#64748b', fontSize: '14px' }}>Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <div
            style={{
              padding: '28px',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#ffffff',
              color: '#64748b',
              fontSize: '14px',
            }}
          >
            No appointments found for this filter.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {appointments.map((appt, index) => {
              const statusKey = String(appt.status || 'pending').toLowerCase();
              const badgeStyle = STATUS_BADGE_STYLES[statusKey] || {
                backgroundColor: '#f1f5f9',
                color: '#0f172a',
              };

              return (
                <div
                  key={appt.id}
                  className="cp-appt-card"
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '20px',
                    animationDelay: `${Math.min(index * 0.06, 0.3)}s`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '12px',
                      marginBottom: '12px',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
                        {appt.patient_name || `Patient #${appt.patient_id}`}
                      </h3>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#475569' }}>
                        {appt.patient_email}
                        {appt.consultation_type ? ` • ${appt.consultation_type}` : ''}
                      </p>
                      <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#0d9488', fontWeight: 600 }}>
                        Date: {formatDate(appt)} | Slot: {formatSlot(appt)}
                      </p>
                    </div>

                    <span
                      style={{
                        padding: '5px 12px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        ...badgeStyle,
                      }}
                    >
                      {appt.status}
                    </span>
                  </div>

                  {appt.symptoms_notes && (
                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        backgroundColor: '#f8fafc',
                        fontSize: '13px',
                        color: '#334155',
                        marginBottom: '12px',
                      }}
                    >
                      <strong>Patient Symptoms:</strong> {appt.symptoms_notes}
                    </div>
                  )}

                  <div style={{ marginBottom: '12px' }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#475569',
                        marginBottom: '6px',
                      }}
                    >
                      Doctor Clinical Notes
                    </label>
                    <textarea
                      rows={2}
                      value={notesDraft[appt.id] ?? ''}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({ ...prev, [appt.id]: e.target.value }))
                      }
                      placeholder="Write diagnosis, prescription notes, or follow-up instructions..."
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleUpdate(appt.id, 'confirmed')}
                      className="cp-action-btn"
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: '#0284c7',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Confirm
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpdate(appt.id, 'completed')}
                      className="cp-action-btn"
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: '#0d9488',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Mark Completed
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpdate(appt.id, 'cancelled')}
                      className="cp-action-btn"
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: '1px solid #fecaca',
                        backgroundColor: '#fef2f2',
                        color: '#b91c1c',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpdate(appt.id, appt.status || 'pending')}
                      className="cp-action-btn"
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#ffffff',
                        color: '#334155',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Save Notes
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}