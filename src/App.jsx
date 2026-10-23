import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AuthForm from './components/AuthForm';
import JobCard from './components/JobCard';
import JobDetails from './components/JobDetails';
import SearchFilter from './components/SearchFilter';
import Dashboard from './components/Dashboard';
import EmployerDashboard from './components/EmployerDashboard';
import ChatPreview from './components/ChatPreview';
import FeatureSection from './components/FeatureSection';
import IntegrationSection from './components/IntegrationSection';
import CTASection from './components/CTASection';
import ProtectedRoute from './components/ProtectedRoute';
import Unauthorized from './components/Unauthorized';
import NotFound from './components/NotFound';
import apiService from './services/api';

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');

  // Toast alert helper
  const addAlert = (type, message) => {
    const id = Date.now();
    setAlerts((prev) => [...prev, { id, type, message }]);
    
    setTimeout(() => {
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    }, 4500);
  };

  const removeAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  // Fetch jobs from backend
  const fetchJobs = useCallback(async () => {
    setLoadingJobs(true);
    try {
      const res = await apiService.getJobs({
        search: searchQuery,
        category: selectedCategory,
        location: selectedLocation
      });
      if (res.success && Array.isArray(res.data)) {
        setJobs(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch jobs:', err.message);
    } finally {
      setLoadingJobs(false);
    }
  }, [searchQuery, selectedCategory, selectedLocation]);

  // Fetch candidate applications
  const fetchMyApplications = useCallback(async () => {
    try {
      const res = await apiService.getMyApplications();
      if (res.success && Array.isArray(res.data)) {
        setAppliedJobs(res.data);
        const ids = res.data.map((app) => app.job?._id || app.job).filter(Boolean);
        setAppliedJobIds(ids);
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err.message);
    }
  }, []);

  // Listen for session expiration events from apiService
  useEffect(() => {
    const handleAuthExpired = (e) => {
      setIsLoggedIn(false);
      setUser(null);
      setAppliedJobIds([]);
      setAppliedJobs([]);
      addAlert('warning', e.detail || 'Your session has expired. Please log in again.');
      navigate('/login');
    };

    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, [navigate]);

  // Initialize Auth & restore session on initial load
  useEffect(() => {
    const checkAuthSession = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await apiService.getMe();
          if (res.success && res.data) {
            setUser(res.data);
            setIsLoggedIn(true);
            await fetchMyApplications();
          }
        } catch (err) {
          console.warn('Session expired or token invalid:', err.message);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsLoggedIn(false);
          setUser(null);
        }
      }
      setLoadingAuth(false);
    };

    checkAuthSession();
  }, [fetchMyApplications]);

  // Re-fetch jobs on filter change
  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Extract filter parameters
  const categories = [...new Set(jobs.map((job) => job.category).filter(Boolean))];
  const locations = [...new Set(jobs.map((job) => job.location).filter(Boolean))];

  // Auth success callback
  const handleAuthSuccess = async (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
    await fetchMyApplications();
    await fetchJobs();
  };

  // Logout callback
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    setAppliedJobIds([]);
    setAppliedJobs([]);
    addAlert('info', 'Disconnected session. Logged out successfully.');
  };

  // Add skill handler
  const handleAddSkill = async (skill) => {
    if (!isLoggedIn || !user) {
      addAlert('danger', 'Please log in to manage skills.');
      return;
    }

    const currentSkills = user.profile?.skills || user.skills || [];
    if (currentSkills.includes(skill)) {
      addAlert('warning', `The skill "${skill}" is already present in your profile.`);
      return;
    }

    const updatedSkills = [...currentSkills, skill];
    try {
      const res = await apiService.updateProfile({
        profile: { skills: updatedSkills }
      });
      if (res.success && res.data) {
        setUser(res.data);
        addAlert('success', `Skill badge added: "${skill}"`);
      }
    } catch (err) {
      addAlert('danger', err.message || 'Failed to update skills');
    }
  };

  // Resume sync handler
  const handleResumeUpload = async () => {
    if (!isLoggedIn || !user) {
      addAlert('danger', 'Please log in to sync resume.');
      return;
    }

    try {
      const res = await apiService.updateProfile({
        profile: { resumeAttached: true }
      });
      if (res.success && res.data) {
        setUser(res.data);
        addAlert('success', 'Resume synchronized successfully with database!');
      }
    } catch (err) {
      addAlert('danger', err.message || 'Failed to sync resume');
    }
  };

  // Create Job handler (used in modal inside dashboard)
  const handleCreateJob = async (jobData) => {
    try {
      const res = await apiService.createJob(jobData);
      if (res.success) {
        addAlert('success', `New position "${res.data.title}" published successfully!`);
        await fetchJobs();
      }
    } catch (err) {
      addAlert('danger', err.message || 'Failed to create job');
      throw err;
    }
  };

  // Apply to job handler (quick 1-click apply from job cards)
  const handleApply = async (jobId) => {
    if (!isLoggedIn) {
      addAlert('warning', 'Authentication required. Please log in or register to apply.');
      navigate('/login', { state: { from: location } });
      return;
    }

    if (appliedJobIds.includes(jobId)) {
      addAlert('warning', 'You have already applied for this position.');
      return;
    }

    try {
      const res = await apiService.applyForJob(jobId);
      if (res.success) {
        addAlert('success', res.message || 'Application submitted successfully!');
        setAppliedJobIds((prev) => [...prev, jobId]);
        await fetchMyApplications();
      }
    } catch (err) {
      addAlert('danger', err.message || 'Failed to submit application');
    }
  };

  const handleApplySuccess = (jobId) => {
    setAppliedJobIds((prev) => [...prev, jobId]);
    fetchMyApplications();
  };

  return (
    <div className="d-flex flex-column min-vh-100 position-relative">
      {/* Toast Alert System overlay */}
      <div className="custom-toast d-flex flex-column gap-2">
        {alerts.map((alert) => (
          <div 
            key={alert.id} 
            className={`alert alert-dismissible fade show border-0 glass-panel shadow-lg ${
              alert.type === 'success' ? 'border-start border-4 border-info text-info' : 
              alert.type === 'danger' ? 'border-start border-4 border-danger text-danger' : 
              alert.type === 'warning' ? 'border-start border-4 border-warning text-warning' : 
              'border-start border-4 border-primary text-primary'
            }`} 
            role="alert"
            style={{ 
              background: 'rgba(7, 7, 21, 0.9)', 
              backdropFilter: 'blur(8px)',
              borderRadius: '8px'
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <i className={`bi ${
                alert.type === 'success' ? 'bi-patch-check-fill' : 
                alert.type === 'danger' ? 'bi-shield-exclamation' : 
                alert.type === 'warning' ? 'bi-exclamation-triangle-fill' : 
                'bi-info-circle-fill'
              }`} style={{ fontSize: '1.2rem' }}></i>
              <div>{alert.message}</div>
            </div>
            <button 
              type="button" 
              className="btn-close btn-close-white" 
              onClick={() => removeAlert(alert.id)} 
              aria-label="Close"
              style={{ fontSize: '0.75rem', top: '14px' }}
            ></button>
          </div>
        ))}
      </div>

      {/* Main Header / Navigation */}
      <Navbar 
        appliedCount={appliedJobIds.length} 
        isLoggedIn={isLoggedIn}
        user={user}
        onLogout={handleLogout}
      />

      {/* Routes & Page Views */}
      <main className="flex-grow-1">
        <Routes>
          {/* Public Route: Home Landing */}
          <Route 
            path="/" 
            element={
              <>
                <HeroSection isLoggedIn={isLoggedIn} />
                <ChatPreview />
                <FeatureSection />
                <IntegrationSection />

                {/* Featured Positions Grid */}
                <div className="container py-5 my-2 px-3 px-md-0">
                  <div className="text-center mb-5">
                    <h2 className="text-white fw-bold glow-text-blue">Featured Openings</h2>
                    <p className="text-muted">High-priority positions aligned with our network partners.</p>
                  </div>
                  
                  {loadingJobs ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-info" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="row row-cols-1 row-cols-md-3 g-4 justify-content-center">
                      {jobs.slice(0, 3).map((job) => (
                        <div className="col" key={job._id || job.id}>
                          <JobCard 
                            job={job}
                            hasApplied={appliedJobIds.includes(job._id) || appliedJobIds.includes(job.id)}
                            onApply={handleApply}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-center mt-5">
                    <Link 
                      to="/jobs"
                      className="btn-neon-purple py-3 px-5 text-decoration-none d-inline-flex align-items-center"
                    >
                      Browse All Matching Positions <i className="bi bi-arrow-right-short fs-5 ms-1"></i>
                    </Link>
                  </div>
                </div>

                <CTASection isLoggedIn={isLoggedIn} />
              </>
            } 
          />

          {/* Public Route: Job Listings & Search */}
          <Route 
            path="/jobs" 
            element={
              <div className="container py-5 px-3 px-md-0">
                <div className="text-center mb-5">
                  <h2 className="text-white fw-bold glow-text-blue">Neural Index Directory</h2>
                  <p className="text-muted">Filtered and dynamically sync-matched across local sector coordinates.</p>
                </div>
                
                <SearchFilter 
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedLocation={selectedLocation}
                  setSelectedLocation={setSelectedLocation}
                  categories={categories}
                  locations={locations}
                />

                {loadingJobs ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-info" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : jobs.length === 0 ? (
                  <div className="glass-panel p-5 text-center border-info my-5">
                    <div className="icon-box-purple mx-auto mb-3" style={{ width: '60px', height: '60px' }}>
                      <i className="bi bi-search-heart" style={{ fontSize: '28px' }}></i>
                    </div>
                    <h4 className="text-white fw-bold">No Matching Positions</h4>
                    <p className="text-muted mb-4">No jobs matched your filter query. Refine keywords, select different categories or clear query variables.</p>
                    <button 
                      type="button" 
                      className="btn-neon-blue px-4 py-2"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('');
                        setSelectedLocation('');
                      }}
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                    {jobs.map((job) => (
                      <div className="col" key={job._id || job.id}>
                        <JobCard 
                          job={job}
                          hasApplied={appliedJobIds.includes(job._id) || appliedJobIds.includes(job.id)}
                          onApply={handleApply}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            } 
          />

          {/* Public Route: Job Details by ID */}
          <Route 
            path="/jobs/:id" 
            element={
              <JobDetails 
                user={user} 
                appliedJobIds={appliedJobIds} 
                onApplySuccess={handleApplySuccess}
                addAlert={addAlert}
              />
            } 
          />

          {/* Public Route: Login */}
          <Route 
            path="/login" 
            element={
              <AuthForm 
                onAuthSuccess={handleAuthSuccess} 
                addAlert={addAlert}
                initialRegister={false}
                currentUser={user}
              />
            } 
          />

          {/* Public Route: Register */}
          <Route 
            path="/register" 
            element={
              <AuthForm 
                onAuthSuccess={handleAuthSuccess} 
                addAlert={addAlert}
                initialRegister={true}
                currentUser={user}
              />
            } 
          />

          {/* Protected Route: Candidate Dashboard */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute user={user} loadingAuth={loadingAuth}>
                <Dashboard 
                  user={user}
                  jobs={jobs}
                  appliedJobIds={appliedJobIds}
                  appliedJobs={appliedJobs}
                  onApply={handleApply}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedLocation={selectedLocation}
                  setSelectedLocation={setSelectedLocation}
                  categories={categories}
                  locations={locations}
                  onAddSkill={handleAddSkill}
                  onResumeUpload={handleResumeUpload}
                  onCreateJob={handleCreateJob}
                />
              </ProtectedRoute>
            } 
          />

          {/* Protected Route: Employer & Admin Management Hub */}
          <Route 
            path="/employer" 
            element={
              <ProtectedRoute user={user} loadingAuth={loadingAuth} allowedRoles={['employer', 'admin']}>
                <EmployerDashboard 
                  user={user}
                  addAlert={addAlert}
                  onJobsUpdated={fetchJobs}
                />
              </ProtectedRoute>
            } 
          />

          {/* Unauthorized Role Access Denied */}
          <Route 
            path="/unauthorized" 
            element={<Unauthorized user={user} />} 
          />

          {/* 404 Catch All */}
          <Route 
            path="*" 
            element={<NotFound />} 
          />
        </Routes>
      </main>

      {/* Footer Element */}
      <footer className="glass-panel border-info mt-auto py-4 px-3 px-md-5 mx-md-4 mb-3 text-center">
        <div className="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
          <div className="small text-muted">
            &copy; {new Date().getFullYear()} CareerNest. Build Your Future with Confidence.
          </div>
          <div className="d-flex gap-4">
            <Link to="/jobs" className="text-muted text-decoration-none small hover-glow">All Jobs</Link>
            <Link to="/dashboard" className="text-muted text-decoration-none small hover-glow">Dashboard</Link>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-muted text-decoration-none small hover-glow">Security Protocols</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
