import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import client from '../api/client';
import CategoryChip from '../components/CategoryChip';
import StyleCard from '../components/StyleCard';
import SubscriptionPopup from '../components/SubscriptionPopup';
import './Categories.css';

export default function Categories() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [styles, setStyles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stylesLoading, setStylesLoading] = useState(false);
  const [showSubPopup, setShowSubPopup] = useState(false);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchCategories();
    fetchEvents();
  }, []);

  useEffect(() => {
    fetchStyles(activeCategory);
  }, [activeCategory]);

  const fetchCategories = async () => {
    try {
      const res = await client.get('/categories/');
      setCategories(res.data.categories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStyles = async (categoryId) => {
    setStylesLoading(true);
    try {
      const res = await client.get(`/categories/${categoryId}/styles`);
      setStyles(res.data.styles);
    } catch (err) {
      console.error('Failed to fetch styles:', err);
      setStyles([]);
    } finally {
      setStylesLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await client.get('/categories/events/active');
      setEvents(res.data.events);
    } catch (err) {
      console.error('Failed to fetch events:', err);
    }
  };

  const handleStyleSelect = (style) => {
    if (style.is_locked) {
      setShowSubPopup(true);
      return;
    }
    navigate('/generate', { state: { style, category: activeCategory } });
  };

  if (loading) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="categories-page page">
      <div className="container">
        <div className="page-header">
          <h1>Explore Styles</h1>
          <p>Choose a category and pick your style to generate stunning AI images</p>
        </div>

        {/* Active Events Banner */}
        {events.length > 0 && (
          <div className="events-banner">
            {events.map((event) => (
              <div key={event.id} className="event-card" onClick={() => handleStyleSelect({
                style_id: event.id,
                style_name: event.event_name,
                category: event.category,
                prompt_text: event.prompt_text,
                is_free: true,
                is_locked: false,
              })}>
                <span className="event-icon">🎊</span>
                <div>
                  <h4>{event.event_name}</h4>
                  <p>Special event style — tap to generate!</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Category Chips */}
        <div className="category-chips-scroll">
          {categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              category={cat}
              isActive={activeCategory === cat.id}
              onClick={setActiveCategory}
            />
          ))}
        </div>

        {/* Free Usage Info */}
        {user?.subscription_plan === 'free' && (
          <div className="free-usage-bar">
            <span>Free styles used: {user.free_styles_used?.length || 0} / 2</span>
            <button className="btn btn-sm btn-accent" onClick={() => navigate('/subscription')}>
              ⚡ Get Premium
            </button>
          </div>
        )}

        {/* Styles Grid */}
        {stylesLoading ? (
          <div className="styles-grid-skeleton grid grid-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton" style={{ height: 280, borderRadius: 'var(--radius-lg)' }}></div>
            ))}
          </div>
        ) : styles.length > 0 ? (
          <div className="grid grid-3 styles-grid">
            {styles.map((style) => (
              <StyleCard
                key={style.id}
                style={style}
                onSelect={handleStyleSelect}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🎨</div>
            <h3>No styles yet</h3>
            <p>Styles for this category will appear here once added by admins.</p>
          </div>
        )}
      </div>

      {showSubPopup && <SubscriptionPopup onClose={() => setShowSubPopup(false)} />}
    </div>
  );
}
