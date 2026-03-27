import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../../api/client';
import './Admin.css';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    category_id: '',
    name: '',
    icon: '✨',
    color: '#8B5CF6',
    order: 0,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const res = await client.get('/admin/categories');
      setCategories(res.data.categories);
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
        await client.put(`/admin/categories/${editId}`, form);
      } else {
        await client.post('/admin/categories', form);
      }
      setShowForm(false);
      setEditId(null);
      setForm({ category_id: '', name: '', icon: '✨', color: '#8B5CF6', order: 0 });
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditId(cat.id);
    setForm({
      category_id: cat.category_id,
      name: cat.name,
      icon: cat.icon || '✨',
      color: cat.color || '#8B5CF6',
      order: cat.order || 0,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category? Styles in this category will become unreachable.')) return;
    try {
      await client.delete(`/admin/categories/${id}`);
      fetchCategories();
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
            <h1 style={{ fontSize: '1.8rem' }}>📁 Manage Categories</h1>
            <p>Control what sections appear in the mobile app</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); }}>
            {showForm ? 'Cancel' : '+ Add Category'}
          </button>
        </div>

        {showForm && (
          <div className="admin-form-card">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Category ID (System Key)</label>
                  <input className="form-input" placeholder="e.g., motivational_thoughts" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value.toLowerCase().replace(/\s/g, '_') })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Display Name</label>
                  <input className="form-input" placeholder="e.g., Daily Quotes" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
              </div>
              <div className="grid grid-3">
                <div className="form-group">
                  <label className="form-label">Emoji Icon</label>
                  <input className="form-input" placeholder="e.g., ✨" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Accent Color</label>
                  <input type="color" className="form-input" style={{ height: '42px', padding: '2px' }} value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Sort Order</label>
                  <input type="number" className="form-input" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) })} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editId ? 'Update Category' : 'Add Category'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : categories.length > 0 ? (
          <div className="card" style={{ overflow: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Icon</th>
                  <th>Name</th>
                  <th>ID</th>
                  <th>Color</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>{c.order}</td>
                    <td style={{ fontSize: '1.5rem' }}>{c.icon}</td>
                    <td><strong>{c.name}</strong></td>
                    <td><code>{c.category_id}</code></td>
                    <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: c.color }}></div>
                            {c.color}
                        </div>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(c)}>✏️</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(c.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <h3>No categories yet</h3>
            <p>Click "Add Category" to create your first app section.</p>
          </div>
        )}
      </div>
    </div>
  );
}
