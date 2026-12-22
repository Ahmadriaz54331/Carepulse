import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="subpage-wrapper">
      <div className="subpage-card">
        <div className="subpage-top">
          <div>
            <h1 className="subpage-title">
              Welcome, {user?.name || 'Admin'}
            </h1>
            <p className="subpage-subtitle">
              Oversee doctors, departments, and hospital appointment operations.
            </p>
          </div>
          <button type="button" onClick={handleLogout} className="btn-back">
            Logout
          </button>
        </div>

        {/* Overview Stats (Empty / Initial State) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginTop: '20px',
          }}
        >
          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
            }}
          >
            <p style={{ fontSize: '13px', color: '#64748b' }}>Total Doctors</p>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
              0
            </h2>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
            }}
          >
            <p style={{ fontSize: '13px', color: '#64748b' }}>Total Patients</p>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
              0
            </h2>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
            }}
          >
            <p style={{ fontSize: '13px', color: '#64748b' }}>Total Appointments</p>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
              0
            </h2>
          </div>
        </div>

        {/* Admin Actions */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '16px',
            marginTop: '24px',
          }}
        >
          <div
            style={{
              padding: '20px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
            }}
          >
            <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
              Manage Doctors
            </h3>
            <p style={{ fontSize: '14px', color: '#475569', margin: '8px 0 16px' }}>
              Add doctor profiles, assign departments and consultation fees, and view doctors.
            </p>
            <button
              type="button"
              onClick={() => navigate('/admin/doctors')}
              className="btn-submit"
            >
              Manage Doctors
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}