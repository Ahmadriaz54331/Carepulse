import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ManageDoctors() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [fees, setFees] = useState('');
  const [bio, setBio] = useState('');
  const [doctors, setDoctors] = useState([]);

  const handleAddDoctor = (e) => {
    e.preventDefault();
    if (!name || !email || !department) return;

    const newDoctor = {
      id: Date.now(),
      name,
      email,
      department,
      fees: fees || 0,
      bio,
    };

    setDoctors((prev) => [...prev, newDoctor]);
    setName('');
    setEmail('');
    setDepartment('');
    setFees('');
    setBio('');
  };

  const handleRemoveDoctor = (id) => {
    setDoctors((prev) => prev.filter((doc) => doc.id !== id));
  };

  return (
    <div className="subpage-wrapper">
      <div className="subpage-card">
        <div className="subpage-top">
          <div>
            <h1 className="subpage-title">Manage Doctors</h1>
            <p className="subpage-subtitle">
              Add doctors, assign departments and consultation fees, and review registered profiles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="btn-back"
          >
            Back to Dashboard
          </button>
        </div>

        <form onSubmit={handleAddDoctor} className="booking-form">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Doctor Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter doctor full name"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Doctor Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@hospital.com"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="form-input"
                required
              >
                <option value="">Choose Department</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Dermatology">Dermatology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="General Medicine">General Medicine</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Consultation Fees (PKR)</label>
              <input
                type="number"
                value={fees}
                onChange={(e) => setFees(e.target.value)}
                placeholder="e.g. 1500"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Bio / Specialization Notes</label>
            <textarea
              rows="2"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Brief profile or specialty details..."
              className="form-input"
            />
          </div>

          <button type="submit" className="btn-submit">
            Add Doctor
          </button>
        </form>

        <div style={{ marginTop: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
            Doctors List
          </h3>

          {doctors.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '14px' }}>
              No doctors added yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#f8fafc',
                    gap: '12px',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                      {doc.name} ({doc.department})
                    </p>
                    <p style={{ fontSize: '13px', color: '#475569' }}>
                      {doc.email} • Fee: PKR {doc.fees}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveDoctor(doc.id)}
                    className="btn-back"
                    style={{ padding: '6px 12px', fontSize: '13px' }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}