import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

const Navbar = ({ appliedCount, isLoggedIn, user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top glass-panel px-3 py-2 mx-md-4 my-3">
      <div className="container-fluid">
        {/* Brand Logo with Glow */}
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <div 
            className="icon-box-purple me-2 animate-float-slow" 
            style={{ 
              width: '36px', 
              height: '36px', 
              borderRadius: '8px', 
              background: 'rgba(124, 58, 237, 0.15)', 
              borderColor: 'rgba(124, 58, 237, 0.3)', 
              color: '#8b5cf6', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
            <i className="bi bi-robot" style={{ fontSize: '18px' }}></i>
          </div>
          <span className="fw-bold tracking-wider text-white" style={{ fontSize: '1.4rem', letterSpacing: '1px' }}>
            Career<span style={{ color: '#8b5cf6', textShadow: '0 0 8px rgba(139, 92, 246, 0.6)' }}>Nest</span>
          </span>
        </Link>

        {/* Responsive Mobile Toggle Button */}
        <button 
          className="navbar-toggler border-0 text-info" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarContent" 
          aria-controls="navbarContent" 
          aria-expanded="false" 
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" style={{ filter: 'invert(1) sepia(1) saturate(5) hue-rotate(150deg)' }}></span>
        </button>

        {/* Collapsible Menu Items */}
        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-md-3 align-items-center">
            <li className="nav-item">
              <NavLink 
                to="/" 
                className={({ isActive }) => `nav-link px-3 ${isActive ? 'active text-info fw-bold' : 'text-light'}`}
                end
              >
                <i className="bi bi-house-door-fill me-1"></i> Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink 
                to="/jobs" 
                className={({ isActive }) => `nav-link px-3 ${isActive ? 'active text-info fw-bold' : 'text-light'}`}
              >
                <i className="bi bi-briefcase-fill me-1"></i> Job Listings
              </NavLink>
            </li>

            {/* Candidate Dashboard */}
            {isLoggedIn && (
              <li className="nav-item">
                <NavLink 
                  to="/dashboard" 
                  className={({ isActive }) => `nav-link px-3 ${isActive ? 'active text-info fw-bold' : 'text-light'}`}
                >
                  <i className="bi bi-person-workspace me-1"></i> Dashboard
                  {appliedCount > 0 && (
                    <span className="badge badge-neon-blue rounded-pill ms-2 animate-pulse" style={{ fontSize: '0.75rem' }}>
                      {appliedCount}
                    </span>
                  )}
                </NavLink>
              </li>
            )}

            {/* Employer / Admin Portal Link */}
            {isLoggedIn && (user?.role === 'employer' || user?.role === 'admin') && (
              <li className="nav-item">
                <NavLink 
                  to="/employer" 
                  className={({ isActive }) => `nav-link px-3 ${isActive ? 'active text-warning fw-bold' : 'text-light'}`}
                >
                  <i className="bi bi-buildings-fill me-1 text-warning"></i> Employer Hub
                </NavLink>
              </li>
            )}
          </ul>

          {/* Right Side Buttons: Profile / Login */}
          <div className="d-flex align-items-center gap-3">
            {isLoggedIn ? (
              <div className="dropdown">
                <button 
                  className="btn btn-outline-info d-flex align-items-center gap-2 glass-panel border-info py-2" 
                  type="button" 
                  id="profileDropdown" 
                  data-bs-toggle="dropdown" 
                  aria-expanded="false"
                  style={{ borderRadius: '10px' }}
                >
                  <i className="bi bi-person-circle text-info"></i>
                  <span className="text-light">{user?.name || 'Explorer'}</span>
                  <span className="badge bg-purple ms-1" style={{ fontSize: '0.65rem', backgroundColor: '#8b5cf6' }}>
                    {user?.role}
                  </span>
                  <i className="bi bi-chevron-down text-info small"></i>
                </button>
                <ul className="dropdown-menu dropdown-menu-end glass-panel px-2 py-2 border-info mt-2" aria-labelledby="profileDropdown">
                  <li>
                    <Link 
                      to="/dashboard"
                      className="dropdown-item text-light rounded px-3 py-2 cursor-pointer"
                      style={{ background: 'transparent' }}
                    >
                      <i className="bi bi-person-fill text-info me-2"></i> My Candidate Profile
                    </Link>
                  </li>
                  {(user?.role === 'employer' || user?.role === 'admin') && (
                    <li>
                      <Link 
                        to="/employer"
                        className="dropdown-item text-warning rounded px-3 py-2 cursor-pointer"
                        style={{ background: 'transparent' }}
                      >
                        <i className="bi bi-briefcase text-warning me-2"></i> Employer Management
                      </Link>
                    </li>
                  )}
                  <li>
                    <hr className="dropdown-divider bg-info opacity-25" />
                  </li>
                  <li>
                    <button 
                      className="dropdown-item text-danger rounded px-3 py-2 cursor-pointer"
                      onClick={handleLogoutClick}
                      style={{ background: 'transparent', border: 'none', textAlign: 'left', width: '100%' }}
                    >
                      <i className="bi bi-box-arrow-right me-2"></i> Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <Link 
                to="/login"
                className="btn-neon-blue py-2 px-4 text-decoration-none d-inline-flex align-items-center" 
              >
                <i className="bi bi-shield-lock-fill me-2"></i> Login / Register
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
