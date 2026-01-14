import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import './styles/Dashboard.css';

// Lazy Load Dashboards to prevent code leakage
const DashboardHub = React.lazy(() => import('./pages/DashboardHub'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const TechnicianDashboard = React.lazy(() => import('./pages/TechnicianDashboard'));
const UserDashboard = React.lazy(() => import('./pages/UserDashboard'));

const Unauthorized = () => (
  <div style={{ 
    minHeight: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    flexDirection: 'column',
    background: '#f3f4f6'
  }}>
    <div style={{ 
      background: 'white', 
      padding: '40px', 
      borderRadius: '12px', 
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      textAlign: 'center'
    }}>
      <h1 style={{ color: '#ef4444', marginBottom: '10px' }}>🚫 Access Denied</h1>
      <p style={{ color: '#6b7280', marginBottom: '20px' }}>You don't have permission to access this page.</p>
      <Link to="/dashboard" style={{ 
        display: 'inline-block',
        padding: '10px 20px', 
        background: '#667eea', 
        color: 'white', 
        textDecoration: 'none',
        borderRadius: '6px'
      }}>Go to Dashboard</Link>
    </div>
  </div>
);

const Loading = () => (
  <div style={{ 
    minHeight: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    background: '#f3f4f6'
  }}>
    <div style={{ textAlign: 'center' }}>
      <div className="loading-spinner"></div>
      <p style={{ marginTop: '15px', color: '#6b7280' }}>Loading...</p>
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<Loading />}>
            <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            
            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardHub />} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['technician', 'admin']} />}>
                <Route path="/technician" element={<TechnicianDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['user', 'admin']} />}>
                <Route path="/user" element={<UserDashboard />} />
            </Route>

            </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
