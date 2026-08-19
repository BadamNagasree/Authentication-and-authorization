import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck } from 'lucide-react';

const AuthCallbackPage = () => {
  const { handleAuthCallback } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(null);

  useEffect(() => {
    const processCallback = async () => {
      const queryParams = new URLSearchParams(location.search);
      const token = queryParams.get('token');
      const errorMsg = queryParams.get('error');

      if (errorMsg) {
        setError(errorMsg);
        setTimeout(() => navigate('/login?error=' + encodeURIComponent(errorMsg)), 2000);
        return;
      }

      if (token) {
        try {
          await handleAuthCallback(token);
          navigate('/dashboard');
        } catch (err) {
          setError('Failed to authenticate session with Google token');
          setTimeout(() => navigate('/login'), 2000);
        }
      } else {
        setError('No authorization token received');
        setTimeout(() => navigate('/login'), 2000);
      }
    };

    processCallback();
  }, [location, handleAuthCallback, navigate]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center' }}>
      <div className="glass-card" style={{ padding: '3rem', maxWidth: '440px' }}>
        <div style={{ color: 'var(--primary)', marginBottom: '1rem' }} className="pulse">
          <ShieldCheck size={48} />
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white', marginBottom: '0.5rem' }}>
          {error ? 'Authentication Error' : 'Completing Google Authentication...'}
        </h2>
        <p style={{ color: error ? 'var(--error)' : 'var(--text-muted)', fontSize: '0.9rem' }}>
          {error || 'Verifying credentials and generating secure JWT application token...'}
        </p>
      </div>
    </div>
  );
};

export default AuthCallbackPage;
