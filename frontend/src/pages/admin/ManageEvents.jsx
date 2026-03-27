import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../../api/client';
import './Admin.css';

const CATEGORIES = ['festive', 'spirituals', 'aesthetic', 'daily_quotes', 'couples', 'trending'];

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    event_name: '',
    category: 'festive',
    prompt_text: '',
    sample_image_url: '',
    start_date: '',
    end_date: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    try {
      const res = await client.get('/admin/events');
      setEvents(res.data.events);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await client.put(`/admin/events/${editId}`, form);
      } else {
        await client.post('/admin/events', form);
      }
      setShowForm(false);
      setEditId(null);
      setForm({ event_name: '', category: 'festive', prompt_text: '', sample_image_url: '', start_date: '', end_date: '' });
      fetchEvents();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (event) => {
    setEditId(event.id);
    setForm({
      event_name: event.event_name,
      category: event.category,
      prompt_text: event.prompt_text,
      sample_image_url: event.sample_image_url || '',
      start_date: event.start_date,
      end_date: event.end_date,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return;
    try {
      await client.delete(`/admin/events/${id}`);
      fetchEvents();
    } catch (err) {
      alert('Failed to delete');
    }
  };

  return (
    <div className="admin-page page">
      <div className="container">
        <Link to="/admin" className="admin-back">← Back to Dashboard</Link>

        <div className="page-header" style={{ textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem' }}>🎉 Manage Events</h1>
            <p>Schedule event posters and seasonal content</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); }}>
            {showForm ? 'Cancel' : '+ Add Event'}
          </button>
        </div>

        {showForm && (
          <div className="admin-form-card">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Event Name</label>
                  <input className="form-input" placeholder="e.g., Republic Day 2026" value={form.event_name} onChange={(e) => setForm({ ...form, event_name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Prompt Text (for Gemini AI)</label>
                <textarea className="form-input" rows={3} placeholder="Describe the event poster style..." value={form.prompt_text} onChange={(e) => setForm({ ...form, prompt_text: e.target.value })} required style={{ resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Sample Image URL (optional)</label>
                <input className="form-input" placeholder="https://..." value={form.sample_image_url} onChange={(e) => setForm({ ...form, sample_image_url: e.target.value })} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input type="date" className="form-input" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input type="date" className="form-input" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editId ? 'Update Event' : 'Add Event'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : events.length > 0 ? (
          <div className="card" style={{ overflow: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Dates</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => {
                  const now = new Date().toISOString().split('T')[0];
                  const isActive = e.start_date <= now && e.end_date >= now;
                  const isUpcoming = e.start_date > now;
                  return (
                    <tr key={e.id}>
                      <td><strong>{e.event_name}</strong></td>
                      <td style={{ textTransform: 'capitalize' }}>{e.category?.replace('_', ' ')}</td>
                      <td>{e.start_date} → {e.end_date}</td>
                      <td>
                        {isActive ? <span className="badge badge-free">Active</span> :
                         isUpcoming ? <span className="badge badge-premium">Upcoming</span> :
                         <span className="badge badge-locked">Ended</span>}
                      </td>
                      <td>
                        <div className="admin-table-actions">
                          <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(e)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(e.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>No events yet</h3>
            <p>Click "Add Event" to schedule your first event poster.</p>
          </div>
        )}
      </div>
    </div>
  );
}
