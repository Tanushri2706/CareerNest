import React from 'react';

const SearchFilter = ({ 
  searchQuery, 
  setSearchQuery, 
  selectedCategory, 
  setSelectedCategory, 
  selectedLocation, 
  setSelectedLocation, 
  categories = [], 
  locations = [] 
}) => {

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedLocation('');
  };

  return (
    <div className="glass-panel p-4 mb-4 border-info">
      <div className="row g-3 align-items-end">
        {/* Search by Job Title */}
        <div className="col-lg-4 col-md-6">
          <label htmlFor="searchQuery" className="form-label text-light small fw-bold">Search Job Title</label>
          <div className="input-group">
            <span className="input-group-text glass-input text-info border-end-0">
              <i className="bi bi-search"></i>
            </span>
            <input 
              type="text" 
              className="form-control glass-input ps-2" 
              id="searchQuery" 
              placeholder="e.g. Frontend Developer" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Filter by Category */}
        <div className="col-lg-3 col-md-6">
          <label htmlFor="categoryFilter" className="form-label text-light small fw-bold">Department / Category</label>
          <div className="input-group">
            <span className="input-group-text glass-input text-info border-end-0">
              <i className="bi bi-tag-fill"></i>
            </span>
            <select 
              className="form-select glass-select ps-2" 
              id="categoryFilter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Departments</option>
              {categories.map((category, idx) => (
                <option key={idx} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter by Location */}
        <div className="col-lg-3 col-md-6">
          <label htmlFor="locationFilter" className="form-label text-light small fw-bold">Location</label>
          <div className="input-group">
            <span className="input-group-text glass-input text-info border-end-0">
              <i className="bi bi-geo-alt-fill"></i>
            </span>
            <select 
              className="form-select glass-select ps-2" 
              id="locationFilter"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            >
              <option value="">All Locations</option>
              {locations.map((loc, idx) => (
                <option key={idx} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Button: Reset */}
        <div className="col-lg-2 col-md-6">
          <button 
            type="button" 
            className="btn btn-outline-info w-100 py-2 d-flex align-items-center justify-content-center gap-2"
            style={{ borderRadius: '8px', border: '1px solid var(--neon-blue)', color: 'var(--neon-blue)', background: 'transparent' }}
            onClick={handleReset}
          >
            <i className="bi bi-arrow-counterclockwise"></i> Reset Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchFilter;
