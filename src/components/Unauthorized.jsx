import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Unauthorized = ({ user }) => {
  const navigate = useNavigate();

  return (
    <div className="container py-5 text-center my-4">
      <div className="glass-panel p-5 mx-auto border-danger" style={{ maxWidth: '520px' }}>
        <div 
          className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
          style={{ width: '70px', height: '70px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444' }}
        >
          <i className="bi bi-shield-x text-danger" style={{ fontSize: '36px' }}></i>
        </div>
        <h3 className="text-white fw-bold mb-2">Access Denied</h3>
        <p className="text-muted mb-4">
          Your account role <span className="badge bg-danger text-white text-capitalize">{user?.role || 'Guest'}</span> does not have authorization to access this sector.
        </p>
        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <button 
            type="button" 
            className="btn btn-outline-secondary text-light px-4 py-2"
            onClick={() => navigate(-1)}
          >
            <i className="bi bi-arrow-left me-2"></i> Go Back
          </button>
          <Link to="/" className="btn btn-neon-blue px-4 py-2">
            <i className="bi bi-house-door me-2"></i> Return Home
          </Link>
          {user && (
            <Link to="/dashboard" className="btn btn-neon-purple px-4 py-2">
              <i className="bi bi-grid-fill me-2"></i> My Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
