import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="container py-5 text-center my-5">
      <div className="glass-panel p-5 mx-auto border-info" style={{ maxWidth: '520px' }}>
        <h1 className="display-1 fw-extrabold text-info glow-text-blue mb-2">404</h1>
        <h4 className="text-white fw-bold mb-3">Position Node Not Found</h4>
        <p className="text-muted mb-4">
          The requested route does not exist in our neural network or has been decommissioned.
        </p>
        <Link to="/" className="btn btn-neon-blue px-4 py-2">
          <i className="bi bi-house-door me-2"></i> Return to Safety
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
