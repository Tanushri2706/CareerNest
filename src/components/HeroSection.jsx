import React from 'react';
import { Link } from 'react-router-dom';

const HeroSection = ({ setActiveTab, isLoggedIn }) => {
  return (
    <section className="position-relative overflow-hidden py-5 px-3 px-md-5 my-4 mx-md-4 glass-panel border-info">
      {/* Animated Futuristic Background Elements */}
      <div className="bg-shape-1 animate-float-slow"></div>
      <div className="bg-shape-2 animate-float-medium"></div>
      <div className="bg-shape-3 animate-float-fast"></div>

      <div className="container position-relative z-1 py-5">
        <div className="row align-items-center gy-5">
          {/* Left Column: Title, Subtitle, & CTAs */}
          <div className="col-lg-7 text-start">
            <div className="d-inline-flex align-items-center gap-2 mb-3 px-3 py-1 rounded-pill glass-panel border-info" style={{ background: 'rgba(124, 58, 237, 0.08)' }}>
              <span className="badge bg-purple rounded-pill animate-pulse" style={{ backgroundColor: '#8b5cf6' }}>AI Sync</span>
              <span className="text-info small fw-bold uppercase tracking-wider" style={{ fontSize: '0.8rem', color: '#8b5cf6 !important' }}>
                CareerNest Smart Assistant Enabled
              </span>
            </div>
            
            <h1 className="display-4 fw-extrabold text-white lh-base mb-3">
              Build Your <span className="text-purple glow-text-purple" style={{ color: 'var(--neon-purple)' }}>Future</span> <br className="d-none d-md-block" />
              with <span className="text-info glow-text-blue">Confidence</span>
            </h1>
            
            <p className="lead text-light opacity-75 mb-5 fs-5" style={{ maxWidth: '600px', lineHeight: '1.8' }}>
              Welcome to CareerNest. Discover relevant opportunities, track submitted applications in real-time, and customize your professional profile with our smart career assistant.
            </p>
            
            <div className="d-flex flex-wrap gap-3">
              <Link 
                to="/jobs"
                className="btn-neon-blue px-4 py-3 d-flex align-items-center gap-2 text-decoration-none"
              >
                <i className="bi bi-compass-fill"></i> Explore Jobs
              </Link>
              <Link 
                to={isLoggedIn ? "/dashboard" : "/register"}
                className="btn-neon-purple px-4 py-3 d-flex align-items-center gap-2 text-decoration-none"
              >
                <i className="bi bi-person-plus-fill"></i> {isLoggedIn ? 'Go to Dashboard' : 'Create Profile'}
              </Link>
            </div>
          </div>

          {/* Right Column: Floating Interactive Holographic Portal Card */}
          <div className="col-lg-5 d-flex justify-content-center">
            <div className="glass-panel-purple p-4 position-relative animate-float-medium anti-gravity-card-purple" style={{ maxWidth: '380px', width: '100%' }}>
              {/* Outer Decorative Ring */}
              <div 
                className="position-absolute" 
                style={{
                  top: '-20px', 
                  right: '-20px', 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '50%', 
                  border: '2px solid var(--neon-purple)', 
                  opacity: 0.3,
                  animation: 'float-fast 4s infinite'
                }}
              ></div>

              <div className="d-flex align-items-center justify-content-between mb-4">
                <span className="text-muted small">NEURAL SYNC STATUS</span>
                <span className="badge badge-neon-purple d-flex align-items-center gap-1">
                  <span className="spinner-grow spinner-grow-sm text-purple" role="status" aria-hidden="true" style={{ width: '8px', height: '8px', color: 'var(--neon-purple)' }}></span>
                  ONLINE
                </span>
              </div>

              {/* Holographic Icon / Logo */}
              <div className="text-center my-4 py-3">
                <div className="icon-box-purple mx-auto animate-float-fast" style={{ width: '70px', height: '70px', borderRadius: '18px' }}>
                  <i className="bi bi-globe2" style={{ fontSize: '32px' }}></i>
                </div>
                <h4 className="mt-3 mb-1 text-white">Nest Core</h4>
                <p className="text-muted small">AI-Powered Job Discovery Engine</p>
              </div>

              <hr className="bg-purple my-3 opacity-25" style={{ backgroundColor: 'var(--neon-purple)' }} />

              <div className="row text-center mt-3">
                <div className="col-6 border-end border-purple" style={{ borderColor: 'rgba(171, 38, 253, 0.2) !important' }}>
                  <div className="fw-bold fs-4 text-info glow-text-blue">4.8M+</div>
                  <div className="text-muted small uppercase">JOBS ACTIVE</div>
                </div>
                <div className="col-6">
                  <div className="fw-bold fs-4 text-purple glow-text-purple" style={{ color: 'var(--neon-purple)' }}>12.4K</div>
                  <div className="text-muted small uppercase">APPLIED TODAY</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
