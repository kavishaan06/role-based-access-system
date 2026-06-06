import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user, logout, token } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user1');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [deleteMessage, setDeleteMessage] = useState({ type: '', text: '' });

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users');
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      await axios.post('http://localhost:5000/api/admin/users', 
        { username, password, role },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setMessage({ type: 'success', text: 'User created successfully!' });
      setUsername('');
      setPassword('');
      setRole('user1');
      fetchUsers(); // Refresh list
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create user' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (e) => {
    e.preventDefault();
    setDeleteMessage({ type: '', text: '' });
    setLoading(true);

    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${userToDelete._id}`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { adminPassword }
      });
      
      setDeleteMessage({ type: 'success', text: 'User removed successfully!' });
      setAdminPassword('');
      setUserToDelete(null);
      fetchUsers(); // Refresh list
    } catch (err) {
      setDeleteMessage({ type: 'error', text: err.response?.data?.message || 'Failed to remove user' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ padding: '2rem 0' }}>
      <div className="glass-card glass-card-large">
        <div className="header-bar">
          <div>
            <h1 className="title" style={{ textAlign: 'left', marginBottom: '0' }}>Admin Dashboard</h1>
            <p style={{ color: 'var(--text-muted)' }}>Welcome, {user?.username}</p>
          </div>
          <button className="btn btn-danger" style={{ width: 'auto' }} onClick={logout}>
            Logout
          </button>
        </div>

        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          {/* Create User Form */}
          <div style={{ flex: '1', minWidth: '300px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Create New User</h2>
            
            {message.text && (
              <div className={message.type === 'error' ? 'error-message' : 'success-message'}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  className="form-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Role</label>
                <select 
                  className="form-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="user1">User 1 (10 mins)</option>
                  <option value="user2">User 2 (5 mins)</option>
                  <option value="user3">User 3 (5 mins)</option>
                  <option value="user4">User 4 (5 mins)</option>
                  <option value="admin">Admin (Unlimited)</option>
                </select>
              </div>

              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create User'}
              </button>
            </form>
          </div>

          {/* User List */}
          <div style={{ flex: '1', minWidth: '300px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>System Users</h2>
            <div className="users-grid">
              {users.map(u => (
                <div key={u._id} className="user-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>{u.username}</div>
                    <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                      {u.role}
                    </span>
                  </div>
                  {u.role !== 'admin' && (
                    <button 
                      className="btn btn-danger" 
                      style={{ marginTop: '1rem', padding: '0.4rem', fontSize: '0.8rem' }}
                      onClick={() => { setUserToDelete(u); setDeleteMessage({ type: '', text: '' }); setAdminPassword(''); }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {users.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No users found.</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Delete User Modal */}
      {userToDelete && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', 
          justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="glass-card" style={{ animation: 'slideUp 0.3s ease-out' }}>
            <h2 style={{ marginBottom: '1rem' }}>Remove User: {userToDelete.username}</h2>
            <p style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
              Please enter your admin password to confirm removal.
            </p>
            
            {deleteMessage.text && (
              <div className={deleteMessage.type === 'error' ? 'error-message' : 'success-message'}>
                {deleteMessage.text}
              </div>
            )}

            <form onSubmit={handleDeleteUser}>
              <div className="form-group">
                <input
                  className="form-input"
                  type="password"
                  placeholder="Admin Password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" className="btn" style={{ background: 'var(--surface-hover)', color: 'white' }} onClick={() => setUserToDelete(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger" disabled={loading}>
                  {loading ? 'Removing...' : 'Confirm Remove'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
