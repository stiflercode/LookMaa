import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../../api/client';
import './Admin.css';

const CATEGORIES = ['festive', 'spirituals', 'aesthetic', 'daily_quotes', 'couples', 'trending'];

export default function ManagePrompts() {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    category: 'festive',
    style_id: '',
    style_name: '',
    prompt_text: '',
    sample_image_url: '',
    is_free: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchPrompts(); }, []);

  const fetchPrompts = async () => {
    try {
      const res = await client.get('/admin/prompts');
      setPrompts(res.data.prompts);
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
        await client.put(`/admin/prompts/${editId}`, form);
      } else {
        await client.post('/admin/prompts', form);
      }
      setShowForm(false);
      setEditId(null);
      setForm({ category: 'festive', style_id: '', style_name: '', prompt_text: '', sample_image_url: '', is_free: false });
      fetchPrompts();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (prompt) => {
    setEditId(prompt.id);
    setForm({
      category: prompt.category,
      style_id: prompt.style_id,
      style_name: prompt.style_name,
      prompt_text: prompt.prompt_text,
      sample_image_url: prompt.sample_image_url || '',
      is_free: prompt.is_free,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this prompt?')) return;
    try {
      await client.delete(`/admin/prompts/${id}`);
      fetchPrompts();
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
            <h1 style={{ fontSize: '1.8rem' }}>📝 Manage Prompts</h1>
            <p>Add and manage AI generation prompts for each style</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); }}>
            {showForm ? 'Cancel' : '+ Add Prompt'}
          </button>
        </div>

        {showForm && (
          <div className="admin-form-card">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Style ID</label>
                  <input className="form-input" placeholder="e.g., festive_diwali_glow" value={form.style_id} onChange={(e) => setForm({ ...form, style_id: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Style Name</label>
                <input className="form-input" placeholder="e.g., Diwali Glow" value={form.style_name} onChange={(e) => setForm({ ...form, style_name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Prompt Text (for Gemini AI)</label>
                <textarea className="form-input" rows={4} placeholder="Describe the style for AI generation..." value={form.prompt_text} onChange={(e) => setForm({ ...form, prompt_text: e.target.value })} required style={{ resize: 'vertical' }} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Sample Image URL (optional)</label>
                  <input className="form-input" placeholder="https://..." value={form.sample_image_url} onChange={(e) => setForm({ ...form, sample_image_url: e.target.value })} />
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingTop: '1.5rem' }}>
                  <input type="checkbox" id="is_free" checked={form.is_free} onChange={(e) => setForm({ ...form, is_free: e.target.checked })} />
                  <label htmlFor="is_free" style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>Mark as Free Style</label>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editId ? 'Update Prompt' : 'Add Prompt'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : prompts.length > 0 ? (
          <div className="card" style={{ overflow: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Style</th>
                  <th>Category</th>
                  <th>Prompt</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {prompts.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.style_name}</strong><br/><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.style_id}</span></td>
                    <td style={{ textTransform: 'capitalize' }}>{p.category?.replace('_', ' ')}</td>
                    <td style={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.prompt_text}</td>
                    <td>{p.is_free ? <span className="badge badge-free">Free</span> : <span className="badge badge-premium">Premium</span>}</td>
                    <td>
                      <div className="admin-table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(p)}>✏️</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(p.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>No prompts yet</h3>
            <p>Click "Add Prompt" to create your first AI generation style.</p>
          </div>
        )}
      </div>
    </div>
  );
}
