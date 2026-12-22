import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const result = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      if (result && result.success === false) {
        setErrorMsg(result.message || 'Unable to create your account. Please try again.');
        return;
      }

      const createdUser = result?.user || result;
      const resolvedRole = String(createdUser?.role || role || '').toLowerCase();

      if (resolvedRole === 'doctor') {
        navigate('/doctor/dashboard', { replace: true });
      } else {
        navigate('/patient/dashboard', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        overflow: 'hidden',
        background:
          'linear-gradient(135deg, #0f766e 0%, #115e59 42%, #0e7490 100%)',
      }}
    >
      {/* Full-Screen Hospital Background Cover (Soft Glow + Watermark Icons) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: 0,
          background:
            'radial-gradient(circle at 18% 20%, rgba(153, 246, 228, 0.22), transparent 45%), radial-gradient(circle at 82% 80%, rgba(125, 211, 252, 0.18), transparent 48%)',
        }}
      >
        {/* Top-Left: Hospital Building */}
        <svg
          width="130"
          height="130"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            position: 'absolute',
            top: '32px',
            left: '40px',
            opacity: 0.14,
            transform: 'rotate(-8deg)',
          }}
        >
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M9 21v-4h6v4" />
          <path d="M12 7v4M10 9h4" />
          <path d="M8 13h2M14 13h2" />
        </svg>

        {/* Top-Right: Pulse Line */}
        <svg
          width="145"
          height="145"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            position: 'absolute',
            top: '48px',
            right: '52px',
            opacity: 0.13,
            transform: 'rotate(10deg)',
          }}
        >
          <path d="M3 12h4l2-5 4 10 2-5h6" />
        </svg>

        {/* Bottom-Left: Shield Cross */}
        <svg
          width="125"
          height="125"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            position: 'absolute',
            bottom: '54px',
            left: '64px',
            opacity: 0.12,
            transform: 'rotate(6deg)',
          }}
        >
          <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
          <path d="M12 8v6M9 11h6" />
        </svg>

        {/* Bottom-Right: Clinic Pin */}
        <svg
          width="135"
          height="135"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            position: 'absolute',
            bottom: '44px',
            right: '48px',
            opacity: 0.14,
            transform: 'rotate(-10deg)',
          }}
        >
          <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
          <path d="M12 8v5M9.5 10.5h5" />
        </svg>
      </div>

      {/* Centered Register Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: 'rgba(240, 253, 250, 0.96)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.55)',
          borderRadius: '22px',
          padding: '32px 28px',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.28)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Top Icon Badge */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
          <div
            style={{
              width: '62px',
              height: '62px',
              borderRadius: '999px',
              backgroundColor: '#ccfbf1',
              border: '1px solid #5eead4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0f766e',
              fontSize: '26px',
              fontWeight: 700,
            }}
          >
            {errorMsg ? '!' : '+'}
          </div>
        </div>

        {/* Heading */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <h1
            style={{
              margin: 0,
              fontSize: '22px',
              fontWeight: 700,
              color: '#0f172a',
            }}
          >
            {errorMsg ? 'Registration Failed' : 'Create CarePulse Account'}
          </h1>
          <p
            style={{
              margin: '8px auto 0',
              fontSize: '14px',
              color: '#475569',
              maxWidth: '340px',
              lineHeight: 1.5,
            }}
          >
            {errorMsg
              ? errorMsg
              : 'Set up your profile to book appointments or manage patient consultations.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div style={{ marginBottom: '14px' }}>
            <label
              htmlFor="cp-reg-name"
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1e293b',
                marginBottom: '6px',
              }}
            >
              Full name
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '0 12px',
                borderRadius: '12px',
                border: `1px solid ${errorMsg ? '#fda4af' : '#cbd5e1'}`,
                backgroundColor: '#ffffff',
              }}
            >
              <span style={{ color: '#64748b', fontSize: '15px' }}>👤</span>
              <input
                id="cp-reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Ayesha Khan / Ali Raza"
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  padding: '12px 0',
                  fontSize: '14px',
                  color: '#0f172a',
                  backgroundColor: 'transparent',
                }}
              />
            </div>
          </div>

          {/* Email */}
          <div style={{ marginBottom: '14px' }}>
            <label
              htmlFor="cp-reg-email"
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1e293b',
                marginBottom: '6px',
              }}
            >
              Email address
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '0 12px',
                borderRadius: '12px',
                border: `1px solid ${errorMsg ? '#fda4af' : '#cbd5e1'}`,
                backgroundColor: '#ffffff',
              }}
            >
              <span style={{ color: '#64748b', fontSize: '15px' }}>✉</span>
              <input
                id="cp-reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@carepulse.health"
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  padding: '12px 0',
                  fontSize: '14px',
                  color: '#0f172a',
                  backgroundColor: 'transparent',
                }}
              />
            </div>
          </div>

          {/* Role Selection */}
          <div style={{ marginBottom: '14px' }}>
            <label
              htmlFor="cp-reg-role"
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1e293b',
                marginBottom: '6px',
              }}
            >
              Account role
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '0 12px',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
              }}
            >
              <span style={{ color: '#64748b', fontSize: '15px' }}>🏥</span>
              <select
                id="cp-reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  padding: '12px 0',
                  fontSize: '14px',
                  color: '#0f172a',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
              </select>
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '18px' }}>
            <label
              htmlFor="cp-reg-password"
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1e293b',
                marginBottom: '6px',
              }}
            >
              Password
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '0 12px',
                borderRadius: '12px',
                border: `1px solid ${errorMsg ? '#fda4af' : '#cbd5e1'}`,
                backgroundColor: '#ffffff',
              }}
            >
              <span style={{ color: '#64748b', fontSize: '14px' }}>🔒</span>
              <input
                id="cp-reg-password"
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  padding: '12px 0',
                  fontSize: '14px',
                  color: '#0f172a',
                  backgroundColor: 'transparent',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPass((prev) => !prev)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#0d9488',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '13px 16px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #0d9488, #0f766e)',
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: 600,
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.75 : 1,
              boxShadow: '0 10px 22px rgba(13, 148, 136, 0.28)',
            }}
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ margin: '18px 0 0', textAlign: 'center', fontSize: '13px', color: '#475569' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#0d9488', fontWeight: 600, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      </div>

      {/* Centered Bottom Pill */}
      <div
        style={{
          marginTop: '18px',
          padding: '8px 20px',
          borderRadius: '999px',
          backgroundColor: 'rgba(240, 253, 250, 0.94)',
          border: '1px solid rgba(255, 255, 255, 0.65)',
          fontSize: '12px',
          fontWeight: 600,
          color: '#0f766e',
          boxShadow: '0 8px 20px rgba(15, 23, 42, 0.14)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        Copyright © 2026, CarePulse ® Inc. All Rights Reserved.
      </div>
    </div>
  );
}