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

export default function BookAppointment() {
  const { user, token: authToken, logout } = useAuth();
  const navigate = useNavigate();

  const departments = [
    'Cardiology',
    'Dermatology',
    'Pediatrics',
    'Orthopedics',
    'General Medicine',
  ];

  const timeSlots = [
    '09:00 AM',
    '10:30 AM',
    '12:00 PM',
    '02:30 PM',
    '04:00 PM',
    '05:30 PM',
  ];

  const [allDoctors, setAllDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    consultationType: 'In-Person Visit',
    department: '',
    doctor: '', // stores selected doctor id
    date: '',
    timeSlot: '',
    notes: '',
  });

  const [submittedMessage, setSubmittedMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const res = await fetch(`${API_BASE}/doctors`, {
          headers: getAuthHeaders(authToken),
        });
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.doctors || [];
        setAllDoctors(list);
      } catch (err) {
        console.error('Failed to fetch doctors:', err);
        setAllDoctors([]);
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, [authToken]);

  const filteredDoctors = formData.department
    ? allDoctors.filter(
        (doc) =>
          (doc.department || '').trim().toLowerCase() ===
          formData.department.trim().toLowerCase()
      )
    : allDoctors;

  const dropdownDoctors =
    formData.department && filteredDoctors.length === 0 ? allDoctors : filteredDoctors;

  const selectedDoctorObj = allDoctors.find(
    (doc) => String(doc.id) === String(formData.doctor)
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSubmittedMessage('');
    setErrorMessage('');

    setFormData((prev) => {
      if (name === 'department') {
        const matched = allDoctors.filter(
          (doc) =>
            (doc.department || '').trim().toLowerCase() === value.trim().toLowerCase()
        );
        const nextList = value && matched.length === 0 ? allDoctors : matched;
        return {
          ...prev,
          department: value,
          doctor: nextList[0]?.id ? String(nextList[0].id) : '',
        };
      }
      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmittedMessage('');
    setErrorMessage('');

    const doctorIdToBook = formData.doctor || dropdownDoctors[0]?.id;

    if (!doctorIdToBook || !formData.date || !formData.timeSlot) {
      setErrorMessage('Please select a doctor, preferred date, and time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/appointments`, {
        method: 'POST',
        headers: getAuthHeaders(authToken),
        body: JSON.stringify({
          doctor_id: Number(doctorIdToBook),
          date: formData.date,
          time: formData.timeSlot,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data?.message || 'Failed to book appointment.');
      } else {
        setSubmittedMessage(
          data?.message || 'Appointment request submitted successfully.'
        );
      }
    } catch (err) {
      setErrorMessage('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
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
              onClick={() => navigate('/patient/dashboard')}
              className="btn-back"
            >
              Back to Dashboard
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

      {/* Modern Hero Banner with Introductory Paragraph */}
      <section className="hero-section" style={{ paddingBottom: '44px' }}>
        <div className="hero-inner">
          <div className="hero-content" style={{ maxWidth: '760px' }}>
            <span className="hero-badge">CarePulse • Outpatient Scheduling</span>
            <h1 className="hero-title" style={{ fontSize: '32px', marginTop: '10px' }}>
              Schedule Your Consultation With Ease
            </h1>
            <p className="hero-subtitle" style={{ marginTop: '12px', lineHeight: '1.65' }}>
              Skip long waiting queues by reserving your visit in advance. Choose your required
              medical department, pick an available specialist and preferred time slot, and share
              any symptoms beforehand so your doctor can review your case before you arrive.
            </p>

            {/* 3-Step Mini Indicator */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                marginTop: '20px',
              }}
            >
              {[
                '01. Choose Specialty & Doctor',
                '02. Pick Date & Time Slot',
                '03. Confirm & Track Status',
              ].map((step) => (
                <span
                  key={step}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    color: '#ffffff',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '13px',
                    fontWeight: 500,
                  }}
                >
                  {step}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <main
        style={{
          maxWidth: '1160px',
          width: '100%',
          margin: '-24px auto 48px',
          padding: '0 20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* Left: Modern Booking Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            gridColumn: 'span 2',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '18px',
            padding: '28px',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', marginBottom: '22px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
              Appointment Details
            </h2>
            <p style={{ fontSize: '14px', color: '#64748b', margin: '6px 0 0' }}>
              Fill out the consultation preferences below to request your slot.
            </p>
          </div>

          {/* Consultation Mode Toggle Pills */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              Consultation Type
            </label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {['In-Person Visit', 'Online Video Consult'].map((mode) => {
                const active = formData.consultationType === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, consultationType: mode }))}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '10px',
                      border: active ? '1.5px solid #0d9488' : '1px solid #cbd5e1',
                      backgroundColor: active ? '#f0fdfa' : '#ffffff',
                      color: active ? '#0f766e' : '#334155',
                      fontWeight: 600,
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department & Doctor Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              marginBottom: '20px',
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                Department *
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                }}
              >
                <option value="">Choose Department</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                Specialist / Doctor
              </label>
              <select
                name="doctor"
                value={formData.doctor}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                }}
              >
                {loadingDoctors ? (
                  <option value="">Loading doctors...</option>
                ) : dropdownDoctors.length === 0 ? (
                  <option value="">Available once doctors are added</option>
                ) : (
                  <>
                    <option value="">Choose Doctor</option>
                    {dropdownDoctors.map((doc) => {
                      const docName = doc.full_name || doc.name || `Doctor #${doc.id}`;
                      return (
                        <option key={doc.id} value={doc.id}>
                          {docName}
                          {doc.department ? ` (${doc.department})` : ''}
                        </option>
                      );
                    })}
                  </>
                )}
              </select>
            </div>
          </div>

          {/* Preferred Date */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              Preferred Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              style={{
                width: '100%',
                maxWidth: '280px',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
              }}
            />
          </div>

          {/* Interactive Time Slot Pills */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              Preferred Time Slot *
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))',
                gap: '10px',
              }}
            >
              {timeSlots.map((slot) => {
                const selected = formData.timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, timeSlot: slot }))}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: selected ? '1.5px solid #0d9488' : '1px solid #e2e8f0',
                      backgroundColor: selected ? '#0d9488' : '#f8fafc',
                      color: selected ? '#ffffff' : '#0f172a',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Symptoms / Notes */}
          <div style={{ marginBottom: '22px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              Symptoms / Reason for Visit (Optional)
            </label>
            <textarea
              name="notes"
              rows="4"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Describe your symptoms, duration, or any specific concerns for the doctor..."
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                resize: 'vertical',
              }}
            />
          </div>

          {submittedMessage && (
            <div
              style={{
                marginBottom: '16px',
                padding: '12px 14px',
                borderRadius: '10px',
                backgroundColor: '#f0fdfa',
                border: '1px solid #99f6e4',
                color: '#0f766e',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              {submittedMessage}
            </div>
          )}

          {errorMessage && (
            <div
              style={{
                marginBottom: '16px',
                padding: '12px 14px',
                borderRadius: '10px',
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

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ backgroundColor: '#0d9488', color: '#fff' }}
            >
              {submitting ? 'Booking...' : 'Confirm Appointment'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedMessage('');
                setErrorMessage('');
                setFormData({
                  consultationType: 'In-Person Visit',
                  department: '',
                  doctor: '',
                  date: '',
                  timeSlot: '',
                  notes: '',
                });
              }}
              className="btn-back"
            >
              Reset Form
            </button>
          </div>
        </form>

        {/* Right: Live Booking Summary & Visit Guidelines */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '18px',
              padding: '24px',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                fontSize: '12px',
                fontWeight: 600,
                color: '#0d9488',
                backgroundColor: '#f0fdfa',
                padding: '4px 10px',
                borderRadius: '999px',
                marginBottom: '10px',
              }}
            >
              Live Summary
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: '0 0 16px' }}>
              Your Booking Overview
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Patient</span>
                <strong style={{ color: '#0f172a' }}>{user?.name || 'Patient'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Mode</span>
                <strong style={{ color: '#0f172a' }}>{formData.consultationType}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Department</span>
                <strong style={{ color: '#0f172a' }}>{formData.department || 'Not selected'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Doctor</span>
                <strong style={{ color: '#0f172a' }}>
                  {selectedDoctorObj
                    ? selectedDoctorObj.full_name || selectedDoctorObj.name
                    : 'Any available'}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Date</span>
                <strong style={{ color: '#0f172a' }}>{formData.date || 'Not selected'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Time Slot</span>
                <strong style={{ color: '#0d9488' }}>{formData.timeSlot || 'Not selected'}</strong>
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '18px',
              padding: '22px',
            }}
          >
            <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 10px' }}>
              Before Your Visit
            </h4>
            <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.6', margin: 0 }}>
              Arrive 10 minutes prior to your scheduled slot for registration verification. Once
              confirmed by the doctor, your visit status and medical notes will appear automatically
              under <strong>My Appointments</strong>.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}