const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper for making API requests with optional token authorization
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new CustomEvent('auth:expired', { detail: data.message || 'Session expired' }));
    }
    throw new Error(data.message || 'An error occurred during request execution');
  }

  return data;
};

export const apiService = {
  // Auth APIs
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getMe: () => request('/auth/me'),

  // User Profile APIs
  getProfile: () => request('/users/profile'),
  updateProfile: (profileData) => request('/users/profile', { method: 'PUT', body: JSON.stringify(profileData) }),

  // Job APIs
  getJobs: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.category) query.append('category', params.category);
    if (params.location) query.append('location', params.location);
    if (params.jobType) query.append('jobType', params.jobType);
    if (params.postedBy) query.append('postedBy', params.postedBy);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return request(`/jobs${queryString}`);
  },
  getJobById: (id) => request(`/jobs/${id}`),
  createJob: (jobData) => request('/jobs', { method: 'POST', body: JSON.stringify(jobData) }),
  updateJob: (id, jobData) => request(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(jobData) }),
  deleteJob: (id) => request(`/jobs/${id}`, { method: 'DELETE' }),

  // Application APIs
  applyForJob: (jobId, coverLetter = '', resume = '') => 
    request('/applications', { method: 'POST', body: JSON.stringify({ jobId, coverLetter, resume }) }),
  getMyApplications: () => request('/applications/my'),
  getJobApplications: (jobId) => request(`/applications/job/${jobId}`),
  updateApplicationStatus: (id, status) => 
    request(`/applications/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) })
};

export default apiService;
