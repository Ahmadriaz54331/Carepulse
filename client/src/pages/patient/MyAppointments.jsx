import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const API_BASE = 'http://localhost:5000/api';

const getAuthHeaders = (contextToken = '') => {
  let token =
    contextToken ||
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('authToken') ||
    '';

  if (!token) {
    try {
      const savedUser =
        JSON.parse(localStorage.getItem('user') || 'null') ||
        JSON.parse(localStorage.getItem('authUser') || 'null');
      token = savedUser?.token || savedUser?.accessToken || '';
    } catch {
      token = '';
    }
  }

  token = String(token || '').replace(/^"|"$/g, '').trim();

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export default function MyAppointments() {
  const { user, token: authToken, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('All');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const tabs = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

  useEffect(() => {
    const fetchMyAppointments = async () => {
      setLoading(true);
      setErrorMessage('');
      try {
        const res = await fetch(`${API_BASE}/appointments/my`, {
          headers: getAuthHeaders(authToken),
        });
        const data = await res.json();

        if (!res.ok) {
          setErrorMessage(data?.message || 'Failed to load appointments.');
          setAppointments([]);
        } else {
          const list = Array.isArray(data) ? data : data.appointments || [];
          setAppointments(list);
        }
      } catch (err) {
        console.error('Fetch my appointments error:', err);
        setErrorMessage('Network error while fetching appointments.');
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMyAppointments();
  }, [authToken]);

  const filteredAppointments = appointments.filter((appt) => {
    if (activeTab === 'All') return true;
    return (appt.status || '').toLowerCase() === activeTab.toLowerCase();
  });

  const formatDate = (dateVal) => {
    if (!dateVal) return '';
    return String(dateVal).slice(0, 10);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <header className="dashboard-header">
        <div className="header-inner">
          <div onClick={() => navigate('/patient/dashboard')} className="brand-box">
            <div className="brand-icon">+</div>
            <span className="brand-name">CarePulse</span>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => navigate('/patient/book-appointment')}
              className="btn-back"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={() => navigate('/patient/dashboard')}
              className="btn-back"
            >
              Dashboard
            </button>
          </div>

          <div className="user-area">
            <div>
              <p>{user?.name || 'Patient'}</p>
              <p>{user?.role || 'patient'}</p>
            </div>
            <button type="button" onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner with Descriptive Paragraph */}
      <section className="hero-section" style={{ paddingBottom: '44px' }}>
        <div className="hero-inner">
          <div className="hero-content" style={{ maxWidth: '780px' }}>
            <span className="hero-badge">CarePulse • Visit Schedule & Records</span>
            <h1 className="hero-title" style={{ fontSize: '32px', marginTop: '10px' }}>
              My Appointments & Medical Notes
            </h1>
            <p className="hero-subtitle" style={{ marginTop: '12px', lineHeight: '1.65' }}>
              Keep track of all your scheduled consultations in one place. Filter your visits by
              status to see what is pending approval, confirmed by your doctor, or completed, and
              review doctor notes once your checkup wraps up.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main
        style={{
          maxWidth: '1160px',
          width: '100%',
          margin: '-24px auto 48px',
          padding: '0 20px',
          flex: 1,
        }}
      >
        {/* Status Filter Bar */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '18px',
            padding: '20px 24px',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {tabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '999px',
                    border: active ? '1.5px solid #0d9488' : '1px solid #cbd5e1',
                    backgroundColor: active ? '#0d9488' : '#f8fafc',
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

          <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>
            {filteredAppointments.length} appointments in {activeTab}
          </span>
        </div>

        {errorMessage && (
          <div
            style={{
              marginBottom: '20px',
              padding: '12px 16px',
              borderRadius: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            {errorMessage}
          </div>
        )}

        {/* Appointments List or Empty State */}
        {loading ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '18px',
              padding: '40px 24px',
              textAlign: 'center',
              marginBottom: '24px',
              color: '#64748b',
              fontSize: '14px',
            }}
          >
            Loading your appointments...
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '18px',
              padding: '44px 24px',
              textAlign: 'center',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: '0 0 8px' }}>
              No Appointments Found
            </h2>
            <p
              style={{
                fontSize: '14px',
                color: '#64748b',
                maxWidth: '520px',
                margin: '0 auto 20px',
                lineHeight: '1.6',
              }}
            >
              You currently have no{' '}
              <strong>{activeTab === 'All' ? '' : activeTab.toLowerCase()}</strong> appointments.
              Book a slot with a specialist to see your upcoming schedule here.
            </p>
            <button
              type="button"
              onClick={() => navigate('/patient/book-appointment')}
              className="btn-primary"
              style={{ backgroundColor: '#0d9488', color: '#fff' }}
            >
              Book an Appointment
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
            {filteredAppointments.map((appt) => {
              const doctorLabel =
                appt.doctor_name || appt.doctor || `Doctor #${appt.doctor_id}`;
              const deptLabel = appt.department || 'General';
              const timeLabel = appt.time || appt.timeSlot || '';

              return (
                <div
                  key={appt.id}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '20px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                      {deptLabel} — {doctorLabel}
                    </h3>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
                      {formatDate(appt.date)}
                      {timeLabel ? ` at ${timeLabel}` : ''}
                      {appt.fees ? ` • Fee: PKR ${appt.fees}` : ''}
                    </p>
                  </div>
                  <span
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 600,
                      backgroundColor: '#f0fdfa',
                      color: '#0f766e',
                      textTransform: 'capitalize',
                    }}
                  >
                    {appt.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Medical Notes & Messages Placeholder Section */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '18px',
            padding: '24px',
          }}
        >
          <h3 style={{ margin: '0 0 6px', fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
            Doctor Medical Notes & Messages
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#64748b', lineHeight: '1.6' }}>
            No medical notes or consultation messages have been recorded yet. After a completed
            visit, notes added by your doctor will appear here for future reference.
          </p>
        </div>
      </main>
    </div>
  );
}