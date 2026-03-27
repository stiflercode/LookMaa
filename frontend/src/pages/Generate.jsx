import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import client from '../api/client';
import SubscriptionPopup from '../components/SubscriptionPopup';
import './Generate.css';

export default function Generate() {
  const { user, updateUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { style, category } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [showSubPopup, setShowSubPopup] = useState(false);

  if (!style) {
    navigate('/categories');
    return null;
  }

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const endpoint = style.is_free || user?.subscription_plan !== 'free'
        ? '/generate/free'
        : '/generate/premium';

      const res = await client.post(endpoint, {
        category: style.category || category,
        style_id: style.style_id,
      });

      setResult(res.data);

      // Update free styles used in local user
      if (user?.subscription_plan === 'free') {
        const newUsed = [...new Set([...(user.free_styles_used || []), style.style_id])];
        updateUser({ ...user, free_styles_used: newUsed });
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (detail?.free_limit_reached || detail?.subscription_required) {
        setShowSubPopup(true);
      } else {
        setError(typeof detail === 'string' ? detail : detail?.message || 'Generation failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!result?.image_data) return;
    const link = document.createElement('a');
    link.href = `data:${result.mime_type};base64,${result.image_data}`;
    link.download = `lookma_${style.style_id}_${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="generate-page page">
      <div className="container" style={{ maxWidth: 700 }}>
        <button className="btn btn-ghost" onClick={() => navigate('/categories')} style={{ marginBottom: 'var(--space-lg)' }}>
          ← Back to Styles
        </button>

        <div className="generate-header">
          <h1>{style.style_name}</h1>
          <p>Category: <span style={{ textTransform: 'capitalize' }}>{style.category || category}</span></p>
        </div>

        {!result && !loading && (
          <div className="generate-preview card">
            <div className="generate-preview-art">
              {style.sample_image_url ? (
                <img src={style.sample_image_url} alt="preview" />
              ) : (
                <div className="generate-preview-placeholder">
                  <span className="animate-float">🎨</span>
                  <p>Your AI masterpiece awaits!</p>
                </div>
              )}
            </div>
            <button className="btn btn-primary btn-lg" onClick={handleGenerate} style={{ width: '100%', marginTop: 'var(--space-lg)' }}>
              ✨ Generate Image
            </button>
          </div>
        )}

        {loading && (
          <div className="generate-loading card">
            <div className="generate-loading-art">
              <div className="spinner" style={{ width: 60, height: 60 }}></div>
              <h3>Creating your masterpiece...</h3>
              <p>Our AI is crafting something special for you</p>
              <div className="generate-loading-steps">
                <div className="step active">🎯 Analyzing style</div>
                <div className="step active">🤖 AI generating</div>
                <div className="step">✨ Adding magic</div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
            <p style={{ color: '#EF4444', marginBottom: 'var(--space-md)' }}>{error}</p>
            <button className="btn btn-primary" onClick={handleGenerate}>Try Again</button>
          </div>
        )}

        {result && (
          <div className="generate-result card">
            {result.image_data ? (
              <div className="generate-result-image">
                <img
                  src={`data:${result.mime_type};base64,${result.image_data}`}
                  alt="Generated"
                />
                <div className="generate-watermark">Lookma AI</div>
              </div>
            ) : (
              <div className="generate-result-mock">
                <span className="animate-float" style={{ fontSize: '4rem' }}>🖼️</span>
                <h3>Image Preview</h3>
                <p>{result.message || 'Configure your Gemini API key to generate real images.'}</p>
              </div>
            )}

            <div className="generate-actions">
              <button className="btn btn-primary" onClick={handleDownload} disabled={!result.image_data}>
                📥 Download
              </button>
              <button className="btn btn-secondary" onClick={handleGenerate}>
                🔄 Regenerate
              </button>
              <button className="btn btn-ghost" onClick={() => navigate('/categories')}>
                Browse More
              </button>
            </div>
          </div>
        )}
      </div>

      {showSubPopup && <SubscriptionPopup onClose={() => setShowSubPopup(false)} />}
    </div>
  );
}
