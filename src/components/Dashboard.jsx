import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SearchFilter from './SearchFilter';
import JobCard from './JobCard';
import ApplicationList from './ApplicationList';

const Dashboard = ({
  user,
  jobs,
  appliedJobIds,
  appliedJobs,
  onApply,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedLocation,
  setSelectedLocation,
  categories,
  locations,
  onAddSkill,
  onResumeUpload,
  onCreateJob
}) => {
  const [newSkill, setNewSkill] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [newJobData, setNewJobData] = useState({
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
  const [postingJob, setPostingJob] = useState(false);

  const skillsList = user?.profile?.skills || user?.skills || [];
  const hasResume = user?.profile?.resumeAttached || user?.resumeAttached;

  const handleAddSkillSubmit = (e) => {
    e.preventDefault();
    if (newSkill.trim()) {
      onAddSkill(newSkill.trim());
      setNewSkill('');
    }
  };

  const handleResumeSync = () => {
    setUploadingResume(true);
    setTimeout(() => {
      onResumeUpload();
      setUploadingResume(false);
    }, 1200);
  };

  const handlePostJobSubmit = async (e) => {
    e.preventDefault();
    if (!newJobData.title || !newJobData.company || !newJobData.description || !newJobData.location || !newJobData.salary) {
      alert('Please fill in all required job fields.');
      return;
    }

    setPostingJob(true);
    try {
      const skillsArray = newJobData.skills ? newJobData.skills.split(',').map((s) => s.trim()) : [];
      await onCreateJob({
        ...newJobData,
        skills: skillsArray,
        tags: skillsArray
      });
      setShowPostJobModal(false);
      setNewJobData({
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
    } catch (err) {
      alert(err.message || 'Failed to create job');
    } finally {
      setPostingJob(false);
    }
  };

  // Filter jobs based on search inputs
  const filteredJobs = jobs.filter((job) => {
    const titleMatch = job.title.toLowerCase().includes(searchQuery.toLowerCase());
    const companyMatch = job.company.toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = job.description ? job.description.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const matchesSearch = titleMatch || companyMatch || descMatch;

    const matchesCategory = selectedCategory ? job.category.toLowerCase() === selectedCategory.toLowerCase() : true;
    const matchesLocation = selectedLocation ? job.location.toLowerCase() === selectedLocation.toLowerCase() : true;

    return matchesSearch && matchesCategory && matchesLocation;
  });

  const isEmployerOrAdmin = user?.role === 'employer' || user?.role === 'admin';

  return (
    <div className="container-fluid px-md-4 py-3">
      <div className="row gy-4">
        {/* Left Sidebar Layout - col-lg-3 */}
        <div className="col-lg-3">
          {/* Profile Card */}
          <div className="glass-panel p-4 mb-4 border-info text-center position-relative overflow-hidden anti-gravity-card">
            <div className="position-absolute" style={{ top: 0, left: 0, width: '100%', height: '4px', background: 'linear-gradient(90deg, var(--neon-blue), var(--neon-purple))' }}></div>
            
            <div className="my-3 position-relative d-inline-block">
              <div 
                className="rounded-circle border border-2 border-info d-flex align-items-center justify-content-center mx-auto" 
                style={{ 
                  width: '90px', 
                  height: '90px', 
                  background: 'rgba(0, 240, 255, 0.05)',
                  boxShadow: '0 0 15px rgba(0, 240, 255, 0.2)' 
                }}
              >
                <i className="bi bi-person-fill text-info" style={{ fontSize: '48px' }}></i>
              </div>
              <span className="position-absolute bottom-0 end-0 badge rounded-circle bg-success p-2 border border-2 border-dark" style={{ width: '16px', height: '16px' }} title="Session Active"></span>
            </div>

            <h5 className="text-white fw-bold mb-1">{user?.name || 'Explorer Profile'}</h5>
            <p className="text-info small mb-2 text-capitalize">{user?.role || 'user'} Profile</p>
            
            <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
              <span className="text-muted small">Email:</span>
              <span className="text-light small font-monospace">{user?.email}</span>
            </div>
          </div>

          {/* Employer Job Post CTA */}
          {isEmployerOrAdmin && (
            <div className="glass-panel p-4 mb-4 border-warning">
              <h6 className="text-white fw-bold mb-2 d-flex align-items-center gap-2">
                <i className="bi bi-briefcase-fill text-warning"></i> Employer Portal
              </h6>
              <p className="text-muted small mb-3">Post a new position or manage applicants and listings.</p>
              <div className="d-flex flex-column gap-2">
                <button 
                  className="btn btn-warning w-100 py-2 fw-bold text-dark d-flex align-items-center justify-content-center gap-2"
                  onClick={() => setShowPostJobModal(true)}
                >
                  <i className="bi bi-plus-circle-fill"></i> Post New Job Opening
                </button>
                <Link 
                  to="/employer" 
                  className="btn btn-outline-warning w-100 py-2 fw-bold text-decoration-none d-flex align-items-center justify-content-center gap-2"
                >
                  <i className="bi bi-buildings-fill"></i> Manage Posted Jobs & Applicants
                </Link>
              </div>
            </div>
          )}

          {/* Skills Management Card */}
          <div className="glass-panel p-4 mb-4 border-info">
            <h6 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-cpu text-info"></i> Neural Skill Badges
            </h6>

            {/* List of Skills */}
            <div className="d-flex flex-wrap gap-2 mb-3">
              {skillsList.map((skill, index) => (
                <span key={index} className="badge badge-neon-blue px-2 py-1" style={{ fontSize: '0.75rem' }}>
                  {skill}
                </span>
              ))}
            </div>

            {/* Add Skill form */}
            <form onSubmit={handleAddSkillSubmit} className="mt-3">
              <div className="input-group">
                <input 
                  type="text" 
                  className="form-control glass-input py-1" 
                  placeholder="New Skill..." 
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  style={{ fontSize: '0.85rem' }}
                />
                <button type="submit" className="btn btn-info py-1 px-3 text-dark fw-bold" style={{ fontSize: '0.85rem' }}>
                  <i className="bi bi-plus-lg"></i>
                </button>
              </div>
            </form>
          </div>

          {/* Resume Upload Status Card */}
          <div className="glass-panel p-4 border-info">
            <h6 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-file-earmark-arrow-up-fill text-info"></i> Resume Sync
            </h6>

            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="text-muted small">Status:</span>
              {hasResume ? (
                <span className="badge bg-success text-dark"><i className="bi bi-cloud-check-fill me-1"></i> Synchronized</span>
              ) : (
                <span className="badge bg-danger text-light"><i className="bi bi-exclamation-triangle-fill me-1"></i> Missing</span>
              )}
            </div>

            <button 
              className="btn btn-outline-info w-100 py-2 d-flex align-items-center justify-content-center gap-2"
              onClick={handleResumeSync}
              disabled={uploadingResume}
              style={{ fontSize: '0.85rem', borderColor: 'var(--neon-blue)', color: 'var(--neon-blue)', background: 'transparent' }}
            >
              {uploadingResume ? (
                <>
                  <span className="spinner-border spinner-border-sm text-info" role="status" aria-hidden="true"></span>
                  Syncing Profile...
                </>
              ) : (
                <>
                  <i className="bi bi-arrow-repeat"></i>
                  {hasResume ? 'Resync Resume Profile' : 'Upload Resume Profile'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Content Layout - col-lg-9 */}
        <div className="col-lg-9">
          {/* Header Dashboard Title */}
          <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
            <div>
              <h2 className="text-white fw-bold mb-1 glow-text-blue">Portal Hub</h2>
              <p className="text-muted mb-0">Browse neural matching nodes and track active submissions.</p>
            </div>
            
            <div className="d-flex gap-3 text-center">
              <div className="glass-panel px-3 py-2 text-center" style={{ minWidth: '120px' }}>
                <span className="text-muted small d-block uppercase">Applied</span>
                <span className="fw-bold fs-4 text-info glow-text-blue">{appliedJobIds.length}</span>
              </div>
              <div className="glass-panel px-3 py-2 text-center" style={{ minWidth: '120px' }}>
                <span className="text-muted small d-block uppercase">Available</span>
                <span className="fw-bold fs-4 text-purple glow-text-purple" style={{ color: 'var(--neon-purple)' }}>{jobs.length}</span>
              </div>
            </div>
          </div>

          {/* Search Filter Widget */}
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

          {/* Job Listings Grid */}
          <h4 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
            <i className="bi bi-cpu-fill text-info"></i> Matching Job Nodes
          </h4>

          {filteredJobs.length === 0 ? (
            <div className="glass-panel p-5 text-center border-info my-3">
              <div className="icon-box-purple mx-auto mb-3" style={{ width: '60px', height: '60px' }}>
                <i className="bi bi-search-heart" style={{ fontSize: '28px' }}></i>
              </div>
              <h4 className="text-white fw-bold">No Matching Nodes Found</h4>
              <p className="text-muted mb-4">
                No jobs matched your filter query. Refine keywords, select different categories or clear query variables.
              </p>
              <button 
                type="button" 
                className="btn-neon-blue px-4 py-2"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                  setSelectedLocation('');
                }}
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-md-2 g-4 mb-4">
              {filteredJobs.map((job) => (
                <div className="col" key={job._id || job.id}>
                  <JobCard 
                    job={job}
                    hasApplied={appliedJobIds.includes(job._id) || appliedJobIds.includes(job.id)}
                    onApply={onApply}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Recent Applications Tracker */}
          <ApplicationList appliedJobs={appliedJobs} />
        </div>
      </div>

      {/* Post Job Modal overlay for Employer/Admin */}
      {showPostJobModal && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'rgba(0,0,0,0.85)', zIndex: 1050, backdropFilter: 'blur(10px)' }}>
          <div className="glass-panel p-4 border-warning anti-gravity-card" style={{ maxWidth: '650px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom border-secondary pb-3">
              <h4 className="text-white fw-bold mb-0 glow-text-purple">
                <i className="bi bi-plus-circle-fill text-warning me-2"></i> Post New Job Position
              </h4>
              <button type="button" className="btn-close btn-close-white" onClick={() => setShowPostJobModal(false)}></button>
            </div>

            <form onSubmit={handlePostJobSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Job Title *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. Senior Frontend Architect" 
                    value={newJobData.title}
                    onChange={(e) => setNewJobData({ ...newJobData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Company Name *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. CyberPulse Systems" 
                    value={newJobData.company}
                    onChange={(e) => setNewJobData({ ...newJobData, company: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Department / Category *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. Frontend, Backend, HR..." 
                    value={newJobData.category}
                    onChange={(e) => setNewJobData({ ...newJobData, category: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Location *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. Remote, New Delhi, India" 
                    value={newJobData.location}
                    onChange={(e) => setNewJobData({ ...newJobData, location: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Salary Range *</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. $120,000 - $150,000" 
                    value={newJobData.salary}
                    onChange={(e) => setNewJobData({ ...newJobData, salary: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light small fw-bold">Job Type</label>
                  <select 
                    className="form-select glass-select"
                    value={newJobData.jobType}
                    onChange={(e) => setNewJobData({ ...newJobData, jobType: e.target.value })}
                  >
                    <option value="Full Time">Full Time</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Internship">Internship</option>
                    <option value="Remote">Remote</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label text-light small fw-bold">Required Skills (Comma-separated)</label>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="e.g. React.js, Node.js, TypeScript" 
                    value={newJobData.skills}
                    onChange={(e) => setNewJobData({ ...newJobData, skills: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label text-light small fw-bold">Job Description *</label>
                  <textarea 
                    className="form-control glass-input" 
                    rows="3" 
                    placeholder="Detailed description of responsibilities..."
                    value={newJobData.description}
                    onChange={(e) => setNewJobData({ ...newJobData, description: e.target.value })}
                    required
                  ></textarea>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button type="button" className="btn btn-outline-secondary text-light px-4" onClick={() => setShowPostJobModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-warning text-dark fw-bold px-4" disabled={postingJob}>
                  {postingJob ? 'Creating Job...' : 'Publish Position'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
