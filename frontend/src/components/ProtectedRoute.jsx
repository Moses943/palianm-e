import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (roles && roles.length > 0) {
    const allowed = roles.some((r) => user.roles?.includes(r));
    if (!allowed) {
      return (
        <div className="p-8 text-center text-fmeas-incomplete">
          You do not have permission to view this page.
        </div>
      );
    }
  }

  return children;
}
