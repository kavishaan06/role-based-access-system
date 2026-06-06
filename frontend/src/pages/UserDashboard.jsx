import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { jwtDecode } from 'jwt-decode';

const UserDashboard = () => {
  const { user, token } = useContext(AuthContext);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!token) return;

    const decoded = jwtDecode(token);
    const expirationTime = decoded.exp * 1000;

    const updateTimer = () => {
      const now = Date.now();
      const difference = expirationTime - now;

      if (difference <= 0) {
        setTimeLeft('00:00');
        return;
      }

      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft(
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };

    updateTimer(); // Initial call
    const timerInterval = setInterval(updateTimer, 1000);

    return () => clearInterval(timerInterval);
  }, [token]);

  return (
    <div className="app-container">
      <div className="glass-card">
        <div style={{ textAlign: 'center' }}>
          <h1 className="title">Session Active</h1>
          <p className="subtitle">Logged in as <strong style={{ color: 'var(--primary)' }}>{user?.username}</strong> ({user?.role})</p>
        </div>

        <div style={{ margin: '2rem 0', padding: '1.5rem', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Time Remaining
          </p>
          <div className="timer-display">
            {timeLeft}
          </div>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            You will be automatically logged out when the timer reaches zero.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
