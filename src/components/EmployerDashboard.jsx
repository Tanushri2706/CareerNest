import React, { useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';

const EmployerDashboard = ({ user, addAlert, onJobsUpdated }) => {
  const [myJobs, setMyJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Post / Edit Modal state
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    category: 'Frontend',
    location: '',
    salary: '',
    jobType: 'Full Time',
    experience: 'Fresher',
    description: '',
    skills: ''
  });
  const [submittingJob, setSubmittingJob] = useState(false);

  // Applicants drawer/view state
  const [selectedJobForApplicants, setSelectedJobForApplicants] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const fetchEmployerJobs = useCallback(async () => {
    setLoading(true);
    try {
      // If admin, show all jobs; if employer, show their own jobs
      const params = user.role === 'admin' ? {} : { postedBy: user._id };
      const res = await apiService.getJobs(params);
      if (res.success && Array.isArray(res.data)) {
        // Double check on client side for employer
        const filtered = user.role === 'admin' 
          ? res.data 
          : res.data.filter((j) => (j.postedBy?._id || j.postedBy) === user._id);
        setMyJobs(filtered);
      }
    } catch (err) {
      if (addAlert) addAlert('danger', err.message || 'Failed to fetch employer jobs');
    } finally {
      setLoading(false);
    }
  }, [user, addAlert]);

  useEffect(() => {
    fetchEmployerJobs();
  }, [fetchEmployerJobs]);

  // Open modal for creating job
  const handleOpenCreateModal = () => {
    setEditingJobId(null);
    setFormData({
      title: '',
      company: '',
      category: 'Frontend',
      location: '',
      salary: '',
      jobType: 'Full Time',
      experience: 'Fresher',
      description: '',
      skills: ''
    });
    setShowJobModal(true);
  };

  // Open modal for editing job
  const handleOpenEditModal = (job) => {
    setEditingJobId(job._id);
    setFormData({
      title: job.title || '',
      company: job.company || '',
      category: job.category || 'Frontend',
      location: job.location || '',
      salary: job.salary || '',
      jobType: job.jobType || 'Full Time',
      experience: job.experience || 'Fresher',
      description: job.description || '',
      skills: Array.isArray(job.skills) ? job.skills.join(', ') : (job.tags ? job.tags.join(', ') : '')
    });
    setShowJobModal(true);
  };

  // Handle Create or Update submission
  const handleSubmitJob = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.company || !formData.description || !formData.location || !formData.salary) {
      if (addAlert) addAlert('warning', 'Please fill in all required job fields.');
      return;
    }

    setSubmittingJob(true);
    try {
      const skillsArray = formData.skills ? formData.skills.split(',').map((s) => s.trim()).filter(Boolean) : [];
      const payload = {
        ...formData,
        skills: skillsArray,
        tags: skillsArray
      };

      if (editingJobId) {
        const res = await apiService.updateJob(editingJobId, payload);
        if (res.success) {
          if (addAlert) addAlert('success', `Position "${res.data.title}" updated successfully!`);
        }
      } else {
        const res = await apiService.createJob(payload);
        if (res.success) {
          if (addAlert) addAlert('success', `New position "${res.data.title}" created successfully!`);
        }
      }

      setShowJobModal(false);
      await fetchEmployerJobs();
      if (onJobsUpdated) onJobsUpdated();
    } catch (err) {
      if (addAlert) addAlert('danger', err.message || 'Operation failed');
    } finally {
      setSubmittingJob(false);
    }
  };

  // Delete Job Handler
  const handleDeleteJob = async (jobId, jobTitle) => {
    if (!window.confirm(`Are you sure you wish to delete position "${jobTitle}"? This cannot be undone.`)) {
      return;
    }

    try {
      const res = await apiService.deleteJob(jobId);
      if (res.success) {
        if (addAlert) addAlert('success', `Position "${jobTitle}" was removed successfully.`);
        if (selectedJobForApplicants?._id === jobId) {
          setSelectedJobForApplicants(null);
          setApplicants([]);
        }
        await fetchEmployerJobs();
        if (onJobsUpdated) onJobsUpdated();
      }
    } catch (err) {
      if (addAlert) addAlert('danger', err.message || 'Failed to delete job');
    }
  };

  // View Applicants for a Job
  const handleViewApplicants = async (job) => {
    if (selectedJobForApplicants?._id === job._id) {
      setSelectedJobForApplicants(null);
      setApplicants([]);
      return;
    }

    setSelectedJobForApplicants(job);
    setLoadingApplicants(true);
    try {
      const res = await apiService.getJobApplications(job._id);
      if (res.success && Array.isArray(res.data)) {
        setApplicants(res.data);
      }
    } catch (err) {
      if (addAlert) addAlert('danger', err.message || 'Failed to load applicants');
      setApplicants([]);
    } finally {
      setLoadingApplicants(false);
    }
  };

  // Update an applicant's status
  const handleStatusChange = async (appId, newStatus) => {
    setUpdatingStatusId(appId);
    try {
      const res = await apiService.updateApplicationStatus(appId, newStatus);
      if (res.success) {
        if (addAlert) addAlert('success', `Candidate application status updated to "${newStatus}"`);
        setApplicants((prev) =>
          prev.map((app) => (app._id === appId ? { ...app, status: newStatus } : app))
        );
      }
    } catch (err) {
      if (addAlert) addAlert('danger', err.message || 'Failed to update application status');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return (
    <div className="container-fluid px-md-4 py-4">
      {/* Employer Banner */}
      <div className="glass-panel p-4 mb-4 border-warning d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge bg-warning text-dark uppercase fw-bold">
              {user.role === 'admin' ? 'Admin Portal' : 'Employer Portal'}
            </span>
            <span className="text-light small">{user.email}</span>
          </div>
          <h2 className="text-white fw-bold mb-1 glow-text-purple">
            {user.role === 'admin' ? 'System Job Administration' : 'Recruitment & Job Management Hub'}
          </h2>
          <p className="text-muted mb-0 small">
            Manage your posted positions, review applicants, and coordinate interview pipelines.
          </p>
        </div>

        <button 
          className="btn btn-warning text-dark fw-bold px-4 py-3 d-flex align-items-center gap-2"
          onClick={handleOpenCreateModal}
        >
          <i className="bi bi-plus-circle-fill"></i> Post New Job Position
        </button>
      </div>

      {/* Main Grid: Left = Posted Jobs, Right = Applicants Review */}
      <div className="row gy-4">
        {/* Posted Jobs Column */}
        <div className={selectedJobForApplicants ? "col-lg-6" : "col-12"}>
          <div className="glass-panel p-4 border-info h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="text-white fw-bold mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-briefcase-fill text-info"></i> Your Posted Job Openings ({myJobs.length})
              </h5>
              <button 
                className="btn btn-sm btn-outline-info"
                onClick={fetchEmployerJobs}
                title="Refresh jobs"
              >
                <i className="bi bi-arrow-repeat"></i>
              </button>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-info" role="status">
                  <span className="visually-hidden">Loading Jobs...</span>
                </div>
              </div>
            ) : myJobs.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-inbox fs-1 d-block mb-2 text-secondary"></i>
                <h5 className="text-light">No Positions Published Yet</h5>
                <p className="small mb-3">Post your first position node to begin receiving candidate synchronizations.</p>
                <button className="btn btn-neon-blue px-4 py-2" onClick={handleOpenCreateModal}>
                  Create Position
                </button>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {myJobs.map((job) => {
                  const isSelected = selectedJobForApplicants?._id === job._id;
                  return (
                    <div 
                      key={job._id}
                      className={`glass-panel p-3 border ${isSelected ? 'border-warning shadow-lg' : 'border-secondary'} transition-all`}
                      style={{ background: isSelected ? 'rgba(234, 179, 8, 0.08)' : 'rgba(13, 13, 33, 0.6)' }}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <span className="badge badge-neon-blue uppercase" style={{ fontSize: '0.65rem' }}>{job.category}</span>
                            <span className="badge bg-dark border border-secondary text-light" style={{ fontSize: '0.65rem' }}>{job.jobType}</span>
                          </div>
                          <h5 className="text-white fw-bold mb-0">{job.title}</h5>
                          <span className="text-info small">{job.company} &bull; {job.location}</span>
                        </div>
                        <div className="text-end">
                          <span className="text-warning fw-bold small">{job.salary}</span>
                        </div>
                      </div>

                      <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center pt-2 mt-2 border-top border-secondary">
                        <button 
                          className={`btn btn-sm ${isSelected ? 'btn-warning text-dark fw-bold' : 'btn-outline-info'}`}
                          onClick={() => handleViewApplicants(job)}
                        >
                          <i className="bi bi-people-fill me-1"></i>
                          {isSelected ? 'Viewing Applicants' : 'View Applicants'}
                        </button>

                        <div className="d-flex gap-2">
                          <button 
                            className="btn btn-sm btn-outline-secondary text-light"
                            onClick={() => handleOpenEditModal(job)}
                            title="Edit Job"
                          >
                            <i className="bi bi-pencil-square"></i> Edit
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteJob(job._id, job.title)}
                            title="Delete Job"
                          >
                            <i className="bi bi-trash-fill"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Applicants Review Column */}
        {selectedJobForApplicants && (
          <div className="col-lg-6">
            <div className="glass-panel p-4 border-warning h-100">
              <div className="d-flex justify-content-between align-items-center mb-3 border-bottom border-secondary pb-3">
                <div>
                  <h5 className="text-white fw-bold mb-0 glow-text-blue">
                    <i className="bi bi-person-lines-fill text-warning me-2"></i> Applicants: {selectedJobForApplicants.title}
                  </h5>
                  <span className="text-muted small">{applicants.length} total applicant(s)</span>
                </div>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setSelectedJobForApplicants(null)}
                ></button>
              </div>

              {loadingApplicants ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-warning" role="status">
                    <span className="visually-hidden">Loading Applicants...</span>
                  </div>
                </div>
              ) : applicants.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-person-x fs-1 d-block mb-2 text-secondary"></i>
                  <h6 className="text-light">No Applicants Yet</h6>
                  <p className="small mb-0">No candidates have applied for this position node yet. They will appear here once submitted.</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {applicants.map((app) => {
                    const applicant = app.applicant || {};
                    const profile = applicant.profile || {};
                    const skills = profile.skills || [];
                    const resume = app.resume || profile.resumeUrl;

                    return (
                      <div key={app._id} className="glass-panel p-3 border-info">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <div>
                            <h6 className="text-white fw-bold mb-0 d-flex align-items-center gap-2">
                              <i className="bi bi-person-circle text-info"></i>
                              {applicant.name || 'Anonymous Candidate'}
                            </h6>
                            <span className="text-muted small font-monospace">{applicant.email}</span>
                            {applicant.phone && (
                              <span className="text-muted small ms-2">&bull; {applicant.phone}</span>
                            )}
                          </div>

                          {/* Status Dropdown Picker */}
                          <div>
                            <select 
                              className="form-select form-select-sm glass-select"
                              value={app.status || 'Applied'}
                              onChange={(e) => handleStatusChange(app._id, e.target.value)}
                              disabled={updatingStatusId === app._id}
                              style={{ width: '140px' }}
                            >
                              <option value="Applied">Applied</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Selected">Selected</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </div>
                        </div>

                        {/* Candidate Skills */}
                        {skills.length > 0 && (
                          <div className="d-flex flex-wrap gap-1 my-2">
                            {skills.map((skill, idx) => (
                              <span key={idx} className="badge badge-neon-purple" style={{ fontSize: '0.65rem' }}>
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Cover Letter */}
                        {app.coverLetter && (
                          <div className="p-2 glass-panel border-secondary my-2 small text-light opacity-90" style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '6px' }}>
                            <strong className="text-info d-block mb-1" style={{ fontSize: '0.75rem' }}>Cover Letter:</strong>
                            {app.coverLetter}
                          </div>
                        )}

                        {/* Resume / Applied Date */}
                        <div className="d-flex justify-content-between align-items-center pt-2 mt-2 border-top border-secondary small">
                          <span className="text-muted">
                            Applied: {new Date(app.appliedAt || app.createdAt).toLocaleDateString()}
                          </span>

                          {resume ? (
                            <a 
                              href={resume} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-info text-decoration-none d-flex align-items-center gap-1 hover-glow"
                            >
                              <i className="bi bi-file-earmark-pdf-fill"></i> View Resume
                            </a>
                          ) : (
                            <span className="text-muted">No resume attached</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Post / Edit Job Modal */}
      {showJobModal && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'rgba(0,0,0,0.85)', zIndex: 1050, backdropFilter: 'blur(10px)' }}>
          <div className="glass-panel p-4 border-warning anti-gravity-card" style={{ maxWidth: '650px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom border-secondary pb-3">
              <h4 className="text-white fw-bold mb-0 glow-text-purple">
                <i className="bi bi-briefcase-fill text-warning me-2"></i>
                {editingJobId ? 'Edit Job Opening' : 'Publish New Job Opening'}
              </h4>
              <button type="button" className="btn-close btn-close-white" onClick={() => setShowJobModal(false)}></button>
            </div>

            <form onSubmit={handleSubmitJob}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Job Title *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. Senior Frontend Architect" 
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Company Name *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. CyberPulse Systems" 
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Department / Category *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. Frontend, Backend, HR..." 
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Location *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. Remote, New Delhi, India" 
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Salary Range *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. $120,000 - $150,000" 
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Job Type</label>
                  <select 
                    className="form-select glass-select"
                    value={formData.jobType}
                    onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                  >
                    <option value="Full Time">Full Time</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Internship">Internship</option>
                    <option value="Remote">Remote</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Experience Level</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. 2-4 Years, Fresher" 
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Required Skills (Comma-separated)</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. React.js, Node.js, TypeScript" 
                    value={formData.skills}
                    onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label text-light small fw-bold">Job Description *</label>
                  <textarea 
                    className="form-control glass-input" 
                    rows="4" 
                    placeholder="Detailed description of responsibilities..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                  ></textarea>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button type="button" className="btn btn-outline-secondary text-light px-4" onClick={() => setShowJobModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-warning text-dark fw-bold px-4" disabled={submittingJob}>
                  {submittingJob ? 'Processing...' : (editingJobId ? 'Save Changes' : 'Publish Position')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;
