import React from 'react';

const IntegrationSection = () => {
  const integrations = [
    { name: "LinkedIn", icon: "bi-linkedin" },
    { name: "Google", icon: "bi-google" },
    { name: "Microsoft", icon: "bi-microsoft" },
    { name: "GitHub", icon: "bi-github" },
    { name: "Slack", icon: "bi-slack" },
    { name: "Zoom", icon: "bi-camera-video-fill" }
  ];

  return (
    <div className="bg-light-landing py-5 border-bottom border-light">
      <div className="container px-4 px-md-5">
        <div className="text-center mb-4">
          <p className="text-muted text-uppercase fw-bold tracking-wider" style={{ fontSize: '0.8rem', letterSpacing: '1.5px' }}>
            Trusted by candidates working at
          </p>
        </div>
        
        <div className="integration-grid">
          {integrations.map((item, idx) => (
            <div className="integration-logo-item" key={idx}>
              <i className={`bi ${item.icon} me-2`}></i>
              <span className="fw-semibold" style={{ fontSize: '1.25rem' }}>{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IntegrationSection;
