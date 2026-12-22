import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const departments = [
    'Cardiology',
    'Dermatology',
    'Pediatrics',
    'Orthopedics',
    'General Medicine',
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/patient/doctors?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/patient/doctors');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
      {/* Top Utility Header + Search */}
      <header className="dashboard-header">
        <div className="header-inner">
          <div onClick={() => navigate('/patient')} className="brand-box">
            <div className="brand-icon">+</div>
            <span className="brand-name">CarePulse</span>
          </div>

          <form onSubmit={handleSearchSubmit} className="search-form">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctors, departments, or appointments..."
              className="search-input"
            />
          </form>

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

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-inner">
          <div className="hero-content">
            <span className="hero-badge">
              Welcome back, {user?.name || 'Patient'}
            </span>
            <h1 className="hero-title">
              Find The Solution For Your Health Here
            </h1>
            <p className="hero-subtitle">
              Book appointments with trusted specialists, check your upcoming visits,
              explore hospital departments, and review your medical notes in one place.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                onClick={() => navigate('/patient/book-appointment')}
                className="btn-primary"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => navigate('/patient/appointments')}
                className="btn-secondary"
              >
                View My Schedule
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <main className="cards-container" style={{ flex: 1, paddingBottom: '48px' }}>
        <div className="cards-grid">
          {/* Card 1 */}
          <div
            onClick={() => navigate('/patient/book-appointment')}
            className="feature-card"
          >
            <div className="card-num">01</div>
            <h2 className="card-title">Book Appointment</h2>
            <p className="card-desc">
              Choose a department, pick an available doctor slot, and confirm your visit.
            </p>
          </div>

          {/* Card 2 */}
          <div
            onClick={() => navigate('/patient/appointments')}
            className="feature-card"
          >
            <div className="card-num">02</div>
            <h2 className="card-title">My Appointments</h2>
            <p className="card-desc">
              Track pending, confirmed, or completed appointments and manage schedules.
            </p>
          </div>

          {/* Card 3 */}
          <div
            onClick={() => navigate('/patient/doctors')}
            className="feature-card"
          >
            <div className="card-num">03</div>
            <h2 className="card-title">Departments & Doctors</h2>
            <p className="card-desc">
              Browse medical departments and view doctor availability in real time.
            </p>
          </div>

          {/* Card 4 */}
          <div
            onClick={() => navigate('/patient/appointments')}
            className="feature-card"
          >
            <div className="card-num">04</div>
            <h2 className="card-title">Messages & Notes</h2>
            <p className="card-desc">
              Read doctor medical notes and stay connected through live updates.
            </p>
          </div>
        </div>

        {/* Summary Metrics Strip (Initial / Empty DB State) */}
        <section
          style={{
            marginTop: '32px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
          }}
        >
          {[
            { label: 'Upcoming Appointments', value: '0', path: '/patient/appointments' },
            { label: 'Completed Visits', value: '0', path: '/patient/appointments' },
            { label: 'Medical Notes', value: '0', path: '/patient/appointments' },
            { label: 'Active Departments', value: '5', path: '/patient/doctors' },
          ].map((stat) => (
            <div
              key={stat.label}
              onClick={() => navigate(stat.path)}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '18px 20px',
                cursor: 'pointer',
                transition: 'border-color 0.2s ease',
              }}
            >
              <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{stat.label}</p>
              <h3 style={{ fontSize: '26px', fontWeight: 700, color: '#0f172a', margin: '6px 0 0' }}>
                {stat.value}
              </h3>
            </div>
          ))}
        </section>

        {/* Browse Departments Section */}
        <section
          style={{
            marginTop: '32px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                Hospital Departments
              </h2>
              <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0' }}>
                Select a specialty to explore available doctors and consultation slots.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/patient/doctors')}
              className="btn-back"
            >
              View All Doctors
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '12px',
            }}
          >
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => navigate(`/patient/doctors?search=${encodeURIComponent(dept)}`)}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                {dept}
              </button>
            ))}
          </div>
        </section>

        {/* Recent Appointments & Medical Notes Panels */}
        <section
          style={{
            marginTop: '24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                Upcoming Schedule
              </h3>
              <button
                type="button"
                onClick={() => navigate('/patient/book-appointment')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0d9488',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                + Book New
              </button>
            </div>
            <p style={{ fontSize: '14px', color: '#64748b', marginTop: '14px' }}>
              No upcoming appointments scheduled yet. Book a consultation to see your schedule here.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                Recent Medical Notes & Updates
              </h3>
              <button
                type="button"
                onClick={() => navigate('/patient/appointments')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0d9488',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                View History
              </button>
            </div>
            <p style={{ fontSize: '14px', color: '#64748b', marginTop: '14px' }}>
              No medical notes or doctor messages available yet. Notes from completed visits will appear here.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        style={{
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '18px 24px',
          textAlign: 'center',
          fontSize: '13px',
          color: '#64748b',
        }}
      >
        CarePulse Hospital • Patient Portal
      </footer>
    </div>
  );
}