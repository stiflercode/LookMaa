import './StyleCard.css';

export default function StyleCard({ style, onSelect, disabled }) {
  return (
    <div
      className={`style-card ${style.is_locked ? 'locked' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={() => !style.is_locked && !disabled && onSelect(style)}
    >
      <div className="style-card-image">
        {style.sample_image_url ? (
          <img src={style.sample_image_url} alt={style.style_name} />
        ) : (
          <div className="style-card-placeholder">
            <span>🎨</span>
          </div>
        )}
        {style.is_locked && (
          <div className="style-card-lock">
            <span>🔒</span>
          </div>
        )}
        <div className="style-card-badge-wrap">
          {style.is_free ? (
            <span className="badge badge-free">Free</span>
          ) : (
            <span className="badge badge-premium">Premium</span>
          )}
        </div>
      </div>
      <div className="style-card-info">
        <h4 className="style-card-title">{style.style_name}</h4>
        <p className="style-card-category">{style.category}</p>
      </div>
    </div>
  );
}
