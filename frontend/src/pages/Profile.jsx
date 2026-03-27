import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import client from '../api/client';
import './Profile.css';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nickname: user?.nickname || '',
    dob: user?.dob || '',
    gender: user?.gender || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nickname || !form.dob || !form.gender) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await client.put('/user/profile', form);
      updateUser({ ...user, ...res.data.profile, profile_complete: true });
      navigate('/categories');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page page">
      <div className="container" style={{ maxWidth: 500 }}>
        <div className="page-header">
          <h1>Complete Your Profile</h1>
          <p>Tell us a bit about yourself for personalized images</p>
        </div>

        <div className="card profile-card">
          <div className="profile-avatar-section">
            <div className="profile-avatar-large">
              {user?.photo_url ? (
                <img src={user.photo_url} alt="avatar" />
              ) : (
                <span>👤</span>
              )}
            </div>
            <p className="profile-email">{user?.email}</p>
          </div>

          <form onSubmit={handleSubmit} className="profile-form">
            {error && <div className="login-error">{error}</div>}

            <div className="form-group">
              <label className="form-label">Nickname</label>
              <input
                type="text"
                className="form-input"
                placeholder="What should we call you?"
                value={form.nickname}
                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                className="form-input"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select
                className="form-input"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Saving...' : '✨ Start Creating'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
