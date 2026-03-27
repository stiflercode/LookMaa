import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import client from '../api/client';
import './Subscription.css';

const PLANS = [
  {
    id: '199',
    name: 'Basic',
    price: 199,
    badge: 'Popular',
    features: ['Access to limited premium styles', 'High-quality image downloads', 'Ad-free experience'],
    color: 'var(--gradient-cool)',
  },
  {
    id: '999',
    name: 'Premium',
    price: 999,
    badge: 'Best Value',
    featured: true,
    features: ['All styles unlocked', 'Unlimited image generation', 'Priority processing', 'Early access to new styles'],
    color: 'var(--gradient-warm)',
  },
];

export default function Subscription() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState('');
  const [toast, setToast] = useState(null);

  const handleSubscribe = async (planId) => {
    setLoading(planId);
    try {
      const res = await client.post('/subscription/subscribe', { plan: planId });

      if (res.data.mock) {
        // Mock mode — simulate success
        await client.post('/subscription/verify', {
          order_id: res.data.order_id,
          payment_id: `mock_pay_${Date.now()}`,
          signature: 'mock_signature',
          plan: planId,
        });
        updateUser({ ...user, subscription_plan: planId });
        setToast({ type: 'success', message: '🎉 Subscription activated! (Mock mode)' });
        setTimeout(() => setToast(null), 3000);
      } else if (res.data.razorpay_key) {
        // Real Razorpay checkout
        const options = {
          key: res.data.razorpay_key,
          amount: res.data.amount,
          currency: res.data.currency,
          name: 'Lookma',
          description: res.data.plan_name,
          order_id: res.data.order_id,
          handler: async (response) => {
            try {
              await client.post('/subscription/verify', {
                order_id: response.razorpay_order_id,
                payment_id: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                plan: planId,
              });
              updateUser({ ...user, subscription_plan: planId });
              setToast({ type: 'success', message: '🎉 Subscription activated!' });
              setTimeout(() => setToast(null), 3000);
            } catch {
              setToast({ type: 'error', message: 'Payment verification failed' });
              setTimeout(() => setToast(null), 3000);
            }
          },
          prefill: { email: user?.email },
          theme: { color: '#8B5CF6' },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.detail || 'Failed to initiate payment' });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setLoading('');
    }
  };

  const isSubscribed = user?.subscription_plan !== 'free';

  return (
    <div className="subscription-page page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header">
          <h1>Choose Your Plan</h1>
          <p>Unlock unlimited creative possibilities with a premium plan</p>
        </div>

        {isSubscribed && (
          <div className="current-plan-bar">
            <span>✅ You're on the <strong>{user.subscription_plan === '999' ? 'Premium' : 'Basic'}</strong> plan</span>
          </div>
        )}

        <div className="plans-grid">
          {PLANS.map((plan) => (
            <div key={plan.id} className={`plan-card ${plan.featured ? 'featured' : ''} ${user?.subscription_plan === plan.id ? 'active' : ''}`}>
              <div className="plan-badge-wrap">
                <span className="plan-badge">{plan.badge}</span>
              </div>
              <h2 className="plan-name">{plan.name}</h2>
              <div className="plan-price">
                <span className="plan-currency">₹</span>
                <span className="plan-amount">{plan.price}</span>
              </div>
              <ul className="plan-features">
                {plan.features.map((f, i) => (
                  <li key={i}>
                    <span className="plan-check">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              {user?.subscription_plan === plan.id ? (
                <button className="btn btn-secondary btn-lg" disabled style={{ width: '100%' }}>
                  Current Plan
                </button>
              ) : (
                <button
                  className={`btn ${plan.featured ? 'btn-accent' : 'btn-primary'} btn-lg`}
                  style={{ width: '100%' }}
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={!!loading}
                >
                  {loading === plan.id ? 'Processing...' : `Get ${plan.name}`}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
    </div>
  );
}
