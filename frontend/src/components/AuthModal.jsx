import React, { useState, useContext } from 'react';
import { DatabaseContext } from '../context/DatabaseContext';

export default function AuthModal({ isOpen, onClose }) {
  const { registerUser, loginUser } = useContext(DatabaseContext);
  
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration specific fields
  const [username, setUsername] = useState('');
  const [aadhaarCard, setAadhaarCard] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (isRegister) {
      // Validations
      if (!username || !email || !password || !aadhaarCard) {
        setErrorMsg('All fields are required.');
        return;
      }
      
      // Aadhaar check
      const cleanAadhaar = aadhaarCard.replace(/\s/g, '');
      if (cleanAadhaar.length !== 12 || isNaN(cleanAadhaar)) {
        setErrorMsg('Aadhaar Card number must be exactly 12 digits.');
        return;
      }

      const res = registerUser(username, email, password, cleanAadhaar);
      if (res.success) {
        setSuccessMsg('Registration successful! You can now log in.');
        setTimeout(() => {
          setIsRegister(false);
          setErrorMsg('');
          setSuccessMsg('');
        }, 1500);
      } else {
        setErrorMsg(res.message);
      }
    } else {
      if (!email || !password) {
        setErrorMsg('Email and Password are required.');
        return;
      }
      const res = loginUser(email, password);
      if (res.success) {
        setSuccessMsg(`Welcome back, ${res.user.username}!`);
        setTimeout(() => {
          onClose();
          setErrorMsg('');
          setSuccessMsg('');
        }, 1200);
      } else {
        setErrorMsg(res.message);
      }
    }
  };

  const handlePreFillAdmin = () => {
    setIsRegister(false);
    setEmail('admin@contracto.gov');
    setPassword('Admin@123');
  };

  return (
    <div className="modal-overlay">
      <div className="glass-card modal-content" style={{ animation: 'slideIn 0.3s ease' }}>
        <button 
          onClick={onClose} 
          style={{ position: 'absolute', top: '1rem', right: '1.25rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)' }}
        >
          &times;
        </button>

        <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', textAlign: 'center' }}>
          {isRegister ? 'Register New Account' : 'Log In to Contracto'}
        </h2>

        {errorMsg && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="badge badge-accent" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', textAlign: 'center' }}>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {isRegister && (
            <>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  placeholder="e.g. Rahul Sharma"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Aadhaar Card Number (12 Digits)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  maxLength="12"
                  value={aadhaarCard} 
                  onChange={e => setAadhaarCard(e.target.value.replace(/\D/g, ''))} 
                  placeholder="e.g. 123456789012"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-input" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="e.g. rahul@gmail.com"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', padding: '0.85rem' }}>
            {isRegister ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
          {isRegister ? (
            <p>
              Already have an account?{' '}
              <button 
                onClick={() => { setIsRegister(false); setErrorMsg(''); }} 
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: '600', cursor: 'pointer' }}
              >
                Log In Here
              </button>
            </p>
          ) : (
            <p>
              New to the platform?{' '}
              <button 
                onClick={() => { setIsRegister(true); setErrorMsg(''); }} 
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: '600', cursor: 'pointer' }}
              >
                Register as Citizen
              </button>
            </p>
          )}
        </div>

        {!isRegister && (
          <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px dashed var(--border-glass)', textAlign: 'center' }}>
            <button className="btn btn-secondary" onClick={handlePreFillAdmin} style={{ width: '100%', fontSize: '0.85rem' }}>
              ⚡ Pre-Fill Admin Credentials (Test Account)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
