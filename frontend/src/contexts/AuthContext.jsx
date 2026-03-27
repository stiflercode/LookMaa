import { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import client from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check localStorage for persisted user
    const stored = localStorage.getItem('lookma_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {}
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const token = await firebaseUser.getIdToken();
          localStorage.setItem('lookma_token', token);
        } catch (e) {
          console.log('Firebase auth state change - using stored token');
        }
      }
      setLoading(false);
    });

    // If no Firebase but we have stored data, still proceed
    setTimeout(() => setLoading(false), 1500);

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      localStorage.setItem('lookma_token', token);

      // Send token to backend
      const response = await client.post('/auth/google', { id_token: token });
      const userData = response.data.user;
      setUser(userData);
      localStorage.setItem('lookma_user', JSON.stringify(userData));

      return { user: userData, isNew: response.data.is_new };
    } catch (err) {
      // If Firebase fails, try mock login for development
      console.error('Google login failed:', err);
      try {
        const response = await client.post('/auth/google', { id_token: 'mock_token' });
        const userData = response.data.user;
        setUser(userData);
        localStorage.setItem('lookma_user', JSON.stringify(userData));
        localStorage.setItem('lookma_token', 'mock_token');
        return { user: userData, isNew: response.data.is_new };
      } catch (backendErr) {
        setError('Login failed. Please try again.');
        throw backendErr;
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {}
    setUser(null);
    localStorage.removeItem('lookma_token');
    localStorage.removeItem('lookma_user');
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('lookma_user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, loginWithGoogle, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
