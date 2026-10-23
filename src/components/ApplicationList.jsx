import React from 'react';

const ApplicationList = ({ appliedJobs = [] }) => {
  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'applied':
      case 'processing':
        return <span className="badge badge-neon-blue"><i className="bi bi-send-check-fill me-1"></i> Applied</span>;
      case 'under review':
        return <span className="badge badge-neon-purple"><i className="bi bi-eye-fill me-1"></i> Under Review</span>;
      case 'shortlisted':
        return <span className="badge bg-warning text-dark"><i className="bi bi-star-fill me-1"></i> Shortlisted</span>;
      case 'selected':
      case 'offered':
        return <span className="badge bg-success text-white"><i className="bi bi-trophy-fill me-1"></i> Selected</span>;
      case 'rejected':
        return <span className="badge bg-danger text-white"><i className="bi bi-x-circle-fill me-1"></i> Rejected</span>;
      default:
        return <span className="badge bg-secondary text-light">{status}</span>;
    }
  };

  if (appliedJobs.length === 0) {
    return (
      <div className="glass-panel p-4 text-center border-info my-3">
        <div className="icon-box-blue mx-auto mb-3" style={{ width: '50px', height: '50px' }}>
          <i className="bi bi-send-exclamation-fill" style={{ fontSize: '24px' }}></i>
        </div>
        <h5 className="text-white fw-bold mb-2">No Applications Found</h5>
        <p className="text-muted small mb-0">
          You haven't applied to any neural job contracts yet. Explore available listings and initialize connection!
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-4 border-info my-3">
      <h5 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
        <i className="bi bi-clock-history text-info"></i> Recent Neural Applications
      </h5>
      <div className="table-responsive">
        <table className="table table-dark table-hover mb-0 align-middle" style={{ background: 'transparent' }}>
          <thead>
            <tr className="border-bottom border-secondary text-info">
              <th className="py-3 px-3 bg-transparent text-info border-secondary" scope="col">Job Position</th>
              <th className="py-3 px-3 bg-transparent text-info border-secondary" scope="col">Department</th>
              <th className="py-3 px-3 bg-transparent text-info border-secondary" scope="col">Location</th>
              <th className="py-3 px-3 bg-transparent text-info border-secondary" scope="col">Applied Date</th>
              <th className="py-3 px-3 bg-transparent text-info border-secondary text-end" scope="col">Sync Status</th>
            </tr>
          </thead>
          <tbody>
            {appliedJobs.map((app, idx) => {
              const jobData = app.job || app;
              const dateVal = app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : (app.appliedDate || 'Just Now');

              return (
                <tr key={app._id || idx} className="border-bottom border-secondary" style={{ background: 'transparent' }}>
                  <td className="py-3 px-3 bg-transparent border-secondary text-white fw-bold">
                    {jobData.title}
                    <div className="text-muted small fw-normal">{jobData.company}</div>
                  </td>
                  <td className="py-3 px-3 bg-transparent border-secondary text-light">
                    {jobData.category}
                  </td>
                  <td className="py-3 px-3 bg-transparent border-secondary text-light">
                    <i className="bi bi-geo-alt text-info me-1"></i> {jobData.location}
                  </td>
                  <td className="py-3 px-3 bg-transparent border-secondary text-muted small">
                    {dateVal}
                  </td>
                  <td className="py-3 px-3 bg-transparent border-secondary text-end">
                    {getStatusBadge(app.status || 'Applied')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ApplicationList;
