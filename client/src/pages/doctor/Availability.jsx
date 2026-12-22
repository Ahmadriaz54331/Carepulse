import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function Availability() {
  const { user, logout, authFetch } = useAuth();
  const navigate = useNavigate();

  const [slots, setSlots] = useState([]);
  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('13:00');
  const [slotDuration, setSlotDuration] = useState(30);
  const [consultationMode, setConsultationMode] = useState('In-Person & Online');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/availability/my');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to load availability.');
      }
      setSlots(Array.isArray(data.slots) ? data.slots : []);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load availability slots.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const res = await authFetch('/availability', {
        method: 'POST',
        body: JSON.stringify({
          day_of_week: dayOfWeek,
          start_time: startTime,
          end_time: endTime,
          slot_duration: Number(slotDuration),
          consultation_mode: consultationMode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to save slot.');
      }

      setSuccessMsg('Availability slot saved.');
      if (data.slot) {
        setSlots((prev) => [data.slot, ...prev]);
      } else {
        fetchSlots();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error saving availability.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSlot = async (id) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await authFetch(`/availability/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to remove slot.');
      }
      setSlots((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setErrorMsg(err.message || 'Error deleting slot.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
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
              onClick={() => navigate('/doctor/appointments')}
              className="btn-back"
            >
              Appointments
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
      <main style={{ padding: '24px', maxWidth: '860px', width: '100%', margin: '0 auto', flex: 1 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Manage Weekly Availability
        </h2>
        <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 20px' }}>
          Set your active clinic days, consultation hours, and slot duration for patient bookings.
        </p>

        {/* Add Availability Form */}
        <form
          onSubmit={handleAddSlot}
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '14px',
              marginBottom: '16px',
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                Day of Week
              </label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                }}
              >
                {DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                Slot Duration (mins)
              </label>
              <select
                value={slotDuration}
                onChange={(e) => setSlotDuration(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                }}
              >
                <option value={15}>15 mins</option>
                <option value={20}>20 mins</option>
                <option value={30}>30 mins</option>
                <option value={45}>45 mins</option>
                <option value={60}>60 mins</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                Consultation Mode
              </label>
              <select
                value={consultationMode}
                onChange={(e) => setConsultationMode(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                }}
              >
                <option value="In-Person & Online">In-Person & Online</option>
                <option value="In-Person Visit">In-Person Visit</option>
                <option value="Video Consultation">Video Consultation</option>
              </select>
            </div>
          </div>

          {errorMsg && (
            <div
              style={{
                marginBottom: '12px',
                padding: '10px 14px',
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

          {successMsg && (
            <div
              style={{
                marginBottom: '12px',
                padding: '10px 14px',
                borderRadius: '10px',
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#15803d',
                fontSize: '13px',
              }}
            >
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: '#0d9488',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {saving ? 'Saving...' : 'Add Availability Slot'}
          </button>
        </form>

        {/* Saved Slots List */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '20px',
          }}
        >
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '0 0 14px' }}>
            Active Schedule Slots
          </h3>

          {loading ? (
            <p style={{ color: '#64748b', fontSize: '14px' }}>Loading your schedule...</p>
          ) : slots.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '14px' }}>
              No availability slots added yet. Add your clinic hours above.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {slots.map((slot) => {
                const dayLabel = slot.day_of_week || slot.day || 'Scheduled Day';
                const durationLabel = slot.slot_duration ?? slot.duration ?? '';
                const modeLabel = slot.consultation_mode || slot.mode || '';

                return (
                  <div
                    key={slot.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#f8fafc',
                    }}
                  >
                    <div>
                      <strong style={{ color: '#0f172a', fontSize: '14px' }}>{dayLabel}</strong>
                      <span style={{ color: '#475569', fontSize: '13px', marginLeft: '12px' }}>
                        {slot.start_time} – {slot.end_time}
                        {durationLabel ? ` (${durationLabel} mins)` : ''}
                      </span>
                      {modeLabel && (
                        <span
                          style={{
                            marginLeft: '10px',
                            fontSize: '12px',
                            padding: '3px 8px',
                            borderRadius: '999px',
                            backgroundColor: '#f0fdfa',
                            color: '#0d9488',
                            fontWeight: 600,
                          }}
                        >
                          {modeLabel}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteSlot(slot.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid #fecaca',
                        backgroundColor: '#fef2f2',
                        color: '#b91c1c',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}