import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import apiService from '../services/api';

const JobDetails = ({ user, appliedJobIds = [], onApplySuccess, addAlert }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Application modal state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiService.getJobById(id);
        if (res.success && res.data) {
          setJob(res.data);
        } else {
          setError('Job position could not be retrieved.');
        }
      } catch (err) {
        setError(err.message || 'Job position not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  useEffect(() => {
    if (user?.profile?.resumeUrl) {
      setResumeUrl(user.profile.resumeUrl);
    }
  }, [user]);

  const hasApplied = appliedJobIds.includes(id);

  const handleOpenApplyModal = () => {
    if (!user) {
      if (addAlert) addAlert('warning', 'Please log in to apply for this position.');
      navigate('/login', { state: { from: location } });
      return;
    }
    setShowApplyModal(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiService.applyForJob(id, coverLetter, resumeUrl);
      if (res.success) {
        if (addAlert) addAlert('success', 'Application submitted successfully!');
        setShowApplyModal(false);
        if (onApplySuccess) onApplySuccess(id, res.data);
      }
    } catch (err) {
      if (addAlert) addAlert('danger', err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center my-5">
        <div className="spinner-border text-info" style={{ width: '3rem', height: '3rem' }} role="status">
          <span className="visually-hidden">Loading Job Details...</span>
        </div>
        <p className="text-muted mt-3">Fetching position specifications from database...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container py-5 text-center my-4">
        <div className="glass-panel p-5 mx-auto border-danger" style={{ maxWidth: '500px' }}>
          <i className="bi bi-exclamation-octagon-fill text-danger fs-1 mb-3 d-block"></i>
          <h4 className="text-white fw-bold mb-2">Position Unavailable</h4>
          <p className="text-muted mb-4">{error || 'Job not found.'}</p>
          <Link to="/jobs" className="btn btn-neon-blue px-4 py-2">
            <i className="bi bi-arrow-left me-2"></i> Return to Job Directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5 px-3 px-md-0" style={{ maxWidth: '900px' }}>
      {/* Back button link */}
      <div className="mb-4">
        <Link to="/jobs" className="text-info text-decoration-none d-inline-flex align-items-center gap-2 hover-glow">
          <i className="bi bi-arrow-left"></i> Back to All Positions
        </Link>
      </div>

      {/* Main Job Overview Card */}
      <div className="glass-panel p-4 p-md-5 border-info mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-start gap-3 mb-4">
          <div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge badge-neon-blue uppercase">{job.category}</span>
              <span className="badge bg-dark border border-secondary text-light">{job.jobType}</span>
              <span className="badge bg-dark border border-secondary text-info">{job.experience}</span>
            </div>
            <h2 className="text-white fw-bold glow-text-blue mb-1">{job.title}</h2>
            <h5 className="text-info fw-semibold mb-0">{job.company}</h5>
          </div>

          <div>
            {hasApplied ? (
              <button className="btn btn-applied px-4 py-2" disabled>
                <i className="bi bi-patch-check-fill me-2"></i> Application Submitted
              </button>
            ) : (
              <button 
                className="btn-neon-blue px-4 py-3 d-flex align-items-center gap-2"
                onClick={handleOpenApplyModal}
              >
                <i className="bi bi-send-fill"></i> Apply For Position
              </button>
            )}
          </div>
        </div>

        {/* Quick Facts Grid */}
        <div className="row g-3 py-3 my-2 border-top border-bottom border-secondary">
          <div className="col-6 col-md-3">
            <div className="text-muted small uppercase">Location</div>
            <div className="text-light fw-semibold d-flex align-items-center gap-1 mt-1">
              <i className="bi bi-geo-alt-fill text-info"></i> {job.location}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="text-muted small uppercase">Compensation</div>
            <div className="text-light fw-semibold d-flex align-items-center gap-1 mt-1">
              <i className="bi bi-currency-dollar text-warning"></i> {job.salary}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="text-muted small uppercase">Experience</div>
            <div className="text-light fw-semibold d-flex align-items-center gap-1 mt-1">
              <i className="bi bi-briefcase-fill text-purple" style={{ color: 'var(--neon-purple)' }}></i> {job.experience}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="text-muted small uppercase">Posted By</div>
            <div className="text-light fw-semibold d-flex align-items-center gap-1 mt-1">
              <i className="bi bi-person-badge text-info"></i> {job.postedBy?.name || 'Recruiter'}
            </div>
          </div>
        </div>

        {/* Required Skills & Tech Stack */}
        <div className="my-4">
          <h5 className="text-white fw-bold mb-3">Required Technical Competencies</h5>
          <div className="d-flex flex-wrap gap-2">
            {(job.skills || job.tags || []).map((skill, index) => (
              <span key={index} className="badge badge-neon-purple px-3 py-2 fs-6">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Full Description & Responsibilities */}
        <div className="my-4">
          <h5 className="text-white fw-bold mb-3">Position Scope & Responsibilities</h5>
          <div className="text-light opacity-90" style={{ lineHeight: '1.8', whiteSpace: 'pre-line' }}>
            {job.description}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'rgba(0,0,0,0.85)', zIndex: 1050, backdropFilter: 'blur(10px)' }}>
          <div className="glass-panel p-4 border-info anti-gravity-card" style={{ maxWidth: '600px', width: '100%' }}>
            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom border-secondary pb-3">
              <h4 className="text-white fw-bold mb-0 glow-text-blue">
                Apply for {job.title}
              </h4>
              <button type="button" className="btn-close btn-close-white" onClick={() => setShowApplyModal(false)}></button>
            </div>

            <form onSubmit={handleSubmitApplication}>
              <div className="mb-3">
                <label className="form-label text-light small fw-bold">Applicant Identity</label>
                <div className="p-2 glass-panel border-secondary text-muted small">
                  {user?.name} &bull; <span className="font-monospace">{user?.email}</span>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label text-light small fw-bold">Resume Profile / Portfolio URL</label>
                <input 
                  type="url" 
                  className="form-control glass-input"
                  placeholder="https://example.com/resumes/my_resume.pdf"
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                />
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>Link your online resume or portfolio file.</span>
              </div>

              <div className="mb-4">
                <label className="form-label text-light small fw-bold">Cover Letter / Note to Recruiter</label>
                <textarea 
                  className="form-control glass-input"
                  rows="4"
                  placeholder="Introduce yourself and outline why your skills make you the ideal candidate..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                ></textarea>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary text-light px-4" onClick={() => setShowApplyModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-neon-blue px-4" disabled={submitting}>
                  {submitting ? 'Transmitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
