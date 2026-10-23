import React from 'react';

const FeatureSection = () => {
  const features = [
    {
      title: "Smart Job Discovery",
      description: "Find relevant opportunities based on your interests and professional skillset.",
      icon: "bi-search-heart"
    },
    {
      title: "Profile Builder",
      description: "Create a professional digital profile that stands out to premier recruiters.",
      icon: "bi-person-badge"
    },
    {
      title: "Application Tracking",
      description: "Monitor and manage all your submitted applications from one intuitive dashboard.",
      icon: "bi-layout-text-window-reverse"
    },
    {
      title: "Career Growth",
      description: "Get curated access to opportunities that support long-term professional development.",
      icon: "bi-graph-up-arrow"
    }
  ];

  return (
    <div className="bg-light-landing py-5 py-md-6 border-bottom border-light">
      <div className="container px-4 px-md-5">
        <div className="text-center mb-5">
          <h2 className="display-6 fw-extrabold text-dark-title mb-3">Why Choose CareerNest?</h2>
          <p className="lead text-dark-body mx-auto" style={{ maxWidth: '600px', fontSize: '1.05rem' }}>
            We combine high-performance job directory filtering with intelligent, human-centered features to optimize your job hunt.
          </p>
        </div>

        <div className="row g-4">
          {features.map((feature, idx) => (
            <div className="col-md-6 col-lg-3" key={idx}>
              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <i className={`bi ${feature.icon}`}></i>
                </div>
                <h5 className="fw-bold text-dark-title mb-3">{feature.title}</h5>
                <p className="text-dark-body mb-0 small" style={{ lineHeight: '1.6' }}>
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeatureSection;
