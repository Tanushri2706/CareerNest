import Job from '../models/Job.js';

// @desc    Create a new job
// @route   POST /api/jobs
// @access  Private (Employer/Admin)
export const createJob = async (req, res, next) => {
  try {
    const {
      title,
      company,
      description,
      location,
      salary,
      jobType,
      experience,
      skills,
      tags,
      category
    } = req.body;

    const job = await Job.create({
      title,
      company,
      description,
      location,
      salary,
      jobType: jobType || 'Full Time',
      experience: experience || 'Fresher',
      skills: skills || tags || [],
      tags: tags || skills || [],
      category,
      postedBy: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs with search and filter queries
// @route   GET /api/jobs
// @access  Public
export const getJobs = async (req, res, next) => {
  try {
    const { search, location, jobType, category, experience, postedBy } = req.query;

    let query = {};

    // Keyword search across title, company, description, skills, category, location
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
        { location: searchRegex },
        { skills: searchRegex },
        { tags: searchRegex }
      ];
    }

    // Direct filter matches
    if (location) {
      query.location = new RegExp(`^${location}$`, 'i');
    }

    if (jobType) {
      query.jobType = new RegExp(`^${jobType}$`, 'i');
    }

    if (category) {
      query.category = new RegExp(`^${category}$`, 'i');
    }

    if (experience) {
      query.experience = new RegExp(`^${experience}$`, 'i');
    }

    if (postedBy) {
      query.postedBy = postedBy;
    }

    const jobs = await Job.find(query)
      .populate('postedBy', 'name email company')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'postedBy',
      'name email'
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: job
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private (Job Creator / Admin)
export const updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check ownership or admin status
    if (
      job.postedBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job'
      });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    return res.status(200).json({
      success: true,
      message: 'Job updated successfully',
      data: job
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private (Job Creator / Admin)
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check ownership or admin status
    if (
      job.postedBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job'
      });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
