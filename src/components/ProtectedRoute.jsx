import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ user, loadingAuth, allowedRoles, children }) => {
  const location = useLocation();

  if (loadingAuth) {
    return (
      <div className="container py-5 text-center my-5">
        <div className="glass-panel p-5 mx-auto border-info" style={{ maxWidth: '400px' }}>
          <div className="spinner-border text-info mb-3" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5 className="text-white fw-bold mb-1 glow-text-blue">Verifying Session</h5>
          <p className="text-muted small mb-0">Validating JWT credentials with MongoDB cluster...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Preserve intended destination path in location state
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
