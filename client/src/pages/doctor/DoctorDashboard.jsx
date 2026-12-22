import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function AnimatedCount({ target = 0, duration = 650 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const endVal = Number(target) || 0;
    let frameId;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * endVal));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return <span>{count}</span>;
}

export default function DoctorDashboard() {
  const { user, logout, authFetch } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    todayAppointments: 0,
    pendingRequests: 0,
    completedConsultations: 0,
    activeTimeSlots: 0,
  });
  const [todayQueue, setTodayQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, slotRes] = await Promise.all([
        authFetch('/appointments/doctor'),
        authFetch('/availability/my'),
      ]);

      const apptData = apptRes.ok ? await apptRes.json() : { appointments: [] };
      const slotData = slotRes.ok ? await slotRes.json() : { slots: [] };

      const appointments = Array.isArray(apptData.appointments) ? apptData.appointments : [];
      const slots = Array.isArray(slotData.slots) ? slotData.slots : [];

      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;

      const todaysList = appointments.filter((a) => {
        const rawDate = a.date || a.appointment_date || '';
        return String(rawDate).slice(0, 10) === todayStr;
      });

      const pendingCount = appointments.filter(
        (a) => (a.status || '').toLowerCase() === 'pending'
      ).length;

      const completedCount = appointments.filter(
        (a) => (a.status || '').toLowerCase() === 'completed'
      ).length;

      setStats({
        todayAppointments: todaysList.length,
        pendingRequests: pendingCount,
        completedConsultations: completedCount,
        activeTimeSlots: slots.length,
      });

      setTodayQueue(todaysList);
    } catch (err) {
      console.error('Failed to load doctor dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      {/* Top Utility Header */}
      <header className="dashboard-header">
        <div className="header-inner">
          <div onClick={() => navigate('/doctor/dashboard')} className="brand-box">
            <div className="brand-icon">+</div>
            <span className="brand-name">CarePulse</span>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => navigate('/doctor/appointments')}
              className="btn-back"
            >
              Appointments
            </button>
            <button
              type="button"
              onClick={() => navigate('/doctor/availability')}
              className="btn-back"
            >
              Availability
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

      {/* Hero Section with Background Video & Teal Overlay */}
      <section
        className="hero-section"
        style={{
          paddingBottom: '44px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.35,
            zIndex: 0,
            pointerEvents: 'none',
          }}
        >
          <source src="/carepulse-hero.mp4" type="video/mp4" />
        </video>

        {/* Teal Gradient Overlay for Clear Text Contrast */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(135deg, rgba(19, 78, 74, 0.86), rgba(15, 118, 110, 0.82), rgba(14, 116, 144, 0.86))',
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />

        {/* Foreground Hero Content */}
        <div className="hero-inner" style={{ position: 'relative', zIndex: 2 }}>
          <div className="hero-content" style={{ maxWidth: '780px' }}>
            <span className="hero-badge">
              <span className="cp-pulse-dot" />
              CarePulse • Specialist Workspace
            </span>
            <h1 className="hero-title" style={{ fontSize: '32px', marginTop: '10px' }}>
              Welcome, {user?.name || 'Doctor'}
            </h1>
            <p className="hero-subtitle" style={{ marginTop: '12px', lineHeight: '1.65' }}>
              Manage your daily patient consultations, approve or reschedule incoming appointment
              requests, configure your available consultation hours, and record clinical notes in
              one organized workspace.
            </p>
            <div className="hero-actions" style={{ marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => navigate('/doctor/appointments')}
                className="btn-primary"
              >
                View Appointments
              </button>
              <button
                type="button"
                onClick={() => navigate('/doctor/availability')}
                className="btn-secondary"
              >
                Set Availability
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <main
        style={{
          maxWidth: '1160px',
          width: '100%',
          margin: '-24px auto 48px',
          padding: '0 20px',
          position: 'relative',
          zIndex: 3,
          flex: 1,
        }}
      >
        {/* Summary Metrics (Live PostgreSQL Data) */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '16px',
            marginBottom: '28px',
          }}
        >
          {[
            { label: "Today's Appointments", value: stats.todayAppointments, path: '/doctor/appointments' },
            { label: 'Pending Requests', value: stats.pendingRequests, path: '/doctor/appointments' },
            { label: 'Completed Consultations', value: stats.completedConsultations, path: '/doctor/appointments' },
            { label: 'Active Time Slots', value: stats.activeTimeSlots, path: '/doctor/availability' },
          ].map((stat) => (
            <div
              key={stat.label}
              onClick={() => navigate(stat.path)}
              className="cp-stat-card"
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '20px',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(15, 23, 42, 0.03)',
              }}
            >
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{stat.label}</p>
              <h3 style={{ margin: '8px 0 0', fontSize: '26px', fontWeight: 700, color: '#0f172a' }}>
                {loading ? '...' : <AnimatedCount target={stat.value} />}
              </h3>
            </div>
          ))}
        </section>

        {/* Action Cards */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginBottom: '28px',
          }}
        >
          <div
            onClick={() => navigate('/doctor/appointments')}
            className="feature-card"
            style={{ cursor: 'pointer' }}
          >
            <div className="card-num">01</div>
            <h2 className="card-title">Patient Appointments</h2>
            <p className="card-desc">
              Review incoming visit requests, confirm slots, mark visits completed, and add medical notes.
            </p>
          </div>

          <div
            onClick={() => navigate('/doctor/availability')}
            className="feature-card"
            style={{ cursor: 'pointer' }}
          >
            <div className="card-num">02</div>
            <h2 className="card-title">Consultation Availability</h2>
            <p className="card-desc">
              Define your active days, working hours, and slot intervals so patients can book accurately.
            </p>
          </div>
        </section>

        {/* Today's Consultation Queue */}
        <section
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '18px',
            padding: '24px',
            animation: 'cpFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.22s both',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
              Today&apos;s Consultation Queue
            </h3>
            <button
              type="button"
              onClick={() => navigate('/doctor/appointments')}
              className="btn-back"
            >
              Manage All Visits
            </button>
          </div>

          {loading ? (
            <p style={{ margin: '12px 0 0', fontSize: '14px', color: '#64748b' }}>
              Loading today&apos;s consultations...
            </p>
          ) : todayQueue.length === 0 ? (
            <p style={{ margin: '12px 0 0', fontSize: '14px', color: '#64748b', lineHeight: '1.6' }}>
              No patient appointments are queued for today. Once patients book slots with you, your
              scheduled visits will appear here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
              {todayQueue.map((appt) => (
                <div
                  key={appt.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#f8fafc',
                    transition: 'transform 0.18s ease, box-shadow 0.18s ease',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '14px', color: '#0f172a' }}>
                      {appt.patient_name}
                    </strong>
                    <span style={{ fontSize: '13px', color: '#475569', marginLeft: '10px' }}>
                      {appt.time || appt.time_slot}
                      {appt.consultation_type ? ` • ${appt.consultation_type}` : ''}
                    </span>
                  </div>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 600,
                      backgroundColor: '#f0fdfa',
                      color: '#0d9488',
                      textTransform: 'capitalize',
                    }}
                  >
                    {appt.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}