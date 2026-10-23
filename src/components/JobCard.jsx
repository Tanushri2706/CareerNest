import React from 'react';
import { Link } from 'react-router-dom';

const JobCard = ({ job, hasApplied, onApply }) => {
  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'development':
      case 'frontend':
      case 'backend':
        return 'bi-code-slash';
      case 'design':
      case 'ui/ux':
        return 'bi-palette-fill';
      case 'management':
      case 'hr':
        return 'bi-people-fill';
      case 'data science':
      case 'analytics':
        return 'bi-graph-up-arrow';
      default:
        return 'bi-briefcase-fill';
    }
  };

  const jobId = job._id || job.id;

  return (
    <div className="glass-panel p-4 mb-4 anti-gravity-card border-info d-flex flex-column justify-content-between h-100">
      <div>
        {/* Top bar with logo/icon and tags */}
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="d-flex align-items-center gap-3">
            <div className="icon-box-blue" style={{ width: '42px', height: '42px', borderRadius: '10px' }}>
              <i className={`bi ${getCategoryIcon(job.category)}`} style={{ fontSize: '20px' }}></i>
            </div>
            <div>
              <Link to={`/jobs/${jobId}`} className="text-decoration-none">
                <h5 className="mb-0 text-white fw-bold hover-glow">{job.title}</h5>
              </Link>
              <span className="text-info small">{job.company}</span>
            </div>
          </div>
          <span className="badge badge-neon-blue uppercase px-2 py-1" style={{ fontSize: '0.7rem' }}>
            {job.category}
          </span>
        </div>

        {/* Short Description */}
        <p className="text-muted small mb-3" style={{ minHeight: '40px', lineHeight: '1.5' }}>
          {job.description}
        </p>

        {/* Info Badges (Salary, Location, Job Type) */}
        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="badge bg-dark border border-secondary text-light px-2 py-1 d-flex align-items-center gap-1">
            <i className="bi bi-geo-alt-fill text-info"></i> {job.location}
          </span>
          <span className="badge bg-dark border border-secondary text-light px-2 py-1 d-flex align-items-center gap-1">
            <i className="bi bi-currency-dollar text-warning"></i> {job.salary}
          </span>
          {job.jobType && (
            <span className="badge bg-dark border border-secondary text-muted px-2 py-1">
              {job.jobType}
            </span>
          )}
        </div>

        {/* Tech Stack / Skill Badges */}
        <div className="d-flex flex-wrap gap-1 mb-4">
          {(job.tags || job.skills || []).map((tag, idx) => (
            <span key={idx} className="badge badge-neon-purple" style={{ fontSize: '0.75rem' }}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Action Buttons: View Details & Apply Now */}
      <div className="d-flex gap-2">
        <Link 
          to={`/jobs/${jobId}`}
          className="btn btn-outline-info flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-1"
          style={{ fontSize: '0.85rem', borderRadius: '8px' }}
        >
          <i className="bi bi-info-circle"></i> Details
        </Link>

        {hasApplied ? (
          <button className="btn btn-applied flex-grow-1 py-2 text-nowrap" style={{ fontSize: '0.85rem' }} disabled>
            <i className="bi bi-check2-circle me-1"></i> Applied
          </button>
        ) : (
          <button 
            className="btn-neon-blue flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-1 text-nowrap"
            style={{ fontSize: '0.85rem' }}
            onClick={() => onApply && onApply(jobId)}
          >
            <i className="bi bi-send-fill"></i> Apply Now
          </button>
        )}
      </div>
    </div>
  );
};

export default JobCard;
