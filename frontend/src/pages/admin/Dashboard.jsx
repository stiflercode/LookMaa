import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../../api/client';
import './Admin.css';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await client.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      setStats({ total_users: 0, total_subscribers: 0, total_prompts: 0, total_events: 0 });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-page page">
      <div className="container">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>Manage your app content, prompts, styles, and events</p>
        </div>

        <div className="grid grid-4 admin-stats">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{stats?.total_users || 0}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💎</div>
            <div className="stat-value">{stats?.total_subscribers || 0}</div>
            <div className="stat-label">Subscribers</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎨</div>
            <div className="stat-value">{stats?.total_prompts || 0}</div>
            <div className="stat-label">Prompts</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-value">{stats?.total_events || 0}</div>
            <div className="stat-label">Events</div>
          </div>
        </div>

        <div className="grid grid-4 admin-nav-cards">
          <Link to="/admin/categories" className="admin-nav-card card">
            <span className="admin-nav-icon">📁</span>
            <h3>Manage Categories</h3>
            <p>Control app sections and style groups</p>
          </Link>
          <Link to="/admin/prompts" className="admin-nav-card card">
            <span className="admin-nav-icon">📝</span>
            <h3>Manage Prompts</h3>
            <p>Add, edit, or delete AI generation prompts</p>
          </Link>
          <Link to="/admin/styles" className="admin-nav-card card">
            <span className="admin-nav-icon">🎭</span>
            <h3>Manage Styles</h3>
            <p>Upload sample images and toggle free/premium</p>
          </Link>
          <Link to="/admin/events" className="admin-nav-card card">
            <span className="admin-nav-icon">🎉</span>
            <h3>Manage Events</h3>
            <p>Schedule event posters and seasonal content</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
