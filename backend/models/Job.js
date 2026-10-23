import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Job description is required']
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    salary: {
      type: String,
      required: [true, 'Salary is required'],
      trim: true
    },
    jobType: {
      type: String,
      enum: ['Full Time', 'Part Time', 'Internship', 'Remote', 'Contract'],
      default: 'Full Time'
    },
    experience: {
      type: String,
      default: 'Fresher'
    },
    skills: {
      type: [String],
      default: []
    },
    tags: {
      type: [String],
      default: []
    },
    category: {
      type: String,
      required: [true, 'Category/Department is required'],
      trim: true
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Add text index for search
jobSchema.index({
  title: 'text',
  company: 'text',
  description: 'text',
  category: 'text',
  location: 'text'
});

const Job = mongoose.model('Job', jobSchema);
export default Job;
