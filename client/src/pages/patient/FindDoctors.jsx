import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function FindDoctors() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialQuery = searchParams.get('search') || '';
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedDept, setSelectedDept] = useState('All');

  const departments = [
    'All',
    'Cardiology',
    'Dermatology',
    'Pediatrics',
    'Orthopedics',
    'General Medicine',
  ];

  // Backend connect hone par doctors API se aayenge (abhi empty array)
  const doctors = [];

  useEffect(() => {
    const q = searchParams.get('search') || '';
    setSearchTerm(q);
    const matchedDept = departments.find(
      (d) => d.toLowerCase() === q.toLowerCase()
    );
    if (matchedDept) {
      setSelectedDept(matchedDept);
    }
  }, [searchParams]);

  const filteredDoctors = doctors.filter((doc) => {
    const matchesDept =
      selectedDept === 'All' ||
      doc.department?.toLowerCase() === selectedDept.toLowerCase();
    const matchesSearch =
      !searchTerm.trim() ||
      doc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.department?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDept && matchesSearch;
  });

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

      {/* Hero Section with Paragraph */}
      <section className="hero-section" style={{ paddingBottom: '44px' }}>
        <div className="hero-inner">
          <div className="hero-content" style={{ maxWidth: '780px' }}>
            <span className="hero-badge">CarePulse • Medical Directory</span>
            <h1 className="hero-title" style={{ fontSize: '32px', marginTop: '10px' }}>
              Explore Departments & Specialists
            </h1>
            <p className="hero-subtitle" style={{ marginTop: '12px', lineHeight: '1.65' }}>
              Browse hospital specialties, search for doctors by name or department, and check
              available consultation slots before booking your visit. Once doctors are registered
              and loaded from the database, their profiles and live slots will appear here.
            </p>
          </div>
        </div>
      </section>

      {/* Search & Department Filter + Results */}
      <main
        style={{
          maxWidth: '1160px',
          width: '100%',
          margin: '-24px auto 48px',
          padding: '0 20px',
          flex: 1,
        }}
      >
        {/* Filter Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '18px',
            padding: '24px',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
              marginBottom: '18px',
            }}
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by doctor name or department..."
              className="search-input"
              style={{ maxWidth: '420px', width: '100%' }}
            />
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>
              Showing {filteredDoctors.length} specialists
            </span>
          </div>

          {/* Department Filter Chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {departments.map((dept) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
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
                  {dept}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State or Doctor Cards */}
        {filteredDoctors.length === 0 ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '18px',
              padding: '44px 24px',
              textAlign: 'center',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: '0 0 8px' }}>
              No Doctors Listed Yet
            </h2>
            <p style={{ fontSize: '14px', color: '#64748b', maxWidth: '520px', margin: '0 auto 20px', lineHeight: '1.6' }}>
              There are currently no doctor records to display for{' '}
              <strong>{selectedDept === 'All' ? 'all departments' : selectedDept}</strong>. Once
              doctors are added via Admin / Backend, they will show up here automatically.
            </p>
            <button
              type="button"
              onClick={() => navigate('/patient/book-appointment')}
              className="btn-primary"
              style={{ backgroundColor: '#0d9488', color: '#fff' }}
            >
              Go to Book Appointment
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '22px',
                }}
              >
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
                  {doc.name}
                </h3>
                <p style={{ margin: '6px 0 14px', fontSize: '13px', color: '#0d9488', fontWeight: 600 }}>
                  {doc.department}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/patient/book-appointment')}
                  className="btn-back"
                >
                  Book Slot
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}