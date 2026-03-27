import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Categories from './pages/Categories';
import Generate from './pages/Generate';
import Subscription from './pages/Subscription';
import Dashboard from './pages/admin/Dashboard';
import ManagePrompts from './pages/admin/ManagePrompts';
import ManageStyles from './pages/admin/ManageStyles';
import ManageEvents from './pages/admin/ManageEvents';
import ManageCategories from './pages/admin/ManageCategories';
import './index.css';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="spinner"></div>
        <p className="loading-text">Loading Lookma...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/categories" /> : <Login />} />

        <Route path="/profile" element={
          <ProtectedRoute><Profile /></ProtectedRoute>
        } />

        <Route path="/categories" element={
          <ProtectedRoute><Categories /></ProtectedRoute>
        } />

        <Route path="/generate" element={
          <ProtectedRoute><Generate /></ProtectedRoute>
        } />

        <Route path="/subscription" element={
          <ProtectedRoute><Subscription /></ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute requireAdmin><Dashboard /></ProtectedRoute>
        } />
        <Route path="/admin/categories" element={
          <ProtectedRoute requireAdmin><ManageCategories /></ProtectedRoute>
        } />
        <Route path="/admin/prompts" element={
          <ProtectedRoute requireAdmin><ManagePrompts /></ProtectedRoute>
        } />
        <Route path="/admin/styles" element={
          <ProtectedRoute requireAdmin><ManageStyles /></ProtectedRoute>
        } />
        <Route path="/admin/events" element={
          <ProtectedRoute requireAdmin><ManageEvents /></ProtectedRoute>
        } />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to={user ? "/categories" : "/login"} />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
