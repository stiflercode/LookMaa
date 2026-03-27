import { useNavigate } from 'react-router-dom';
import './SubscriptionPopup.css';

export default function SubscriptionPopup({ onClose, message }) {
  const navigate = useNavigate();

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal sub-popup" onClick={(e) => e.stopPropagation()}>
        <div className="sub-popup-icon">⚡</div>
        <h2 className="sub-popup-title">Unlock Premium Styles</h2>
        <p className="sub-popup-message">
          {message || "You've used all your free styles! Subscribe to unlock unlimited creative possibilities."}
        </p>

        <div className="sub-popup-plans">
          <div className="sub-plan-card" onClick={() => { onClose(); navigate('/subscription'); }}>
            <div className="sub-plan-badge">Popular</div>
            <h3>Basic</h3>
            <div className="sub-plan-price">
              <span className="currency">₹</span>
              <span className="amount">199</span>
            </div>
            <p>Limited premium styles</p>
          </div>

          <div className="sub-plan-card featured" onClick={() => { onClose(); navigate('/subscription'); }}>
            <div className="sub-plan-badge">Best Value</div>
            <h3>Premium</h3>
            <div className="sub-plan-price">
              <span className="currency">₹</span>
              <span className="amount">999</span>
            </div>
            <p>All styles unlocked</p>
          </div>
        </div>

        <button className="btn btn-ghost" onClick={onClose} style={{ marginTop: '1rem', width: '100%' }}>
          Maybe Later
        </button>
      </div>
    </div>
  );
}
