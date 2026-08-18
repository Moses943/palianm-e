import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import TopNav from './components/TopNav.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Provinces from './pages/Provinces.jsx';
import Branches from './pages/Branches.jsx';
import Users from './pages/Users.jsx';
import Roles from './pages/Roles.jsx';
import { useAuth } from './context/AuthContext.jsx';

function Layout({ title, children }) {
  return (
    <div className="flex min-h-screen bg-fmeas-bg">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <TopNav title={title} />
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout title="Dashboard"><Dashboard /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/provinces"
        element={
          <ProtectedRoute>
            <Layout title="Provinces"><Provinces /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/branches"
        element={
          <ProtectedRoute>
            <Layout title="Branches"><Branches /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute roles={['Super Administrator']}>
            <Layout title="Users"><Users /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/roles"
        element={
          <ProtectedRoute roles={['Super Administrator']}>
            <Layout title="Roles & Permissions"><Roles /></Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
