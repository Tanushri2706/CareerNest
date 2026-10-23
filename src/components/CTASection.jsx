import React from 'react';
import { Link } from 'react-router-dom';

const CTASection = ({ isLoggedIn }) => {
  return (
    <div className="bg-light-landing py-5 py-md-6 border-bottom border-light">
      <div className="container px-4 px-md-5 text-center">
        <div className="p-5 mx-auto rounded-3" style={{ maxWidth: '800px', background: '#ffffff', border: '1px solid #eef2ff', boxShadow: '0 20px 40px rgba(124, 58, 237, 0.05)' }}>
          <h2 className="display-6 fw-extrabold text-dark-title mb-3">
            Ready to Start Your Career Journey?
          </h2>
          <p className="lead text-dark-body mb-5 mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem', lineHeight: '1.7' }}>
            CareerNest helps you connect with the right opportunities and build your future with confidence.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link 
              to={isLoggedIn ? "/dashboard" : "/register"}
              className="btn-purple-primary text-decoration-none d-inline-flex align-items-center"
            >
              <i className="bi bi-rocket-takeoff-fill me-2"></i> Try Now
            </Link>
            <Link 
              to="/jobs"
              className="btn-purple-outline text-decoration-none d-inline-flex align-items-center"
            >
              <i className="bi bi-compass-fill me-2"></i> Explore Jobs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CTASection;
