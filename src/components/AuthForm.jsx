import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiService from '../services/api';

const AuthForm = ({ onAuthSuccess, addAlert, initialRegister = false, currentUser }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isRegister, setIsRegister] = useState(initialRegister);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'
  });
  
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // If already logged in, redirect away from login/register
  useEffect(() => {
    if (currentUser) {
      const destination = location.state?.from?.pathname || (currentUser.role === 'employer' ? '/employer' : '/dashboard');
      navigate(destination, { replace: true });
    }
  }, [currentUser, navigate, location]);

  useEffect(() => {
    setIsRegister(initialRegister);
  }, [initialRegister]);

  const validateField = (name, value, currentFormData = formData) => {
    let error = '';
    switch (name) {
      case 'name':
        if (isRegister && !value.trim()) {
          error = 'Full Name is required.';
        }
        break;
      case 'email':
        if (!value.trim()) {
          error = 'Email address is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'Please enter a valid email address.';
        }
        break;
      case 'password':
        if (!value) {
          error = 'Password is required.';
        } else if (value.length < 6) {
          error = 'Password must be at least 6 characters long.';
        }
        break;
      case 'confirmPassword':
        if (isRegister) {
          if (!value) {
            error = 'Please confirm your password.';
          } else if (value !== currentFormData.password) {
            error = 'Passwords do not match.';
          }
        }
        break;
      default:
        break;
    }
    return error;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedFormData = { ...formData, [name]: value };
    setFormData(updatedFormData);

    if (touched[name]) {
      const fieldError = validateField(name, value, updatedFormData);
      setErrors((prev) => ({ ...prev, [name]: fieldError }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
  };

  const validateAll = () => {
    const newErrors = {};
    const fieldsToValidate = isRegister 
      ? ['name', 'email', 'password', 'confirmPassword'] 
      : ['email', 'password'];
      
    fieldsToValidate.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const allTouched = {};
    const fields = isRegister 
      ? ['name', 'email', 'password', 'confirmPassword'] 
      : ['email', 'password'];
    fields.forEach(f => allTouched[f] = true);
    setTouched(allTouched);

    if (!validateAll()) {
      if (addAlert) addAlert('danger', 'Validation failed. Please correct the errors in the form.');
      return;
    }

    setLoading(true);
    try {
      let res;
      if (isRegister) {
        res = await apiService.register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role
        });
      } else {
        res = await apiService.login({
          email: formData.email,
          password: formData.password
        });
      }

      if (res.success && res.data) {
        const { token, ...userData } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));

        const successMessage = isRegister 
          ? `Registration successful! Welcome, ${userData.name}.`
          : `Logged in successfully! Welcome back, ${userData.name}.`;

        if (addAlert) addAlert('success', successMessage);
        if (onAuthSuccess) onAuthSuccess(userData);

        // Redirect to intended destination or appropriate dashboard
        const destination = location.state?.from?.pathname || (userData.role === 'employer' ? '/employer' : '/dashboard');
        navigate(destination, { replace: true });
      }
    } catch (err) {
      if (addAlert) addAlert('danger', err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const toggleTab = (registerMode) => {
    setIsRegister(registerMode);
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'user'
    });
    setErrors({});
    setTouched({});
  };

  return (
    <div className="container py-5 d-flex justify-content-center">
      <div className="glass-panel p-4 p-md-5 anti-gravity-card" style={{ maxWidth: '520px', width: '100%' }}>
        
        {/* Toggle Tabs */}
        <div className="d-flex mb-4 glass-panel p-1" style={{ borderRadius: '12px' }}>
          <button 
            type="button" 
            className={`btn w-50 py-2 border-0 ${!isRegister ? 'btn-neon-blue text-dark fw-bold' : 'text-light'}`}
            style={{ borderRadius: '10px' }}
            onClick={() => toggleTab(false)}
          >
            Login
          </button>
          <button 
            type="button" 
            className={`btn w-50 py-2 border-0 ${isRegister ? 'btn-neon-blue text-dark fw-bold' : 'text-light'}`}
            style={{ borderRadius: '10px' }}
            onClick={() => toggleTab(true)}
          >
            Register
          </button>
        </div>

        <h3 className="text-center text-white mb-4">
          {isRegister ? 'Create Account Profile' : 'Authenticate Identity'}
        </h3>

        <form onSubmit={handleSubmit} noValidate>
          {/* Account Type Selector on Registration */}
          {isRegister && (
            <div className="mb-3">
              <label className="form-label text-light small fw-bold">Select Account Role</label>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className={`btn flex-grow-1 py-2 ${formData.role === 'user' ? 'btn-neon-purple text-white fw-bold' : 'glass-panel text-muted'}`}
                  style={{ fontSize: '0.85rem' }}
                  onClick={() => setFormData({ ...formData, role: 'user' })}
                >
                  <i className="bi bi-person-badge me-1"></i> Candidate
                </button>
                <button
                  type="button"
                  className={`btn flex-grow-1 py-2 ${formData.role === 'employer' ? 'btn-warning text-dark fw-bold' : 'glass-panel text-muted'}`}
                  style={{ fontSize: '0.85rem' }}
                  onClick={() => setFormData({ ...formData, role: 'employer' })}
                >
                  <i className="bi bi-briefcase-fill me-1"></i> Employer / Recruiter
                </button>
              </div>
            </div>
          )}

          {/* Full Name (Registration only) */}
          {isRegister && (
            <div className="mb-3">
              <label htmlFor="name" className="form-label text-light small fw-bold">Full Name</label>
              <div className="input-group">
                <span className="input-group-text glass-input text-info border-end-0">
                  <i className="bi bi-person-fill"></i>
                </span>
                <input 
                  type="text" 
                  className={`form-control glass-input ps-2 ${touched.name ? (errors.name ? 'is-invalid' : 'is-valid') : ''}`}
                  id="name" 
                  name="name"
                  placeholder="Enter your full name" 
                  value={formData.name}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  required 
                />
                {touched.name && errors.name && (
                  <div className="invalid-feedback text-start">{errors.name}</div>
                )}
              </div>
            </div>
          )}

          {/* Email */}
          <div className="mb-3">
            <label htmlFor="email" className="form-label text-light small fw-bold">Email Address</label>
            <div className="input-group">
              <span className="input-group-text glass-input text-info border-end-0">
                <i className="bi bi-envelope-fill"></i>
              </span>
              <input 
                type="email" 
                className={`form-control glass-input ps-2 ${touched.email ? (errors.email ? 'is-invalid' : 'is-valid') : ''}`}
                id="email" 
                name="email"
                placeholder="name@example.com" 
                value={formData.email}
                onChange={handleInputChange}
                onBlur={handleBlur}
                required 
              />
              {touched.email && errors.email && (
                <div className="invalid-feedback text-start">{errors.email}</div>
              )}
            </div>
          </div>

          {/* Password */}
          <div className="mb-3">
            <label htmlFor="password" className="form-label text-light small fw-bold">Password</label>
            <div className="input-group">
              <span className="input-group-text glass-input text-info border-end-0">
                <i className="bi bi-shield-lock-fill"></i>
              </span>
              <input 
                type="password" 
                className={`form-control glass-input ps-2 ${touched.password ? (errors.password ? 'is-invalid' : 'is-valid') : ''}`}
                id="password" 
                name="password"
                placeholder="Minimum 6 characters" 
                value={formData.password}
                onChange={handleInputChange}
                onBlur={handleBlur}
                required 
              />
              {touched.password && errors.password && (
                <div className="invalid-feedback text-start">{errors.password}</div>
              )}
            </div>
          </div>

          {/* Confirm Password (Registration only) */}
          {isRegister && (
            <div className="mb-4">
              <label htmlFor="confirmPassword" className="form-label text-light small fw-bold">Confirm Password</label>
              <div className="input-group">
                <span className="input-group-text glass-input text-info border-end-0">
                  <i className="bi bi-shield-fill-check"></i>
                </span>
                <input 
                  type="password" 
                  className={`form-control glass-input ps-2 ${touched.confirmPassword ? (errors.confirmPassword ? 'is-invalid' : 'is-valid') : ''}`}
                  id="confirmPassword" 
                  name="confirmPassword"
                  placeholder="Re-enter your password" 
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  required 
                />
                {touched.confirmPassword && errors.confirmPassword && (
                  <div className="invalid-feedback text-start">{errors.confirmPassword}</div>
                )}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            className="btn-neon-blue w-100 py-3 mt-2 d-flex align-items-center justify-content-center gap-2"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm text-dark" role="status" aria-hidden="true"></span>
                Processing...
              </>
            ) : (
              <>
                <i className="bi bi-rocket-takeoff-fill"></i>
                {isRegister ? 'Initialize Registration' : 'Verify Credentials'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthForm;
